/* ===== 13 voyages: Sera's charted routes, harbor posts, buoys, boat upgrades and the five outer islands ===== */
/* island fish, cooked fish and sigil shards (names, values and levels from SkillQuest) */
const RFISH={briarwood:[['pike','Pike',15,55,3,50,10,22],['gcarp','Golden carp',30,85,3,60,24,40]],ashfall:[['eeel','Ember eel',30,90,4,65,18,36],['lsnap','Lava snapper',45,120,4,75,28,50]],
  ironcrest:[['icod','Ice cod',40,110,4,70,22,44],['gchar','Glacier char',55,150,5,85,34,62]],shattered:[['vray','Void ray',60,170,5,85,40,70],['cangl','Crystal angler',75,220,6,95,60,100]],nomans:[]};
for(const id in RFISH)for(const[k,n,lv,xp,heal,hun,raw,ckv]of RFISH[id]){const M2=REG[id].n;IT[k]={n:'Raw '+n.toLowerCase(),d:'Only bites in the waters of '+M2+' (Fishing '+lv+'). Cook it at a campfire (Cooking '+lv+').',v:raw};
  IT['c'+k]={n:'Cooked '+n.toLowerCase(),d:'Heals '+heal+' HP · Food +'+hun+'.',v:ckv};FOODV['c'+k]={heal,hun};COOKS.push([k,'c'+k,lv,Math.round(xp*1.3)])}
COOKS.sort((a,b)=>a[2]-b[2]);
const SHARD={briarwood:'Briar',ashfall:'Ember',ironcrest:'Frost',shattered:'Void',nomans:'Silver'};
for(const id in SHARD)IT['ibs_'+id]={n:SHARD[id]+' sigil shard',d:'A glowing shard from '+REG[id].n+'. Dropped by the island\'s monsters. Five of them open the island\'s sealed door.',v:40};
Object.assign(IT,{x3_thornseed:{n:'Thornheart seed',d:'A living seed from the Thornheart. Only it drops them. Sells well.',v:150},x3_emberheart:{n:'Ember heart',d:'Still warm. Only the Emberlord drops it. Sells well.',v:180}});
/* island shops */
/* island shops as SkillQuest has them: Hazel in Thornbrook (2D section 095) and Forgemaster Brann in Emberwatch (096); [item, price, how many] */
Object.assign(SHOPS,{rgshop_briarwood:{n:'Thornbrook trader',who:'Hazel',sell:[['pot_heal',180,1],['arrow',30,20],['bait',15,10],['wheatseed',6,5],['carrotseed',14,5]],buy:1},
  rgshop_ashfall:{n:'Emberwatch forge',who:'Brann',sell:[['pot_heal',180,1],['iarrow',70,20],['bait',15,10],['stone',10,5],['ibar',60,1]],buy:1}});
/* island monsters: SkillQuest's day and night tables, with its health numbers */
const FAUNA={briarwood:{t:1,cap:[2,4],xp:1.2,day:[['briarwolf',9,1]],night:[['mslime',7,.4],['briarwolf',9,.75],['bat',7,1]]},
  ashfall:{t:2,cap:[3,4],xp:1.6,day:[['scorp',14,.55],['cinderbeetle',18,1]],night:[['eskel',16,.45],['dskel',14,.7],['cinderbeetle',18,1]]},
  ironcrest:{t:3,cap:[3,5],xp:2,day:[['wolf',16,.6],['fslime',16,1]],night:[['wolf',16,.35],['bat',12,.6],['rskel',20,1]]},
  shattered:{t:4,cap:[3,6],xp:2.5,day:[['crab',24,.4],['guard',30,.65],['vwolf',24,1]],night:[['tslime',18,.3],['bat',16,.5],['guard',30,.72],['vwolf',24,1]]},
  nomans:{t:3,cap:[5,8],xp:2.2,day:[['bandit',44,.35],['cacti',36,.7],['gscorp',60,1]],night:[['bandit',44,.4],['gscorp',60,.72],['dskel',30,1]]}};
Object.assign(MOBDEF,{briarwolf:{n:'Briar wolf',hp:9,spd:3.6,dmg:1,drop:[['meat',1],['pelt',.5]],gold:[3,6]},mslime:{n:'Moss slime',hp:7,spd:2.4,dmg:1,drop:[['meat',.5]],gold:[2,5]},
  cinderbeetle:{n:'Cinder beetle',hp:18,spd:2.4,dmg:1,drop:[['coin',.06]],gold:[5,9]},eskel:{n:'Ember skeleton',hp:16,spd:2.6,dmg:1,drop:[['bone',1]],gold:[5,9]},rskel:{n:'Rime skeleton',hp:20,spd:2.6,dmg:2,drop:[['bone',1]],gold:[6,10]},
  vwolf:{n:'Void wolf',hp:24,spd:3.8,dmg:2,drop:[['meat',1],['pelt',.6]],gold:[8,12]},bandit:{n:'Bandit',hp:44,spd:3,dmg:2,drop:[['coin',.2],['gbar',.1]],gold:[12,24]},
  cacti:{n:'Walking cactus',hp:36,spd:2.2,dmg:2,drop:[['cfruit',1]],gold:[6,10]},gscorp:{n:'Giant scorpion',hp:60,spd:2.8,dmg:2,drop:[['coin',.2]],gold:[14,26]},
  thornheart:{n:'The Thornheart',hp:180,spd:2,dmg:2,boss:1,drop:[],gold:[0,0],sc:2.2},
  emberlord:{n:'The Emberlord',hp:1280,spd:2.2,dmg:2,boss:1,drop:[],gold:[0,0],sc:2.3}});
const curMap=()=>mapAt(Math.floor(pl.x/TV));
const curReg=()=>{const m=curMap();return m&&m.k>=0&&!S.dun?m:null};
function regionSpawn(dt){const m=curReg();if(!m||sailing||dead)return;const F=FAUNA[m.id],night=isNight(),cap=F.cap[night?1:0],{tx,ty}=tilePos();
  if(mobs.filter(q=>q.reg&&!q.dead).length>=cap||Math.random()>dt*.5||zoneAt(tx,ty))return;
  const a=Math.random()*6.283,dd=(20+Math.random()*12)/VS,x=pl.x+Math.cos(a)*dd,z=pl.z+Math.sin(a)*dd,stx=Math.floor(x/TV),sty=Math.floor(z/TV),t=tAt(stx,sty),gy=groundV(Math.floor(x),Math.floor(z))+1;
  if(!t||t===9||t===14||gy<=SEA+2||zoneAt(stx,sty)||isBridge(stx,sty)||fires.some(f=>Math.hypot(f.x-x,f.z-z)<14))return;
  const L=night?F.night:F.day,r=Math.random(),e=L.find(q=>r<=q[2]);spawnMob(e[0],x,z,gy,{reg:m.id,hp:e[1],max:e[1]})}
function regionDrop(m){const F=FAUNA[m.reg];if(!F)return;addXp(TAC,Math.round(2*m.max*(F.xp-1)));if(Math.random()<2/25){give('ibs_'+m.reg);floatText('+1 '+nm('ibs_'+m.reg),'#c8a0ff',m)}}
/* landmarks: SkillQuest's ruins, towers and signs, discovered as you walk near */
function lmModel(L){const g=new T.Group(),w=(L.w||1)*TM,d=(L.h||1)*TM,st=0x8e8a86,dk=0x4a4458;const box=(W,Hh,D,c,x=0,z=0,y=0)=>part(W,Hh,D,c,x,y+Hh/2,z,g);
  const k=L.k;if(k==='sign')box(.12,1.1,.12,0x6a4a2a),box(.8,.5,.08,0xb08a58,0,.05,.9);
  else if(k==='ruinwall'||k==='bwall')box(TM,1.6+hash3(L.x,L.y,1),TM*.6,k==='bwall'?0x5a4e4a:0x7a8a6a);
  else if(k==='pillar')box(.6,3.2,.6,L.v==='dark'?dk:st);
  else if(/tower|lighthouse/.test(k)){box(w*.8,k==='lighthouse'?7:5.5,d*.8,k==='lighthouse'?0x2a2630:0x8a847c);if(k==='lighthouse')box(.8,.6,.8,0xffd060,0,0,7)}
  else if(k==='observatory'||k==='temple'||k==='vault'||k==='shrine'){box(w,2.4,d,k==='temple'?dk:st);box(w*.7,1.2,d*.7,k==='temple'?0x6a4aa0:0x9ab0c8,0,0,2.4)}
  else if(k==='spire')box(.9,6,.9,0x9a78e0);
  else if(k==='elder'){box(1.6,5,1.6,0x6a4a2e);const c=part(6,3.5,6,0x3f8a3a,0,6,0,g)}
  else if(k==='tent')box(w*.9,1.3,d*.9,0xc8b080);
  else if(k==='firepit')box(.9,.25,.9,0x6a6460);
  else if(k==='crates'||k==='cart')box(1,.8,.8,0x9a6a38);
  else if(k==='sealgate'||k==='sealdoor')box(w,3,.6,0x5a5470);
  else if(k==='nmsaloon'||k==='nmshack'){box(w,2.8,d,0xa87a48);box(w+.3,.2,d+.3,0x6a4a2a,0,0,2.8)}
  else if(k==='nmgrave')box(.5,.7,.15,0x9a9a9a);else if(k==='nmwater')box(1.2,.9,1.2,0x7a5a3a);else if(k==='nmmine')box(w,2.4,d*.5,0x4a3a2a);else if(k==='bones')box(.8,.2,.4,0xeeeae0);else box(1,1,1,st);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
for(const m of WMAPS.slice(1))for(const L of m.R.lmi){const tx=m.otx+L.x,ty=L.y;addStation('landmark',tx+(L.w||1)/2,ty+(L.h||1)/2,L.name||'');const s=STATIONS[STATIONS.length-1];s.lk=L.k;s.isl=m.id;s.L=L;
  s.text=L.text;s.r=Math.max(.5,(L.w||1)*1.2);s.h=L.k==='sign'||L.k==='firepit'?0:4;s.mesh=lmModel(L);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh);
  for(let j=0;j<(L.h||1);j++)for(let i=0;i<(L.w||1);i++){const n=nodeAtTile(tx+i,ty+j);if(n){n.gone=1;NODEAT.delete(nkey(tx+i,ty+j))}}}
function discoverTick(){const m=curReg();if(!m)return;const{tx,ty}=tilePos();S.lm=S.lm||{};
  for(const L of m.R.lms)if(!S.lm[L.id]&&Math.hypot(m.otx+L.x-tx,L.y-ty)<9){S.lm[L.id]=1;toast('Discovered: '+L.name,'#c8a060');sfx('lvl')}
  if(S.q.acc&&curQuest()&&curQuest().type==='visit'&&curQuest().item===m.id&&!S.q.prog){S.q.prog=1;questCheck();toast('You reached '+m.n+'! Tell the Elder.','#f0c040')}}
/* harbor posts, buoys and the cairn on Hollow */
const BUOYS={west:{x:2,y:129},east:{x:217,y:90},south:{x:32,y:217},sw:{x:16,y:204}},CAIRN={x:99,y:11};
addStation('harbor',27.5,121.5,'Harbor post · Tidewatch');addStation('harbor',182.5,100.5,'Harbor post · Saltmere');
for(const m of WMAPS.slice(1)){const p=m.R.post,sp=m.R.spawn;addStation('harbor',m.otx+sp[0]+.5,sp[1]+.5,'Harbor post · '+m.n)}
function postModel(){const g=new T.Group();part(.14,1.6,.14,0x6a4a2a,0,.8,0,g);part(.9,.6,.08,0xc89a58,0,1.35,.06,g);part(.5,.3,.3,0x2a6ab0,.45,1.75,0,g);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
for(const s of STATIONS)if(s.kind==='harbor'&&!s.mesh){s.r=.4;s.mesh=postModel();s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}
const buoyMeshes=Object.entries(BUOYS).map(([id,b])=>{const g=new T.Group();part(.8,.7,.8,0xd83a2a,0,.35,0,g);part(.5,.6,.5,0xf4f0e8,0,.95,0,g);part(.1,.7,.1,0x3a3a3a,0,1.5,0,g);g.position.set((b.x+.5)*TM,(SEA+.6)*VS,(b.y+.5)*TM);scene.add(g);return{id,g,b}});
addStation('cairn',CAIRN.x+.5,CAIRN.y+.5,'Old cairn and rockfall');{const s=STATIONS[STATIONS.length-1];s.r=1.6;const g=new T.Group();for(let i=0;i<4;i++)part(.8-i*.15,.4,.8-i*.15,0x8a847c,0,.2+i*.4,0,g);
  for(let i=0;i<7;i++)part(.9,.7,.8,0x7a746e,Math.cos(i*.9)*1.2,.35,Math.sin(i*.9)*1.2+1.4,g);g.traverse(o=>{if(o.isMesh)o.castShadow=true});s.mesh=g;g.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(g);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const n=nodeAtTile(CAIRN.x+i,CAIRN.y+j);if(n){n.gone=1;NODEAT.delete(nkey(CAIRN.x+i,CAIRN.y+j))}}}
/* Sera's voyages (SkillQuest's own chain) */
const VOYS=[{id:'west',n:'The Western Route',needs:[],g:100,unlock:'briarwood',buoy:'west',d:'Prove you can find the western sea lane: sail your boat to the red buoy far west of Tidewatch, then report to Sera.'},
  {id:'briar',n:'Into Briarwood',needs:['west'],g:150,d:'Map the heart of Briarwood Isle: find the Elder Grove, the Whispering Ruins and Thornwater Lake, then report to Sera.',lms:['elder_grove','whispering_ruins','thornwater']},
  {id:'east',n:'Eastern Waters',needs:['briar','@reinforcedHull'],g:150,unlock:'ashfall',buoy:'east',d:'With a reinforced hull you can ride the eastern swell. Sail to the red buoy east of Saltmere, then report to Sera.'},
  {id:'pass',n:'The High Pass',needs:['west'],g:120,unlock:'ironcrest',cairn:1,d:'An old trail over the northern cliffs leads to the Ironcrest sea lane. Find the cairn north of Frosthollow and clear the rockfall (Mining 25), or bring 12 iron ore and 4 wolf pelts to Sera.'},
  {id:'isles',n:'Charting the Isles',needs:['east','pass'],g:200,d:'Discover a landmark on the Ashfall Coast and in the Ironcrest Highlands, then report to Sera.',any:['ashfall','ironcrest']},
  {id:'south',n:'The Southern Route',needs:['isles','@deepwaterSail'],g:250,unlock:'shattered',buoy:'south',d:'Only a deepwater sail survives the southern currents. Sail to the red buoy far south of Hollow Island, then report to Sera.'},
  {id:'lawless',n:'Lawless Waters',needs:['briar'],g:150,unlock:'nomans',buoy:'sw',d:"Nobody charts the south-western lane: it leads to No Man's Land. Sail to the red buoy far south-west of Hollow Island, then report to Sera."}];
const UPGRADES=[{id:'reinforcedHull',n:'Reinforced Hull',needs:'briar',c:{wood:30,ibar:6,nails:20},d:'Iron-banded planking for the eastern swell. A permanent boat upgrade.'},
  {id:'deepwaterSail',n:'Deepwater Sail',needs:'isles',c:{sbar:4,pelt:6,wood:20},d:'A heavy, steel-rigged sail for the southern currents. A permanent boat upgrade.'}];
const vy=()=>S.voy||(S.voy={});
const voyNeedsMet=v=>v.needs.every(n=>n[0]==='@'?(S.up||{})[n.slice(1)]:vy()[n]==='done');
function voyReady(v){const st=vy()[v.id+'_f']||{};if(v.buoy)return!!st.buoy;if(v.lms)return v.lms.every(id=>(S.lm||{})[id]);
  if(v.any)return v.any.every(r=>REG[r].R.lms.some(L=>(S.lm||{})[L.id]));if(v.cairn)return!!st.cleared||(cnt('iron')>=12&&cnt('pelt')>=4);return false}
function voyStart(id){const v=VOYS.find(q=>q.id===id);if(!S.boat)return say('You need a sailboat first. Captain Ida in Saltmere sells one.');if(!voyNeedsMet(v))return;vy()[id]='on';toast('Voyage started: '+v.n,'#80b0e0')}
function voyReport(id){const v=VOYS.find(q=>q.id===id);if(!voyReady(v))return;const st=vy()[id+'_f']||{};if(v.cairn&&!st.cleared){take('iron',12);take('pelt',4)}
  vy()[id]='done';S.gold+=v.g;if(v.unlock){(S.routes=S.routes||{})[v.unlock]=1;toast('New route charted: '+REG[v.unlock].n+'!','#f0c040')}toast(v.n+' complete! +'+v.g+' gold','#f0c040');sfx('lvl');save()}
function fitUpgrade(id){const u=UPGRADES.find(q=>q.id===id);if(vy()[u.needs]!=='done'||(S.up||{})[id]||!hasAll(u.c))return;takeAll(u.c);(S.up=S.up||{})[id]=1;toast('Your boat now has a '+u.n+'!','#f0c040');sfx('anvil');save()}
function seraHTML(){let h='<h4>Voyages</h4>';
  for(const v of VOYS){const st=vy()[v.id];if(st==='done'){h+='<div class="row q done"><b class="grow">✓ '+esc(v.n)+'</b></div>';continue}
    const ok=voyNeedsMet(v);h+='<div class="row'+(ok?'':' lock')+'"><div class="grow"><b>'+esc(v.n)+'</b><small>'+(ok?esc(v.d):'Opens after: '+v.needs.map(n=>n[0]==='@'?UPGRADES.find(u=>u.id===n.slice(1)).n:VOYS.find(q=>q.id===n).n).join(', '))+'</small></div>'+
      (st==='on'?'<button class="sb" data-a="vr_'+v.id+'" '+(voyReady(v)?'':'disabled')+'>Report</button>':ok?'<button class="sb" data-a="vs_'+v.id+'">Start</button>':'')+'</div>'}
  h+='<h4>Boat upgrades</h4>'+UPGRADES.map(u=>{const has=(S.up||{})[u.id],ok=vy()[u.needs]==='done';return'<div class="row'+(ok?'':' lock')+'"><div class="grow"><b>'+(has?'✓ ':'')+esc(u.n)+'</b><small>'+esc(u.d)+'</small>'+(has?'':'<div class="cost">'+cost(u.c)+'</div>')+'</div>'+(has?'':'<button class="sb" data-a="up_'+u.id+'" '+(ok&&hasAll(u.c)?'':'disabled')+'>Fit</button>')+'</div>'}).join('');
  return h}
function voyTick(){if(!sailing)return;const{tx,ty}=tilePos();for(const v of VOYS)if(vy()[v.id]==='on'&&v.buoy){const b=BUOYS[v.buoy],f=vy()[v.id+'_f']||(vy()[v.id+'_f']={});if(!f.buoy&&Math.hypot(b.x-tx,b.y-ty)<6){f.buoy=1;toast('You reached the buoy! Report to Sera in Tidewatch.','#f0c040');sfx('lvl')}}}
function clearCairn(){const v=vy();if(v.pass!=='on')return say('An old cairn. A rockfall blocks the trail north. (Sera in Tidewatch knows more.)');const f=v.pass_f||(v.pass_f={});if(f.cleared)return say('The trail is clear. Report to Sera.');
  if(lv(MIN)<25||!S.eq.pick)return say('You need Mining 25 and a pickaxe to clear the rockfall. Or bring Sera 12 iron ore and 4 wolf pelts.');f.cleared=1;addXp(MIN,250);toast('You clear the rockfall! Report to Sera.','#f0c040');swing(.6,'pick')}
/* travel between islands */
function routesHTML(){const here=curMap();let h='<p class="dim">Charted routes from this harbor. Return trips are always open.</p>';
  const row=(id,n,sub,ok)=>'<div class="row'+(ok?'':' lock')+'"><div class="grow"><b>'+esc(n)+'</b><small>'+esc(sub)+'</small></div>'+(ok?'<button class="sb" data-a="go_'+id+'">Sail</button>':'')+'</div>';
  if(here&&here.k>=0)h+=row('hollow','Hollow Island','Home: Tidewatch harbor',true);
  for(const m of WMAPS.slice(1)){if(m===here)continue;const ok=!!(S.routes||{})[m.id];h+=row(m.id,m.n,(m.R.lv?'Levels '+m.R.lv+' · ':'')+(ok?m.R.biome||'':'Not charted yet. Sera in Tidewatch charts the voyages.'),ok)}return h}
function travelTo(id){closePanel();const fade=$('#fade');fade.textContent=id==='hollow'?'Sailing home to Hollow Island…':'Sailing to '+REG[id].n+'…';fade.classList.add('show');sfx('splash');
  setTimeout(()=>{for(const m of mobs)if(!m.dun)m.gone=1;sailing=false;fishing=null;
    if(id==='hollow'){const s=STATIONS.find(q=>q.kind==='harbor');pl.x=s.x;pl.z=s.z+2;pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1}
    else{const m=REG[id],sp=m.R.spawn;pl.x=(m.otx+sp[0])*TV+1.5;pl.z=sp[1]*TV+1.5+2;pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1}
    vel.set(0,0,0);rY=pl.y;S.spawnFixed=0;wantKey='';save();setTimeout(()=>fade.classList.remove('show'),900)},700)}
/* island dungeons: Thornroot Hollow and Cinderdeep, with their bosses */
{const bw=REG.briarwood.R.res.find(r=>r.id==='briar_dun1'),af=REG.ashfall.R.res.find(r=>r.id==='ash_dun1');
  DUNS.push({id:'bwroot',n:'Thornroot Hollow',tx:REG.briarwood.otx+bw.x+4,ty:bw.y+4,gen:'cave',floors:6,W:60,H:44,floor:hs('#4e5e3a'),floor2:hs('#465632'),wall:hs('#3e4a2e'),trim:hs('#18200f'),fog:0x10180a,mobs:[['mslime',.3],['briarwolf',.6],['bat',.8],['skel',1]],boss:'thornheart',leg:null,hpm:2.2},
    {id:'aflava',n:'Cinderdeep',tx:REG.ashfall.otx+af.x+4,ty:af.y+4,gen:'cave',floors:6,W:60,H:44,floor:hs('#4a3430'),floor2:hs('#42302c'),wall:hs('#3a2a26'),trim:hs('#140c0a'),fog:0x1a0c08,mobs:[['cinderbeetle',.3],['eskel',.55],['tslime',.8],['bat',.9],['scorp',1]],boss:'emberlord',leg:null,hpm:1.8});
  for(const k of[DUNS.length-2,DUNS.length-1]){const D=DUNS[k];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const n=nodeAtTile(D.tx+i,D.ty+j);if(n){n.gone=1;NODEAT.delete(nkey(D.tx+i,D.ty+j))}}
    addStation('entrance',D.tx+.5,D.ty+.5,D.n);const s=STATIONS[STATIONS.length-1];s.dun=k;s.r=1.4;s.mesh=entranceModel(k===DUNS.length-1?1:0);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}}
Object.assign(DBOSS,{thornheart:'thornheart',emberlord:'emberlord'});
Object.assign(VTOWN,{briarwood:'Thornbrook',ashfall:'Emberwatch'});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!$('#pn').contains(b))return;const a=b.dataset.a;
  if(a.startsWith('vs_'))voyStart(a.slice(3));else if(a.startsWith('vr_'))voyReport(a.slice(3));else if(a.startsWith('up_'))fitUpgrade(a.slice(3));else if(a.startsWith('go_')){travelTo(a.slice(3));return}else return;renderPanel()});

/* lava on the Ashfall Coast burns */
let lavaT=0;function lavaTick(dt){if(S.dun||dead)return;const{tx,ty}=tilePos();if(tAt(Math.floor(tx),Math.floor(ty))===9&&pl.y<=groundV(Math.floor(pl.x),Math.floor(pl.z))+1.5){lavaT+=dt;if(lavaT>.8){lavaT=0;hurtPlayer(1,'lava');say('The lava burns!')}}else lavaT=0}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a^="pk_"]');if(!b||!$('#pn').contains(b))return;const[,sk,l,c]=b.dataset.a.split('_');pickPerk(+sk,+l,c);renderPanel()});

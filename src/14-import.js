/* ===== 14 import: read a SkillQuest player record (format: project doc skillquest-3d-import-format.md) ===== */
/* Nothing a player owns is ever dropped: items this build doesn't know yet, and every field it can't use yet, are kept in S.keep. */
const SIDEKEYS=['frosthollow','dusthaven','tidewatch','briarwood','ashfall'];
function importRecord(r){if(!r||r.v!==1)throw new Error('Not a SkillQuest record (v:1 expected)');
  const keep={items:{},worn:{},fields:{}},put=(k,n)=>{if(!(n>0))return;if(regKey(k))S.inv[k]=(S.inv[k]||0)+n;else keep.items[k]=(keep.items[k]||0)+n};
  S.name=String(r.name||'Adventurer').slice(0,12);S.gold=Math.max(0,Math.floor(r.gold||0));
  S.xp=SKN.map(n=>Math.max(0,Math.floor((r.skills||{})[n]||0)));
  S.inv={};S.eq={};for(const[k,n]of Object.entries(r.bag||{}))put(k,n);
  /* worn gear (export slots: main, off, helm, body, legs, axe, pick, rod, pet, ring, neck): every piece 3D has is worn, upgraded ones (+1 to +3) as
     their 'u<L>_' copy, with the durability they had; pets aren't in 3D yet and stay kept */
  S.dur={};for(const[slot,w]of Object.entries(r.worn||{})){if(!w||!w.k)continue;const k=w.up>=1&&w.up<=3?'u'+(w.up|0)+'_'+w.k:w.k;const e=regKey(k)&&IT[k].eq;
    if(e&&w.dur!=null&&maxD(k)&&w.dur<=0)put('w0_'+k,1);else if(e){if(!S.eq[e.slot]){S.eq[e.slot]=k;const mx=maxD(k);if(w.dur!=null&&mx&&w.dur<mx)S.dur[e.slot]=Math.max(0,w.dur|0)}else put(k,1)}else keep.worn[slot]=w}
  for(const c of r.chests||[])for(const[k,n]of Object.entries(c.items||{}))put(k,n);
  /* homes aren't rebuilt (Jace, 4 Dec): everything in them comes back to the bag */
  for(const[k,n]of Object.entries(homeItems(r)))put(k,n);S.homesBack=1;
  /* a tool slot left empty because the worn piece isn't in 3D yet gets the best one 3D knows from the bag (the worn piece stays kept) */
  for(const slot of['axe','pick','main']){if(S.eq[slot])continue;let best=null;for(const k in S.inv){const e=IT[k]&&!IT[k].used&&IT[k].eq;if(e&&e.slot===slot&&S.inv[k]>0&&(!best||(e.tier|0)>(IT[best].eq.tier|0)))best=k}
    if(best){S.eq[slot]=best;if(!--S.inv[best])delete S.inv[best]}}
  /* quests by name, so the 3D quest order doesn't matter */
  const q=r.quests||{},done=new Set(q.done||[]);
  /* the quest the player is on in 2D; else the first one not done. 2D skipped Opening Moves (chess) for saves older than chess, so it
     only counts as not done if no later quest is done */
  const later=x=>QUESTS.slice(QUESTS.indexOf(x)+1).some(y=>done.has(y.n));let i=q.cur&&q.cur.n?QUESTS.findIndex(x=>x.n===q.cur.n):-1;
  if(i<0)i=QUESTS.findIndex(x=>!done.has(x.n)&&!(x.type==='chess'&&later(x)));if(i<0)i=QUESTS.length;
  S.q={i,acc:!!(q.cur&&q.cur.n===(QUESTS[i]||{}).n&&q.cur.on),prog:q.cur&&q.cur.n===(QUESTS[i]||{}).n?q.cur.k|0:0,night:0};
  if(r.side)keep.fields.side=r.side;
  S.side={};for(const t of SIDEKEYS){const s=(r.side||{})[t];if(s)S.side[t]={i:s.done?VSIDE[t].length:s.i|0,on:!!s.on&&!s.done,prog:s.k|0};if(s&&Array.isArray(s.seen)&&S.side[t].on)S.side[t].seen=s.seen.filter(x=>typeof x==='string').slice(0,10)}
  /* boat, routes and upgrades */
  if(r.travel){S.boat=r.travel.boat?1:0;S.routes={};for(const id of r.travel.islands||[])if(REG[id])S.routes[id]=1;S.up={};for(const u of r.travel.upgrades||[])S.up[u]=1;S.voy={};for(const[k,v]of Object.entries(r.travel.voyages||{}))S.voy[k]=v===99||v==='done'?'done':v?'on':undefined}
  /* perks: the export gives {bySkill:{"<skill name>":{level:'a'|'b'|'c'}}, wcv, mnv}; trees from before Woodcutting v2 / Mining v1 are given back to pick again, as in 2D */
  S.perks={};{const pk=r.perks||{},by=pk.bySkill||{};for(const n in by){const i=SKN.indexOf(n);if(i<0)continue;if(i===WC&&!(+pk.wcv>=2))continue;if(i===MIN&&!(+pk.mnv>=1))continue;S.perks[i]=Object.assign({},by[n])}
    for(const k in pk)if(/^\d+$/.test(k)&&!S.perks[k])S.perks[k]=Object.assign({},pk[k])}
  /* the character's look is the 2D save's own `ch` */
  if(r.look&&r.look.sk!=null)S.look=fixCh(r.look);
  S.cos=cosFrom(r.cosmetics,r.badges);S.dc=dcFrom(r.cards);
  /* chess record and world boss kills (2D records.chess, records.wbk/wbc) */
  {const R=r.records||{},c=R.chess||{};S.chess={w:c.w|0,l:c.l|0,d:c.d|0,rz:c.rz|0,om:c.om|0};S.wb={s:-1,d:0,k:R.wbk|0,c:(Array.isArray(R.wbc)?R.wbc:[]).map(Number).filter(n=>n>0).slice(-20)}}
  S.dvr=((r.progress||{}).deepVeins|0)&15;{const cq=(r.extra||{}).cq;S.cq=cq&&typeof cq==='object'?Object.assign({},cq):{}}/* Dev Suite quests (2D `extra.cq`) *//* Deep Vein mines reached (2D `dvr`) */
  /* the Elder Tree's quest (2D progress.woodcutter = save `elt`) */
  {const w=(r.progress||{}).woodcutter;S.elt=w&&typeof w==='object'?{st:Math.max(0,Math.min(2,w.st|0)),lg:(w.lg|0)&63,wr:(w.wr|0)&7,br:(w.br|0)&7}:{st:0,lg:0,wr:0,br:0}}
  S.kills=r.kills|0;if(q.qp!=null||q.hold!=null)keep.fields.questExtra={qp:q.qp,hold:q.hold};
  for(const f of['perks','cosmetics','homes','builds','badges','roles','guild','account','progress','pending','ach','records','cards','settings','extra','homes2'])if(r[f]!=null)keep.fields[f]=r[f];
  S.keep=keep;S.imported={uid:r.uid||null,at:Date.now()};S.pos=null;S.spawnFixed=0;return importSummary()}
function importSummary(){const k=S.keep||{items:{}},ni=Object.values(S.inv).reduce((a,b)=>a+b,0)+Object.keys(S.eq).length,nk=Object.values(k.items||{}).reduce((a,b)=>a+b,0);
  return{name:S.name,gold:S.gold,total:totalLv(),items:ni,keptItems:nk,keptWorn:Object.keys(k.worn||{}).length,keptFields:Object.keys(k.fields||{}),quest:(QUESTS[S.q.i]||{n:'(all done)'}).n}}
/* A save from an earlier build may still be keeping things this build can use: move them out of Kept, into the slot they were worn in
   (if it's empty) or the bag. Runs on every load, so each new round of features gives players their things back on its own. */
function reclaimKept(){const K=S.keep;if(!K)return 0;let n=0;S.dur=S.dur||{};
  if(!S.homesBack&&K.fields&&(K.fields.homes||K.fields.builds)){S.homesBack=1;K.items=K.items||{};for(const[k,c]of Object.entries(homeItems({homes:K.fields.homes,builds:K.fields.builds}))){K.items[k]=(K.items[k]|0)+c}}
  if(!S.dc&&K.fields&&K.fields.cards){S.dc=dcFrom(K.fields.cards);n++}
  if(!S.cos&&K.fields&&K.fields.cosmetics){S.cos=cosFrom(K.fields.cosmetics,K.fields.badges);n+=S.cos.capes.length+S.cos.dyes.length+(S.cos.fire?1:0)}
  for(const[k,c]of Object.entries(K.items||{})){if(!(c>0)||!regKey(k))continue;S.inv[k]=(S.inv[k]||0)+c;delete K.items[k];n+=c}
  for(const[slot,w]of Object.entries(K.worn||{})){if(!w||!w.k)continue;const k=w.up>=1&&w.up<=3?'u'+(w.up|0)+'_'+w.k:w.k;if(!regKey(k))continue;const e=IT[k].eq;delete K.worn[slot];n++;
    const mx=maxD(k);if(w.dur!=null&&mx&&w.dur<=0){give('w0_'+k);continue}
    if(e&&!S.eq[e.slot]){S.eq[e.slot]=k;if(w.dur!=null&&mx&&w.dur<mx)S.dur[e.slot]=Math.max(0,w.dur|0)}else give(w.dur!=null&&mx&&w.dur<mx?'w'+(w.dur|0)+'_'+k:k)}
  if(n){bagDirty=true;setTimeout(()=>{try{updateLook();toast(n.toLocaleString()+' kept item'+(n>1?'s are':' is')+' now in your bag or worn.','#5DA84A')}catch(e){}},1500)}return n}
/* Everything a player's homes and outdoor builds hold, as items (Jace, 4 Dec: "players can just get the contents of their houses back").
   Chests inside a home are in the export's own chest list and are handled there; this adds the rest:
   - each home itself (a house, or a castle), and every piece of furniture placed in it (with anything stored in it);
   - its yard: the pieces and pets placed there, and the contents of yard chests (these aren't in the chest list);
   - what was growing in the yard comes back as the seed that was planted;
   - pieces built outside homes (builds), with the contents of chests among them. */
function homeItems(r){const o={},add=(k,n=1)=>{if(k&&typeof k==='string'&&n>0)o[k]=(o[k]|0)+n},addAll=c=>{if(c&&typeof c==='object')for(const[k,n]of Object.entries(c))add(k,n|0)};
  for(const h of Array.isArray(r.homes)?r.homes:[]){if(!h)continue;add(h.castle?'castle':'house');
    for(const f of h.furniture||[]){if(!f)continue;add(f.k);addAll(f.items)}
    const y=h.yard||{};for(const e of y.f||[]){if(!Array.isArray(e))continue;add(e[1]);addAll(e[2])}
    for(const e of y.p||[]){if(!Array.isArray(e)||!e[1])continue;const c=CROPS[e[1]];add(c?c.seed:e[1]+'seed')}}
  const b=r.builds||{};for(const area in b){if(!Array.isArray(b[area]))continue;for(const e of b[area]){if(!Array.isArray(e))continue;add(e[2]);addAll(e[3])}}
  return o}

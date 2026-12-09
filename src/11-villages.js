/* ===== 11 villages: townsfolk talk (SkillQuest's own lines), daily requests and the village quest lines ===== */
const VLINES=SIDEDATA.lines,VSIDE=SIDEDATA.side;
const VTOWN={frosthollow:'Frosthollow',dusthaven:'Dusthaven',tidewatch:'Tidewatch'};
const hasTool=k=>Object.values(S.eq).includes(k)||cnt(k)>0;
const JOBS={
  bea:[['berry',6,12,FOR,8],['wheat',3,6,FARM,20,()=>hasTool('eq_hoe')],['carrot',3,5,FARM,30,()=>lv(FARM)>=5],['pumpkin',2,3,FARM,60,()=>lv(FARM)>=15]],
  finn:[['wood',10,20,WC,6],['stone',8,15,MIN,8,()=>!!S.eq.pick],['cooked',2,4,COOK,20]],
  marina:[['berry',5,8,FOR,8],['shrimp',4,8,FISH,12,()=>hasTool('eq_rod')],['trout',3,5,FISH,30,()=>lv(FISH)>=10],['salmon',2,4,FISH,50,()=>lv(FISH)>=20]],
  tom:[['cooked',2,4,COOK,20],['cshrimp',3,6,COOK,18,()=>hasTool('eq_rod')],['ctrout',2,4,COOK,35,()=>lv(COOK)>=10&&lv(FISH)>=10]],
  pip:[['berry',5,10,FOR,8],['bone',2,4,ATK,25,()=>cnt('bone')>0||lv(ATK)>=10],['pelt',1,2,ATK,40,()=>cnt('pelt')>0||lv(ATK)>=15],['bowl',2,3,CRAFT,20]],
  nell:[['wood',15,25,WC,6],['brick',2,4,CRAFT,30,()=>lv(CRAFT)>=5],['nails',3,5,CRAFT,40,()=>lv(CRAFT)>=15]],
  ida:[['wood',12,20,WC,6],['ibar',2,4,SMITH,30,()=>cnt('ibar')>0||lv(SMITH)>=5],['nails',2,4,CRAFT,40,()=>lv(CRAFT)>=15],['lantern',1,1,CRAFT,120,()=>lv(CRAFT)>=20]],
  hermit:[['berry',8,14,FOR,8]],elowen:[['cooked',3,3,COOK,20]],bram:[['wood',10,10,WC,6]],nessa:[['stone',5,5,MIN,8]],pipkin:[['berry',5,5,FOR,8]],torren:[['pelt',3,3,ATK,40]],
  zahra:[['berry',5,5,FOR,8]],kellan:[['ibar',3,3,SMITH,30]],mira:[['bread',3,3,COOK,40]],doran:[['stone',10,10,MIN,8]],tavi:[['iron',5,5,MIN,20]],
  corin:[['shrimp',5,5,FISH,12]],luma:[['ctrout',3,3,COOK,35]],fen:[['wood',5,5,WC,6]],ollo:[['lantern',3,3,CRAFT,120]],sera:[['trout',3,3,FISH,30]]};
const vh=(a,b)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0};
function jobFor(id){const pool=(JOBS[id]||[]).filter(j=>!j[5]||j[5]());if(!pool.length)return null;const d=S.day,n=[...id].reduce((s,c)=>s+c.charCodeAt(0),0),j=pool[vh(d,n)%pool.length],amt=j[1]+(vh(n,d)%(j[2]-j[1]+1));
  return{k:j[0],amt,s:j[3],xp:j[4]*amt,g:Math.round(amt*(IT[j[0]]?IT[j[0]].v:2)*1.8)+10,done:(S.jobs||{})[id]===d}}
function doJob(id){const j=jobFor(id);if(!j||j.done)return;if(cnt(j.k)<j.amt)return say('You need '+j.amt+' '+nm(j.k).toLowerCase()+'.');
  take(j.k,j.amt);(S.jobs=S.jobs||{})[id]=S.day;S.gold+=j.g;addXp(j.s,j.xp);toast('Request done! +'+j.g+' gold','#f0c040');sfx('buy');questEvent('jobs',1)}
/* village quest lines */
const vState=t=>(S.side=S.side||{})[t]||(S.side[t]={i:0,on:false,prog:0});
const vQuest=t=>VSIDE[t][vState(t).i];
function giverTown(id){for(const t in VSIDE){const q=vQuest(t);if(q&&q.giver===id)return t}return null}
const DBOSS={frostfang:'alpha',scorpion:'matri',tidekeeper:'tidek'};
function sideEvent(type,what){for(const t in VSIDE){const st=vState(t),q=vQuest(t);if(!q||!st.on)continue;
  if(q.type==='kill'&&type==='kill'&&(q.item===what||(q.item==='skel'&&what==='dskel')))st.prog=Math.min(q.amt,st.prog+1);
  if(q.type==='dungeonboss'&&type==='boss'&&DBOSS[q.item]===what)st.prog=1}}
const vProg=t=>{const q=vQuest(t),st=vState(t);if(!q)return[1,1];return q.type==='give'?[Math.min(cnt(q.item),q.amt),q.amt]:[st.prog,q.amt]};
function vAccept(t){const q=vQuest(t),st=vState(t);if(q.req&&lv(q.req[0])<q.req[1])return say('You need '+SKN[q.req[0]]+' '+q.req[1]+' first.');st.on=true;st.prog=0;toast('New village quest: '+q.n,'#c8a060')}
function vTurnIn(t){const q=vQuest(t),st=vState(t),[a,b]=vProg(t);if(a<b)return;if(q.type==='give')take(q.item,q.amt);S.gold+=q.r.g;if(q.r.xp)addXp(q.r.xp[0],q.r.xp[1]);
  toast(q.n+' complete! +'+q.r.g+' gold','#f0c040');sfx('lvl');st.i++;st.on=false;st.prog=0;if(st.i>=VSIDE[t].length)toast(VTOWN[t]+"'s quest line is complete!",'#f0c040');save()}
/* the talk window for townsfolk */
function lineFor(id){const L=VLINES[id];if(!L)return(LINES[id]||['Hello there!'])[0];const ph=S.time%DAYLEN,set=ph<DAYLIGHT*.3?L.m:ph<DAYLIGHT*.85?L.d:L.e;let all=(set||[]).concat(Math.random()<.3?L.x||[]:[]);if(!all.length)all=[].concat(L.m||[],L.d||[],L.e||[],L.x||[]);return all[Math.floor(Math.random()*all.length)]||'Hello!'}
function folkHTML(n){const id=n.id||n.k;let h='<div class="talk"><p>“'+esc(n.line)+'”</p></div>';
  const t=giverTown(id);if(t){const q=vQuest(t),st=vState(t),[a,b]=vProg(t);
    h+='<h4>'+VTOWN[t]+' quest: '+esc(q.n)+'</h4><p class="dim">'+esc(st.on?q.d:q.start)+(q.note?' ('+esc(q.note)+')':'')+'</p>'+
      (st.on?'<div class="row"><span class="grow">Progress: '+a+' / '+b+' · Reward '+q.r.g+' gold'+(q.r.xp?' + '+q.r.xp[1]+' '+SKN[q.r.xp[0]]+' XP':'')+'</span><button class="sb" data-a="vt_'+t+'" '+(a>=b?'':'disabled')+'>Hand in</button></div>'
        :'<div class="row"><span class="grow">'+(q.req?'Needs '+SKN[q.req[0]]+' '+q.req[1]+'. ':'')+'Reward '+q.r.g+' gold</span><button class="sb" data-a="va_'+t+'">Accept</button></div>')}
  const j=jobFor(id);if(j)h+='<h4>Today\'s request</h4><div class="row"><img class="ic" src="'+icon(j.k)+'"><span class="grow">'+(j.done?'Thanks again! Come back tomorrow.':'Could you bring me '+j.amt+' '+esc(nm(j.k).toLowerCase())+'? You have '+cnt(j.k)+'.<small>Reward '+j.g+' gold + '+j.xp+' '+SKN[j.s]+' XP</small>')+'</span>'+(j.done?'':'<button class="sb" data-a="jb_'+id+'" '+(cnt(j.k)>=j.amt?'':'disabled')+'>Hand in</button>')+'</div>';
  if(id==='sera')h+=seraHTML();
  if(id==='ida')h+=S.boat?'<p class="dim">Your sailboat is ready whenever you are. Face open water and press SAIL (or G).</p>':'<h4>Sailboat</h4><div class="row"><span class="grow">“Want to see the open sea? I\'ve a little sailboat for sale.”<small>Face open water and press SAIL (or G) to set sail.</small></span><button class="sb" data-a="boat" '+(S.gold>=BOAT_PRICE?'':'disabled')+'>'+BOAT_PRICE+'g</button></div>';
  const shopK=n.sc&&SHOPS[n.sc]?n.sc:SHOPS[n.k]?n.k:null;if(shopK)h+='<button class="sb wide primary" data-a="op_'+shopK+'">Shop: '+esc(SHOPS[shopK].n)+'</button>';
  return h}
function openFolk(n){sfx('talk');n.line=lineFor(n.id||n.k);openPanel('folk',n)}
const isFolk=n=>{const id=n.id||n.k;return!!(VLINES[id]||JOBS[id]||giverTown(id))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||pnOpen!=='folk')return;const a=b.dataset.a,n=pnArg;
  if(a.startsWith('va_'))vAccept(a.slice(3));else if(a.startsWith('vt_'))vTurnIn(a.slice(3));else if(a.startsWith('jb_'))doJob(a.slice(3));
  else if(a==='boat'){if(S.gold>=BOAT_PRICE&&!S.boat){S.gold-=BOAT_PRICE;S.boat=1;sfx('lvl');toast('You bought a sailboat!','#f0c040');save()}}
  else if(a.startsWith('op_')){openShop(a.slice(3),n);return}else return;renderPanel()});
/* markers over heads: gold = village quest to start or hand in, white = today's request */
const MKGOLD=new T.MeshBasicMaterial({color:0xffd040}),MKWHITE=new T.MeshBasicMaterial({color:0xfff6e0});
for(const n of MAP.NPC){if(!n.R||n.k==='elder')continue;const g=new T.Group();part(.1,.32,.1,0,0,.2,0,g,MKGOLD);part(.1,.1,.1,0,0,-.05,0,g,MKGOLD);g.position.y=2.05;g.visible=false;n.R.root.add(g);n.mark=g}
function updateMarks(){for(const n of MAP.NPC){if(!n.mark||!n.R.root.visible)continue;const id=n.id||n.k,t=giverTown(id);let m=null;
  if(t){const st=vState(t),[a,b]=vProg(t);if(!st.on||a>=b)m=MKGOLD}
  if(!m){const j=jobFor(id);if(j&&!j.done&&cnt(j.k)>=j.amt)m=MKWHITE}
  n.mark.visible=!!m;if(m)n.mark.children.forEach(c=>c.material=m)}}

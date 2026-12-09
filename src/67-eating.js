/* 67. Eating, Gluttony, feeding fires, XP for bonus items, DEPOSIT BAG (2D sections 188, 228, 252 and 155; the 3D audit, 8 Dec).
   EAT (E): a food pinned with ★ EAT FIRST (S.eatp, imported from 2D's settings.eatp) goes first. Otherwise, when hurt, the smallest
     food that heals what's missing (else the biggest); at full health the food that heals least (saving the good ones). Potions and
     buff meals are left for the bag; raw meat only when nothing else is there. Full health and food 95+ with nothing pinned: "You're full."
   GLUTTONY (Cooking 99): you eat on your own at half health or less; Options has an on/off button (localStorage sq3d_glut).
   CAMPFIRES (F): a log pinned with 🔥 BURN FIRST (S.firep, 2D's settings.firep) is the one a new fire is built from. Next to one of
     your own lit fires, F opens a picker: feed it one log (2D's +seconds and XP per log, up to 30 minutes of burn) or build another.
     A fire fed a better log burns in that log's colours (oak gold, willow blue, maple crimson, yew green).
   BONUS ITEMS give XP: an extra or doubled harvest gives the XP of the harvest per item; a bonus item when making things gives its
     XP per unit (2D's 252, with Kevin's Nov 28 fixes: per unit, not per batch).
   DEPOSIT BAG: one button on a chest puts your whole bag in (your cards and binder stay with you, as 2D's Nov 21 fix). */
const FEEDT={wood:[13,30],oaklog:[45,45],willowlog:[75,55],maplelog:[110,65],yewlog:[165,80]};// 2D 228's pl (XP) and fs (seconds)
const LOGPAL={oaklog:[0xb86a10,0xf8c838,0xfff070],willowlog:[0x3a8ad8,0x78c0f0,0xd0f0ff],maplelog:[0xa81428,0xe03038,0xff8070],yewlog:[0x2fa850,0x58d070,0xc8f8a0]};
const logTier=k=>Math.max(0,LOGFM.findIndex(r=>r[0]===k));
/* ---------- the food picker ---------- */
function eatPick(){const have=Object.keys(FOODV).filter(k=>cnt(k)>0&&!POTS[k]&&k!=='pot_heal');if(!have.length)return null;
  if(S.eatp&&have.includes(S.eatp))return S.eatp;
  const buff=k=>!!FOODBUFF[k];let L=have.filter(k=>!buff(k)&&k!=='meat');if(!L.length)L=have.filter(k=>!buff(k));if(!L.length)return null;
  const F=k=>FOODV[k],val=k=>(IT[k]&&IT[k].v)|0,miss=maxHp()-S.hp;
  if(miss>0){const H=L.filter(k=>F(k).heal>0);if(H.length){const fit=H.filter(k=>F(k).heal>=miss).sort((a,b)=>F(a).heal-F(b).heal||val(a)-val(b));return fit[0]||H.sort((a,b)=>F(b).heal-F(a).heal||val(a)-val(b))[0]}}
  return L.slice().sort((a,b)=>F(a).heal-F(b).heal||Math.abs(100-S.food-F(a).hun)-Math.abs(100-S.food-F(b).hun)||val(a)-val(b))[0]}
{const _eb=eatBest;eatBest=function(){if(dead)return;const k=eatPick();
  if(!k){if(Object.keys(FOODV).some(q=>cnt(q)>0)||Object.keys(POTS).some(q=>cnt(q)>0))return say('Use potions and special meals from your Bag.');return _eb.apply(this,arguments)}
  if(!S.eatp&&S.hp>=maxHp()&&S.food>=95){say('You\'re full.');sfx('swing');return}
  return eat(k)}}
/* ---------- Gluttony ---------- */
let GLUT=true,GLUTT=0,GLUTTOLD=false;try{GLUT=localStorage.getItem('sq3d_glut')!=='0'}catch(e){}
const hasGlut=()=>lv(COOK)>=99;
setInterval(()=>{try{GLUTT-=.4;if(GLUTT>0||!GLUT||!hasGlut()||dead||!S||S.hp>maxHp()/2||pnOpen)return;const k=eatPick();if(!k)return;
  if(typeof EATCD!=='undefined'&&EATCD>0)return;const n0=cnt(k);GLUTT=1;eat(k);if(cnt(k)<n0)floatText('Gluttony!','#f8b048')}catch(e){}},400);
{const _ax=addXp;addXp=function(i,x){const b=lv(i);const r=_ax.apply(this,arguments);try{if(i===COOK&&b<99&&lv(COOK)>=99&&!GLUTTOLD){GLUTTOLD=true;toast('Cooking 99: you unlocked GLUTTONY! You eat on your own when you\'re down to half health (Options to turn it off).','#f8b048')}}catch(e){}return r}}
/* ---------- EAT FIRST and BURN FIRST pins, in the item screen ---------- */
{const _ii=itemInfo;itemInfo=function(q){let h=_ii.apply(this,arguments);try{
  if(FOODV[q]&&!POTS[q]&&q!=='pot_heal')h+='<button class="sb wide" data-pin="eat_'+q+'" style="margin-top:6px">'+(S.eatp===q?'★ Eating this first (unpin)':'★ EAT FIRST')+'</button>';
  if(FEEDT[q])h+='<button class="sb wide" data-pin="fire_'+q+'" style="margin-top:6px">'+(S.firep===q?'🔥 Burning this first (unpin)':'🔥 BURN FIRST (campfires)')+'</button>'}catch(e){}return h}}
/* ---------- campfires: pinned log, feeding, log colours ---------- */
function myFire(){let best=null,bd=6;for(const f of fires){if(!f.mine||!(f.life>0))continue;const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(d<bd){bd=d;best=f}}return best}
function fireTint(f){const P0=LOGPAL[f.log];if(!P0||!f.flames)return;f.flames.forEach((m,i)=>{m.material=m.material.clone();m.material.color.setHex(P0[[1,2,0][i]])})}
{const _fm=fireMesh;fireMesh=function(f){const g=_fm.apply(this,arguments);try{fireTint(f)}catch(e){}return g}}
const fmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let FIREBUILD=0;
{const _lf=lightFire;lightFire=function(){if(dead)return;
  if(!FIREBUILD&&myFire()&&LOGFM.some(([k,l])=>cnt(k)>0&&lv(FM)>=l))return openPanel('firepick');
  const pin=S.firep,i=LOGFM.findIndex(r=>r[0]===pin),need=P(FM,'fi_kindle')?2:3;
  if(i<0||cnt(pin)<need||lv(FM)<LOGFM[i][1])return _lf.apply(this,arguments);
  const row=LOGFM.splice(i,1)[0];LOGFM.push(row);try{return _lf.apply(this,arguments)}finally{const j=LOGFM.indexOf(row);LOGFM.splice(j,1);LOGFM.splice(i,0,row)}}}
function feedFire(k){const f=myFire();if(!f)return say('Stand next to your campfire to feed it.');if(!cnt(k)||!FEEDT[k])return;const r=LOGFM.find(q=>q[0]===k);if(r&&lv(FM)<r[1])return say('Your Firemaking level is too low for those logs.');
  if(f.life>=1799)return say('The fire is burning as long as it can (30 minutes).');
  const[xp,s]=FEEDT[k];take(k,1);f.life=Math.min(1800,f.life+s);f.max=Math.max(f.max||0,f.life);addXp(FM,xp);sfx('fire');
  if(logTier(k)>logTier(f.log)){f.log=k;fireTint(f)}say('You feed the fire: +'+s+'s ('+fmss(f.life)+' left).')}
function firePickHTML(){const f=myFire();if(!f)return'<p class="dim">Stand next to one of your campfires.</p>';const need=P(FM,'fi_kindle')?2:3;
  let h='<p class="dim">Your campfire has '+fmss(f.life)+' left (it burns 30:00 at most).</p><h4>Feed it one log</h4>';
  for(const[k,l]of LOGFM){if(!cnt(k))continue;const[xp,s]=FEEDT[k],ok=lv(FM)>=l;h+='<div class="row"><img class="ic" src="'+icon(k)+'"><div class="grow"><b>'+esc(nm(k))+' ×'+cnt(k)+'</b><small>+'+s+' seconds · +'+xp+' XP'+(ok?'':' · Firemaking '+l)+'</small></div><button class="sb" data-feed="'+k+'"'+(ok?'':' disabled')+'>Feed</button></div>'}
  const can=LOGFM.some(([k,l])=>cnt(k)>=need&&lv(FM)>=l)&&cnt('stone');
  return h+'<button class="sb wide" data-feed="__new"'+(can?'':' disabled')+' style="margin-top:10px">Build a new campfire</button>'+(can?'':'<p class="dim">A new campfire needs '+need+' logs and 1 stone.</p>')}
/* ---------- XP for bonus items ---------- */
let BONUS=0;const LASTXP={};
{const _ax=addXp;addXp=function(i,x){if(x>0&&!BONUS)LASTXP[i]={x,t:performance.now()};return _ax.apply(this,arguments)}}
const bonusXp=(sk,xp)=>{xp=Math.round(xp);if(xp<1)return;BONUS++;try{addXp(sk,xp)}finally{BONUS--}};
{const _g=gBoost;gBoost=function(sk,gains){const keys=Object.keys(gains||{}).filter(k=>gains[k]>0),b0=keys.map(k=>cnt(k));const out=_g.apply(this,arguments);
  try{const extra=keys.reduce((s,k,j)=>s+Math.max(0,cnt(k)-b0[j]),0),base=keys.reduce((s,k)=>s+gains[k],0),L=LASTXP[sk];if(extra>0&&base>0&&L&&performance.now()-L.t<1500)bonusXp(sk,L.x*extra/base)}catch(e){}return out}}
{const _p=prodBoost;prodBoost=function(sk,o){const k=o&&o.out,b0=k?cnt(k):0;const out=_p.apply(this,arguments);
  try{const L=LASTXP[sk];if(k&&o.n>0&&L&&performance.now()-L.t<1500){const extra=cnt(k)-b0;if(extra>0)bonusXp(sk,L.x/o.n/(o.q||1)*extra)}}catch(e){}return out}}
/* ---------- panels and buttons ---------- */
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='firepick'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Campfire';$('#pbody').innerHTML=firePickHTML();return}
  const r=_rp.apply(this,arguments);try{
  if(pnOpen==='opts'&&hasGlut()){const b=$('#pbody');if(b&&!b.querySelector('[data-glut]'))b.insertAdjacentHTML('afterbegin','<button class="sb wide" data-glut="1" style="margin:0 0 8px">Gluttony (auto-eat): '+(GLUT?'ON':'OFF')+'</button>')}
  if(pnOpen==='hchest'){const b=$('#pbody'),h=b&&[...b.querySelectorAll('h4')].find(x=>x.textContent==='Your bag');if(h&&!b.querySelector('[data-hdep]')&&b.querySelector('[data-hc^="i_"]')){h.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';h.insertAdjacentHTML('beforeend','<button class="sb" data-hdep="1" style="width:auto;margin:0;padding:6px 12px">DEPOSIT BAG</button>')}}}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pin],[data-feed],[data-glut],[data-hdep]');if(!t)return;e.stopPropagation();
  if(t.dataset.pin){const[a,k]=[t.dataset.pin.slice(0,t.dataset.pin.indexOf('_')),t.dataset.pin.slice(t.dataset.pin.indexOf('_')+1)],f=a==='eat'?'eatp':'firep';
    S[f]=S[f]===k?'':k;say(S[f]?(a==='eat'?'EAT FIRST: ':'BURN FIRST: ')+nm(k)+'.':'Unpinned.');sfx('pick')}
  else if(t.dataset.feed){const k=t.dataset.feed;if(k==='__new'){closePanel();FIREBUILD=1;try{lightFire()}finally{FIREBUILD=0}return}feedFire(k)}
  else if(t.dataset.glut){GLUT=!GLUT;try{localStorage.setItem('sq3d_glut',GLUT?'1':'0')}catch(e2){}sfx('pick')}
  else if(t.dataset.hdep){const e2=hRoomData()&&hRoomData()[pnArg];if(!e2)return;const C=e2[1]=e2[1]||{};let n=0;
    for(const q of Object.keys(S.inv)){if(!IT[q]||!cnt(q)||Object.values(S.eq).includes(q)||isCardKey(q)||q==='dc_binder')continue;n+=cnt(q);C[q]=(C[q]|0)+cnt(q);take(q,cnt(q))}
    if(!n)say('Your bag is empty.');else{say('Put '+n.toLocaleString()+' item'+(n===1?'':'s')+' from your bag into the chest.');sfx('pick')}}
  try{save()}catch(e3){}renderPanel()},true);
{const _ld=typeof onLoaded==='function'?onLoaded:null;GLUTTOLD=false;setTimeout(()=>{try{GLUTTOLD=hasGlut()}catch(e){}},3000)}
if(window.SQ3D_TEST)window.__sqeat={cd0(){EATCD=0},lightFire:()=>lightFire(),closePanel:()=>closePanel(),gBoost:(a,b)=>gBoost(a,b),prodBoost:(a,b)=>prodBoost(a,b),addXp:(a,b)=>addXp(a,b),get JOB(){return JOB},get pnOpen(){return pnOpen},eatPick,feedFire,myFire,get fires(){return fires},get LASTXP(){return LASTXP}};

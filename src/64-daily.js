/* 64. Daily challenges (2D 125) and skill tomes (2D 107); the 3D audit, 8 Dec.
   DAILY CHALLENGES: three small tasks every real day (the device's date, new ones at midnight), picked by 2D's rule from what your
   character can already do: the day shuffles the pool the same way for everyone, the amounts grow with your level. Finishing one pays
   gold and XP in that skill; finishing all three keeps your streak (days in a row) and pays 100 gold a streak day, up to 700. Counting
   is 2D's: items arriving in a moment the matching skill gained XP (buying doesn't count), fires by Firemaking XP, monsters by kills.
   They're at the top of the quest log. Saved as S.daily = {d: 'YYYY-MM-DD', q: [{t, n, p, c}], s: streak, l: last full day}.
   (2D's export leaves the daily streak out on purpose, so imported players start a new one.)
   SKILL TOMES: an xpb_<skill>_<xp> item (from SkillQuest, or /give) is "Fishing tome (1,000 XP)"; Bag > READ gives that XP. */
const DLY=(()=>{const T={wc:{s:WC,w:n=>'Chop '+n+' logs',a:[20,35],x:8,g:6},mine:{s:MIN,w:n=>'Mine '+n+' ore or stone',a:[15,30],x:9,g:7,r:()=>!!(S.eq.pick||Object.keys(S.inv).some(k=>/^eq_pick/.test(baseOf(k))&&cnt(k)))},
  forage:{s:FOR,w:n=>'Forage '+n+' berries or plants',a:[15,25],x:6,g:5},fish:{s:FISH,w:n=>'Catch '+n+' fish',a:[8,16],x:14,g:10,r:()=>!!(S.eq.rod||cnt('eq_rod'))},
  cook:{s:COOK,w:n=>'Cook '+n+' meals',a:[8,15],x:12,g:9},fire:{s:FM,w:n=>'Light '+n+' fires',a:[4,8],x:30,g:20,xpc:1},craft:{s:CRAFT,w:n=>'Craft '+n+' things',a:[4,8],x:25,g:18,min1:1},
  smith:{s:SMITH,w:n=>'Smith '+n+' things',a:[3,6],x:30,g:22,min1:1,r:()=>lv(SMITH)>=2},farm:{s:FARM,w:n=>'Harvest '+n+' crops',a:[5,10],x:20,g:14,r:()=>S.eq.off==='eq_hoe'||cnt('eq_hoe')>0},
  kill:{s:ATK,w:n=>'Beat '+n+' monsters',a:[8,15],x:20,g:12,kill:1}};
 const IDS=Object.keys(T),pad=v=>String(v).padStart(2,'0'),dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const today=()=>dkey(new Date()),yday=()=>{const d=new Date();return dkey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-1))};
 const dnum=k=>{const[y,m,d]=k.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/864e5)};
 const hsh=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(h^(h>>>16))>>>0};
 const L=id=>Math.max(1,lv(T[id].s));
 function pick(day){const n=dnum(day),ord=IDS.slice().sort((a,b)=>hsh(n,IDS.indexOf(a)+1)-hsh(n,IDS.indexOf(b)+1)),out=[];
  for(const id of ord){if(out.length>=3)break;const t=T[id];try{if(t.r&&!t.r())continue}catch(e){continue}const base=t.a[0]+hsh(IDS.indexOf(id)+7,n)%(t.a[1]-t.a[0]+1);out.push({t:id,n:Math.max(1,Math.round(base*(1+(L(id)-1)/60))),p:0,c:0})}return out}
 const D=()=>{const v=S.daily;return v&&typeof v.d==='string'&&Array.isArray(v.q)?v:null};
 function fresh(){const day=today(),old=D();S.daily={d:day,s:old?old.s|0:0,l:old?old.l||'':'',q:pick(day)};if(S.daily.l&&S.daily.l!==yday()&&S.daily.l!==day)S.daily.s=0}
 const gold=q=>Math.round(T[q.t].g*q.n*(1+L(q.t)/50)),xp=q=>Math.round(T[q.t].x*q.n*(1+L(q.t)/40)),bonus=s=>100*Math.min(7,Math.max(1,s));
 let PAYING=false,LASTINV=null,LASTK=0,XPF=new Set(),XPN={},TOLD='';
 function pay(q){const t=T[q.t];q.c=1;PAYING=true;try{const g=gold(q),x=xp(q);S.gold+=g;addXp(t.s,x);say('Daily challenge done: '+t.w(q.n)+'! +'+g+' gold, +'+x+' '+SKN[t.s]+' XP');sfx('lvl')}finally{PAYING=false}
  const d=D();if(d.q.every(z=>z.c)){const day=d.d;d.s=d.l===yday()?(d.s|0)+1:d.l===day?d.s|0:1;d.l=day;const b=bonus(d.s);S.gold+=b;
   setTimeout(()=>{say('All three daily challenges done! Streak: '+d.s+' day'+(d.s>1?'s':'')+'. Bonus +'+b+' gold');try{sfx('lvl')}catch(e){}},1800)}try{save()}catch(e){}}
 function add(id,k){const d=D();if(!d||!(k>0))return;for(const q of d.q)if(q.t===id&&!q.c){q.p=Math.min(q.n,q.p+k);if(q.p>=q.n)pay(q);else if(pnOpen==='quests')renderPanel()}}
 {const _ax=addXp;addXp=function(i,x){if(!PAYING&&x>0){XPF.add(i);XPN[i]=(XPN[i]|0)+1}return _ax.apply(this,arguments)}}
 function step(){if(!started||dead)return;if(!D()||D().d!==today()){fresh();LASTINV=null;if(TOLD!==S.daily.d){TOLD=S.daily.d;if(!(S.gd>0&&S.gd<99))setTimeout(()=>{if(!dead)say('New daily challenges! Find them in your quest log.')},2500)}}
  const d=D();if(LASTINV&&XPF.size){let tot=0;for(const k in S.inv){const v=(S.inv[k]|0)-(LASTINV[k]|0);if(v>0)tot+=v}
   for(const q of d.q){if(q.c)continue;const t=T[q.t];if(t.kill||!XPF.has(t.s))continue;if(t.xpc)add(q.t,XPN[t.s]|0);else add(q.t,t.min1?Math.max(1,tot):tot)}}
  if((S.kills|0)>LASTK&&LASTINV)add('kill',(S.kills|0)-LASTK);LASTK=S.kills|0;XPF.clear();XPN={};LASTINV=Object.assign({},S.inv)}
 function html(){const d=D();if(!d)return'';let h='<div class="sqdl"><div class="sqdl-h"><b>DAILY CHALLENGES</b><span>'+(d.s>0?'Streak: '+d.s+' day'+(d.s>1?'s':''):'New ones every day')+'</span></div>';
  for(const q of d.q){const t=T[q.t],pc=Math.round(q.p/q.n*100);h+='<div class="sqdl-r'+(q.c?' done':'')+'"><div class="sqdl-t"><span>'+(q.c?'✔ ':'')+esc(t.w(q.n))+'</span><i>'+q.p+'/'+q.n+'</i></div><div class="sqdl-b"><div style="width:'+pc+'%"></div></div><small>'+(q.c?'Done!':'Reward: '+gold(q)+' gold, '+xp(q)+' '+SKN[t.s]+' XP')+'</small></div>'}
  const all=d.q.every(z=>z.c),next=d.l===yday()?(d.s|0)+1:d.l===d.d?d.s|0:1;
  return h+'<small class="sqdl-f">'+(all?'All done for today. Come back tomorrow to keep your streak!':'Finish all three for a streak bonus of '+bonus(next)+' gold (more each day in a row, up to 7).')+'</small></div>'}
 return{step,html,reset(){LASTINV=null;LASTK=S.kills|0},T}})();
{const st=document.createElement('style');st.textContent='#pbody .sqdl{border:2px solid #7a5a3a;background:rgba(255,248,220,.55);padding:8px 10px;margin:0 0 10px}#pbody .sqdl-h{display:flex;justify-content:space-between;margin-bottom:4px}#pbody .sqdl-h span{opacity:.8}'+
 '#pbody .sqdl-r{margin:6px 0}#pbody .sqdl-r.done{opacity:.65}#pbody .sqdl-t{display:flex;justify-content:space-between}#pbody .sqdl-t i{font-style:normal;font-weight:700}#pbody .sqdl-b{height:6px;background:rgba(90,60,30,.2);margin:3px 0}#pbody .sqdl-b div{height:6px;background:#5a9a3a}#pbody .sqdl-f{display:block;opacity:.85;margin-top:4px}';document.head.appendChild(st)}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);if(pnOpen==='quests'){const b=$('#pbody');if(b&&!b.querySelector('.sqdl')){const gd=b.querySelector('.sqgd');const d=document.createElement('div');d.innerHTML=DLY.html();const el=d.firstChild;if(el){if(gd)gd.after(el);else b.prepend(el)}}}return r}}
{const _l=load;load=function(){const r=_l.apply(this,arguments);DLY.reset();return r}}
{const _v=vmTick;vmTick=function(dt){_v.apply(this,arguments);try{DLY.step()}catch(e){if(!DLY.e){DLY.e=1;console.warn('daily',e)}}}}
/* ---- skill tomes ---- */
function tomeReg(k){if(typeof k!=='string'||IT[k])return;const m=/^xpb_(\d{1,2})_(\d{1,8})$/.exec(k);if(!m)return;const i=+m[1],xp=+m[2];if(!(i<SKN.length)||!(xp>0))return;
 IT[k]={n:SKN[i]+' tome ('+xp.toLocaleString('en-US')+' XP)',d:'An old book of '+SKN[i].toLowerCase()+' secrets. Read it (Bag → READ) to gain '+xp.toLocaleString('en-US')+' '+SKN[i]+' XP.',v:Math.max(1,Math.round(xp/20))}}
function tomeRegAll(){for(const k in S.inv||{})tomeReg(k);const K=S.keep;if(K&&K.items)for(const k in K.items)tomeReg(k)}
{const _r=reclaimKept;reclaimKept=function(){tomeRegAll();return _r.apply(this,arguments)}}
{const _ir=importRecord;importRecord=function(r){try{for(const k in r.bag||{})tomeReg(k);for(const c of r.chests||[])for(const k in c.items||{})tomeReg(k)}catch(e){}return _ir.apply(this,arguments)}}
{const SKC=['#c84a3a','#8a5a2a','#7a7a88','#5a9a3a','#e0803a','#e85a20','#a07850','#4a6ab8','#5a6a7a','#3a8ac8','#6a6a6a','#7aa83a','#3a8a5a','#7a5ac8','#a858a8','#d8a830'];
 const _ic=icon;icon=function(k){const m=/^xpb_(\d+)_/.exec(k||'');if(!m)return _ic.apply(this,arguments);const key='xpb'+m[1];if(ICON[key])return ICON[key];const c=document.createElement('canvas');c.width=c.height=14;const x=c.getContext('2d'),r=(a,b,w,h,cl)=>{x.fillStyle=cl;x.fillRect(a,b,w,h)},cl=SKC[+m[1]]||'#a06030';
  r(2,2,10,11,'#302018');r(3,2,8,10,cl);r(3,2,1,10,'rgba(0,0,0,.35)');r(10,3,1,9,'#f0e8d0');r(4,12,8,1,'#f0e8d0');r(5,4,4,1,'rgba(255,255,255,.55)');r(5,6,3,1,'rgba(255,255,255,.4)');r(6,8,2,2,'#f8d048');return ICON[key]=c.toDataURL()}}
{const _ii=itemInfo;itemInfo=function(q){let h=_ii.apply(this,arguments);if(/^xpb_/.test(q||'')&&cnt(q))h='<button class="sb wide primary" data-tome="'+esc(q)+'" style="margin:6px 0">READ</button>'+h;return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tome]');if(!b)return;e.stopPropagation();const k=b.dataset.tome,m=/^xpb_(\d+)_(\d+)$/.exec(k);if(!m||!cnt(k))return;
 take(k,1);const i=+m[1],xp=+m[2];addXp(i,xp);say('You read the '+SKN[i].toLowerCase()+' tome: +'+xp.toLocaleString('en-US')+' '+SKN[i]+' XP!');sfx('lvl');try{save()}catch(e2){}if(pnOpen)renderPanel()},true);
if(window.SQ3D_TEST)window.__sqdly={DLY,tomeReg};

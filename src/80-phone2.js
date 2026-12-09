/* 80. More of Jace's phone review (9 Dec).
   - GEAR is a paper doll: your character in the middle, head/body/legs/pet down the left, main hand/off-hand/amulet/ring down the right,
     axe/pickaxe/rod along the bottom, each slot showing its item. Tap a slot: a sheet lists what you're wearing there (Take off) and
     everything in your bag that fits it (Equip).
   - The character creator shows a live picture of your character as you pick, and swatches fit a phone's width in one row.
   - MENU: big tiles with icons, three to a row; Bag, Gear, Skills, Craft and Quests come first.
   - The tabs are Bag, Gear, Skills, Craft, Quests and Map (Options is in the menu), so they fit a phone.
   - QUESTS: what you're doing now first; finished quests fold into "Completed (n)".
   - SHOPS: each thing for sale says how many you already have.
   - OPTIONS: grouped into Sound, Display, Controls, Account and About; mouse-only settings (cursor, cursor size) and fullscreen
     (iPhones don't allow it) are hidden on touch screens. */
/* ---------- a full-body picture of a character, drawn by the game's own 3D model ---------- */
const HPIC={};let HPRT=null;
function heroPic(o,W,H){const key=JSON.stringify(o)+W+'x'+H;if(HPIC[key])return HPIC[key];try{
  const R=chibi(o),sc=new T.Scene();sc.add(new T.AmbientLight(0xffffff,.75));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(1.5,2.5,3);sc.add(dl);sc.add(R.root);
  R.root.rotation.y=-.35;R.root.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(R.root),h=bb.max.y-bb.min.y,cy=bb.min.y+h*.5;
  const cam=new T.PerspectiveCamera(24,W/H,.05,50);cam.position.set(0,cy+h*.05,h*2.55);cam.lookAt(0,cy,0);
  if(!HPRT||HPRT.width!==W||HPRT.height!==H)HPRT=new T.WebGLRenderTarget(W,H);const oc=renderer.getClearColor(new T.Color()),oa=renderer.getClearAlpha();
  renderer.setRenderTarget(HPRT);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,cam);const px=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(HPRT,0,0,W,H,px);
  renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H);
  for(let j=0;j<H;j++)id.data.set(px.subarray((H-1-j)*W*4,(H-j)*W*4),j*W*4);x.putImageData(id,0,0);
  R.root.traverse(m=>{if(m.geometry&&!m.geometry.__shared)try{m.geometry.dispose()}catch(e){}});const k0=Object.keys(HPIC);if(k0.length>24)delete HPIC[k0[0]];return HPIC[key]=c.toDataURL()}catch(e){console.warn('heroPic',e);return''}}
const myLook3=()=>({ch:S.look,gear:gearLook()});
{const st=document.createElement('style');st.textContent=`
.doll{display:grid;grid-template-columns:78px 1fr 78px;gap:6px;align-items:start}.doll .dc{display:flex;flex-direction:column;gap:6px}
.doll .dm{display:flex;align-items:center;justify-content:center;min-height:300px}.doll .dm img{width:100%;max-width:180px;image-rendering:auto}
.dslot{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:78px;height:68px;border:2px solid var(--edge);border-radius:8px;background:#fffaf0;font:600 10px "Pixelify Sans",monospace;color:#7a5a3a;cursor:pointer;padding:2px;position:relative}
.dslot img{width:34px;height:34px;image-rendering:pixelated}.dslot.empty{background:#f1e4c4;border-style:dashed}.dslot.empty span.e{font-size:22px;opacity:.35}
.dslot b{font:600 10px "Pixelify Sans",monospace;color:var(--ink);max-width:72px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dslot .dur{position:absolute;left:4px;right:4px;bottom:2px;height:3px;background:#d8c8a0}.dslot .dur i{display:block;height:100%;background:#4a9a3a}
.drow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}.drow .dslot{width:auto}
.dstats{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 10px;margin:10px 0 4px;font:600 13px "Pixelify Sans",monospace}.dstats span{display:flex;justify-content:space-between;border-bottom:1px dashed #d8c098;padding:2px 0}
#isheet .glist{display:flex;flex-direction:column;gap:6px;margin-top:8px}#isheet .glist .row{display:flex;align-items:center;gap:10px;padding:6px 4px;border-bottom:1px solid #ecdcb8}#isheet .glist img{width:34px;height:34px;image-rendering:pixelated}
#isheet .glist .grow{flex:1}#isheet .glist .grow small{display:block;color:#7a5a3a}#isheet .glist .sb{min-width:84px;min-height:42px;margin:0}
#crPrev{display:block;margin:0 auto 6px;width:150px;height:200px;object-fit:contain}
@media(max-width:430px){.sws{gap:5px!important}.sw{width:35px!important;height:35px!important;min-width:0!important}}
#sm.tiles:not(.hidden){display:grid!important}#sm.tiles{grid-template-columns:repeat(3,1fr);gap:6px;padding:10px!important;width:min(420px,calc(100vw - 20px))!important}
#sm.tiles button{width:auto!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:10px 4px!important;min-height:74px;border:2px solid transparent;border-radius:10px;white-space:normal!important;text-align:center!important;font-size:14px!important;line-height:1.1}
#sm.tiles button .mi{font-size:24px;line-height:1;text-shadow:none}#sm.tiles button.on{border-color:var(--edge);background:rgba(255,250,235,.6)}#sm.tiles button.on::before{display:none}
#sm.tiles button.big{background:rgba(255,250,235,.45)}
.qdone summary{cursor:pointer;font:700 14px "Pixelify Sans",monospace;color:#7a5a3a;padding:8px 2px}
.optg{font:700 15px "Pixelify Sans",monospace;margin:16px 0 6px;padding-bottom:3px;border-bottom:2px solid var(--edge);color:#5a3a18}.optg:first-child{margin-top:4px}
.oown{color:#3a6a2a;font-weight:700}`;document.head.appendChild(st)}
/* ---------- the Gear paper doll ---------- */
const DOLL={L:[['helm','Head','⛑'],['body','Body','👕'],['legs','Legs','👖'],['pet','Pet','🐾']],R:[['main','Main hand','🗡'],['off','Off-hand','🛡'],['neck','Amulet','📿'],['ring','Ring','💍']],B:[['axe','Axe','🪓'],['pick','Pickaxe','⛏'],['rod','Rod','🎣']]};
const DOLLN=Object.fromEntries([...DOLL.L,...DOLL.R,...DOLL.B].map(([s,n])=>[s,n]));
function dslot([s,n,e]){const q=S.eq[s];if(!q)return'<button class="dslot empty" data-gslot="'+s+'"><span class="e">'+e+'</span>'+n+'</button>';
  let dur='';try{const mx=maxD(q);if(mx)dur='<span class="dur"><i style="width:'+pctD(durNow(s),mx)+'%"></i></span>'}catch(x){}
  return'<button class="dslot" data-gslot="'+s+'"><img src="'+icon(q)+'"><b>'+esc(nm(q))+'</b>'+dur+'</button>'}
function dollHTML(){return'<div class="doll"><div class="dc">'+DOLL.L.map(dslot).join('')+'</div><div class="dm"><img id="dollPic" src="'+heroPic(myLook3(),180,300)+'" alt="'+esc(S.name||'')+'"></div><div class="dc">'+DOLL.R.map(dslot).join('')+'</div></div>'+
  '<div class="drow">'+DOLL.B.map(dslot).join('')+'</div>'+
  '<div class="dstats"><span>Hearts<b>'+maxHp()+'</b></span><span>Mana<b>'+maxMana()+'</b></span><span>Melee damage<b>'+meleeDmg()+'</b></span><span>Block chance<b>'+Math.round(blockChance()*100)+'%</b></span></div>'}
function slotOf(q){const it=IT[q];if(!it)return null;if(/^pet_/.test(q))return'pet';return it.eq&&it.eq.slot||null}
function gearSheet(s){const q=S.eq[s],fits=Object.keys(S.inv).filter(k=>cnt(k)>0&&slotOf(k)===s).sort((a,b)=>((IT[b].eq||{}).tier|0)-((IT[a].eq||{}).tier|0)||nm(a).localeCompare(nm(b)));
  let h='<button class="sb x" data-isx="1">✕</button><div class="ih"><div><b>'+DOLLN[s]+'</b><span class="dim">'+(q?'Wearing: '+esc(nm(q)):'Nothing here')+'</span></div></div>';
  if(q){let d='';try{const mx=maxD(q);d=mx?pctD(durNow(s),mx)+'% durability':upOf(q)>=3?'Never wears out':''}catch(x){}h+='<div class="glist"><div class="row"><img src="'+icon(q)+'"><div class="grow"><b>'+esc(nm(q))+'</b><small>'+esc(d||((IT[q]||{}).d||'').slice(0,70))+'</small></div><button class="sb" data-a="un_'+s+'">Take off</button></div></div>'}
  h+='<h4 style="margin:12px 0 0">'+(fits.length?'From your bag':'Nothing in your bag fits here')+'</h4><div class="glist">'+fits.map(k=>{let rq='';try{const r=reqOf(k);if(r&&lv(r[0])<r[1])rq='Needs '+SKN[r[0]]+' '+r[1]}catch(x){}
    return'<div class="row"><img src="'+icon(k)+'"><div class="grow"><b>'+esc(nm(k))+(cnt(k)>1?' ×'+cnt(k):'')+'</b><small>'+esc(rq||((IT[k]||{}).d||'').slice(0,70))+'</small></div><button class="sb" data-a="eq_'+k+'"'+(rq?' disabled':'')+'>'+(s==='pet'?'Bring':'Equip')+'</button></div>'}).join('')+'</div>';
  isheet.innerHTML=h;isheet.classList.add('on');isheet.dataset.gs=s}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='gear'){const b=$('#pbody'),g=b.querySelector('.gearg');if(g){const d=document.createElement('div');d.innerHTML=dollHTML();g.replaceWith(d);
    b.querySelectorAll(':scope > p.dim').forEach(p=>{if(/Block chance|Equip things/.test(p.textContent))p.remove()})}
    if(isheet.dataset.gs&&isheet.classList.contains('on'))gearSheet(isheet.dataset.gs)}else if(pnOpen!=='bag')delete isheet.dataset.gs}catch(e){console.warn('doll',e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gslot]');if(!b)return;e.stopPropagation();sfx('pick');gearSheet(b.dataset.gslot)},true);
isheet.addEventListener('click',e=>{if(e.target.closest('[data-isx]'))delete isheet.dataset.gs},true);
/* the pet slot: pets are equipped through the bag's own pet buttons; Bring swaps it in */
{const _eqf=equip;equip=function(q){if(/^pet_/.test(q)&&cnt(q)){try{const k=q.slice(4);take(q);givePet(k);updateLook();return}catch(e){}}return _eqf.apply(this,arguments)}}
/* ---------- the character creator's live picture ---------- */
function crPrev(){const w=$('#newWrap');if(!w||w.classList.contains('hidden'))return;let im=$('#crPrev');if(!im){im=document.createElement('img');im.id='crPrev';im.alt='Your character';const ed=$('#lookEd');if(ed)ed.parentNode.insertBefore(im,ed.previousElementSibling&&ed.previousElementSibling.tagName==='LABEL'?ed.previousElementSibling:ed)}
  const src=heroPic({ch:S.look,gear:{}},150,200);if(im.src!==src)im.src=src}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#start'))setTimeout(crPrev,40)});setInterval(()=>{if(!started)crPrev()},700);
/* ---------- the menu as tiles ---------- */
const MICON={gear:'🧍',bag:'🎒',skills:'⭐',craft:'🔨',quests:'📜',map:'🗺',style:'👕',cam:'🎥',chat:'💬',emotes:'👋',ach:'🏆',wiki:'📖',opts:'⚙',account:'👤',bug:'🐞',devsuite:'🛠',artroom:'🎨',save:'💾',exit:'🚪'};
const MFIRST=['bag','gear','skills','craft','quests','map'];
{const _r=rSM;rSM=function(){const r=_r.apply(this,arguments);try{const sm=$('#sm'),items=SMI();sm.classList.add('tiles');
  const bs=[...sm.querySelectorAll('button')];bs.forEach((b,i)=>{const a=items[i]&&items[i][1];if(!a)return;if(!b.querySelector('.mi'))b.insertAdjacentHTML('afterbegin','<span class="mi">'+(MICON[a]||'•')+'</span>');
    b.style.order=MFIRST.includes(a)?MFIRST.indexOf(a):10+i;b.classList.toggle('big',MFIRST.includes(a));if(isTouch()&&(a==='save'||a==='exit'||a==='cam'))b.style.display='none'})}catch(e){}return r}}
/* ---------- the tabs fit a phone: Options lives in the menu ---------- */
{const i=TABS.findIndex(t=>t[0]==='opts');if(i>=0)TABS.splice(i,1)}
/* ---------- Quests: now first, finished folded ---------- */
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='quests'){const b=$('#pbody'),done=[...b.querySelectorAll(':scope > .row.q.done')];
  const now=[...b.querySelectorAll(':scope > .row.q.now')];const first=b.querySelector(':scope > .row.q');if(first)now.forEach(n=>first.before(n));
  const later=[...b.querySelectorAll(':scope > .row.q.later')];if(later.length){const d=document.createElement('details');d.className='qdone';d.innerHTML='<summary>Coming up from Elder Rowan ('+later.length+')</summary>';later[0].before(d);later.forEach(x=>d.appendChild(x))}
  if(done.length){const d=document.createElement('details');d.className='qdone';d.innerHTML='<summary>Completed ('+done.length+')</summary>';done.forEach(x=>d.appendChild(x));b.appendChild(d)}}}catch(e){}return r}}
/* ---------- shops: how many you already have ---------- */
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='shop'&&pnArg&&SHOPS[pnArg.k]){const sh=SHOPS[pnArg.k];
  $('#pbody').querySelectorAll('[data-a^="by"]').forEach(btn=>{const i=+btn.dataset.a.slice(2),row=btn.closest('.row'),q=sh.sell[i]&&sh.sell[i][0];if(!row||!q||row.querySelector('.oown'))return;const n=cnt(q);const b=row.querySelector('b');if(b&&n)b.insertAdjacentHTML('beforeend',' <span class="oown">· you have '+n.toLocaleString()+'</span>')})}}catch(e){}return r}}
/* ---------- Options, grouped ---------- */
const OPTG=[['Sound',/^(Sound effects|Music)/],['Display',/^(Ground|Shadows|View distance|Camera|Screen shake|Cursor|Fullscreen|Controls help|Chat)/],['Controls',/^(Controls \(|Keyboard)/],
  ['Account',/^(Signed in|Sign in|Import from SkillQuest|Start a new|Progress saves)/],['About',/^(Report a bug|Check for updates|Credits|Music instruments|UPDATE NOW)/]];
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='opts'){const b=$('#pbody');if(b.querySelector('.optg'))return r;const x=b.querySelector('#optx');
  const nodes=[];for(const c of[...b.children]){if(c===x){nodes.push(...x.children)}else nodes.push(c)}
  const grp={};let cur='Display';for(const n of nodes){const t=(n.textContent||'').trim();let g=null;for(const[G,re]of OPTG)if(re.test(t)){g=G;break}
    if(n.tagName==='H4'&&/Cursor/.test(t))g='Display';if(!g)g=(n.previousGroup)||cur;cur=g;(grp[g]=grp[g]||[]).push(n);
    if(isTouch()&&(/^(Cursor|Fullscreen)/.test(t)||n.querySelector&&n.querySelector('[data-o^="cur_"]')))n.style.display='none'}
  b.innerHTML='';for(const[G]of OPTG){if(!grp[G])continue;const h=document.createElement('div');h.className='optg';h.textContent=G;b.appendChild(h);grp[G].forEach(n=>b.appendChild(n))}}}catch(e){console.warn('opts',e)}return r}}

/* 78. Bag and Craft for phones (Jace's review, 9 Dec).
   BAG: filter chips (All, Gear, Food, Potions, Materials, Other) with counts, sort (Name, Amount, Value), a search box, the item's name
   under its picture, and tapping an item opens a sheet at the bottom of the screen with its picture, description and big action buttons
   (it used to appear below the whole grid). The filter, sort and search stay as you left them.
   RECIPES (Craft and every station): what you can make now first, then what you have the level for (missing materials), then what's
   locked (greyed). "Can make now" hides the rest. */
const BAGF={f:store.get('bagf','all'),s:store.get('bags','name'),q:''};
const BAGCH=[['all','All'],['gear','Gear'],['food','Food'],['pot','Potions'],['mat','Materials'],['other','Other']];
function bagCat(k){const g=wkGroup(k);if(/Weapons|Armour|Rings|Off-hand|Tools/.test(g))return'gear';if(g==='Food'||g==='Raw food')return'food';if(g==='Potions')return'pot';
  if(/Logs|Ores|Bars|Seeds/.test(g))return'mat';if(!IT[k]||!IT[k].eq&&!FOODV[k]&&/ore|bar|log|wood|stone|coal|shard|scale|hide|bone|feather|thread|cloth|cotton|gem|herb|berry|seed|nut|shell|fang|essence/.test(k))return'mat';return'other'}
{const st=document.createElement('style');st.textContent=`
.bagbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 8px}
.bagbar .chip2{font:600 12px "Pixelify Sans",monospace;padding:6px 9px;border:2px solid var(--edge);border-radius:14px;background:#fffaf0;color:var(--ink);cursor:pointer}
.bagbar .chip2.on{background:var(--edge);color:#fff8e8}.bagbar .chip2 small{opacity:.7;margin-left:3px}
.bagbar input{flex:1;min-width:120px;font:600 15px "Pixelify Sans",monospace;padding:8px 10px;border:2px solid var(--edge);border-radius:8px;background:#fffaf0}
.bagbar select{font:600 13px "Pixelify Sans",monospace;padding:7px;border:2px solid var(--edge);border-radius:8px;background:#fffaf0}
.grid.named{grid-template-columns:repeat(auto-fill,minmax(72px,1fr))!important}
.grid.named .slot{height:auto!important;aspect-ratio:auto!important;padding:6px 2px 4px!important;display:flex;flex-direction:column;align-items:center;gap:2px}
.grid.named .slot img{width:34px;height:34px}.grid.named .slot i{position:static!important;font-style:normal;font-size:12px}
.grid.named .slot em{font:500 10.5px "Pixelify Sans",monospace;font-style:normal;line-height:1.1;text-align:center;max-height:2.3em;overflow:hidden;color:#5a4028}
#isheet{position:fixed;left:0;right:0;bottom:0;z-index:12;padding:14px 16px calc(16px + env(safe-area-inset-bottom));background:#fffaf0;border-top:3px solid var(--edge);border-radius:14px 14px 0 0;box-shadow:0 -6px 18px rgba(40,20,0,.3);max-height:70vh;overflow:auto;font-family:"Pixelify Sans",monospace;transform:translateY(110%);transition:transform .18s}
#isheet.on{transform:none}#isheet .ih{display:flex;gap:12px;align-items:center}#isheet .ih img{width:56px;height:56px;image-rendering:pixelated;background:#f3e6c8;border:2px solid var(--edge);border-radius:8px;padding:4px}
#isheet .ih b{font-size:19px;display:block}#isheet p{margin:8px 0;font-size:14px;line-height:1.35;color:#4a3420}#isheet .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
#isheet .acts .sb,#isheet .acts .btn{flex:1 1 40%;min-height:46px;font-size:15px;margin:0!important}#isheet .x{position:absolute;right:12px;top:10px;width:40px;height:40px;font-size:20px}
#isheet small.dim{display:block;width:100%}
.rcpbar{display:flex;gap:8px;align-items:center;margin:2px 0 8px}.rcpbar .chip2{font:600 12px "Pixelify Sans",monospace;padding:6px 10px;border:2px solid var(--edge);border-radius:14px;background:#fffaf0;color:var(--ink);cursor:pointer}.rcpbar .chip2.on{background:var(--edge);color:#fff8e8}
.row.lock{opacity:.55}.rcphd{font:700 13px "Pixelify Sans",monospace;color:#7a5a3a;margin:10px 0 4px}`;document.head.appendChild(st)}
const isheet=document.createElement('div');isheet.id='isheet';document.body.appendChild(isheet);
function bagSheet(q){if(!q||!cnt(q)){isheet.classList.remove('on');return}const box=document.createElement('div');box.innerHTML=itemInfo(q);const inf=box.querySelector('.info');
  const acts=[...box.querySelectorAll('button,.btn')].map(b=>{b.classList.remove('wide');b.style.marginTop='';return b.outerHTML}).join('');const extra=inf?[...inf.querySelectorAll('small.dim')].map(s=>s.outerHTML).join(''):'';
  const it=IT[q]||{};isheet.innerHTML='<button class="sb x" data-isx="1">✕</button><div class="ih"><img src="'+icon(q)+'"><div><b>'+esc(nm(q))+'</b><span class="dim">×'+cnt(q).toLocaleString()+' · worth '+((it.v|0)).toLocaleString()+'g each · '+esc(wkGroup(q))+'</span></div></div>'+
    '<p>'+esc(it.d||'')+'</p>'+extra+'<div class="acts">'+acts+'<button class="sb" data-wk3go="'+esc(q)+'">More in the wiki</button></div>';isheet.classList.add('on')}
function bagHTML(){const all=Object.keys(S.inv).filter(q=>cnt(q)>0&&!isCardKey(q)&&q!=='dc_binder'),n={all:all.length};for(const q of all){const c=bagCat(q);n[c]=(n[c]|0)+1}
  let ks=all.filter(q=>BAGF.f==='all'||bagCat(q)===BAGF.f);const s=BAGF.q.toLowerCase();if(s)ks=ks.filter(q=>nm(q).toLowerCase().includes(s));
  const val=q=>(IT[q]&&IT[q].v)|0;ks.sort(BAGF.s==='amt'?(a,b)=>cnt(b)-cnt(a)||nm(a).localeCompare(nm(b)):BAGF.s==='val'?(a,b)=>val(b)*cnt(b)-val(a)*cnt(a)||nm(a).localeCompare(nm(b)):(a,b)=>nm(a).localeCompare(nm(b)));
  return'<div class="bagbar">'+BAGCH.map(([k,t])=>'<button class="chip2'+(BAGF.f===k?' on':'')+'" data-bagf="'+k+'">'+t+'<small>'+(n[k]|0)+'</small></button>').join('')+
    '</div><div class="bagbar"><input id="bagq" type="search" placeholder="Search your bag…" value="'+esc(BAGF.q)+'"><select id="bags"><option value="name"'+(BAGF.s==='name'?' selected':'')+'>Name</option><option value="amt"'+(BAGF.s==='amt'?' selected':'')+'>Amount</option><option value="val"'+(BAGF.s==='val'?' selected':'')+'>Value</option></select></div>'+
    (ks.length?'<div class="grid named">'+ks.map(q=>'<button class="slot" data-a="it_'+q+'"><img src="'+icon(q)+'"><i>'+cnt(q).toLocaleString()+'</i><em>'+esc(nm(q))+'</em></button>').join('')+'</div>':'<p class="dim">'+(all.length?'Nothing here matches.':'Your bag is empty. Chop a tree to start!')+'</p>')}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{
  if(pnOpen==='bag'){const b=$('#pbody'),g=b.querySelector('.grid'),inf=b.querySelector('.info');if(inf)inf.remove();
    if(g){const d=document.createElement('div');d.id='bagx';d.innerHTML=bagHTML();g.replaceWith(d)}else if(!b.querySelector('#bagx')){const gold=b.querySelector('.gold');const d=document.createElement('div');d.id='bagx';d.innerHTML=bagHTML();if(gold)gold.after(d);else b.prepend(d)}
    const p=b.querySelector('.dim');if(p&&/Your bag is empty/.test(p.textContent)&&p.parentNode===b)p.remove();
    bagSheet(pnArg&&typeof pnArg==='string'?pnArg:null)}else isheet.classList.remove('on')}catch(e){console.warn('bag',e)}return r}}
{const _cp=closePanel;closePanel=function(){isheet.classList.remove('on');return _cp.apply(this,arguments)}}
/* the sheet's buttons do what the old info box's did (they're handled by the panel), then the sheet follows the item */
isheet.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.isx){isheet.classList.remove('on');pnArg=null;return}
  if(b.dataset.wk3go){const q=b.dataset.wk3go;closePanel();openWiki();wkGo({pg:'item:'+q,q:''});return}
  if(!b.dataset.a)return;/* buttons with their own handlers (pins, READ, cards) already work out here */
  const pb=$('#pbody'),clone=b.cloneNode(true);clone.style.display='none';pb.appendChild(clone);clone.click();clone.remove()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bagf]');if(!b)return;e.stopPropagation();BAGF.f=b.dataset.bagf;store.set('bagf',BAGF.f);pnArg=null;renderPanel()},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='bags'){BAGF.s=e.target.value;store.set('bags',BAGF.s);renderPanel()}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='bagq'){BAGF.q=e.target.value;const p=e.target.selectionStart;renderPanel();const i=$('#bagq');if(i){i.focus();try{i.setSelectionRange(p,p)}catch(x){}}}},true);
document.addEventListener('keydown',e=>{if(e.target&&(e.target.id==='bagq'))e.stopPropagation()},true);
/* ---------- recipes: makeable first, then missing materials, then locked; "Can make now" ---------- */
let RCPCAN=store.get('rcpcan',false);
{const _rr=recipeRows;recipeRows=function(list){const rows=list.map((r,i)=>{const okL=lv(r.sk)>=r.lv,ok=okL&&hasAll(r.c);const h=_rr([r]).replace(/data-a="m([ka])0"/g,'data-a="m$1'+i+'"');return{h,g:ok?0:okL?1:2}});
  const can=rows.filter(x=>!x.g).length,bar='<div class="rcpbar"><button class="chip2'+(RCPCAN?' on':'')+'" data-rcpcan="1">Can make now · '+can+'</button><button class="chip2'+(RCPCAN?'':' on')+'" data-rcpall="1">All · '+rows.length+'</button></div>';
  const grp=(g,t)=>{const x=rows.filter(q=>q.g===g);return x.length?(t?'<div class="rcphd">'+t+'</div>':'')+x.map(q=>q.h).join(''):''};
  return bar+(RCPCAN?(can?grp(0,''):'<p class="dim">Nothing you can make right now. Turn this off to see what you\'re missing.</p>'):grp(0,can?'You can make':'')+grp(1,'Missing materials')+grp(2,'Needs a higher level'))}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rcpcan],[data-rcpall]');if(!b)return;e.stopPropagation();RCPCAN=!!b.dataset.rcpcan;store.set('rcpcan',RCPCAN);renderPanel()},true);

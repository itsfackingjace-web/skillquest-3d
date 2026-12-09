/* 55. Dev Suite 3D (Jace, 8 Dec): the developer's tools, new for 3D. /suite in chat or Menu > Dev Suite (developers only, see 54).
   How changes travel until there's Firebase: every edit is kept on this device as an overlay (localStorage sq3d_devedits) and
   applies straight away in your own game. EXPORT gives you a file; send it over and it gets baked into the build
   (devedits.json -> DEVBAKE), so every player gets it in the next version. IMPORT loads a file back; DISCARD drops what's
   on the device. The overlay format: {v:1, data:{table:{row:{field:value}}}, models:{id:{...}}, world:{map:{...}}}.
   Tabs: Data (this file), Models (56), World (57), Art inbox (58). */
const DEVB=(typeof DEVBAKE!=='undefined'&&DEVBAKE)||{};
const DEVL=(()=>{try{if(localStorage.getItem('sq3d_dev')!==DEVH)return{v:1};return JSON.parse(localStorage.getItem('sq3d_devedits')||'null')||{v:1}}catch(e){return{v:1}}})();
function devSaveL(){try{localStorage.setItem('sq3d_devedits',JSON.stringify(DEVL))}catch(e){toast('Could not save on this device: '+e.message,'#c83020')}devCount()}
/* the merged view: baked first, the device's own edits on top */
function devGet(part){const a=DEVB[part]||{},b=DEVL[part]||{},out={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];out[k]=(x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)&&!x.vox&&!y.vox)?Object.assign({},x,y):(y!==undefined?y:x)}return out}
/* ---------------- data tables ---------------- */
const pairTxt=o=>Object.entries(o||{}).map(([k,v])=>k+' '+v).join(', '),txtPair=t=>{const o={};for(const s of String(t).split(/[,;]/)){const m=s.trim().match(/^(\S+)\s+([\d.]+)$/);if(m)o[m[1]]=+m[2]}return o};
const dropTxt=a=>(a||[]).map(([k,p])=>k+' '+p).join(', '),txtDrop=t=>String(t).split(/[,;]/).map(s=>s.trim().match(/^(\S+)\s+([\d.]+)$/)).filter(Boolean).map(m=>[m[1],+m[2]]);
const rngTxt=a=>(a||[0,0]).join('-'),txtRng=t=>{const m=String(t).match(/^\s*([\d.]+)\s*-\s*([\d.]+)\s*$/);return m?[+m[1],+m[2]]:[+t||0,+t||0]};
const RECT={Smelting:SMELTR,Smithing:ANVILR,Crafting:CRAFTR,Brewing:BREWR};
const recRows=()=>{const out=[];for(const t in RECT){const seen={};RECT[t].forEach((r,i)=>{let id=t+':'+r.k;if(seen[id]){id+='#'+i}seen[id]=1;out.push([id,t+' · '+nm(r.k),r])})}return out};
const DTAB={
 items:{n:'Items',rows:()=>Object.keys(IT).filter(k=>IT[k]&&IT[k].n).map(k=>[k,IT[k].n,IT[k]]),f:[['n','Name','text'],['d','Description','area'],['v','Value (gold)','num']]},
 gear:{n:'Gear stats',rows:()=>Object.keys(IT).filter(k=>IT[k]&&IT[k].eq).map(k=>[k,IT[k].n,IT[k].eq]),f:o=>Object.keys(o).filter(f=>typeof o[f]!=='object').map(f=>[f,f,typeof o[f]==='number'?'num':'text'])},
 recipes:{n:'Recipes',rows:recRows,f:[['lv','Level','num'],['xp','XP','num'],['n','Makes (count)','num'],['t','Time (s)','num'],['c','Ingredients (item n, ...)','pairs']]},
 cooking:{n:'Cooking',rows:()=>COOKS.map(r=>[r[0],nm(r[0])+' → '+nm(r[1]),r]),f:[[2,'Level','num'],[3,'XP','num']]},
 mobs:{n:'Monsters',rows:()=>Object.keys(MOBDEF).filter(k=>!/^wb_/.test(k)).map(k=>[k,MOBDEF[k].n||k,MOBDEF[k]]),f:[['n','Name','text'],['hp','Health','num'],['spd','Speed','num'],['dmg','Damage','num'],['gold','Gold (min-max)','rng'],['drop','Drops (item chance, ...)','drop']]},
 nodes:{n:'Gathering',rows:()=>Object.keys(NK).map(k=>[k,NK[k].n||k,NK[k]]),f:[['n','Name','text'],['lv','Level','num'],['xp','XP','num'],['hp','Hits','num'],['tough','Toughness','num'],['re','Regrows (s)','num'],['item','Gives','text']]},
 crops:{n:'Crops',rows:()=>Object.keys(CROPS).map(k=>[k,CROPS[k].n,CROPS[k]]),f:[['n','Name','text'],['lv','Level','num'],['st','Seconds a stage','num'],['max','Stages','num'],['xp','XP','num'],['y','Yield (min-max)','rng']]},
 food:{n:'Food',rows:()=>Object.keys(FOODV).map(k=>[k,nm(k),FOODV[k]]),f:[['heal','Heals (hearts)','num'],['hun','Hunger','num']]},
 perks:{n:'Perks',rows:()=>{const out=[];for(const s in PTREE){const C=PTREE[s].choices||{};for(const L in C)for(const p of C[L])out.push([s+':'+L+':'+p[0],SKN[s]+' '+L+' · '+p[1],p])}return out},f:[[1,'Name','text'],[2,'Effect text','area']]}};
const DORIG={};/* first-seen values, for Revert */
function dFields(T,o){return typeof T.f==='function'?T.f(o):T.f}
function dConv(type,v,dir){if(type==='num')return dir?+v:String(v);if(type==='pairs')return dir?txtPair(v):pairTxt(v);if(type==='drop')return dir?txtDrop(v):dropTxt(v);if(type==='rng')return dir?txtRng(v):rngTxt(v);return dir?String(v):String(v==null?'':v)}
function dRow(t,id){const T=DTAB[t];if(!T)return null;const r=T.rows().find(x=>x[0]===id);return r?r[2]:null}
function dApplyOne(t,id,f,val){const o=dRow(t,id);if(!o)return false;const key=t+'|'+id+'|'+f;if(!(key in DORIG))DORIG[key]=JSON.parse(JSON.stringify(o[f]===undefined?null:o[f]));o[f]=val;return true}
function devApplyData(){const D=devGet('data');let n=0;for(const t in D)for(const id in D[t])for(const f in D[t][id])if(dApplyOne(t,id,isNaN(+f)?f:+f,D[t][id][f]))n++;return n}
/* ---------------- the suite window ---------------- */
let DVS=null,dvTab='data',dvT='items',dvRow=null,dvQ='';
{const st=document.createElement('style');st.textContent=`#dvs3{position:fixed;inset:0;z-index:40;display:none;background:#1c1610;color:#f4e6c8;font:500 13px/1.4 var(--pf,ui-monospace,monospace)}
#dvs3 .top{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#2c2218;border-bottom:2px solid #000}#dvs3 .top b{font-size:15px;color:#ffd060;margin-right:8px}
#dvs3 button{font:inherit;font-weight:700;padding:5px 10px;border:2px solid #000;background:#e8d4a8;color:#2a1a08;cursor:pointer}#dvs3 button.on{background:#ffd060}#dvs3 button.red{background:#e07060}#dvs3 button:disabled{opacity:.45}
#dvs3 .tabs{display:flex;gap:4px}#dvs3 .sp{flex:1}#dvs3 .body{position:absolute;top:46px;left:0;right:0;bottom:0;display:flex}
#dvs3 .side{width:min(330px,42vw);border-right:2px solid #000;display:flex;flex-direction:column}#dvs3 .side select,#dvs3 .side input{font:inherit;margin:6px;padding:5px;background:#f4e6c8;color:#2a1a08;border:2px solid #000}
#dvs3 .list{flex:1;overflow:auto}#dvs3 .list div{padding:4px 10px;cursor:pointer;border-bottom:1px solid #3a2e22;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dvs3 .list div:hover{background:#3a2e22}#dvs3 .list div.sel{background:#5a4020}#dvs3 .list div.ed{color:#9fe0ff}
#dvs3 .main{flex:1;overflow:auto;padding:12px 16px}#dvs3 label{display:block;margin:8px 0 2px;color:#d8c098}#dvs3 .main input,#dvs3 .main textarea{width:100%;box-sizing:border-box;font:inherit;padding:5px;background:#f4e6c8;color:#2a1a08;border:2px solid #000}#dvs3 .main textarea{height:80px}
#dvs3 .ch{outline:3px solid #4ab8f0}#dvs3 .hint{color:#b8a080;font-size:12px}#dvs3 .count{color:#9fe0ff}`;document.head.appendChild(st)}
function devCount(){const el=DVS&&DVS.querySelector('.count');if(!el)return;let n=0;const D=DEVL.data||{};for(const t in D)for(const id in D[t])n+=Object.keys(D[t][id]).length;n+=Object.keys(DEVL.models||{}).length;for(const part of['b','n','p'])n+=Object.keys((DEVL.world||{})[part]||{}).length;
 el.textContent=n?n+' change'+(n>1?'s':'')+' on this device':'No changes on this device'}
const DVTABS=[['data','Data']];/* 56-58 add Models, World, Art inbox */
function openDevSuite(){if(!isDev()){toast('The Dev Suite is for developers.','#c83020');return}if(!DVS){DVS=document.createElement('div');DVS.id='dvs3';document.body.appendChild(DVS);DVS.addEventListener('keydown',e=>e.stopPropagation());DVS.addEventListener('keyup',e=>e.stopPropagation())}
 if(document.pointerLockElement)document.exitPointerLock();DVS.style.display='block';dvRender()}
function closeDevSuite(){if(DVS)DVS.style.display='none';try{if(typeof dvOnClose==='function')dvOnClose()}catch(e){}}
function dvRender(){DVS.innerHTML='<div class="top"><b>DEV SUITE 3D</b><div class="tabs">'+DVTABS.map(([k,n])=>'<button data-dt="'+k+'" class="'+(k===dvTab?'on':'')+'">'+n+'</button>').join('')+'</div><span class="sp"></span><span class="count"></span>'+
 '<button data-da="export">EXPORT</button><button data-da="import">IMPORT</button><button data-da="discard" class="red">DISCARD</button><button data-da="close">✕</button></div><div class="body"></div>';devCount();
 const B=DVS.querySelector('.body');if(dvTab==='data')dvData(B);else if(typeof DVTABR!=='undefined'&&DVTABR[dvTab])DVTABR[dvTab](B)}
function dvData(B){const T=DTAB[dvT],rows=T.rows(),q=dvQ.toLowerCase(),L=(DEVL.data||{})[dvT]||{},BK=(DEVB.data||{})[dvT]||{};
 B.innerHTML='<div class="side"><select data-dtab>'+Object.keys(DTAB).map(k=>'<option value="'+k+'"'+(k===dvT?' selected':'')+'>'+DTAB[k].n+'</option>').join('')+'</select><input data-dq placeholder="Search" value="'+esc(dvQ)+'"><div class="list">'+
  rows.filter(r=>!q||r[0].toLowerCase().includes(q)||String(r[1]).toLowerCase().includes(q)).slice(0,600).map(r=>'<div data-dr="'+esc(r[0])+'" class="'+(r[0]===dvRow?'sel ':'')+(L[r[0]]?'ed':'')+'">'+esc(r[1])+' <span class="hint">'+esc(r[0])+'</span></div>').join('')+'</div></div><div class="main"></div>';
 const M=B.querySelector('.main'),r=rows.find(x=>x[0]===dvRow);if(!r){M.innerHTML='<p class="hint">Pick a row on the left. Changes apply in your game at once; blue rows have changes on this device. EXPORT to send them to be baked into the game for everyone.</p>'+(Object.keys(BK).length?'<p class="hint">'+Object.keys(BK).length+' rows in this table already have baked changes.</p>':'');return}
 const o=r[2],F=dFields(T,o),edits=L[r[0]]||{};
 M.innerHTML='<h3 style="margin:0 0 4px">'+esc(r[1])+'</h3><div class="hint">'+esc(dvT+' · '+r[0])+'</div>'+F.map(([f,lab,ty])=>{const v=dConv(ty,o[f],0),ch=(f in edits)?' ch':'';return'<label>'+esc(lab)+'</label>'+(ty==='area'?'<textarea class="'+ch+'" data-df="'+f+'" data-ty="'+ty+'">'+esc(v)+'</textarea>':'<input class="'+ch+'" data-df="'+f+'" data-ty="'+ty+'" value="'+esc(v)+'">')}).join('')+
  '<p style="margin-top:14px"><button data-da="revertrow"'+(Object.keys(edits).length?'':' disabled')+'>REVERT THIS ROW</button></p><p class="hint">Some changes (prices in shop lists, recipe lists already open) show after you reopen them; a few need the page reloaded.'+(dvT==='mobs'?' Island monsters\' health and damage can also come from the Dev Suite 2D monster rules (39-live), which win when they spawn.':'')+'</p>'}
function dvSetField(f,ty,raw){const val=dConv(ty,raw,1),fk=isNaN(+f)?f:+f;if(!dApplyOne(dvT,dvRow,fk,val))return;DEVL.data=DEVL.data||{};const D=DEVL.data[dvT]=DEVL.data[dvT]||{};(D[dvRow]=D[dvRow]||{})[f]=val;devSaveL()}
function dvRevertRow(){const D=(DEVL.data||{})[dvT];if(!D||!D[dvRow])return;for(const f in D[dvRow]){const key=dvT+'|'+dvRow+'|'+(isNaN(+f)?f:+f);const o=dRow(dvT,dvRow);if(o&&key in DORIG)o[isNaN(+f)?f:+f]=DORIG[key]}delete D[dvRow];
 const BK=((DEVB.data||{})[dvT]||{})[dvRow];if(BK)for(const f in BK)dApplyOne(dvT,dvRow,isNaN(+f)?f:+f,BK[f]);devSaveL();dvRender()}
/* export / import / discard */
function devExportText(){return JSON.stringify(Object.assign({v:1,made:new Date().toISOString(),by:S.name||''},DEVL))}
function devExport(){const txt=devExportText(),name='skillquest3d-dev-edits-'+new Date().toISOString().slice(0,10)+'.json';
 /* the artifact viewer only hands files over through its downloads capability; the clipboard copy is a backup */
 const clip=()=>{try{return navigator.clipboard.writeText(txt).then(()=>true,()=>false)}catch(e){return Promise.resolve(false)}};
 const dl=(window.claude&&typeof claude.use==='function')?claude.use('downloads').catch(()=>null):Promise.resolve(null);
 dl.then(D=>D?D.save({filename:name,data:txt}).then(()=>'saved',()=>'declined'):'none').then(r=>clip().then(c=>{
  if(r==='saved')toast('Exported '+name+(c?' (also copied to the clipboard)':'')+'. Send it over to bake it in.','#5DA84A');
  else if(c)toast('Copied your changes to the clipboard'+(r==='declined'?' (the file save was cancelled)':'')+'. Paste them into a message to send them over.','#5DA84A');
  else toast('Could not save or copy the file here.','#c83020')}))}
function devImport(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;f.text().then(t=>{const o=JSON.parse(t);if(!o||o.v!==1)throw new Error('Not a Dev Suite file');
  for(const part of['data','models','world','art'])if(o[part]){DEVL[part]=DEVL[part]||{};for(const k in o[part]){const a=DEVL[part][k],b=o[part][k];DEVL[part][k]=(a&&typeof a==='object'&&!Array.isArray(a)&&!a.vox&&!b.vox)?Object.assign({},a,b):b}}
  devSaveL();devApplyData();toast('Imported. Reload the page to see everything.','#5DA84A');dvRender()}).catch(e=>toast('Import failed: '+e.message,'#c83020'))};i.click()}
function devDiscard(){if(!confirm('Drop every Dev Suite change on this device? Baked changes stay. This can\'t be undone (EXPORT first to keep them).'))return;for(const k of Object.keys(DEVL))if(k!=='v')delete DEVL[k];devSaveL();toast('Discarded. Reloading…','#c83020');setTimeout(()=>location.reload(),600)}
document.addEventListener('click',e=>{if(!DVS||DVS.style.display==='none'||!DVS.contains(e.target))return;const t=e.target.closest('[data-dt],[data-da],[data-dr]');if(!t)return;
 if(t.dataset.dt){dvTab=t.dataset.dt;dvRender();return}if(t.dataset.dr!=null){dvRow=t.dataset.dr;dvRender();return}
 const a=t.dataset.da;if(a==='close')closeDevSuite();else if(a==='export')devExport();else if(a==='import')devImport();else if(a==='discard')devDiscard();else if(a==='revertrow')dvRevertRow()});
document.addEventListener('change',e=>{if(!DVS||!DVS.contains(e.target))return;const t=e.target;if(t.dataset.dtab!=null){dvT=t.value;dvRow=null;dvRender();return}if(t.dataset.df!=null){dvSetField(t.dataset.df,t.dataset.ty,t.value);t.classList.add('ch');devCount();{const rb=DVS.querySelector('[data-da="revertrow"]');if(rb)rb.disabled=false}const L=DVS.querySelector('[data-dr="'+CSS.escape(dvRow)+'"]');if(L)L.classList.add('ed')}});
document.addEventListener('input',e=>{if(!DVS||!DVS.contains(e.target))return;if(e.target.dataset.dq!=null){dvQ=e.target.value;const p=e.target.selectionStart;dvRender();const n=DVS.querySelector('[data-dq]');n.focus();n.setSelectionRange(p,p)}});
if(window.SQ3D_TEST)window.__sqdev={DEVL,DEVB,devGet,DTAB,openDevSuite,devApplyData,devExportText,DORIG};

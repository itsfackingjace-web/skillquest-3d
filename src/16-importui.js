/* ===== 16 import from SkillQuest: load a players file exported from the 2D game's Dev Suite into this device's 3D save ===== */
const impFile=document.createElement('input');impFile.type='file';impFile.accept='.json,application/json';impFile.style.display='none';document.body.appendChild(impFile);
let IMP=null;
function importPick(){impFile.value='';impFile.click()}
impFile.addEventListener('change',()=>{const f=impFile.files&&impFile.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{let j;try{j=JSON.parse(rd.result)}catch(e){return impMsg("That file isn't a SkillQuest export (it isn't readable JSON).")}
    const list=j&&Array.isArray(j.players)?j.players:j&&j.v===1&&j.skills?[j]:null;
    if((!list||!list.length)&&j&&Array.isArray(j.guilds)&&typeof guildsLoad==='function'){const n=guildsLoad(j.guilds);return impMsg('Loaded '+n+' guilds: their cape and sail designs. Now pick the players file (skillquest-players-….json), or load your character again to wear them.')}
    if(!list||!list.length)return impMsg(j&&Array.isArray(j.guilds)?"That's the guilds file. Pick the players file (skillquest-players-….json).":j&&j.items&&j.live?"That's the assets file. Pick the players file (skillquest-players-….json).":"That file has no players in it. Pick the players file from Dev Suite → Players → Export.");
    IMP={list,pick:list.length===1?0:null};openPanel('import')};
  rd.onerror=()=>impMsg("That file couldn't be read.");rd.readAsText(f)});
function impMsg(t){IMP={err:t};openPanel('import')}
const impLv=r=>SKN.reduce((a,n)=>a+lvOfXp((r.skills||{})[n]|0),0);
function importHTML(){if(!IMP)return'';if(IMP.err)return'<p>'+esc(IMP.err)+'</p><button class="sb wide" data-a="imp_file">Choose another file</button>';
  if(IMP.pick==null)return'<p class="dim">This file has '+IMP.list.length+' players. Who do you want to load?</p>'+IMP.list.map((r,i)=>'<div class="row"><span class="grow"><b>'+esc(r.name||'(no name)')+'</b><small>Total level '+impLv(r)+' · '+(r.gold|0).toLocaleString()+' gold</small></span><button class="sb" data-a="imp_p'+i+'">Choose</button></div>').join('');
  const r=IMP.list[IMP.pick],bag=Object.values(r.bag||{}).reduce((a,n)=>a+(n>0?n:0),0),ch=(r.chests||[]).reduce((a,c)=>a+Object.values(c.items||{}).reduce((x,n)=>x+(n>0?n:0),0),0);
  return'<p><b>'+esc(r.name||'(no name)')+'</b> · total level '+impLv(r)+' · '+(r.gold|0).toLocaleString()+' gold · '+(bag+ch).toLocaleString()+' items (bag and chests)</p>'+
    '<p class="dim">This replaces the SkillQuest 3D save on this device with this character. Your SkillQuest save itself is not changed. Items 3D can\'t use yet go to "Kept from SkillQuest" in your Bag.</p>'+
    (S.name&&started?'<p class="dim" style="color:#a8483a">Your current 3D character ('+esc(S.name)+') will be replaced.</p>':'')+
    '<button class="sb wide primary" data-a="imp_go">Load '+esc(r.name||'this character')+'</button>'+(IMP.list.length>1?'<button class="sb wide" data-a="imp_back">Pick someone else</button>':'')}
function importGo(){const r=IMP.list[IMP.pick];try{Object.assign(S,JSON.parse(JSON.stringify(FRESH)));const sum=importRecord(r);
    if(S.dun){S.dun=null}sailing=false;[pl.x,pl.y,pl.z]=SPAWN;for(const p of plots){p.crop=null;p.stage=0;p.w=0;p.dirty=1}S.graves=[];
    save();IMP=null;closePanel();toast('Loaded '+sum.name+': total level '+sum.total,'#5DA84A');setTimeout(()=>location.reload(),900)}
  catch(e){IMP={err:'Something went wrong loading that character: '+e.message+'. Nothing was changed.'};renderPanel()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a^="imp_"]');if(!b)return;const a=b.dataset.a;
  if(a==='imp_file')return importPick();if(a==='imp_go')return importGo();if(a==='imp_back'){IMP.pick=null;return renderPanel()}if(a.startsWith('imp_p')){IMP.pick=+a.slice(5);return renderPanel()}});

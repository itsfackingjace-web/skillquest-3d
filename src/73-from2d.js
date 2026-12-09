/* 73. Your SkillQuest (2D) character comes over by itself (Jace, 9 Dec: "it didn't auto load my save from my account on 2D").
   Signed in with the same Google account, 3D reads your own 2D save (saves/<uid>) and what the database holds for you (age band,
   friends, gifts, shared chests, guild, badges, roles), only reading. The 2D game's own sealed export copy (skillquestmmo.com/?sqexport=1,
   2D sections 305/305a) turns it into the record 3D imports, with the same convert and record as Dev Suite > Export, so worn gear,
   upgrades and durability come out exactly. 3D then imports it (importRecord) and saves it to your account (s3/saves).
   - First sign-in with no 3D save on the account: it happens by itself.
   - Menu > Account > "Bring over my SkillQuest character" does it again any time (your 3D character is backed up first).
   2D's paths are only read, never written. */
const C2D={busy:false,FR:null,origin:'https://skillquestmmo.com'};
async function c2dRead(p){try{const q=await CL.FB.db.get(clRef(p));return q.exists()?q.val():null}catch(e){return undefined}}
function c2dFrame(){return new Promise((res,rej)=>{if(C2D.FR)try{C2D.FR.remove()}catch(e){}const f=C2D.FR=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
  f.style.cssText='position:fixed;left:-10000px;top:0;width:480px;height:320px;border:0;visibility:hidden;pointer-events:none';f.src=C2D.origin+'/?sqexport=1';
  const t=setTimeout(()=>{removeEventListener('message',on);rej(new Error('the SkillQuest converter didn\'t start'))},90000);
  const on=e=>{if(e.origin!==C2D.origin||!e.data||e.data.t!=='sq3d-ready')return;clearTimeout(t);removeEventListener('message',on);res(f.contentWindow)};addEventListener('message',on);document.body.appendChild(f)})}
function c2dConvert(win,msg){return new Promise((res,rej)=>{const id=Date.now()+Math.random(),t=setTimeout(()=>{removeEventListener('message',on);rej(new Error('the SkillQuest converter didn\'t answer'))},60000);
  const on=e=>{if(e.origin!==C2D.origin||!e.data||e.data.t!=='sq3d-converted'||e.data.id!==id)return;clearTimeout(t);removeEventListener('message',on);if(e.data.err)rej(new Error(e.data.err));else res(e.data.rec)};
  addEventListener('message',on);win.postMessage(Object.assign({t:'sq3d-convert',id},msg),C2D.origin)})}
function c2dSay(t){try{const el=$('#clBox');if(el)el.innerHTML='<span>'+esc(t)+'</span>'}catch(e){}try{if(started)say(t)}catch(e){}}
/* returns true if a 2D character was brought over (the page then reloads) */
async function c2dBring(why){if(C2D.busy||!CL.user)return false;C2D.busy=true;const uid=CL.user.uid;
  try{const sv=await c2dRead('saves/'+uid);if(!sv||!sv.json){if(why==='button')say('There\'s no SkillQuest (2D) character on this Google account.');return false}
    let S2=null;try{S2=JSON.parse(sv.json)}catch(e){throw new Error('your 2D save couldn\'t be read')}
    c2dSay('Bringing over '+(S2.name||'your character')+' from SkillQuest…');
    const[age,friends,gifts,chests,gmem,box,dev,og,patron,pcred,trust,mod,tester]=await Promise.all(['age/'+uid,'friends/'+uid,'gifts/'+uid,'chests/'+uid,'gmem/'+uid,'market/box/'+uid,'devs/'+uid,'og/'+uid,'patron/'+uid,'pcred/'+uid,'trust/'+uid,'mods/'+uid,'testers/'+uid].map(c2dRead));
    const gid=typeof gmem==='string'?gmem:null;let G=null,gm=null;if(gid){G=await c2dRead('guilds/'+gid+'/info');gm=await c2dRead('guilds/'+gid+'/m/'+uid)}
    const roles=[];if(dev===true)roles.push('dev');if(mod)roles.push('mod');if(tester)roles.push('tester');
    const R={og:og||null,patron:patron||null,pcred:pcred||null,age:age&&age.b||null,nameKey:null,friends:friends||null,trust:trust||null,gifts:gifts||null,chests:chests||null,box:box||null,offers:null,
      roles,guild:gid?{id:gid,rank:gm&&gm.r||null,joined:gm&&gm.j||null}:null,missing:[],savedAt:sv.savedAt,from:'saves'};
    const win=await c2dFrame();const rec=await c2dConvert(win,{uid,save:S2,R});try{C2D.FR.remove()}catch(e){}C2D.FR=null;
    if(G&&gid&&typeof guildsLoad==='function'){const cp=G.cp&&typeof G.cp==='object'?G.cp:null;guildsLoad([{id:gid,name:G.n||'',tag:G.tag||'',col:G.col||'',cape:cp?{c:cp.c|0,s:cp.s|0,p:cp.p|0,t:cp.t|0,e:cp.e|0,x:cp.x|0}:null}])}
    /* the 3D character that's being replaced is backed up first */
    const cur=store.get('save',null);if(clHas(cur))await clBackup(why==='button'?'before2d':'device',cur);
    Object.assign(S,JSON.parse(JSON.stringify(FRESH)));const sum=importRecord(rec);if(S.dun)S.dun=null;sailing=false;[pl.x,pl.y,pl.z]=SPAWN;
    for(const p of plots){p.crop=null;p.stage=0;p.w=0;p.dirty=1}S.graves=[];S.from2d=Date.now();
    CL.ready=true;CL.lost=false;save();await clUpload(true);store.set('acct',uid);
    toast('Welcome back, '+sum.name+'! Your SkillQuest character came over: total level '+sum.total+'.','#5DA84A');setTimeout(()=>location.reload(),1200);return true}
  catch(e){clErr(e);c2dSay('Your SkillQuest character couldn\'t be brought over: '+(e.message||e));return false}
  finally{C2D.busy=false}}
/* first sign-in: no 3D save on the account yet, so bring the 2D character before anything else */
{const _cs=clStart;clStart=async function(u){try{const q=await CL.FB.db.get(clRef(clP('saves',u.uid)));if(!q.exists()){await CL.FB.db.set(clRef(clP('sess',u.uid)),{id:CL.sid,t:Date.now()});if(await c2dBring('first'))return}}catch(e){console.warn('[2d]',e)}return _cs.apply(this,arguments)}}
/* Menu > Account: bring it over again */
{const _ah=clAccountHTML;clAccountHTML=async function(){let h=await _ah.apply(this,arguments);if(CL.on&&CL.user)h+='<h4 style="margin-top:14px">Your SkillQuest (2D) character</h4><p class="dim">Replace this 3D character with your character from SkillQuest as it is now. This 3D character is backed up first (see Backups).</p><button class="btn" data-c2d="1" style="width:100%">Bring over my SkillQuest character</button>';return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-c2d]');if(!b)return;e.stopPropagation();if(!confirm('Replace this 3D character with your SkillQuest character? This one is backed up first.'))return;b.disabled=true;b.textContent='Bringing it over…';c2dBring('button')},true);

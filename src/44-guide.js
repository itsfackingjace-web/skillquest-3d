/* ===== 44 Getting started (2D section 117), the quest box opening the quest log, and a bug report box =====
   - A new character gets 2D's guided start in the quest box: talk to Elder Rowan, chop 3 wood by hand, make a wooden axe,
     chop 10 wood, bring it to the Elder, make a wooden pickaxe, mine 2 stone, build a campfire. Each step says what to press,
     a marker over the nearest tree, rock or the Elder shows where to go, the button to press glows when a step starts, when
     you're close, or if nothing has happened for 40 s, and every step pays 2D's small reward (20 gold at the end).
     Saves keep the step as S.gd (99 = finished or skipped). Characters already past the start (or imported) count as done.
     The quest log has "Skip the guide" while it runs.
   - Tapping the quest box opens the quest log (2D 117).
   - BUG under the minimap (2D's button): single-player 3D has nowhere to send it yet, so it writes the report (what you say,
     plus where you are and recent errors) and copies it for you to paste into #bugs on Discord. */
const GDONE=99;let GSTEP_AT=0,GLASTP=0,GSHOW=0,GGAIN={wood:0,stone:0},GLAST={wood:0,stone:0},GFX0=0;
const gNow=()=>performance.now()/1000,isTouch=()=>document.body.classList.contains('touch'),gKey=(pc,t)=>isTouch()?t:pc;
const gElder=()=>MAP.NPC.find(n=>n.k==='elder');
function gNearest(test){if(curRoom||S.dun||sailing)return null;const tx=Math.floor(pl.x/TV),ty=Math.floor(pl.z/TV);let best=null,bd=1e9;
  for(let j=-40;j<=40;j++)for(let i=-40;i<=40;i++){const n=nodeAtTile(tx+i,ty+j);if(!n||n.gone||n.st||!test(n))continue;const d=i*i+j*j;if(d<bd){bd=d;best={x:(n.tx+.5)*TM,z:(n.ty+.5)*TM,y:(n.gy||0)*VS}}}return best}
const gTree=()=>gNearest(n=>n.k==='tree'&&!n.dead)||gNearest(n=>NK[n.k]&&NK[n.k].sk===WC&&NK[n.k].lv<=lv(WC)),gRock=()=>gNearest(n=>n.k==='rock');
const gAtElder=()=>{const e=gElder();return e&&e.mesh?{x:e.wx,z:e.wz,y:e.mesh.position.y}:null};
const gNearElder=()=>{const e=gElder();return e&&Math.hypot(e.wx-pl.x*VS,e.wz-pl.z*VS)<4};
const GSTEPS=[
  {n:'Talk to Elder Rowan',how:()=>gKey('Walk up to Elder Rowan (follow the marker) and press Space to talk.','Walk up to Elder Rowan (follow the marker) and tap HIT to talk.'),done:()=>S.q.acc||S.q.i>0,at:gAtElder,btn:'hitBtn',near:gNearElder},
  {n:'Chop 3 wood with your hands',how:()=>gKey('Stand next to a tree and press Space to chop it. No axe needed yet!','Stand next to a tree and tap HIT to chop it. No axe needed yet!'),
    done:()=>GGAIN.wood>=3||toolTier('axe')>0||cnt('eq_axe')>0,prog:()=>Math.min(3,GGAIN.wood)+'/3',at:gTree,btn:'hitBtn',r:{g:5}},
  {n:'Make a wooden axe',how:()=>cnt('wood')<3?'You need 3 wood for an axe. Chop a little more first.':gKey('Press C to open Crafting and make a Wooden axe (3 wood).','Tap MENU, open Craft and make a Wooden axe (3 wood).'),
    done:()=>toolTier('axe')>0||cnt('eq_axe')>0,at:()=>cnt('wood')<3?gTree():null,btn:'menuBtn',r:{g:10}},
  {n:'Chop 10 wood for the Elder',how:()=>'Your axe chops faster. Keep going until you have 10 wood.',done:()=>cnt('wood')>=10||S.q.i>0,prog:()=>Math.min(10,cnt('wood'))+'/10',at:gTree,btn:'hitBtn',r:{g:5}},
  {n:'Bring the wood to Elder Rowan',how:()=>gKey('Walk back to Elder Rowan and press Space to hand over the wood.','Walk back to Elder Rowan and tap HIT to hand over the wood.'),done:()=>S.q.i>=1,at:gAtElder,btn:'hitBtn',near:gNearElder},
  {n:'Make a wooden pickaxe',how:()=>cnt('wood')<4?'A pickaxe takes 4 wood. Chop a little more first.':gKey('Press C and make a Wooden pickaxe (4 wood).','Tap MENU, open Craft and make a Wooden pickaxe (4 wood).'),
    done:()=>toolTier('pick')>0||cnt('eq_pick')>0,at:()=>cnt('wood')<4?gTree():null,btn:'menuBtn',r:{g:10}},
  {n:'Mine 2 stone',how:()=>gKey('Stand next to a grey rock and press Space to mine it.','Stand next to a grey rock and tap HIT to mine it.'),done:()=>GGAIN.stone>=2||cnt('stone')>=2,prog:()=>Math.min(2,Math.max(GGAIN.stone,cnt('stone')))+'/2',at:gRock,btn:'hitBtn',r:{g:5}},
  {n:'Build a campfire',how:()=>cnt('wood')<3?'A campfire takes 3 wood and 1 stone. Chop a bit more wood.':cnt('stone')<1?'A campfire takes 3 wood and 1 stone. Mine a rock.':gKey('Press F to build a campfire in front of you (3 wood + 1 stone).','Tap FIRE to build a campfire in front of you (3 wood + 1 stone).'),
    done:()=>S.xp[FM]>GFX0,at:()=>cnt('wood')<3?gTree():cnt('stone')<1?gRock():null,btn:'fireBtn',r:{g:10,cooked:2}}];
const gActive=()=>S.gd!=null&&S.gd<GSTEPS.length;
function gStart(){GSTEP_AT=gNow();GLASTP=GSTEP_AT;GSHOW=GSTEP_AT;GGAIN={wood:0,stone:0};GFX0=S.xp[FM];for(const k in GLAST)GLAST[k]=cnt(k)}
function gReward(r){if(!r)return'';const a=[];if(r.g){S.gold+=r.g;a.push(r.g+' gold')}if(r.cooked){give('cooked',r.cooked);a.push(r.cooked+' cooked meat')}return a.join(' and ')}
function gAdvance(){const st=GSTEPS[S.gd],got=gReward(st&&st.r);S.gd++;sfx('quest');
  if(S.gd>=GSTEPS.length){const g=gReward({g:20});S.gd=GDONE;say('Basics done! +'+g+'. Tap the quest box for your next job.');gLight(null);hudQuestDirty=true}
  else say('Done: '+st.n+'!'+(got?' +'+got:''));gStart();try{save()}catch(e){}}
/* the marker over where to go */
const GMARK=new T.Group();{const m=new T.MeshBasicMaterial({color:0xf8d048});const a=new T.Mesh(new T.ConeGeometry(.35,.7,4),m);a.rotation.x=Math.PI;GMARK.add(a);const b=new T.Mesh(boxG(.18,.5,.18),m);b.position.y=.55;GMARK.add(b)}
GMARK.visible=false;scene.add(GMARK);
let gLit=null;function gLight(id){if(gLit===id)return;if(gLit){const o=document.getElementById(gLit);if(o)o.classList.remove('sqglow')}gLit=id;if(id){const o=document.getElementById(id);if(o)o.classList.add('sqglow')}}
const gHint=document.createElement('div');gHint.id='gdhint';gHint.className='g3';gHint.style.cssText='display:none;margin-top:4px;padding:calc(4*var(--u)) calc(10*var(--u));font-size:calc(11.5*var(--u));line-height:1.35;max-width:calc(300*var(--u))';
{const q=$('#quest');if(q){q.after(gHint);q.style.cursor='pointer';q.addEventListener('click',()=>{if(!pnOpen&&!dead)openPanel('quests')})}}
{const st=document.createElement('style');st.textContent='@keyframes sqglow{0%,100%{box-shadow:0 0 0 2px #f8d048,0 0 10px 2px rgba(248,208,72,.7)}50%{box-shadow:0 0 0 3px #fff2a8,0 0 18px 6px rgba(248,208,72,.9)}}.sqglow{animation:sqglow 1s ease-in-out infinite}#chiprow .hchip{padding:0 2px;font-size:calc(10*var(--u));letter-spacing:0;overflow:hidden}#chiprow #camBtn{flex:0 0 auto;padding:0 5px}#chiprow #bugBtn{padding:0 5px}#chiprow #bOpts{padding:0}';document.head.appendChild(st)}
let gDecided=false;
function guideTick(dt){
  if(S.gd==null){S.gd=(S.q.i>0||S.q.acc&&S.q.prog>0||totalLv()-S.xp.length>6||S.gold>100)?GDONE:0;gStart();try{save()}catch(e){}}else if(!gDecided)gStart();gDecided=true;
  if(!gActive()||dead){GMARK.visible=false;gHint.style.display='none';gLight(null);return}
  for(const k in GLAST){const v=cnt(k);if(v>GLAST[k]){GGAIN[k]+=v-GLAST[k];GLASTP=gNow()}GLAST[k]=v}
  let g=0;while(gActive()&&g++<3){let d=false;try{d=GSTEPS[S.gd].done()}catch(e){}if(!d)break;gAdvance()}if(!gActive())return;
  const st=GSTEPS[S.gd];
  /* the quest box */
  const p=st.prog?st.prog():'',el=$('#quest');el.classList.remove('done');const html='<b>Getting started '+(S.gd+1)+'/'+GSTEPS.length+'</b><span>'+esc(st.n)+(p?'  '+p:'')+'</span>';if(el.innerHTML!==html)el.innerHTML=html;
  /* where to go */
  let at=null;try{at=st.at?st.at():null}catch(e){}if(at){GMARK.visible=true;GMARK.position.set(at.x,at.y+3.1+Math.sin(gNow()*3)*.2,at.z);GMARK.rotation.y+=dt*2}else GMARK.visible=false;
  /* the hint and the button */
  const t=gNow(),stuck=t-GLASTP>40,fresh=t-GSHOW<9;let near=false;try{near=st.near?st.near():false}catch(e){}
  gLight(!pnOpen&&(stuck||fresh||near)?st.btn:null);
  if((stuck||fresh)&&!pnOpen){const tx=st.how();if(gHint.textContent!==tx)gHint.textContent=tx;gHint.style.display='block';if(stuck&&t-GLASTP>40&&t-GSHOW>=9)GSHOW=t-0}else gHint.style.display='none'}
/* the quest log: where the guide is, and a way to skip it */
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='bug'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Report a bug';$('#pbody').innerHTML=bugHTML();return}const r=_rp.apply(this,arguments);
  if(pnOpen==='quests'&&gActive()){const b=$('#pbody');b.insertAdjacentHTML('afterbegin','<div class="row q now"><div class="grow"><b>Getting started '+(S.gd+1)+'/'+GSTEPS.length+':</b> '+esc(GSTEPS[S.gd].n)+'</div><button class="sb" data-gskip="1">Skip the guide</button></div>')}return r}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-gskip]')){S.gd=GDONE;gLight(null);GMARK.visible=false;gHint.style.display='none';hudQuestDirty=true;say('Guide skipped. Your quests are in the quest log.');try{save()}catch(x){}renderPanel()}});
/* ---- BUG ---- */
const BUGLOG=[];addEventListener('error',e=>{BUGLOG.push((e.message||'error')+' @'+(e.lineno||'?'));if(BUGLOG.length>8)BUGLOG.shift()});
function bugWhere(){if(curRoom)return'in '+(curRoom.home?'your home':'a building')+' ('+curRoom.id+')';if(S.dun&&dunFloor)return'in '+dunFloor.D.n+', floor '+(dunFloor.f+1);if(sailing)return'sailing';const r=curReg&&curReg();return(r?'on '+(r.name||r.n||r.id):'on Hollow Island')+' at tile '+Math.floor(pl.x/TV)+', '+Math.floor(pl.z/TV)}
function bugText(){const t=($('#bugt')||{}).value||'';return'SkillQuest 3D bug report\nWhat happened: '+t.trim()+'\nWhere: '+bugWhere()+'\nPlayer: '+(S.name||'?')+', total level '+totalLv()+', day '+S.day+'\nDevice: '+(isTouch()?'touch':'computer')+', '+innerWidth+'x'+innerHeight+'\n'+navigator.userAgent+(BUGLOG.length?'\nRecent errors: '+BUGLOG.join(' | '):'')}
function bugHTML(){return'<p>What went wrong? Say what you were doing and what you expected.</p><textarea id="bugt" rows="5" style="width:100%;box-sizing:border-box;font:inherit;padding:8px;border-radius:6px;border:2px solid #5a3a1a" placeholder="I was… and then…"></textarea>'+
  '<p class="dim">SkillQuest 3D is single-player for now, so it can\'t send this yet. COPY REPORT copies it with where you are and any recent errors, ready to paste into #bugs on Discord.</p><button class="sb wide" data-bug="copy">COPY REPORT</button><pre id="bugout" style="display:none;white-space:pre-wrap;font-size:11px;user-select:all"></pre>'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bug]');if(!b)return;const txt=bugText(),o=$('#bugout');
  const ok=()=>{say('Bug report copied. Paste it into #bugs on Discord. Thank you!');sfx('pick')};
  try{navigator.clipboard.writeText(txt).then(ok,()=>{o.style.display='block';o.textContent=txt;say('Select the report below and copy it.')})}catch(x){o.style.display='block';o.textContent=txt}});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='bugt')e.stopPropagation()},true);
{const row=$('#chiprow');if(row){const b=document.createElement('button');b.id='bugBtn';b.className='g3 hchip';b.style.cssText='flex:0 0 auto;padding:0 7px';b.textContent='BUG';b.setAttribute('aria-label','Report a bug');b.onclick=()=>{if(pnOpen)closePanel();openPanel('bug')};row.appendChild(b)}}
{const _hq=homeTick;homeTick=function(dt){const o=_hq.apply(this,arguments);try{guideTick(dt)}catch(e){}return o}}
if(window.SQ3D_TEST)window.__sqgd={GSTEPS,guideTick,gActive,bugText,get mark(){return GMARK}};

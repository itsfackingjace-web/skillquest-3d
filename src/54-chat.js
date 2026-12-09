/* 54. Chat and commands (Jace, 8 Dec: "add chat so I can test out my dev commands").
   Enter opens the chat (or "/" with the slash typed), Esc closes it; on touch, Menu > Chat. Until there's multiplayer only you
   see what you type; the lines fade after a few seconds and come back while the chat is open.
   Everyone: /help, /stuck, the emotes (/wave, /bow, /dance ...). Player-to-player commands (/w, /trade, /p ...) say they come
   with multiplayer.
   Developers: 2D's commands (/dev for the list): /give, /find, /gold, /xp, /heal, /boss, /castle, /pet, /meteor, /treasure,
   plus 2D Dev Suite Test-tab tools as commands: /tp, /time, /god, /spawn, /level. 3D has no sign-in yet, so you prove you're
   the developer once with "/devlogin your@email": the email is checked against the same SHA-256 fingerprint 2D uses
   (2D 072) and only the fingerprint is kept on this device. Everything only changes this device's save. */
const CHAT={open:false,log:[],el:null,inp:null,dev:false};
const DEVH='aff058455fade890eb657f9ab77ae1fcb2aa28ff218bb6c17bb37427a999d121';
function sha256hex(str){const b=new TextEncoder().encode(str),K=[],H=[];let n=2,c=0;const fr=x=>(x-Math.floor(x))*4294967296|0;
 while(c<64){let p=true;for(let f=2;f*f<=n;f++)if(n%f===0){p=false;break}if(p){if(c<8)H[c]=fr(Math.pow(n,1/2));K[c++]=fr(Math.pow(n,1/3))}n++}
 const L=b.length,m=new Uint8Array(((L+9+63)>>6)<<6);m.set(b);m[L]=0x80;const bits=L*8;for(let i=0;i<4;i++)m[m.length-1-i]=bits>>>(8*i)&255;
 const w=new Int32Array(64),r=(x,k)=>x>>>k|x<<(32-k);
 for(let o=0;o<m.length;o+=64){for(let i=0;i<16;i++)w[i]=m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3];
  for(let i=16;i<64;i++){const a=w[i-15],d=w[i-2];w[i]=(r(a,7)^r(a,18)^a>>>3)+w[i-7]+(r(d,17)^r(d,19)^d>>>10)+w[i-16]|0}
  let[a,bb,cc,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+w[i]|0,t2=(r(a,2)^r(a,13)^r(a,22))+(a&bb^a&cc^bb&cc)|0;h=g;g=f;f=e;e=d+t1|0;d=cc;cc=bb;bb=a;a=t1+t2|0}
  H[0]=H[0]+a|0;H[1]=H[1]+bb|0;H[2]=H[2]+cc|0;H[3]=H[3]+d|0;H[4]=H[4]+e|0;H[5]=H[5]+f|0;H[6]=H[6]+g|0;H[7]=H[7]+h|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
try{CHAT.dev=localStorage.getItem('sq3d_dev')===DEVH}catch(e){}
const isDev=()=>CHAT.dev;
/* ---- the box ---- */
{const st=document.createElement('style');st.textContent='#chat{position:absolute;left:max(10px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));width:min(420px,calc(100vw - 20px));z-index:7;pointer-events:none;font:600 13px/1.35 var(--pf,ui-monospace,monospace)}'+
 '#chat .cl{display:flex;flex-direction:column;gap:2px;max-height:40vh;overflow:hidden}#chat.open .cl{overflow-y:auto;pointer-events:auto;background:rgba(20,14,8,.55);padding:6px 8px;border-radius:4px}'+
 '#chat .ln{color:#fff;text-shadow:0 1px 0 #000,1px 0 0 #000,0 0 3px #000;transition:opacity .6s;word-break:break-word}#chat .ln.sys{color:#ffd88a}#chat .ln.dev{color:#9fe0ff}#chat .ln.err{color:#ff9a8a}#chat .ln.old{opacity:0}#chat.open .ln.old{opacity:1}'+
 '#chat .ci{display:none;margin-top:4px;pointer-events:auto}#chat.open .ci{display:flex}#chat .ci input{flex:1;font:inherit;font-size:14px;padding:6px 8px;border:2px solid #5a3a1a;background:#f8ecd0;color:#2a1a08;outline:none}';document.head.appendChild(st)
 const el=document.createElement('div');el.id='chat';el.innerHTML='<div class="cl"></div><div class="ci"><input id="chatIn" maxlength="200" autocomplete="off" placeholder="Say something, or /help"></div>';(document.getElementById('game')||document.body).appendChild(el);
 CHAT.el=el;CHAT.inp=el.querySelector('input');
 CHAT.inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const t=CHAT.inp.value;CHAT.inp.value='';chatSend(t);chatClose();e.preventDefault()}else if(e.key==='Escape'){chatClose();e.preventDefault()}});
 CHAT.inp.addEventListener('keyup',e=>e.stopPropagation())}
function chatPlace(){const h=$('#hint'),hv=h&&h.style.display!=='none'&&getComputedStyle(h).display!=='none'&&h.offsetHeight;CHAT.el.style.bottom='calc(max(14px, env(safe-area-inset-bottom)) + '+(hv?h.offsetHeight+10:0)+'px)'}
function chatLine(t,cls){const cl=CHAT.el.querySelector('.cl'),d=document.createElement('div');d.className='ln'+(cls?' '+cls:'');d.textContent=t;cl.appendChild(d);while(cl.children.length>60)cl.firstChild.remove();cl.scrollTop=cl.scrollHeight;
 setTimeout(()=>d.classList.add('old'),9000);chatPlace()}
const chOut=t=>chatLine(t,'dev'),sysl=t=>chatLine(t,'sys');
function chatOpen(pre){if(!started||dead)return;CHAT.open=true;CHAT.el.classList.add('open');chatPlace();CHAT.inp.value=pre||'';for(const k in keys)keys[k]=false;CHAT.inp.focus();{const n=CHAT.inp.value.length;try{CHAT.inp.setSelectionRange(n,n)}catch(e){}}
 if(!CHAT.told){CHAT.told=1;sysl('Only you can see chat until SkillQuest 3D has multiplayer. Type /help for commands.')}}
function chatClose(){CHAT.open=false;CHAT.el.classList.remove('open');CHAT.inp.blur()}
addEventListener('keydown',e=>{if(CHAT.open||!started||pnOpen||smOpen||dead)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
 if(e.key==='Enter'){chatOpen('');e.preventDefault();e.stopImmediatePropagation()}else if(e.key==='/'){chatOpen('/');e.preventDefault();e.stopImmediatePropagation()}},true);
{const h=$('#hint');if(h)h.innerHTML=h.innerHTML.replace('J: emotes','J: emotes · Enter: chat')}
/* ---- commands ---- */
const normq=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,'');
function findItems(q){const nq=normq(q),keys0=Object.keys(IT).filter(k=>IT[k]&&IT[k].n);const ex=keys0.find(k=>k.toLowerCase()===q.toLowerCase())||keys0.find(k=>normq(IT[k].n)===nq);if(ex)return[ex];
 return keys0.filter(k=>normq(IT[k].n).includes(nq)||normq(k).includes(nq))}
const skillIdx=q=>{const nq=normq(q);let i=SKN.findIndex(n=>normq(n)===nq);if(i<0&&nq)i=SKN.findIndex(n=>normq(n).startsWith(nq));return i};
let FTFORCE=0,GOD=false;
{const _h=hurtPlayer;hurtPlayer=function(){if(GOD)return;return _h.apply(this,arguments)}}
function chatSend(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return;
 if(t[0]!=='/'){chatLine((S.name||'You')+': '+t);return}
 chatLine(t,'');const m=/^\/(\w+)\s*(.*)$/.exec(t);if(!m){sysl('Type /help for commands.');return}
 const c=m[1].toLowerCase(),a=m[2].trim()?m[2].trim().split(/\s+/):[];
 try{if(cmdAll(c,a)!==false)return;if(isDev()&&cmdDev(c,a)!==false)return}catch(e){chatLine('That command failed: '+e.message,'err');return}
 sysl('Unknown command /'+c+'. Type /help'+(isDev()?' or /dev':'')+'.')}
function cmdAll(c,a){
 if(c==='help'){sysl('Commands: /stuck · emotes: /'+Object.keys(EM3).join(' /')+(isDev()?' · developer: /dev':'')+'. Player commands (/w, /trade, /p, /ignore) come with multiplayer.');return}
 if(EM3[c]&&!a.length){emote(c);return}
 if(c==='stuck'||c==='unstuck'){if(S.dun){leaveDungeon('You find your way back outside.');return}sailing=false;const rm=curReg();if(rm){const sp=rm.R.spawn;pl.x=(rm.otx+sp[0])*TV+1.5;pl.z=sp[1]*TV+3.5}else[pl.x,pl.y,pl.z]=SPAWN;
  pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1;vel.set(0,0,0);rY=pl.y;fishing=null;wantKey='';say('You find your way back to solid ground.');return}
 if(['w','msg','pm','whisper','trade','p','party','ignore','unignore','block','unblock','mod','invite'].includes(c)){sysl('/'+c+' comes with multiplayer.');return}
 if(c==='devlogin'){const em=a.join('').toLowerCase();if(!em){sysl('Usage: /devlogin your@email');return}const ok=sha256hex(em)===DEVH;if(ok){CHAT.dev=true;try{localStorage.setItem('sq3d_dev',DEVH)}catch(e){}chOut('Developer commands are on for this device. Type /dev for the list.')}else chatLine('That email isn\'t the developer\'s.','err');return}
 if(c==='devlogout'){CHAT.dev=false;try{localStorage.removeItem('sq3d_dev')}catch(e){}sysl('Developer commands are off on this device.');return}
 return false}
function cmdDev(c,a){
 const done=()=>{try{save()}catch(e){}if(pnOpen)renderPanel()};
 if(c==='dev'||c==='devhelp'){chOut('Dev: /give item [n] · /find text · /gold n · /xp skill n · /level skill n · /heal · /god · /boss wisp|giant|demon|dragon [hp] · /boss off · /meteor [here|stop] · /treasure · /castle · /pet name · /tp hollow|island|dungeon name · /time day|dusk|night|dawn · /spawn monster [n] · /devlogout');return}
 if(c==='give'){if(a.length>=2&&/^\d+$/.test(a[1])&&skillIdx(a[0])>=0){const i=skillIdx(a[0]),xp=Math.min(1e8,+a[1]),n=Math.max(1,Math.min(1000,parseInt(a[2])||1)),k='xpb_'+i+'_'+xp;tomeReg(k);give(k,n);chOut('Gave you '+n+' × '+IT[k].n+'. Bag > READ.');done();return}
  let n=1;if(a.length>1&&/^\d+$/.test(a[a.length-1]))n=Math.min(100000,+a.pop());const q=a.join(' ');if(!q){chOut('Usage: /give item [n]');return}
  const r=findItems(q);if(r.length!==1){chOut(r.length?'Which one? '+r.slice(0,10).map(k=>k+' = '+IT[k].n).join(' · '):'No items match "'+q+'". Try /find.');return}
  give(r[0],n);chOut('Gave you '+n+' × '+IT[r[0]].n+'.');done();return}
 if(c==='find'){const q=a.join(' ');if(!q){chOut('Usage: /find text');return}const r=findItems(q);chOut(r.length?r.slice(0,12).map(k=>k+' = '+IT[k].n).join(' · ')+(r.length>12?' · (+'+(r.length-12)+' more)':''):'No items match "'+q+'".');return}
 if(c==='gold'){const n=Math.min(1e7,Math.max(0,parseInt(a[0])||0));S.gold+=n;chOut('Gave you '+n+' gold.');done();return}
 if(c==='xp'){const n=parseInt(a[a.length-1]),i=skillIdx(a.slice(0,-1).join(' '));if(i<0||!(n>0)){chOut('Usage: /xp skill amount  (skills: '+SKN.join(', ')+')');return}addXp(i,Math.min(5e7,n));chOut('Gave '+n+' '+SKN[i]+' XP.');done();return}
 if(c==='level'||c==='lvl'){const n=Math.max(1,Math.min(99,parseInt(a[a.length-1])||0)),i=skillIdx(a.slice(0,-1).join(' '));if(i<0||!n){chOut('Usage: /level skill 1-99');return}S.xp[i]=n>1?XT[n-1]:0;chOut(SKN[i]+' set to level '+n+'.');try{hudQuestDirty=true}catch(e){}done();return}
 if(c==='heal'){S.hp=maxHp();S.food=100;try{S.mana=maxMana()}catch(e){}chOut('Healed.');return}
 if(c==='god'){GOD=!GOD;chOut(GOD?'You can\'t be hurt. /god again to turn it off.':'You can be hurt again.');return}
 if(c==='boss'){const t=(a[0]||'').toLowerCase();if(['off','end','stop'].includes(t)){if(window.SQWBFORCE&&SQWBFORCE.dev){window.SQWBFORCE=null;WB.lairKey='';WB.slot=-1;chOut('Dev boss removed.')}else chOut('No dev boss is up.');return}
  if(!WBT[t]){chOut('Usage: /boss wisp|giant|demon|dragon [hp] · /boss off');return}if(S.dun){chOut('Go outside first.');return}const m0=curMap();if(!m0){chOut('Go outside first.');return}
  const hp=Math.max(1,Math.min(200000,parseInt(a[1])||WBT[t].hp));window.SQWBFORCE={dev:1,type:t,where:m0.id,hp};WB.slot=-1;WB.lairKey='';WB.lair=null;WB.told=-1;WB.dmg=0;
  chOut('Spawned '+(/^[AEIOU]/.test(WBT[t].n)?'an ':'a ')+WBT[t].n+' ('+hp+' HP) on '+m0.n+'. Its lair is shown in the quest box. Only you can see it. /boss off to remove it.');return}
 if(c==='meteor'||c==='meteorite'){const w=(a[0]||'').toLowerCase();if(w==='stop'){MT.SUM=null;MT.cur=null;chOut('Summoned meteor cleared.');return}const m0=curMap();if(!m0||S.dun){chOut('Go outside first.');return}
  let tx,ty;if(w==='here'){const T0=tilePos();tx=Math.floor(T0.tx)-(m0.otx||0);ty=Math.floor(T0.ty)}const sp=tx!=null?[tx,ty]:mtPick(mtMap(m0.id),Math.random()*1000);MT.SUM={t:Date.now()+60000,id:'u'+Date.now(),loc:m0.id,tx:sp[0],ty:sp[1]};MT.cur=null;
  chOut('☄️ Meteor summoned: it lands '+(w==='here'?'right here':'on '+m0.n)+' in 60 seconds. /meteor stop to cancel.');return}
 if(c==='treasure'){FTFORCE=1;chOut('A sunken chest is on your line: '+(fishing?'the next catch brings it up.':'cast your line, and the next catch brings it up.'));return}
 if(c==='davy'){chOut('Davy the ghost pirate isn\'t in 3D yet. /treasure gives a sunken chest.');return}
 if(c==='castle'){give('castle',1);chOut('Gave you a Castle. Open your Bag, pick it and press PLACE.');done();return}
 if(c==='pet'){const q=normq(a.join(' '));const ks=Object.keys(IT).filter(k=>/^pet_/.test(k));const k=ks.find(k=>normq(k.slice(4))===q)||ks.find(k=>normq(IT[k].n)===q)||ks.find(k=>normq(IT[k].n).includes(q)&&q);
  if(!q||!k){chOut('Usage: /pet name  (e.g. '+ks.slice(0,8).map(k=>IT[k].n.replace(/ pet$/i,'').toLowerCase()).join(', ')+' ...)');return}give(k,1);chOut('Gave you '+IT[k].n+'. Equip it from your Bag.');done();return}
 if(c==='tp'){const q=normq(a.join(' '));if(!q){chOut('Usage: /tp hollow|'+WMAPS.slice(1).map(m=>normq(m.n)).join('|')+'|dungeon name');return}
  const mp=WMAPS.find(m=>normq(m.n).includes(q)||normq(m.id)===q);if(mp){if(S.dun)leaveDungeon();if(curMap()&&curMap().id===mp.id){chOut('You are already on '+mp.n+'.');return}travelTo(mp.id);chOut('Off to '+mp.n+'.');return}
  const dk=Object.keys(DUNS).find(k=>normq(DUNS[k].n).includes(q));if(dk!=null){if(S.dun)leaveDungeon();enterDungeon(isNaN(+dk)?dk:+dk);chOut('Into the '+DUNS[dk].n+'.');return}chOut('No island or dungeon matches "'+a.join(' ')+'".');return}
 if(c==='time'){const w=(a[0]||'').toLowerCase(),F={dawn:.02,morning:.12,day:.3,noon:.33,dusk:.64,evening:.66,night:.8,midnight:.9}[w];if(F==null){chOut('Usage: /time dawn|day|dusk|night');return}S.time=Math.floor(S.time/DAYLEN)*DAYLEN+DAYLEN*F;chOut('It is now '+w+'.');return}
 if(c==='spawn'){const q=normq(a.filter(x=>!/^\d+$/.test(x)).join(' ')),n=Math.max(1,Math.min(20,parseInt(a.find(x=>/^\d+$/.test(x)))||1));const k=Object.keys(MOBDEF).find(k=>normq(k)===q)||Object.keys(MOBDEF).find(k=>normq(MOBDEF[k].n||'')===q)||Object.keys(MOBDEF).find(k=>q&&normq(MOBDEF[k].n||k).includes(q));
  if(!k||/^wb_/.test(k)){chOut('Usage: /spawn monster [n]  (e.g. slime, wolf, skeleton, bat, scorpion)');return}const[fx,fz]=faceVec();
  for(let i=0;i<n;i++){const x=pl.x+fx*6+(Math.random()-.5)*4,z=pl.z+fz*6+(Math.random()-.5)*4;spawnMob(k,x,z,groundV(Math.floor(x),Math.floor(z))+1,S.dun?{dun:1}:undefined)}chOut('Spawned '+n+' × '+(MOBDEF[k].n||k)+'.');return}
 if(c==='suite'){if(typeof openDevSuite==='function')openDevSuite();else chOut('The 3D Dev Suite is on its way.');return}
 return false}
/* /treasure: the next reeled-in catch is a sunken chest (46's 1-in-500 roll) */
if(window.SQ3D_TEST)window.__sqchat={CHAT,chatSend,chatOpen,isDev,sha256hex};

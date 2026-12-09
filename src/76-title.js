/* 76. The title screen (2D section 061's, Emerald-style; Jace, 9 Dec: "there's no title screen"). The same green sky with three layers
   of pixel clouds and twinkles, SKILLQUEST with "3D" under it, PRESS START, then the menu: CONTINUE (your name, total level, gold) or
   NEW GAME, SIGN IN WITH GOOGLE, WIKI, OPTIONS, REPORT A BUG, and a status line. On the hosted copy you sign in to play, as on
   skillquestmmo.com (2D's strict mode). Leaderboards (2D has them here) come with multiplayer. NEW GAME opens the character
   creator (the old start card); a game already started never shows it again. */
const TS3={open:true,stage:0};
{const st=document.createElement('style');st.textContent=`
#sq3ts{position:fixed;inset:0;z-index:95;overflow-x:hidden;overflow-y:auto;background:linear-gradient(#051e15,#0b3624 40%,#17573a 72%,#2a7a4a);color:#f8f8f8;font-family:"Pixelify Sans",monospace;display:flex;flex-direction:column;align-items:center;user-select:none;-webkit-user-select:none}
#sq3ts .tsc{position:absolute;left:0;right:0;background-repeat:repeat-x;background-size:auto 100%;image-rendering:pixelated;pointer-events:none}
#sq3ts .tsc.c1{top:6%;height:18vh;opacity:.45}#sq3ts .tsc.c2{bottom:10%;height:26vh;opacity:.75}#sq3ts .tsc.c3{bottom:-2%;height:20vh;opacity:1}
#sq3ts .tssp{position:absolute;width:4px;height:4px;background:#d8f8c8;pointer-events:none;animation:tstw3 2.4s steps(2) infinite}@keyframes tstw3{50%{opacity:0}}
#sq3ts .tslg{position:relative;margin-top:max(9vh,24px);text-align:center;z-index:2}
#sq3ts .tsl1{font:700 clamp(40px,11vw,86px) "Pixelify Sans",monospace;letter-spacing:.06em;color:#f8d048;text-shadow:4px 4px 0 #a04818,8px 8px 0 #0a2214}
#sq3ts .tsl2{font:700 clamp(22px,6vw,40px) "Pixelify Sans",monospace;letter-spacing:.5em;color:#f8f8f8;text-shadow:3px 3px 0 #0a2214;margin-top:4px}
#sq3ts .tsps{position:relative;z-index:2;margin:10vh 0 0;background:none;border:0;color:#f8f8f8;font:700 clamp(20px,5.5vw,30px) "Pixelify Sans",monospace;letter-spacing:.2em;padding:10px 18px;cursor:pointer;text-shadow:3px 3px 0 #0a2214;animation:tsbl3 1.1s steps(1) infinite}@keyframes tsbl3{50%{opacity:0}}
#sq3ts .tsmn{position:relative;z-index:2;margin-top:6vh;width:min(92vw,460px);display:none;flex-wrap:wrap;gap:8px}
#sq3ts .tsmn button{position:relative;font:700 clamp(15px,4vw,20px) "Pixelify Sans",monospace;letter-spacing:.06em;text-align:left;padding:14px 16px 14px 30px;background:#f8f8f0;color:#303030;border:4px solid #383838;border-radius:6px;box-shadow:inset -3px -3px 0 #c8c8c0;cursor:pointer;width:100%}
#sq3ts .tsmn button:hover::before,#sq3ts .tsmn button:focus::before{content:'▶';position:absolute;left:10px;color:#e04030}
#sq3ts .tsmn button.half{width:calc(50% - 4px);font-size:clamp(12px,3vw,17px)}
#sq3ts .tsci{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;margin-top:8px;font-weight:500;font-size:15px;color:#3058c8}#sq3ts .tsci span:nth-child(2n){color:#404040;text-align:right}
#sq3ts .tsst{width:100%;font-size:13px;color:#e8f8e0;text-align:center;text-shadow:2px 2px 0 #0a2214;min-height:16px}
#sq3ts .tsft{position:relative;z-index:2;margin-top:auto;width:100%;max-width:640px;display:flex;justify-content:space-between;padding:12px 8px;font-size:12px;letter-spacing:.08em;color:#c8e8c8;text-shadow:2px 2px 0 #0a2214}`;document.head.appendChild(st)}
const tsEl3=document.createElement('div');tsEl3.id='sq3ts';
tsEl3.innerHTML='<div class="tsc c1"></div><div class="tsc c2"></div><div class="tsc c3"></div><div class="tslg"><div class="tsl1">SKILLQUEST</div><div class="tsl2">3D</div></div>'+
  '<button class="tsps" id="tsps3">PRESS START</button><div class="tsmn" id="tsmn3"></div><div class="tsft"><span>&copy; 2026 SKILLQUEST</span><span id="tsft3"></span></div>';
document.body.appendChild(tsEl3);
/* 2D's pixel clouds: three layers of soft blobs on a 2px grid */
{const mk=(w,h,col,hi,seed,base=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  const blobs=[];for(let i=0;i<9;i++)blobs.push([rnd()*w,h*(.45+rnd()*.4),6+rnd()*14]);
  for(let y=0;y<h;y+=2)for(let X=0;X<w;X+=2){let v=0;for(const[bx,by,br]of blobs)for(const o of[-w,0,w]){const d=Math.hypot(X+o-bx,(y-by)*1.6);if(d<br)v=Math.max(v,1-d/br)}
   if(base&&y>h*.78)v=1;if(v>0){x.fillStyle=v>.55&&y<h*.7?hi:col;x.fillRect(X,y,2,2)}}return c.toDataURL()};
 [['1',mk(256,40,'#1f5c3c','#2f7a4e',7,false)],['2',mk(256,48,'#2a7048','#46965e',19)],['3',mk(256,40,'#2f7a4a','#58a868',31)]].forEach(([k,u])=>{tsEl3.querySelector('.tsc.c'+k).style.backgroundImage='url('+u+')'});
 for(let i=0;i<14;i++){const s=document.createElement('i');s.className='tssp';s.style.left=(4+Math.random()*92)+'%';s.style.top=(3+Math.random()*45)+'%';s.style.animationDelay=(-Math.random()*2.4)+'s';tsEl3.appendChild(s)}}
let tsCl=0;setInterval(()=>{if(!TS3.open)return;tsCl+=1;tsEl3.querySelectorAll('.tsc').forEach((e,i)=>e.style.backgroundPosition=(-tsCl*(i+1)*.5)+'px 0')},60);
const tsHasSave=()=>{const s=store.get('save',null);return!!(s&&s.name)};
const tsTotal=()=>{let t=0;for(let i=0;i<16;i++)t+=lv(i);return t};
function tsMenu3(){if(!TS3.open)return;const gate=typeof CL!=='undefined'&&CL.on&&!(CL.user&&CL.ready);let h='';const btn=(a,html,c)=>{h+='<button data-ts="'+a+'"'+(c?' class="'+c+'"':'')+'>'+html+'</button>'};
  if(!gate){if(tsHasSave())btn('go','CONTINUE<div class="tsci"><span>PLAYER</span><span>'+esc(S.name||'?')+'</span><span>TOTAL LV</span><span>'+tsTotal()+'</span><span>GOLD</span><span>'+(S.gold|0).toLocaleString()+'</span></div>');else btn('new','NEW GAME')}
  if(typeof CL!=='undefined'&&CL.on&&!CL.user)btn('in','SIGN IN WITH GOOGLE');
  btn('wk','WIKI'+(typeof wkNew3==='function'&&wkNew3()?' · NEW!':''),'half');btn('opt','OPTIONS','half');btn('bug','REPORT A BUG','half');if(typeof isDev==='function'&&isDev())btn('imp','IMPORT A FILE','half');
  const st=typeof CL==='undefined'||!CL.on?'':CL.err?CL.err:!CL.FB?'Connecting…':!CL.known?'Connecting…':!CL.user?'Sign in with Google to play. Your character is saved to your Google account, on every device.':!CL.ready?'Loading your save…':'Online as '+(CL.user.displayName||'').split(' ')[0];
  h+='<div class="tsst">'+esc(st)+'</div>';const m=$('#tsmn3');if(m.innerHTML!==h)m.innerHTML=h}
function tsStage3(n){TS3.stage=n;$('#tsps3').style.display=n?'none':'block';$('#tsmn3').style.display=n?'flex':'none';if(n)tsMenu3()}
function tsHide(){tsEl3.style.display='none'}function tsShow(){if(started)return;TS3.open=true;tsEl3.style.display='flex';tsStage3(1)}
function tsClose3(){TS3.open=false;tsEl3.style.display='none'}
$('#tsps3').onclick=()=>{try{audioOn()}catch(e){}sfx('pick');tsStage3(1)};
tsEl3.addEventListener('click',e=>{if(TS3.stage===0&&e.target.id!=='tsps3'){$('#tsps3').click();return}const b=e.target.closest('[data-ts]');if(!b)return;const a=b.dataset.ts;sfx('pick');
  if(a==='go'){tsClose3();$('#cont').click()}
  else if(a==='new'){tsClose3();$('#start').classList.remove('hidden');try{$('#newChar').click()}catch(x){}$('#cont').classList.add('hidden');$('#impBtn').classList.add('hidden');$('#newChar').classList.add('hidden');const cb=$('#clBox');if(cb)cb.style.display='none'}
  else if(a==='in')clSignIn();
  else if(a==='wk'){tsHide();openWiki(wkNew3()?'patch':null)}
  else if(a==='opt'){tsHide();openPanel('opts')}
  else if(a==='bug'){tsHide();openPanel('bug')}
  else if(a==='imp'){tsHide();$('#start').classList.remove('hidden');$('#impBtn').click()}});
document.addEventListener('keydown',e=>{if(!started&&TS3.open&&e.key==='Escape'&&pnOpen){e.preventDefault();e.stopImmediatePropagation();closePanel();return}if(!TS3.open||tsEl3.style.display==='none')return;if(TS3.stage===0&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();$('#tsps3').click()}},true);
/* coming back to the title from Options, the wiki or the bug box before the game has started */
{const _cp=closePanel;closePanel=function(){const r=_cp.apply(this,arguments);if(!started&&TS3.open&&$('#start').classList.contains('hidden'))tsShow();return r}}
{const _cw=closeWiki;closeWiki=function(){const r=_cw.apply(this,arguments);if(!started&&TS3.open)tsShow();return r}}
setInterval(tsMenu3,500);
{const _sp=startPlaying;startPlaying=function(){tsClose3();return _sp.apply(this,arguments)}}
/* the old start card stays hidden behind the title until NEW GAME */
try{$('#start').classList.add('hidden')}catch(e){}

/* 75. Options, filled in to match 2D's (Jace, 9 Dec: "verify that the options hud has everything it needs"). 2D's Options has, and 3D now has:
   Sound effects volume (− / + / ON; 3D only had on/off), Controls help ON/OFF (the Controls box), Chat SHOWN/HIDDEN, Screen shake ON/OFF,
   the cursor (2D's nine, 74) and Cursor size, Fullscreen, Sign in with Google / Sign out, Report a bug, "Check for updates" with the
   version (2D 130: fetches the page uncached and compares the first patch note), Start a new game, and Credits (2D 218's text).
   Saved on this device. Still to come with multiplayer: "Show my name overhead". 2D's "Open the game in its own tab" is for its
   Claude artifact copy only. */
let SFXV=store.get('sfxv',1),SHAKEON=store.get('shake',true),CHATSHOWN=store.get('chatshown',true);
{const _t=tone;tone=function(f,d,type,v,slide){return _t(f,d,type,(v==null?.06:v)*SFXV,slide)}}
{const _n=noise;noise=function(d,v,hp){return _n(d,(v==null?.08:v)*SFXV,hp)}}
setInterval(()=>{if(!SHAKEON&&typeof SHAKE!=='undefined'&&SHAKE>0)SHAKE=0},50);
function optChat(){const c=$('#chat');if(c)c.style.visibility=CHATSHOWN||(typeof CHAT!=='undefined'&&CHAT.open)?'':'hidden'}setInterval(optChat,300);
if(store.get('hintoff',false))try{$('#hint').classList.add('hidden')}catch(e){}
const UPD={st:'',v:null};
async function updCheck(){UPD.st='checking';renderPanel();try{const r=await fetch(location.pathname+'?upd='+Date.now(),{cache:'no-store'});const t=await r.text();const m=t.match(/const PATCH3=\[\s*\{v:'([^']+)'/);
  if(!m)throw 0;UPD.v=m[1]!==PATCH3[0].v?m[1]:null;UPD.st=UPD.v?'new':'latest'}catch(e){UPD.st='fail'}renderPanel()}
const optRow=(t,sub,right)=>'<div class="row" style="align-items:center"><div class="grow"><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+right+'</div>';
const optB=(a,t,on)=>'<button class="sb" data-o="'+a+'" style="width:auto;margin:0 0 0 4px;padding:6px 10px'+(on===false?';opacity:.6':'')+'">'+t+'</button>';
function optHTML(){const hintOn=!$('#hint').classList.contains('hidden');let h='';
  h+=optRow('Sound effects','Volume '+Math.round(SFXV*100)+'%',optB('sfx-','−')+optB('sfx+','+')+optB('sfxon',sfxOn?'ON':'OFF',sfxOn));
  h+=optRow('Controls help','The Controls box (H)',optB('hint',hintOn?'ON':'OFF',hintOn));
  h+=optRow('Chat','The chat box over the game',optB('chat',CHATSHOWN?'SHOWN':'HIDDEN',CHATSHOWN));
  h+=optRow('Screen shake','Big hits, slams and meteors',optB('shake',SHAKEON?'ON':'OFF',SHAKEON));
  h+='<h4 style="margin:12px 0 6px">Cursor</h4><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'+CURK.map(([k,n])=>{const img=k==='sys'?'':k==='off'?(S.eq&&S.eq.off?'<img src="'+icon(S.eq.off)+'" style="width:24px;height:24px;image-rendering:pixelated;transform:rotate(-90deg)">':''):'<img src="'+curUrl(k==='inv'?'inv':k,2)+'" style="width:24px;height:24px;image-rendering:pixelated'+(k==='inv'?';filter:invert(1)':'')+'">';
    return'<button class="sb" data-o="cur_'+k+'" style="margin:0;padding:8px 4px;font-size:12px;'+(CU.k===k?'outline:3px solid #f8d048':'')+'">'+img+'<br>'+n+(k==='off'&&!(S.eq&&S.eq.off)?' <small>(empty)</small>':'')+'</button>'}).join('')+'</div>';
  h+=optRow('Cursor size','',optB('curL',CU.big?'LARGE':'NORMAL'));
  h+=optRow('Fullscreen','',optB('fs',document.fullscreenElement?'ON':'OFF',!!document.fullscreenElement));
  if(typeof CL!=='undefined'&&CL.on)h+=CL.user?optRow('Signed in','as '+esc(CL.user.displayName||CL.user.email||''),'<button class="sb" data-cl="out" style="width:auto;margin:0;padding:6px 10px">Sign out</button>'):'<button class="sb wide primary" data-cl="in" style="margin:8px 0 0">Sign in with Google (play online)</button>';
  h+='<button class="sb wide" data-o="bug" style="margin:8px 0 0">Report a bug</button>';
  h+='<button class="sb wide" data-o="upd" style="margin:6px 0 0">'+(UPD.st==='checking'?'Checking…':UPD.st==='new'?'UPDATE NOW: version '+esc(UPD.v):'Check for updates')+'<br><small>'+(UPD.st==='latest'?'You have the newest version, '+esc(PATCH3[0].v)+'.':UPD.st==='fail'?'Couldn\'t check. You have version '+esc(PATCH3[0].v)+'.':'You have version '+esc(PATCH3[0].v)+'.')+'</small></button>';
  h+='<button class="sb wide" data-o="credits" style="margin:6px 0 10px">Credits</button>';
  return h}
const CRED={p:null};
async function credLoad(){if(CRED.p||typeof CL==='undefined'||!CL.user)return;try{const q=await CL.FB.db.get(clRef('pcred'));const v=q.exists()?q.val():{};CRED.p=Object.values(v).map(x=>x&&x.n).filter(Boolean).sort((a,b)=>a.localeCompare(b))}catch(e){CRED.p=[]}if(pnOpen==='credits')renderPanel()}
function credHTML(){credLoad();const signed=typeof CL!=='undefined'&&CL.user;
  return'<h4>Head Developer</h4><p>Jace Holman</p><h4>Lead Administrator</h4><p>Heather Holman</p><h4>Special thanks</h4><p>To my kids and nephews, for inspiring me to make SkillQuest into something they would love. And to every player who tests the game, reports bugs and shares ideas.</p>'+
   '<h4>Patrons</h4>'+(!signed?'<p class="dim">Sign in to see the Patrons.</p>':CRED.p?(CRED.p.length?'<p class="dim">Listed alphabetically. Thank you for keeping the game going.</p><ul>'+CRED.p.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'<p class="dim">No Patrons yet.</p>'):'<p class="dim">Loading…</p>')+
   '<h4>Music</h4><p>Instrument samples from the FluidR3_GM SoundFont by Frank Wen (CC BY 3.0).</p><h4>Lettering</h4><p>Pixelify Sans by Stefie Justprince (SIL Open Font License).</p><h4>3D engine</h4><p>three.js (MIT License).</p><button class="sb wide" data-o="back">Back</button>'}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='credits'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Credits';$('#pbody').innerHTML=credHTML();return}
  const r=_rp.apply(this,arguments);try{if(pnOpen==='opts'){const b=$('#pbody');if(b&&!b.querySelector('#optx')){
    b.querySelectorAll('label.row').forEach(l=>{if(/Sound effects/.test(l.textContent))l.remove()});
    const d=document.createElement('div');d.id='optx';d.innerHTML=optHTML();b.insertBefore(d,b.firstChild)}}}catch(e){console.warn('opts',e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-o]');if(!b)return;e.stopPropagation();const a=b.dataset.o;sfx('pick');
  if(a==='sfx-'||a==='sfx+'){SFXV=Math.max(0,Math.min(1,Math.round((SFXV+(a==='sfx+'?.1:-.1))*10)/10));store.set('sfxv',SFXV);if(SFXV>0&&!sfxOn){sfxOn=true;store.set('sfx',true)}}
  else if(a==='sfxon'){sfxOn=!sfxOn;store.set('sfx',sfxOn)}
  else if(a==='hint'){const h=$('#hint');h.classList.toggle('hidden');store.set('hintoff',h.classList.contains('hidden'))}
  else if(a==='chat'){CHATSHOWN=!CHATSHOWN;store.set('chatshown',CHATSHOWN);optChat()}
  else if(a==='shake'){SHAKEON=!SHAKEON;store.set('shake',SHAKEON)}
  else if(a.startsWith('cur_'))curSet(a.slice(4),null);
  else if(a==='curL')curSet(null,!CU.big);
  else if(a==='fs'){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>say('This browser won\'t go fullscreen here.'))}catch(x){}setTimeout(renderPanel,300)}
  else if(a==='bug'){closePanel();openPanel('bug');return}
  else if(a==='upd'){if(UPD.st==='new'){try{save()}catch(x){}location.reload();return}updCheck();return}
  else if(a==='credits'){openPanel('credits');return}
  else if(a==='back'){openPanel('opts');return}
  if(pnOpen==='opts'){const x=$('#optx');if(x)x.innerHTML=optHTML()}},true);

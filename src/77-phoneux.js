/* 77. Phone fixes from Jace's review (9 Dec: "look at it from the mobile user's perspective").
   - Messages never cover an open panel: while one is open, the message box (which phones show along the top) is hidden and the
     message shows in a slim line at the bottom of the panel instead.
   - Report a bug sends the report when you're signed in, to the same bug inbox 2D uses (bugs/, marked [3D]), where the Dev Suite's
     Bugs screen lists it. COPY REPORT stays for when you're signed out. */
{const st=document.createElement('style');st.textContent=`body.pnopen #msg{display:none!important}
#pmsg{flex-shrink:0;min-height:0;max-height:0;overflow:hidden;padding:0 12px;font:600 13px "Pixelify Sans",monospace;color:#3a2410;background:#f8e8b8;border-top:2px solid var(--edge);transition:max-height .2s,padding .2s}
#pmsg.on{max-height:60px;padding:7px 12px}`;document.head.appendChild(st)}
{const sh=$('#sheet');if(sh){const d=document.createElement('div');d.id='pmsg';sh.appendChild(d)}}
let PMSGT=0;
{const _op=openPanel;openPanel=function(){const r=_op.apply(this,arguments);document.body.classList.add('pnopen');return r}}
{const _cp=closePanel;closePanel=function(){const r=_cp.apply(this,arguments);if(!pnOpen){document.body.classList.remove('pnopen');const m=$('#pmsg');if(m)m.classList.remove('on')}return r}}
{const _s=say;say=function(t){const r=_s.apply(this,arguments);try{if(pnOpen){const m=$('#pmsg');if(m){m.textContent=String(t);m.classList.add('on');clearTimeout(PMSGT);PMSGT=setTimeout(()=>m.classList.remove('on'),3200)}}}catch(e){}return r}}
/* ---------- Report a bug: send it ---------- */
{const _bh=bugHTML;bugHTML=function(){let h=_bh.apply(this,arguments);if(typeof CL!=='undefined'&&CL.user&&CL.FB){
  h=h.replace(/<p class="dim">SkillQuest 3D is single-player for now[^<]*<\/p>/,'<p class="dim">SEND goes straight to the developers, with where you are and any recent errors.</p><button class="sb wide primary" data-bugsend="1" style="margin:0 0 6px">SEND</button>');
  h=h.replace('data-bug="copy">COPY REPORT','data-bug="copy">Copy instead')}return h}}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-bugsend]');if(!b)return;e.stopPropagation();
  const what=(($('#bugt')||{}).value||'').trim();if(what.length<4){say('Say what went wrong first.');return}
  b.disabled=true;b.textContent='Sending…';
  try{const d=CL.FB.db,txt=bugText().replace(/^SkillQuest 3D bug report\n/,'');
    await d.push(d.ref(CL.FB.D,'bugs'),{what:('[3D] '+txt).slice(0,1500),u:CL.user.uid,n:String(CL.user.displayName||'').split(' ')[0].slice(0,12),t:d.serverTimestamp()});
    $('#bugt').value='';b.textContent='SENT';say('Bug report sent. Thank you!');sfx('lvl')}
  catch(x){b.disabled=false;b.textContent='SEND';say('It couldn\'t be sent. Use Copy instead and paste it into #bugs on Discord.')}},true);
/* ---------- the phone HUD ----------
   One thumb cluster around a big HIT in the corner: JUMP to its left, ROLL above it, EAT between them. FIRE shows only when you can
   build or feed a campfire; ULT only with an ultimate; SAIL only by the water (as before). There's no RUN button: push the walk stick
   all the way out to run (the RUN chip and the ULT chip, which repeated the buttons, are gone on phones). Bigger status bars; the
   quest box is one line on phones (tap it for the quest log). */
{const st=document.createElement('style');st.textContent=`
body.touch #runBtn,body.touch .chip.run,body.touch .ultchip{display:none!important}
body.touch #touchBtns .oct,body.touch #jumpBtn,body.touch #rollBtn,body.touch #sailBtn{position:fixed!important;margin:0!important}
body.touch #hitBtn{width:92px!important;height:92px!important;right:calc(max(12px,env(safe-area-inset-right)) + 0px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 4px);font-size:19px}
body.touch #jumpBtn{width:66px;height:66px;right:calc(max(12px,env(safe-area-inset-right)) + 100px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 0px)}
body.touch #rollBtn{width:66px;height:66px;right:calc(max(12px,env(safe-area-inset-right)) + 10px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 104px)}
body.touch #eatBtn{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right)) + 92px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 80px)}
body.touch #fireBtn{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right)) + 176px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 40px)}
body.touch #ultBtn{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right)) + 14px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 182px)}
body.touch #sailBtn{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right)) + 92px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 150px)}
body.touch #fireBtn.nofire{display:none!important}
body.touch .sbar{height:19px}body.touch .sbar .lab{width:40px;height:15px;font-size:10.5px}body.touch .sbar .well{height:12px}body.touch .sbar .val{font-size:13px;min-width:44px}
body.touch #stat{width:min(212px,52vw)}body.touch #stat .top{font-size:16px}body.touch #hLv{font-size:12.5px}body.touch #hGold{font-size:15px}
body.touch #quest b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.touch #quest span{display:none}body.touch #quest{font-size:13.5px;padding:6px 11px}
body.touch .chip{font-size:13px}`;document.head.appendChild(st)}
/* run by pushing the stick all the way */
let AUTORUN=false;
setInterval(()=>{if(!isTouch()||!started)return;const m=joy.id!=null?Math.hypot(joy.vx,joy.vy):0;
  if(m>.95){if(!sprintT){sprintT=true;AUTORUN=true}}else if(AUTORUN&&m<.8){sprintT=false;AUTORUN=false}},60);
/* FIRE only when it can do something */
function canFire(){try{if(myFire()&&LOGFM.some(([k,l])=>cnt(k)>0&&lv(FM)>=l))return true;const need=P(FM,'fi_kindle')?2:3;return cnt('stone')>0&&LOGFM.some(([k,l])=>cnt(k)>=need&&lv(FM)>=l)}catch(e){return true}}
setInterval(()=>{const b=$('#fireBtn');if(b)b.classList.toggle('nofire',started&&!canFire())},400);

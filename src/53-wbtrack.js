/* 53. World boss in the quest box (Jace, 7 Dec): when a world boss appears, the quest box turns into a boss card
   (name, time left, health, which way its lair is) with TRACK and DON'T TRACK. DON'T TRACK, or 30 seconds without
   a choice, gives the quest box back. TRACK keeps the card there until the boss is beaten or leaves (✕ stops tracking).
   The big health bar at the top only shows at the lair, during the fight (26-worldboss). The choice is kept per boss. */
const WBQ={el:null,key:'',at:0};
{const st=document.createElement('style');st.textContent='#wbq{display:none;cursor:default;padding:calc(5*var(--u)) calc(11*var(--u));font-size:calc(12.5*var(--u));line-height:1.35;font-weight:600}#wbq>span{display:block}#wbq b{display:flex;justify-content:space-between;gap:6px;color:#a02818}#wbq b i{font-style:normal;color:#7a4a1a}'+
 '#wbq .wbar{height:calc(7*var(--u));margin:calc(3*var(--u)) 0;background:#3a1410;border:1px solid #000}#wbq .wbar i{display:block;height:100%;background:linear-gradient(#f86048,#b82018)}'+
 '#wbq .wbtn{display:flex;gap:calc(6*var(--u));margin-top:calc(4*var(--u))}#wbq .wbtn button{flex:1;font:700 calc(11*var(--u)) var(--pf);padding:calc(4*var(--u)) 0;border:2px solid #5a3a1a;background:#f4e2c0;color:#4a2a10;cursor:pointer}'+
 '#wbq .wbtn button.go{background:#c83020;color:#fff;border-color:#601008}#wbq .x{float:right;margin-left:6px;border:0;background:none;font:700 calc(12*var(--u)) var(--pf);color:#7a4a1a;cursor:pointer;padding:0}';document.head.appendChild(st)
 const q=$('#quest');if(q){const el=document.createElement('div');el.id='wbq';el.className='g3';q.after(el);WBQ.el=el;
  el.addEventListener('click',e=>{const b=e.target.closest('[data-wbt]');if(!b)return;e.stopPropagation();S.wbtk=WBQ.key;S.wbtc=b.dataset.wbt;sfx('talk');wbtTick()})}}
function wbtTick(){const el=WBQ.el,q=$('#quest');if(!el||!q)return;const B=WB.b;let show=false;
 if(B&&started&&wbHp(B)>0){const key=B.T.n+'@'+B.end;if(key!==WBQ.key){WBQ.key=key;WBQ.at=performance.now();if(S.wbtk!==key){S.wbtc=null}}
  const ch=S.wbtk===key?S.wbtc:null,fresh=performance.now()-WBQ.at<30000;
  if(ch==='track'||(!ch&&fresh)){show=true;const left=Math.max(0,B.end-wbNow()),mm=Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'),hp=wbHp(B),H=wbHere();let sub='';
   if(H){const[lx,lz]=wbV(H.L,H.L.x,H.L.y),d=Math.hypot(lx-pl.x,lz-pl.z)/PXV;if(d>260){const a=Math.atan2(lz-pl.z,lx-pl.x),dir=['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(a/(Math.PI/4))+8)%8];sub='Lair: '+Math.round(d/16)+' steps '+dir}else sub='At its lair!'}else sub='On '+wbWhere(B);
   /* the card's layout is built once per state; only its text and bar change, so the buttons stay put under a finger or mouse */
   const mode=(ch||'ask')+'|'+B.T.n;if(el.dataset.mode!==mode){el.dataset.mode=mode;el.innerHTML='<b><span>'+(ch==='track'?'<button class="x" data-wbt="no" title="Stop tracking">✕</button>':'')+esc(B.T.ic+' '+B.T.n)+'</span><i class="tm"></i></b><div class="wbar"><i class="hp"></i></div><span class="sub"></span>'+
    (ch?'':'<div class="wbtn"><button class="go" data-wbt="track">TRACK</button><button data-wbt="no">DON\'T TRACK</button></div>')}
   const tmE=el.querySelector('.tm'),hpE=el.querySelector('.hp'),sbE=el.querySelector('.sub');if(tmE.textContent!==mm)tmE.textContent=mm;hpE.style.width=(hp/B.mhp*100).toFixed(1)+'%';if(sbE.textContent!==sub)sbE.textContent=sub}}
 const was=el.style.display==='block';el.style.display=show?'block':'none';q.style.display=show?'none':'';if(was&&!show){try{hudQuestDirty=true}catch(e){}}}
setInterval(()=>{try{wbtTick()}catch(e){console.warn('wbtrack',e)}},250);
if(window.SQ3D_TEST)window.__sqwbt={WBQ,wbtTick};

/* 61. Controllers and custom controls (2D 023, 124, 150, 196; the 3D audit, 8 Dec).
   CONTROLLER (PS5 DualSense, PS4, Xbox or any standard gamepad), 2D's layout with 3D's camera on the right stick:
     left stick / D-pad move · right stick: camera · L3 sprint on/off · R2 hit, chop, mine, fish (hold to repeat)
     ✕ talk / use (hits if nothing's there) · ○ dodge roll · □ eat · △ campfire · R3 jump · L1 + R1 ultimate
     L2 quests · Options: menu · Create / Share: map · touchpad: bag
     In every screen the D-pad or stick moves a highlight, ✕ presses it, ○ goes back, L1 / R1 switch tabs, the right stick scrolls.
   It rumbles when you're hurt (Options > Controls switches it off).
   CUSTOM CONTROLS: Options > Controls lists every action with its key and its controller button. Change, then press the new key,
   mouse button (middle or side) or controller button. Taking one another action uses swaps the two. Reset puts the game's layout back.
   Saved on this device (sq3d_keys, sq3d_pad). Keys work like 2D's: a listener that runs first turns your key into the game's own key. */
const LSg=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},LSs=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* ---------------- keyboard and mouse ---------------- */
const KACT=[['mvu','Move forward','KeyW'],['mvd','Move back','KeyS'],['mvl','Move left','KeyA'],['mvr','Move right','KeyD'],['spr','Sprint (hold)','ShiftLeft'],['jump','Jump','KeyR'],['roll','Dodge roll','KeyZ'],
 ['hit','Hit, chop, mine, fish, talk','Space'],['eat','Eat','KeyE'],['fire','Build a campfire','KeyF'],['ult','Ultimate','KeyX'],['boat','Sail / go ashore','KeyG'],['cam','Change view','KeyV'],
 ['bag','Bag','KeyB'],['skills','Skills','KeyK'],['craft','Craft','KeyC'],['quests','Quests','KeyQ'],['map','Map','KeyM'],['emote','Emotes','KeyJ'],['chat','Chat','Enter'],['help','Show / hide the help box','KeyH']];
const KDEF={};for(const[id,,k]of KACT)KDEF[id]=k;
let KB=Object.assign({},KDEF,LSg('sq3d_keys',{})),KREV={},KMOVED=new Set(),KCAP=null;
function kRebuild(){KREV={};for(const id in KDEF)KREV[KB[id]]=KDEF[id];KMOVED=new Set();for(const id in KDEF)if(KB[id]!==KDEF[id]&&!(KDEF[id]in KREV))KMOVED.add(KDEF[id])}kRebuild();
const kName=c=>({Space:'Space',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',AltLeft:'Left Alt',Enter:'Enter',Tab:'Tab',Backspace:'Backspace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',mouse1:'Middle click',mouse3:'Mouse back',mouse4:'Mouse forward'})[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ');
const kTyping=t=>!!t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
const kSuite=()=>{const d=document.getElementById('dvs3'),a=document.getElementById('art3');return(d&&d.style.display==='block')||(a&&a.style.display==='block')||(typeof BLD!=='undefined'&&BLD.on)};
function kSend(type,code,rep,tgt){const key=code==='Space'?' ':code==='Enter'?'Enter':code==='Escape'?'Escape':code.startsWith('Key')?code.slice(3).toLowerCase():code;(tgt&&tgt.dispatchEvent?tgt:window).dispatchEvent(new KeyboardEvent(type,{code,key,bubbles:true,cancelable:true,repeat:!!rep}))}
/* (the key listener itself is in 01a-keymap.js, so it runs before every other key listener) */
addEventListener('pointerdown',e=>{if(!e.isTrusted||e.pointerType!=='mouse'||![1,3,4].includes(e.button))return;const k='mouse'+e.button;
 if(KCAP&&KCAP.kind==='k'){e.preventDefault();e.stopImmediatePropagation();kBind(KCAP.id,k);return}if(KREV[k]!==undefined&&!kSuite()){e.preventDefault();kSend('keydown',KREV[k],false)}},true);
addEventListener('pointerup',e=>{if(!e.isTrusted||e.pointerType!=='mouse'||![1,3,4].includes(e.button))return;const k='mouse'+e.button;if(KREV[k]!==undefined){e.preventDefault();if(!kSuite())kSend('keyup',KREV[k],false)}},true);
addEventListener('auxclick',e=>{if(e.isTrusted&&KREV['mouse'+e.button]!==undefined)e.preventDefault()},true);
function kBind(id,code){const old=KB[id];for(const o in KB)if(o!==id&&KB[o]===code)KB[o]=old;KB[id]=code;KCAP=null;const diff={};for(const i in KB)if(KB[i]!==KDEF[i])diff[i]=KB[i];LSs('sq3d_keys',Object.keys(diff).length?diff:null);kRebuild();sfx('talk');ctlDraw()}
/* ---------------- controller ---------------- */
const PADB={X:0,O:1,SQ:2,TRI:3,L1:4,R1:5,L2:6,R2:7,CREATE:8,OPT:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15,PS:16,PAD:17};
const PADN={0:'✕',1:'○',2:'□',3:'△',4:'L1',5:'R1',6:'L2',7:'R2',8:'Create',9:'Options',10:'L3',11:'R3',12:'D-pad ↑',13:'D-pad ↓',14:'D-pad ←',15:'D-pad →',16:'PS',17:'Touchpad'};
const PACT=[['R2','Hit, chop, mine, fish (hold to repeat)'],['X','Talk / use (hits if nothing is there)'],['O','Dodge roll'],['SQ','Eat'],['TRI','Build a campfire'],['R3','Jump'],['R1','With L1: ultimate'],['L1','With R1: ultimate'],['L2','Quests'],['L3','Sprint on / off'],['PAD','Bag'],['CREATE','Map']];
const PDEF={};for(const[n]of PACT)PDEF[n]=PADB[n];
let PADMAP=Object.assign({},PDEF);{const s=LSg('sq3d_pad',null);if(s)for(const n in s)if(n in PDEF&&s[n]>=0&&s[n]<=17)PADMAP[n]=s[n];if(new Set(Object.values(PADMAP)).size!==Object.keys(PADMAP).length)PADMAP=Object.assign({},PDEF)}
let GP={i:null,on:false,prev:[],nav:0,dir:'',f:null,spr:false,r2:0,stick:false,rum:LSg('sq3d_rumble',true)};
const isDS4=gp=>!!gp&&/054c/i.test(gp.id)&&/05c4|09cc|0ba0/i.test(gp.id);
function gpGet(){try{const all=navigator.getGamepads?navigator.getGamepads():[];if(GP.i!=null&&all[GP.i])return all[GP.i];for(const g of all)if(g&&g.connected){GP.i=g.index;return g}}catch(e){}return null}
const HELP_PAD='<b>Controller</b><br>Left stick / D-pad: move · Right stick: camera · L3: sprint on/off<br>R2: sword, chop, mine, fish (hold to repeat) · R3: jump<br>✕: talk, use (hits if nothing is there) · ○: dodge roll · □: eat · △: campfire<br>L1 + R1: ultimate · L2: quests · Options: menu · Create: map · Touchpad: bag<br>Menus: D-pad moves, ✕ picks, ○ back, L1 / R1 switch tabs';
let hintWas='';
function gpActivate(on){if(on===GP.on)return;GP.on=on;const h=$('#hint');if(on){if(h){hintWas=h.innerHTML;h.innerHTML=HELP_PAD.replace(/Create/g,isDS4(gpGet())?'Share':'Create')}toast('Controller connected! ✕ is A, ○ is B. Press Options for the menu.','#5DA84A')}
 else{if(h&&hintWas)h.innerHTML=hintWas;gpFocus(null);joy.vx=joy.vy=0;sprintT=false;for(const c in GPK)gpKey(c,false)}}
addEventListener('gamepadconnected',e=>{GP.i=e.gamepad.index;gpActivate(true)});
addEventListener('gamepaddisconnected',e=>{if(GP.i===e.gamepad.index){GP.i=null;gpActivate(false);toast('Controller disconnected.','#7A5A3A');if(started&&!pnOpen&&!smOpen&&!dead)openSM()}});
addEventListener('keydown',e=>{if(e.isTrusted&&GP.on&&!gpRoot())gpFocus(null)});
const GPK={};function gpKey(code,down){if(!!GPK[code]===down)return;GPK[code]=down;kSend(down?'keydown':'keyup',code,false)}
const gpTap=c=>{gpKey(c,true);gpKey(c,false)};
function rumble(ms,s,w){if(!GP.rum)return;try{const g=gpGet(),a=g&&g.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w})}catch(e){}}
{const _h=hurtPlayer;hurtPlayer=function(){const hp=S.hp,r=_h.apply(this,arguments);if(GP.on&&S.hp<hp)rumble(dead?400:140,dead?1:.7,dead?1:.4);return r}}
/* menus: a highlight that moves between the buttons on screen */
function gpRoot(){for(const id of['dvs3','art3']){const e=document.getElementById(id);if(e&&e.style.display==='block')return e}if(typeof smOpen!=='undefined'&&smOpen)return document.getElementById('sm');if(pnOpen&&pnOpen!=='build')return document.getElementById('pn');return null}
const gpItems=r=>[...r.querySelectorAll('button,input,select')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&!e.disabled&&getComputedStyle(e).visibility!=='hidden'});
{const st=document.createElement('style');st.textContent='.gpf{outline:3px solid #f8a020!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(248,160,32,.25)!important}';document.head.appendChild(st)}
function gpFocus(el){if(GP.f&&GP.f!==el)GP.f.classList.remove('gpf');GP.f=el;if(el){el.classList.add('gpf');try{el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}}
function gpMove(dx,dy){const r=gpRoot();if(!r)return;const it=gpItems(r);if(!it.length)return;if(!GP.f||!it.includes(GP.f)){gpFocus(it[0]);return}
 const a=GP.f.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
 for(const e of it){if(e===GP.f)continue;const b=e.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,p=(cx-ax)*dx+(cy-ay)*dy;if(p<=4)continue;const s=p+2.2*Math.abs((cx-ax)*dy)+2.2*Math.abs((cy-ay)*dx);if(s<bs){bs=s;best=e}}
 if(!best){const i=it.indexOf(GP.f);best=it[(i+(dx+dy>0?1:it.length-1))%it.length]}gpFocus(best);sfx('talk')}
function gpPress(){const r=gpRoot();if(!r)return;const it=gpItems(r);if(!GP.f||!it.includes(GP.f)){if(it.length)gpFocus(it[0]);return}const el=GP.f;if(el.tagName==='INPUT'&&el.type!=='checkbox'&&el.type!=='range'){el.focus();return}
 if(el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}));return}el.click();
 const lbl=(el.textContent||'').trim();setTimeout(()=>{const r2=gpRoot();if(!r2)return;const it2=gpItems(r2);if(!it2.includes(GP.f))gpFocus(it2.find(e=>(e.textContent||'').trim()===lbl)||it2[0]||null)},40)}
/* each frame */
function gpPoll(dt){const gp=gpGet();if(!gp)return;if(!GP.on&&(gp.buttons.some(b=>b&&b.pressed)||Math.hypot(gp.axes[0]||0,gp.axes[1]||0)>.6))gpActivate(true);if(!GP.on)return;
 const raw=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5)),wasR=i=>!!GP.prev[i];
 const play=started&&!dead&&!gpRoot()&&!(typeof CHAT!=='undefined'&&CHAT.open);
 const B=n=>play?PADMAP[n]!=null?PADMAP[n]:PADB[n]:PADB[n],btn=n=>raw(B(n)),pr=n=>raw(B(n))&&!wasR(B(n));
 const ax=gp.axes[0]||0,ay=gp.axes[1]||0,mag=Math.hypot(ax,ay);let dx=(raw(PADB.RIGHT)?1:0)-(raw(PADB.LEFT)?1:0),dy=(raw(PADB.DOWN)?1:0)-(raw(PADB.UP)?1:0);
 let ndx=dx,ndy=dy;if(!ndx&&!ndy&&mag>.6){if(Math.abs(ax)>Math.abs(ay))ndx=Math.sign(ax);else ndy=Math.sign(ay)}
 const dir=ndx||ndy?ndx+','+ndy:'';if(dir!==GP.dir){GP.dir=dir;GP.nav=0}else if(dir)GP.nav+=dt;const navTick=dir&&(GP.nav===0||GP.nav>.38&&((GP.nav-.38)%.12)<dt);if(dir&&GP.nav===0)GP.nav=1e-6;
 const root=gpRoot(),rx=gp.axes[2]||0,ry=gp.axes[3]||0;
 if(root){if(GP.stick){joy.vx=joy.vy=0;GP.stick=false}sprintT=false;for(const c in GPK)gpKey(c,false);
  if(!GP.f||!gpItems(root).includes(GP.f)){const it=gpItems(root);gpFocus(it.find(e=>e.classList.contains('on'))||it.find(e=>!/^[×✕x]$/i.test((e.textContent||'').trim()))||it[0]||null)}
  if(navTick)gpMove(ndx,ndy);if(pr('X')||raw(PADB.X)&&!wasR(PADB.X))gpPress();
  if(raw(PADB.O)&&!wasR(PADB.O)||raw(PADB.OPT)&&!wasR(PADB.OPT)){if(root.id==='dvs3'&&typeof closeDevSuite==='function')closeDevSuite();else if(root.id==='art3'&&typeof closeArtRoom==='function')closeArtRoom();else if(root.id==='sm'&&typeof closeSM==='function')closeSM();else closePanel()}
  if((raw(PADB.L1)&&!wasR(PADB.L1))||(raw(PADB.R1)&&!wasR(PADB.R1))){const tabs=[...root.querySelectorAll('#ptabs .tab, .tabs button')];const i=tabs.findIndex(t=>t.classList.contains('on'));if(tabs.length&&i>=0){tabs[(i+(raw(PADB.R1)?1:tabs.length-1))%tabs.length].click();gpFocus(null)}}
  if(Math.abs(ry)>.25){const sc=root.querySelector('#pbody,.main,.list')||root;sc.scrollTop+=ry*dt*900}}
 else if(typeof CHAT!=='undefined'&&CHAT.open){if(raw(PADB.O)&&!wasR(PADB.O)&&typeof chatClose==='function')chatClose()}
 else if(dead){if(raw(PADB.X)&&!wasR(PADB.X)||raw(PADB.R2)&&!wasR(PADB.R2))gpTap('Space')}
 else if(started){
  const moving=mag>.18||dx||dy;if(pr('L3')){GP.spr=!GP.spr}if(!moving){GP.idle=(GP.idle||0)+dt;if(GP.idle>.35)GP.spr=false}else GP.idle=0;sprintT=GP.spr&&moving;
  if(mag>.18){const m=Math.min(1,(mag-.18)/.75);joy.vx=ax/mag*m;joy.vy=ay/mag*m;GP.stick=true}else if(dx||dy){const l=Math.hypot(dx,dy);joy.vx=dx/l;joy.vy=dy/l;GP.stick=true}else if(GP.stick){joy.vx=joy.vy=0;GP.stick=false}
  /* the camera on the right stick */const rm=Math.hypot(rx,ry);if(rm>.15){const k=Math.min(1,(rm-.15)/.8)*(rm>0?1/rm:0);look(rx*k*560*dt,ry*k*380*dt)}
  if(btn('R2')){gpKey('Space',true)}else gpKey('Space',false);
  if(pr('X'))gpTap('Space');if(pr('O'))gpTap('KeyZ');if(pr('SQ'))gpTap('KeyE');if(pr('TRI'))gpTap('KeyF');if(pr('R3'))gpKey('KeyR',true);else if(!btn('R3'))gpKey('KeyR',false);
  if((btn('L1')&&pr('R1'))||(btn('R1')&&pr('L1')))gpTap('KeyX');
  if(pr('L2'))gpTap('KeyQ');if(pr('PAD'))gpTap('KeyB');if(pr('CREATE'))gpTap('KeyM');if(raw(PADB.OPT)&&!wasR(PADB.OPT))gpTap('Escape')}
 /* rebinding a controller button */
 if(KCAP&&KCAP.kind==='p'){for(let i=0;i<gp.buttons.length&&i<18;i++)if(raw(i)&&!wasR(i)&&![9,12,13,14,15,16].includes(i)){pBind(KCAP.id,i);break}}
 GP.prev=gp.buttons.map(b=>!!b&&(b.pressed||b.value>.5))}
function pBind(id,i){const old=PADMAP[id];for(const o in PADMAP)if(o!==id&&PADMAP[o]===i)PADMAP[o]=old;PADMAP[id]=i;KCAP=null;const diff={};for(const n in PADMAP)if(PADMAP[n]!==PDEF[n])diff[n]=PADMAP[n];LSs('sq3d_pad',Object.keys(diff).length?diff:null);sfx('talk');ctlDraw()}
{let last=performance.now();const loop=()=>{const t=performance.now(),dt=Math.min(.1,(t-last)/1000);last=t;try{gpPoll(dt)}catch(e){if(!loop.e){loop.e=1;console.warn('controller',e)}}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
/* ---------------- Options > Controls ---------------- */
function ctlHTML(){const row=(lab,val,a,on)=>'<div class="row"><span class="grow">'+esc(lab)+'</span><b style="min-width:110px;text-align:right;margin-right:8px">'+(on?'Press a key…':esc(val))+'</b><button class="sb" data-ctl="'+a+'">'+(on?'Cancel':'Change')+'</button></div>';
 let h='<p class="dim">Tap Change, then press the new key (or the middle or a side mouse button). Taking a key another action uses swaps the two. Esc cancels.</p><h4>Keyboard and mouse</h4>'+
  KACT.map(([id,n])=>row(n,kName(KB[id]),'k_'+id,KCAP&&KCAP.kind==='k'&&KCAP.id===id)).join('')+'<button class="sb wide" data-ctl="kreset">Reset keys</button>';
 h+='<h4 style="margin-top:14px">Controller'+(GP.on?'':' (none connected)')+'</h4>'+PACT.map(([n,lab])=>row(lab,PADN[PADMAP[n]],'p_'+n,KCAP&&KCAP.kind==='p'&&KCAP.id===n).replace('Press a key…','Press a button…')).join('')+
  '<button class="sb wide" data-ctl="preset">Reset controller</button><label class="row"><span class="grow">Rumble</span><input type="checkbox" data-ctl="rum" '+(GP.rum?'checked':'')+'></label>'+
  '<p class="dim">The left stick (or D-pad) moves, the right stick turns the camera and Options opens the menu: those don\'t change, so you can always find your way back.</p>';return h}
function ctlDraw(){if(pnOpen==='controls')renderPanel()}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='controls'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Controls';$('#pbody').innerHTML=ctlHTML();return}const r=_rp.apply(this,arguments);
  if(pnOpen==='opts'){const b=$('#pbody');if(b&&!b.querySelector('[data-ctl="open"]'))b.insertAdjacentHTML('afterbegin','<button class="sb wide" data-ctl="open" style="margin:0 0 8px">Controls (keys and controller)…</button>')}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ctl]');if(!b)return;const a=b.dataset.ctl;
 if(a==='open'){openPanel('controls');return}if(a==='rum')return;e.stopPropagation();
 if(a==='kreset'){KB=Object.assign({},KDEF);LSs('sq3d_keys',null);kRebuild();ctlDraw();return}if(a==='preset'){PADMAP=Object.assign({},PDEF);LSs('sq3d_pad',null);ctlDraw();return}
 const[kind,id]=[a[0],a.slice(2)];KCAP=KCAP&&KCAP.id===id?null:{kind,id};ctlDraw()},true);
document.addEventListener('change',e=>{if(e.target&&e.target.dataset&&e.target.dataset.ctl==='rum'){GP.rum=e.target.checked;LSs('sq3d_rumble',GP.rum);if(GP.rum)rumble(120,.6,.3)}});
if(window.SQ3D_TEST)window.__sqctl={KB,KDEF,kBind,GP,PADMAP,gpPoll,gpRoot};

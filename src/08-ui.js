/* ===== 08 ui: HUD, panels, icons, sounds, input, camera ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* --- sounds (tiny synth, starts after the first tap) --- */
let AC=null;function audioOn(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(_){AC=null}}
let sfxOn=store.get('sfx',true);
function tone(f,d,type='square',v=.06,slide=0){if(!AC||!sfxOn)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.08,hp=800){if(!AC||!sfxOn)return;const t=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='highpass';f.frequency.value=hp;s.buffer=b;g.gain.value=v;s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t)}
function sfx(k){({chop:()=>{noise(.12,.12,400);tone(140,.08,'triangle',.06,.6)},mine:()=>{tone(900,.06,'square',.04,.5);noise(.05,.06,2000)},pick:()=>tone(660,.08,'triangle',.05,1.5),
  splash:()=>noise(.25,.07,600),fire:()=>noise(.3,.05,300),lvl:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.15,'square',.05),i*90))},
  hurt:()=>tone(180,.2,'sawtooth',.06,.5),swing:()=>noise(.08,.05,1500),bow:()=>tone(300,.1,'triangle',.06,2),zap:()=>tone(880,.15,'sawtooth',.04,.3),
  eat:()=>{tone(330,.06,'square',.04);setTimeout(()=>tone(392,.06,'square',.04),80)},anvil:()=>{tone(1200,.12,'square',.04,.9);tone(1800,.1,'triangle',.03)},craft:()=>tone(520,.1,'triangle',.05,1.3),
  block:()=>tone(1500,.05,'square',.04),buy:()=>{tone(988,.08,'square',.04);setTimeout(()=>tone(1318,.1,'square',.04),70)},talk:()=>tone(440,.05,'square',.03)})[k]?.()}

/* --- item icons, drawn once on little canvases --- */
const ICON={};
/* item pictures: the 2D game's own icons (read from the running 2D game with the Dev Suite library applied), packed in one picture */
const ICONAT={};ICON2D.keys.forEach((k,i)=>ICONAT[k]=i);let ICONOK=false;
const ICONIMG=new Image();ICONIMG.onload=()=>{ICONOK=true;for(const k in ICON)delete ICON[k];try{bagDirty=true;if(pnOpen)renderPanel()}catch(e){}};ICONIMG.src='data:image/png;base64,'+ICON2D.png;
function icon(k){if(ICON[k])return ICON[k];const KK=k;k=baseOf(k);const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  if(ICONOK&&ICONAT[k]!=null){const i=ICONAT[k],cs=ICON2D.cols;g.imageSmoothingEnabled=false;g.drawImage(ICONIMG,(i%cs)*28,Math.floor(i/cs)*28,28,28,2,2,28,28);return ICON[KK]=iconMarks(KK,g,c)}
  if(/^pet_/.test(k)&&PETLOOK[k.slice(4)]){const L=PETLOOK[k.slice(4)],f=L.f.a,H=f.r.length,W=f.r[0].length,sc=Math.min(30/W,30/H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const ch=f.r[j][i];if(ch==='.')continue;g.fillStyle=f.p[parseInt(ch,36)];g.fillRect(Math.floor(16-W*sc/2+i*sc),Math.floor(16-H*sc/2+j*sc),Math.ceil(sc),Math.ceil(sc))}return ICON[KK]=c.toDataURL()}const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const e=IT[k]&&IT[k].eq,LOGC={wood:'#a06a38',oaklog:'#8a5a28',willowlog:'#c8b070',maplelog:'#c06a38',yewlog:'#7a5030',heartwood:'#d88a30',voidlog:'#5a3a7a'};
  const OREC={iron:'#c07848',goldore:'#f8d048',mithore:'#5870e8',adamore:'#40b868',meteorore:'#8a60e0',stone:'#9a948c'},BARC={ibar:'#c8ccd4',sbar:'#7890c0',gbar:'#f0c838',mbar:'#6880e0',abar:'#48b860',metbar:'#8a60e0',turtfrag:'#3a9070'};
  const GEM={sapphire:'#3060e0',emerald:'#30c060',ruby:'#e03040',diamond:'#d8f0ff'};
  const tcol=e&&(typeof e.col==='string'?e.col:e.tier?['#','#b07838','#a8a8b0','#d8e0e8','#88a8d8','#','#6880e0','#48b860'][e.tier]:e.arm?['#','#9a6438','#b8c0c8','#6c84b0','#6880e0','#48b860'][e.arm]:k.includes('_r')?'#4a7a3a':'#6a48b0');
  if(LOGC[k]){r(5,11,22,10,'#5a3a20');r(6,12,20,8,LOGC[k]);r(22,12,4,8,'#e8c890');r(23,14,2,4,LOGC[k])}
  else if(OREC[k]){r(7,10,18,14,'#6a6560');r(8,9,16,14,'#8e8a84');if(k!=='stone'){r(11,12,4,3,OREC[k]);r(17,16,4,3,OREC[k]);r(13,18,3,2,OREC[k])}}
  else if(BARC[k]){r(5,14,22,8,'#333');r(6,15,20,6,BARC[k]);r(9,12,14,4,BARC[k]);r(9,12,14,1,'#fff8')}
  else if(GEM[k]){g.fillStyle=GEM[k];g.beginPath();g.moveTo(16,6);g.lineTo(26,14);g.lineTo(16,27);g.lineTo(6,14);g.fill();r(12,10,4,3,'#fff8')}
  else if(/^c?(shrimp|trout|salmon|swordfish|rainbow)$|^c(shrimp|trout|salmon|swordfish|rainbow)/.test(k)){const ck=k[0]==='c',fc={shrimp:'#f08868',trout:'#8aa070',salmon:'#e88868',swordfish:'#6888b0',rainbow:'#d080e0'}[k.replace(/^c/,'')]||'#88a';
    g.fillStyle=ck?'#b8743a':fc;g.beginPath();g.ellipse(15,16,10,6,0,0,6.3);g.fill();g.beginPath();g.moveTo(24,16);g.lineTo(30,10);g.lineTo(30,22);g.fill();r(9,14,2,2,'#222')}
  else if(k.startsWith('pot_')){const pc={pot_heal:'#e04050',pot_str:'#e08030',pot_swift:'#40c0e0',pot_iron:'#8090a0'}[k];r(13,5,6,5,'#c8b090');r(9,10,14,16,'#333');r(10,11,12,14,pc);r(11,12,3,6,'#fff6')}
  else if(k.endsWith('seed')){for(let i=0;i<5;i++)r(8+i*4,12+(i%2)*6,3,4,k.startsWith('wheat')?'#d8b048':k.startsWith('carrot')?'#e08030':'#e8a040')}
  else if(k.includes('arrow')){r(4,15,22,2,'#8a5a2a');r(24,13,5,6,{arrow:'#888',iarrow:'#c8ccd4',mitharrow:'#6880e0',adarrow:'#48b860',marrow:'#8a60e0'}[k]);r(3,12,4,8,'#eee')}
  else if(e&&e.slot==='axe'){r(14,6,3,22,'#7a4a22');r(17,6,8,9,tcol)}
  else if(e&&e.slot==='pick'){r(15,8,3,20,'#7a4a22');r(6,6,20,4,tcol)}
  else if(e&&(e.kind==='sword'||e.kind==='dagger')){if(e.kind==='dagger'){r(15,8,3,13,tcol);r(11,20,11,3,'#6a5030');r(15,23,3,5,'#7a4a22')}else r(15,4,3,18,tcol);if(e.kind!=='dagger')r(10,21,13,3,'#6a5030');r(15,24,3,5,'#7a4a22')}
  else if(e&&e.slot==='rod'){g.strokeStyle='#8a5a2a';g.lineWidth=2;g.beginPath();g.moveTo(6,28);g.lineTo(26,5);g.stroke();g.strokeStyle='#ddd';g.lineWidth=1;g.beginPath();g.moveTo(26,5);g.lineTo(26,22);g.stroke()}
  else if(e&&e.kind==='bow'){g.strokeStyle='#8a5a2a';g.lineWidth=3;g.beginPath();g.arc(8,16,13,-1.2,1.2);g.stroke();r(13,4,1,24,'#ddd')}
  else if(e&&e.kind==='wand'){r(14,10,3,18,'#6a4a2a');r(12,5,7,7,{fire:'#ff8030',ice:'#80d8ff',storm:'#fff070',void:'#9a60f0',meteor:'#8a60e0'}[e.el]);if(e.col)r(14,12,3,4,e.col)}
  else if(e&&e.kind==='jewel'){const gc={sapphire:'#3060e0',emerald:'#30c060',ruby:'#e03040',diamond:'#d8f0ff',dsoul:'#e04818',thorn:'#58a040',ember:'#f07030',frost:'#a8e0ff'}[k.slice(3)];
    if(e.slot==='ring'){g.strokeStyle='#e8b830';g.lineWidth=3;g.beginPath();g.arc(16,19,7,0,6.3);g.stroke();if(gc){r(13,8,7,6,'#a87818');r(14,9,5,4,gc)}}
    else{g.strokeStyle='#e8b830';g.lineWidth=1.5;g.beginPath();g.arc(16,8,9,.3,2.85);g.stroke();r(12,15,8,9,'#a87818');r(13,16,6,7,gc||'#f8d848')}}
  else if(e&&e.kind==='hoe'){r(15,6,3,22,'#7a4a22');r(10,5,8,4,'#888')}
  else if(e&&e.kind==='can'){r(7,12,14,12,'#5a8ad0');r(21,14,7,3,'#5a8ad0');r(9,9,10,3,'#5a8ad0')}
  else if(e&&e.slot==='helm'){r(7,9,18,12,tcol);r(9,19,14,4,'#0003');r(7,9,18,2,'#fff4')}
  else if(e&&e.slot==='body'){r(7,7,18,20,tcol);r(3,8,5,10,tcol);r(24,8,5,10,tcol);r(13,7,6,4,'#0003')}
  else if(e&&e.slot==='legs'){r(8,6,16,8,tcol);r(8,14,6,14,tcol);r(18,14,6,14,tcol)}
  else{const fc={berry:'#d83850',nuts:'#9a6a38',cfruit:'#f08aa0',shroom:'#d8423a',honey:'#f0b030',meat:'#d86868',cooked:'#9a5a30',bread:'#d8a860',rcarrot:'#d87030',carrot:'#f08030',pie:'#e09040',cshroom:'#a85a3a',rnuts:'#7a4a28',stew:'#b8743a',wheat:'#e8c860',pumpkin:'#f08a30',goldcrop:'#f8d048',pelt:'#d8d0c0',bone:'#f0ece0',coin:'#f0c838',elixir:'#f080c0',bowl:'#a06a38',jam:'#c03050',stardust:'#e8e0ff',core_briar:'#68b048',core_ember:'#f07030',core_frost:'#b8e8ff',core_silver:'#e8e8f0',core_void:'#c8a0ff',shd_ibar:'#c8ccd4',shd_sbar:'#7890c0',shd_mbar:'#6880e0',shd_abar:'#48b860',shd_metbar:'#8a60e0',shd_turtfrag:'#3a9070',brick:'#b86a50',statue:'#a8a8a8',nails:'#a0a4ac',lantern:'#f0c060',bait:'#c08860'}[k]||'#888';
    g.fillStyle='#0004';g.beginPath();g.ellipse(16,18,10,9,0,0,6.3);g.fill();g.fillStyle=fc;g.beginPath();g.ellipse(16,16,10,9,0,0,6.3);g.fill();r(11,11,4,3,'#fff5')}
  return ICON[KK]=iconMarks(KK,g,c)}
function iconMarks(KK,g,c){const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  {const L=upOf(KK),w=WRE.exec(KK);if(L){g.fillStyle='#2a1a08';g.fillRect(19,0,13,11);g.fillStyle='#f8d040';g.font='bold 10px monospace';g.fillText('+'+L,20,9)}
   if(w){const mx=maxD(w[2]),f=mx?Math.max(0,Math.min(1,+w[1]/mx)):0;r(2,28,28,4,'#000a');r(3,29,Math.round(26*f),2,f>.5?'#5DA84A':f>.2?'#DDA436':'#C9503A')}}
  return c.toDataURL()}

/* --- HUD --- */
let hudQuestDirty=true;
/* SkillQuest's HUD: status box with labelled bars, quest tracker, chips, day box, minimap label (2D sections 010 and 289) */
const BARCOL=f=>f>.5?'#5DA84A':f>.2?'#DDA436':'#C9503A';
(()=>{try{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){const v=rnd();if(v<.07){x.fillStyle='rgba(110,70,30,.13)';x.fillRect(i*2,j*2,2,2)}else if(v>.955){x.fillStyle='rgba(255,248,230,.22)';x.fillRect(i*2,j*2,2,2)}}
  document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')')}catch(e){}})();
let chipKey='';
function updateHUD(){
  $('#hName').textContent=(S.name||'Hero');$('#hLv').textContent='Lv.'+totalLv();$('#hGold').textContent=S.gold.toLocaleString();
  const hf=Math.max(0,S.hp)/maxHp(),hb=$('#hHp');hb.style.width=(hf*100)+'%';hb.style.background=BARCOL(hf);$('#hHpN').textContent=(Math.round(Math.max(0,S.hp)*10)/10)+'/'+maxHp();
  $('#hFood').style.width=S.food+'%';$('#hFoodN').textContent=Math.round(S.food)+'%';$('#hMana').style.width=(S.mana/maxMana()*100)+'%';$('#hManaN').textContent=Math.floor(S.mana)+'/'+maxMana();
  const bf=Object.entries(S.buffs).filter(([,v])=>v>0).map(([k,v])=>({str:'Strength',swift:'Swift',iron:'Iron skin',wis:'Wisdom'}[k]+' '+Math.ceil(v)+'s')).join(' · ');$('#hBuff').textContent=bf;
  if(hudQuestDirty){hudQuestDirty=false;const q=curQuest();const el=$('#quest');el.classList.remove('done');
    if(!q){el.innerHTML='<b>All quests complete!</b><span>More are coming in the next update.</span>'}
    else if(!S.q.acc){el.innerHTML='<b>! New quest</b><span>See Elder Rowan in Hollow Village.</span>'}
    else{const[a,b]=questProgress();el.classList.toggle('done',a>=b);el.innerHTML='<b>'+esc(q.n)+'  '+a+'/'+b+(a>=b?'  ✓':'')+'</b><span>'+(a>=b?'Done! Return to Elder Rowan.':esc(q.short||q.d.split('. ')[0].replace(/\.$/,'')))+'</span>'}}
  /* chips: arrows for the bow, bait, RUN */
  const ch=[],off=S.eq.off&&IT[S.eq.off]&&IT[S.eq.off].eq;if(off&&off.kind==='bow'){const a=ARROWS.find(([k])=>cnt(k));const k=a?a[0]:'arrow';ch.push([k,'ARROWS '+cnt(k).toLocaleString()])}if(cnt('bait'))ch.push(['bait','BAIT '+cnt('bait').toLocaleString()]);if(sprintT||keys.ShiftLeft||keys.ShiftRight)ch.push(['run','RUN']);
  const ck=JSON.stringify(ch);if(ck!==chipKey){chipKey=ck;$('#chips').innerHTML=ch.map(([k,t])=>k==='run'?'<span class="g3 chip run">RUN</span>':'<span class="g3 chip"><img src="'+icon(k)+'" alt="">'+t+'</span>').join('')}
  /* day box: sun or moon, DAY N, the daylight bar with a tick for now */
  const ph=S.time%DAYLEN;$('#clock').textContent='DAY '+S.day;$('#sun').classList.toggle('moon',isNight());$('#dayL').style.width=(DAYLIGHT/DAYLEN*100)+'%';$('#dayT').style.left=(ph/DAYLEN*100)+'%';
  const{tx,ty}=tilePos();$('#miniLbl').textContent=dunFloor?dunFloor.D.n:regionName(tx,ty);}
/* the text box: two lines a page, typed out, tap to skip ahead (2D section 010) */
let msgT=0,MSG={pages:[],p:0,at:0,txt:''};
function say(s){s=String(s);const m=$('#msg');m.classList.remove('hidden');const u=parseFloat(getComputedStyle($('#hud')).getPropertyValue('--u'))||1;
  let ms=$('#msgMeasure');if(!ms){ms=document.createElement('span');ms.id='msgMeasure';ms.className='ln';ms.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:0;top:0';m.appendChild(ms)}
  const mw=t=>{ms.textContent=t;return ms.getBoundingClientRect().width};const maxW=m.clientWidth-(68*u),lines=[''];
  for(const w of s.split(' ')){const t=lines[lines.length-1]?lines[lines.length-1]+' '+w:w;if(mw(t)>maxW&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=t}
  const pages=[];for(let i=0;i<lines.length;i+=2)pages.push(lines.slice(i,i+2));
  if(s===MSG.txt&&msgT>.5){msgT=Math.max(msgT,2.6);return}MSG={pages,p:0,at:performance.now(),txt:s};msgT=Math.max(3.2,s.length/75+2.6)}
function msgTick(dt){const m=$('#msg');if(!document.body.classList.contains('touch')){const h=$('#hint'),hr=!h.classList.contains('hidden')&&h.getBoundingClientRect(),w=Math.min(564,innerWidth-40);let x=(innerWidth-w)/2;if(hr&&x<hr.right+14)x=hr.right+14;m.style.left=x+'px';m.style.transform='none';m.style.width=Math.min(w,innerWidth-x-20)+'px'}msgT-=dt;if(msgT<=0||!MSG.pages.length){m.classList.add('hidden');return}
  const now=performance.now(),pg=MSG.pages[MSG.p],len=pg.join(' ').length,n=Math.floor((now-MSG.at)/1000*75),done=n>=len,more=MSG.p<MSG.pages.length-1;
  if(more){msgT=Math.max(msgT,1);if(done&&now-MSG.at>len/75*1000+1500+len*25){MSG.p++;MSG.at=now;msgT=Math.max(msgT,2.6)}}
  let left=n;$('#msgL1').textContent=(pg[0]||'').slice(0,Math.max(0,left));left-=(pg[0]||'').length+1;$('#msgL2').textContent=(pg[1]||'').slice(0,Math.max(0,left));
  $('#msgArr').classList.toggle('on',done);m.style.opacity=String(Math.min(1,msgT/.3))}
$('#msg').addEventListener('click',()=>{const pg=MSG.pages[MSG.p];if(!pg)return;const len=pg.join(' ').length,n=Math.floor((performance.now()-MSG.at)/1000*75);
  if(n<len)MSG.at=performance.now()-len/75*1000-10;else if(MSG.p<MSG.pages.length-1){MSG.p++;MSG.at=performance.now();msgT=Math.max(msgT,2.6)}else msgT=0});
/* START menu (2D's two-column list with the arrow) */
const SMI=()=>[[(S.name||'Hero').toUpperCase(),'gear'],['Bag','bag'],['Skills','skills'],['Craft','craft'],['Map','map'],['Quests','quests'],['Style','style'],['Camera','cam'],['Chat','chat'],['Emotes','emotes'],['Achievements','ach'],[typeof wkNew3==='function'&&wkNew3()?'Wiki ★ new':'Wiki','wiki'],['Options','opts'],...(typeof CL!=='undefined'&&CL.on?[['Account','account']]:[]),['Report a bug','bug'],...(typeof isDev==='function'&&isDev()?[['Dev Suite','devsuite']]:[]),...(typeof artAllowed==='function'&&artAllowed()?[['Art Room','artroom']]:[]),['Save game','save'],['Exit','exit']];
let smOpen=false,smSel=0;
function rSM(){$('#sm').innerHTML=SMI().map(([n],i)=>'<button role="menuitem" data-i="'+i+'" class="'+(i===smSel?'on':'')+'">'+esc(n)+'</button>').join('')}
function openSM(){smOpen=true;smSel=0;rSM();$('#sm').classList.remove('hidden');sfx('talk');if(document.pointerLockElement)document.exitPointerLock()}
function closeSM(){smOpen=false;$('#sm').classList.add('hidden')}
function pickSM(i){const a=SMI()[i][1];if(a==='wiki'){closeSM();if(typeof openWiki==='function')openWiki(wkNew3()?'patch':null);return}if(a==='chat'){closeSM();if(typeof chatOpen==='function')chatOpen('');return}if(a==='devsuite'){closeSM();if(typeof openDevSuite==='function')openDevSuite();return}if(a==='artroom'){closeSM();if(typeof openArtRoom==='function')openArtRoom();return}if(a==='cam'){setMode(mode+1);rSM();return}closeSM();if(a==='save'){save();toast('Game saved','#5DA84A');return}if(a==='exit')return;openPanel(a)}
$('#sm').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pickSM(+b.dataset.i)});
$('#sm').addEventListener('pointermove',e=>{const b=e.target.closest('button');if(b&&+b.dataset.i!==smSel){smSel=+b.dataset.i;rSM()}});
$('#menuBtn').addEventListener('click',()=>smOpen?closeSM():openSM());
addEventListener('keydown',e=>{if(!smOpen||e.target.tagName==='INPUT')return;const k=e.code,n=SMI().length;let used=true;
  if(k==='ArrowDown'||k==='KeyS')smSel=(smSel+2)%n;else if(k==='ArrowUp'||k==='KeyW')smSel=(smSel-2+n)%n;else if(k==='ArrowRight'||k==='KeyD'||k==='ArrowLeft'||k==='KeyA')smSel=smSel^1;
  else if(k==='Enter'||k==='Space'||k==='KeyE'){pickSM(smSel);e.preventDefault();e.stopImmediatePropagation();return}else if(k==='Escape'||k==='KeyX'||k==='Backspace'){closeSM()}else used=false;
  if(used){if(smOpen)rSM();e.preventDefault();e.stopImmediatePropagation();keys[k]=false}},true);
addEventListener('pointerdown',e=>{if(smOpen&&!e.target.closest('#sm,#menuBtn'))closeSM()},true);
function toast(s,col){const t=document.createElement('div');t.className='toast';t.textContent=s;t.style.borderColor=col||'#7a5a3a';$('#toasts').appendChild(t);setTimeout(()=>t.remove(),3200)}
const floats=[];function floatText(s,col,m){const el=document.createElement('div');el.className='ft';el.textContent=s;el.style.color=col;$('#floats').appendChild(el);
  const p=m?new T.Vector3(m.x*VS,(m.y+3)*VS,m.z*VS):new T.Vector3(pl.x*VS,(rY+4.4)*VS,pl.z*VS);floats.push({el,p,t:0,o:(floats.length%4)*14})}
function floatsTick(dt){for(const f of floats){f.t+=dt;const v=f.p.clone();v.y+=f.t*.8;v.project(camera);
  f.el.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight-f.o}px) translate(-50%,-50%)`;f.el.style.opacity=String(Math.min(1,2.2-f.t*1.4));if(v.z>1)f.el.style.opacity='0'}
  for(let i=floats.length-1;i>=0;i--)if(floats[i].t>1.6){floats[i].el.remove();floats.splice(i,1)}}
function flashHurt(){const f=$('#hurt');f.style.opacity='1';setTimeout(()=>f.style.opacity='0',120)}
/* minimap from SkillQuest's own tile colours */
const MCOL={0:[58,124,196],1:[226,206,150],2:[106,180,90],3:[132,122,112],4:[238,242,246],5:[230,200,128],6:[106,90,72],7:[47,106,52],8:[58,52,54],9:[240,106,24],10:[94,82,76],11:[168,162,148],12:[191,224,242],13:[74,66,96],14:[150,100,60],15:[192,204,56]};
function mapCanvas(m){if(m.canvas)return m.canvas;const c=document.createElement('canvas');c.width=m.W;c.height=m.H;const g=c.getContext('2d'),im=g.createImageData(m.W,m.H);
  for(let i=0;i<m.W*m.H;i++){let cc=MCOL[m.tile[i]]||[0,0,0];if(m.bridge.has(i))cc=[150,100,60];const n=NODEAT.get(nkey(m.otx+i%m.W,(i/m.W)|0));if(n&&NK[n.k].sk===WC)cc=[60,130,60];im.data.set([...cc,255],i*4)}
  g.putImageData(im,0,0);g.fillStyle='#8a4a3a';for(const b of MAP.B){const x=b.tx-m.otx;if(x>=0&&x<m.W)g.fillRect(x,b.ty,b.w,2)}return m.canvas=c}
const MAPC=mapCanvas(WMAPS[0]);
function drawMini(){const c=$('#mini'),g=c.getContext('2d'),W=c.width,s=2.4,{tx,ty}=tilePos();g.imageSmoothingEnabled=false;g.fillStyle='#3a7cc4';g.fillRect(0,0,W,W);
  if(dunFloor){const F=dunFloor,lx=(pl.x-F.ox)/TV,lz=(pl.z-F.oz)/TV,sc=3;g.fillStyle='#1a1410';g.fillRect(0,0,W,W);g.fillStyle='#'+new T.Color(...F.D.floor).getHexString();
    for(let y=0;y<F.H;y++)for(let x=0;x<F.W;x++)if(!F.G[y*F.W+x])g.fillRect((x-lx)*sc+W/2,(y-lz)*sc+W/2,sc,sc);
    for(const o of dunObjs){g.fillStyle=o.kind==='stairs'?'#ffd060':o.kind==='exit'?'#80d0ff':o.opened?'#6a5a3a':'#e8a030';g.fillRect(((o.x-F.ox)/TV-lx)*sc+W/2-2,((o.z-F.oz)/TV-lz)*sc+W/2-2,5,5)}
    g.save();g.translate(W/2,W/2);g.rotate(camModeId()==='fp'?-yaw+Math.PI:-facing+Math.PI);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-6);g.lineTo(5,5);g.lineTo(-5,5);g.closePath();g.fill();g.restore();return}
  const cm=mapAt(Math.floor(tx))||WMAPS[0],lx=tx-cm.otx;g.drawImage(mapCanvas(cm),lx-W/s/2,ty-W/s/2,W/s,W/s,0,0,W,W);
  for(const gv of S.graves||[]){if(mapAt(Math.floor(gv.x/TV))!==cm)continue;const gx=(gv.x/TV-tx)*s+W/2,gy=(gv.z/TV-ty)*s+W/2;graveMark(g,clamp(gx,7,W-7),clamp(gy,8,W-6),1.3)}
  g.save();g.translate(W/2,W/2);g.rotate(camModeId()==='fp'?-yaw+Math.PI:-facing+Math.PI);g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=2;g.beginPath();g.moveTo(0,-6);g.lineTo(5,5);g.lineTo(-5,5);g.closePath();g.stroke();g.fill();g.restore();
  if(cm===WMAPS[0]&&(curQuest()&&!S.q.acc||questProgress()[0]>=questProgress()[1])){const e=MAP.NPC.find(n=>n.k==='elder');const ex=(e.x-tx)*s+W/2,ey=(e.y-ty)*s+W/2;g.fillStyle='#ffd040';g.strokeStyle='#5a3a10';g.beginPath();g.arc(clamp(ex,6,W-6),clamp(ey,6,W-6),4,0,7);g.fill();g.stroke()}}

/* --- panels --- */
let pnOpen=null,pnArg=null;
function openPanel(kind,arg){pnOpen=kind;pnArg=arg;$('#pn').classList.remove('hidden');renderPanel();if(document.pointerLockElement)document.exitPointerLock()}
function closePanel(){pnOpen=null;$('#pn').classList.add('hidden')}
const TABS=[['bag','Bag'],['gear','Gear'],['skills','Skills'],['craft','Craft'],['quests','Quests'],['map','Map'],['opts','Options']];
function cost(c){return Object.entries(c).map(([k,n])=>'<span class="'+(cnt(k)>=n?'ok':'no')+'"><img src="'+icon(k)+'">'+n+' '+esc(nm(k))+' ('+cnt(k)+')</span>').join(' ')}
function recipeRows(list){return list.map((r,i)=>{const okL=lv(r.sk)>=r.lv,ok=okL&&hasAll(r.c);return'<div class="row'+(okL?'':' lock')+'"><img class="ic" src="'+icon(r.k)+'"><div class="grow"><b>'+esc(nm(r.k))+(r.n>1?' ×'+r.n:'')+'</b><small>'+SKN[r.sk]+' '+r.lv+' · '+r.xp+' xp</small><div class="cost">'+cost(r.c)+'</div></div>'+
  '<button class="sb" data-a="mk'+i+'" '+(ok?'':'disabled')+'>Make</button><button class="sb" data-a="ma'+i+'" '+(ok?'':'disabled')+'>All</button></div>'}).join('')}
function renderPanel(){const P=$('#pbody'),k=pnOpen;let h='',title='';const tabbed=TABS.some(t=>t[0]===k);
  $('#ptabs').innerHTML=tabbed?TABS.map(([t,n])=>'<button class="tab'+(t===k?' on':'')+'" data-tab="'+t+'">'+n+'</button>').join(''):'';
  if(k==='routes'){title='Harbor · Set sail';h=routesHTML()}
  if(k==='style'){title='Style';h='<p class="dim">Change your look here any time, or at the Wardrobe in your house. Capes and dyes from Marlo\'s Emporium are chosen here too.</p>'+lookEditorHTML()+cosHTML()}
  if(k==='bag'){title='Bag';const ks=Object.keys(S.inv).filter(q=>!isCardKey(q)&&q!=='dc_binder').sort((a,b)=>(IT[a]&&IT[a].eq?1:0)-(IT[b]&&IT[b].eq?1:0)||nm(a).localeCompare(nm(b)));
    h='<div class="gold">Gold: <b>'+S.gold.toLocaleString()+'</b>'+(cnt('dc_binder')||cardCount()?' <button class="sb" data-dc="binder">CARDS ('+cardCount()+')</button>':'')+'</div>'+(ks.length?'<div class="grid">'+ks.map(q=>'<button class="slot" data-a="it_'+q+'" title="'+esc(nm(q))+'"><img src="'+icon(q)+'"><i>'+cnt(q)+'</i></button>').join('')+'</div>':'<p class="dim">Your bag is empty. Chop a tree to start!</p>')+
      (pnArg&&cnt(pnArg)?itemInfo(pnArg):'')}
  else if(k==='gear'){title='Gear';const SL=[['main','Main hand'],['off','Off-hand'],['helm','Head'],['body','Body'],['legs','Legs'],['axe','Axe'],['pick','Pickaxe'],['rod','Rod'],['ring','Ring'],['neck','Amulet'],['pet','Pet']];
    h='<div class="gearg">'+SL.map(([s,n])=>{const q=S.eq[s];return'<button class="row gslot" data-a="un_'+s+'">'+(q?'<img class="ic" src="'+icon(q)+'">':'<span class="ic"></span>')+'<div class="grow"><small>'+n+(q&&maxD(q)?' · '+pctD(durNow(s),maxD(q))+'% durability':q&&upOf(q)>=3?' · never wears out':'')+'</small><b>'+(q?esc(nm(q)):'(empty)')+'</b></div>'+(q?'<span class="dim">Take off</span>':'')+'</button>'}).join('')+'</div>'+
      '<p class="dim">Block chance: '+Math.round(blockChance()*100)+'% · Melee damage: '+meleeDmg()+' · Hearts: '+maxHp()+' · Mana: '+maxMana()+'</p><p class="dim">Equip things from your Bag.</p>'}
  else if(k==='skills'){title='Skills';h='<div class="gold">Total level: <b>'+totalLv()+'</b></div><div class="skg">'+SKN.map((n,i)=>{const L=lv(i),b=XT[L-1],nx=L<99?XT[L]:b+1,p=L<99?Math.min(100,(S.xp[i]-b)/(nx-b)*100):100;
      return'<button class="sk" data-a="sk'+i+'"><span style="color:'+SKC[i]+'">'+n+'</span><b>'+L+'<small>/99</small></b><div class="br"><i style="width:'+p+'%;background:'+SKC[i]+'"></i></div></button>'}).join('')+'</div>'+(pnArg!=null?skillTree(pnArg):'<p class="dim">Tap a skill to see what each level unlocks.</p>')}
  else if(k==='craft'){title='Craft';h='<p class="dim">Crafted from your bag, anywhere. Smelting and smithing need a furnace or anvil.</p>'+recipeRows(CRAFTR)}
  else if(k==='quests'){title='Quests';h=QUESTS.map((q,i)=>{const st=i<S.q.i?'done':i===S.q.i?'now':'later';return'<div class="row q '+st+'"><div class="grow"><b>'+(i<S.q.i?'✓ ':'')+esc(q.n)+'</b>'+(i<=S.q.i?'<small>'+esc(q.d)+'</small>':'')+'</div><small>'+q.r.g+'g</small></div>'}).join('')+'<h4>Village quest lines</h4>'+Object.keys(VSIDE).map(t=>{const st=vState(t),q=vQuest(t);if(!q)return'<div class="row q done"><b class="grow">✓ '+VTOWN[t]+': all done</b></div>';const g=MAP.NPC.find(x=>x.id===q.giver);
      return'<div class="row q '+(st.on?'now':'')+'"><div class="grow"><b>'+VTOWN[t]+' '+(st.i+1)+'/'+VSIDE[t].length+': '+esc(q.n)+(st.on?' · '+vProg(t).join('/'):'')+'</b><small>'+(st.on?esc(q.d):'Talk to '+esc(g?g.label.split(' · ')[0]:q.giver)+' to start.')+'</small></div><small>'+q.r.g+'g</small></div>'}).join('')+
    '<p class="dim">Townsfolk in every village also ask for something new each day. Sera, the Navigator in Tidewatch, gives the voyages that chart routes to new islands.</p>'}
  else if(k==='map'){title='Map';h=dunFloor?'<p class="dim">You are in the '+dunFloor.D.n+', floor '+(dunFloor.f+1)+'. The minimap shows this floor: gold is the way down, blue the way up, orange a chest.</p>':'<canvas id="bigmap" width="440" height="440"></canvas><p class="dim">Gold dot: Elder Rowan. Dark squares: dungeon entrances. White arrow: you. Little house: your home. Red ring: a world boss\'s lair.</p>'}
  else if(k==='opts'){title='Options';h='<button class="sb wide primary" data-a="imp_file" style="margin:0 0 10px">Import from SkillQuest…</button>'+'<label class="row"><span class="grow">Sound effects</span><input type="checkbox" id="oSfx" '+(sfxOn?'checked':'')+'></label>'+
    '<label class="row"><span class="grow">Shadows</span><input type="checkbox" id="oSh" '+(shadows?'checked':'')+'></label>'+
    '<div class="row"><span class="grow">View distance <b id="oRdL">'+R+'</b></span><input type="range" id="oRd" min="4" max="12" value="'+R+'"></div>'+
    '<div class="row"><span class="grow">Camera</span><button class="sb" data-a="cam">'+MODES[mode].name+'</button></div>'+
    (isTouch()?'':'<p class="keys"><b>Keyboard</b> WASD move · Shift run · Space HIT (hold to keep going) · E eat · F campfire · R jump · B bag · K skills · C craft · Q quests · M map · V camera · drag the mouse to look, scroll to zoom.<br><b>Touch</b> left side walks, right side looks, pinch zooms. HIT does whatever is in front of you.</p>')+
    '<p class="dim">'+(typeof CL!=='undefined'&&CL.user?'Progress saves to your Google account.':'Progress saves on this device.')+'</p><button class="sb danger" data-a="reset">Start a new character…</button>'}
  else if(k==='shop'){const sh=SHOPS[pnArg.k];title=sh.n;h='<div class="gold">'+esc(pnArg.who)+': "'+esc(pnArg.line||(LINES[pnArg.who]||[])[0]||'Welcome! Have a look.')+'" · Gold: <b>'+S.gold.toLocaleString()+'</b></div><h4>Buy</h4>'+sh.sell.map(([q,p],i)=>{
      return'<div class="row"><img class="ic" src="'+icon(q)+'"><div class="grow"><b>'+esc(nm(q))+'</b><small>'+esc((IT[q]&&IT[q].d||'').slice(0,90))+'</small></div>'+(cosOwned(q)?'<button class="sb" disabled>Owned</button>':'<button class="sb" data-a="by'+i+'" '+(S.gold>=p?'':'disabled')+'>'+p+'g</button>')+'</div>'}).join('');
    if(sh.buy){const sel=Object.keys(S.inv).filter(q=>IT[q]&&!IT[q].used&&!Object.values(S.eq).includes(q));h+='<h4>Sell</h4>'+(sel.length?sel.map(q=>{const p=sellPrice(pnArg.k,q);return'<div class="row"><img class="ic" src="'+icon(q)+'"><div class="grow"><b>'+esc(nm(q))+' ×'+cnt(q)+'</b><small>'+p+'g each</small></div><button class="sb" data-a="s1_'+q+'">Sell 1</button><button class="sb" data-a="sa_'+q+'">All '+p*cnt(q)+'g</button></div>'}).join(''):'<p class="dim">Nothing to sell.</p>')}}
  else if(k==='station'){const st=pnArg;
    if(st==='furnace'){title='Furnace';h=recipeRows(SMELTR)}else if(st==='anvil'){title='Anvil';h=recipeRows(ANVILR)+benchHTML()}else if(st==='cauldron'){title='Cauldron';h=recipeRows(BREWR)}else if(st==='bench'){title='Crafting bench';h=recipeRows(CRAFTR)}
    else{title=st==='stove'?'Cooking stove':'Campfire';const list=COOKS.filter(c=>cnt(c[0]));h=(st==='stove'?'<p class="dim">Stoves burn food half as often as a campfire.</p><h4>Recipes</h4>'+recipeRows(STOVER)+'<h4>Cook</h4>':'')+
      (list.length?list.map(([raw,out,req,xp],i)=>'<div class="row'+(lv(COOK)>=req?'':' lock')+'"><img class="ic" src="'+icon(out)+'"><div class="grow"><b>'+esc(nm(out))+'</b><small>From '+esc(nm(raw).toLowerCase())+' ×'+cnt(raw)+' · Cooking '+req+' · '+xp+' xp</small></div><button class="sb" data-a="ck_'+raw+'">Cook</button><button class="sb" data-a="ca_'+raw+'">All</button></div>').join(''):'<p class="dim">You have nothing raw to cook. Fish, hunt or farm first.</p>')}}
  else if(k==='folk'){title=pnArg.label;h=folkHTML(pnArg)}
  else if(k==='talk'){title=pnArg.who;h='<div class="talk">'+pnArg.lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div><button class="sb wide" data-a="close">OK</button>'}
  else if(k==='new'){title='New character';h=newCharHTML()}
  else if(k==='import'){title='Import from SkillQuest';h=importHTML()}
  if(k==='bag')h+=keptHTML();
  $('#ptitle').textContent=title;P.innerHTML=h;
  if(k==='map')drawBigMap()}
function itemInfo(q){const it=IT[q],e=it&&it.eq;let act='';
  if(e&&!(Object.values(S.eq).includes(q))){const rq=reqOf(q);act+='<button class="sb" data-a="eq_'+q+'">'+(e.kind==='jewel'?'Wear':e.kind==='dagger'?'Equip off-hand':'Equip')+'</button>'+(rq&&lv(rq[0])<rq[1]?'<small class="dim"> Needs '+SKN[rq[0]]+' '+rq[1]+'</small>':'')}
  if(q==='dc_guide')act+='<button class="sb" data-dc="read">Read</button>';if(/^pet_/.test(q))act+='<button class="sb" data-dc="rel_'+q+'">Release (get its card)</button>';
  if(FOODV[q]||POTS[q])act+='<button class="sb" data-a="ea_'+q+'">'+(POTS[q]||q==='pot_heal'?'Drink':'Eat')+'</button>';
  act+='<button class="sb" data-a="dr_'+q+'">Drop 1</button>';
  return'<div class="info"><img class="ic" src="'+icon(q)+'"><div class="grow"><b>'+esc(nm(q))+' ×'+cnt(q)+'</b><small>'+esc(it?it.d:'')+'</small><div>'+act+'</div></div></div>'}
function perkHTML(i){const T=PTREE[i];if(!T)return'';const P0=(S.perks||{})[i]||{},L=lv(i),lvls=Object.keys(T.choices).map(Number).sort((a,b)=>a-b);
  return'<h4>Perks · pick one at each level</h4>'+lvls.map(l=>{const ch=T.choices[l],got=P0[l];return'<div class="row'+(L<l?' lock':'')+'"><b class="lvl">'+l+'</b><div class="grow">'+
    ch.map(([id,n,d],j)=>{const c='abc'[j],on=got===c;return got&&!on?'':'<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><div class="grow"><b>'+(on?'✓ ':'')+esc(n)+'</b><small>'+esc(d)+(PWORKS.has(id)?'':' <i style="color:#a8483a">(not in 3D yet: your pick is kept)</i>')+'</small></div>'+(!got&&L>=l?'<button class="sb" data-a="pk_'+i+'_'+l+'_'+c+'">Pick</button>':'')+'</div>'}).join('')+'</div></div>'}).join('')}
function skillTree(i){const L=lv(i),U=[];
  for(const k in NK)if(NK[k].sk===i)U.push([NK[k].lv,NK[k].n+' ('+nm(NK[k].item)+')']);
  if(i===FISH)FISHT.forEach(f=>U.push([f.lv,nm(f.k)]));if(i===FISH)U.push([25,'Rainbow fish (rare)']);
  if(i===COOK)COOKS.forEach(c=>U.push([c[2],nm(c[1])]));if(i===FM)LOGFM.forEach(l=>U.push([l[1],'Campfires from '+nm(l[0]).toLowerCase()]));
  if(i===FARM)Object.values(CROPS).forEach(c=>U.push([c.lv,c.n]));
  for(const r of[...CRAFTR,...SMELTR,...ANVILR,...BREWR])if(r.sk===i)U.push([r.lv,nm(r.k)]);
  if(i===ATK)U.push([30,'Mithril sword'],[40,'Adamant sword']);if(i===DEF)U.push([10,'Iron armour'],[20,'Steel armour'],[30,'Mithril armour'],[40,'Adamant armour'],[15,'+1 heart every 15 levels']);
  if(i===MAG)U.push([1,'Fire wand'],[10,'Ice wand'],[20,'Storm wand']);if(i===TAC)U.push([1,'Critical hits: +0.4% chance per level']);
  if(i===MERCH)U.push([1,'Trained by selling on the World Market (coming with multiplayer)']);
  if(i===ARCH)U.push([1,'Shortbow, longbow and arrows']);
  if(i===WC||i===MIN){const G=gatherRules(i);U.push([1,(i===WC?'Every chop':'Every swing')+' takes 1 s, 0.0025 s less every level ('+G.time().toFixed(4).replace(/0+$/,'')+' s now). Each quarter gives 1 '+(i===WC?'log':'ore')+' and a quarter of the XP; '+(i===WC?'a felled tree':'a broken rock')+' gives 1 up to your extra limit ('+G.limit()+')'])}
  if(i===MIN)U.push([1,'Gems only from ore veins when one breaks: iron 2%, gold 3%, mithril 4%, adamant 5%, up to double by Mining 99']);
  U.sort((a,b)=>a[0]-b[0]);return perkHTML(i)+'<h4>'+SKN[i]+' · level '+L+'</h4>'+(U.length?U.map(([l,n])=>'<div class="row u'+(L>=l?' got':'')+'"><b class="lvl">'+l+'</b><span class="grow">'+esc(n)+'</span></div>').join(''):'<p class="dim">More unlocks are coming.</p>')}
function drawBigMap(){const c=$('#bigmap');if(!c)return;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const{tx,ty}=tilePos(),m=mapAt(Math.floor(tx))||WMAPS[0],s=440/Math.max(m.W,m.H);
  g.fillStyle='#3a7cc4';g.fillRect(0,0,440,440);g.drawImage(mapCanvas(m),0,0,m.W*s,m.H*s);
  g.font='bold 12px "Pixelify Sans",monospace';g.textAlign='center';const lab=(t,x,y,c)=>{g.fillStyle='#0008';g.fillText(t,x*s+1,y*s-7);g.fillStyle=c||'#fff';g.fillText(t,x*s,y*s-8)};
  if(m===WMAPS[0]){for(const z of MAP.TOWNS)lab(z.name,z.x,z.y);for(const D of DUNS){if(D.tx>=RTX0-60)continue;g.fillStyle='#2a1a10';g.fillRect(D.tx*s-4,D.ty*s-4,8,8);lab(D.n,D.tx,D.ty,'#ffe0a0')}
    const e=MAP.NPC.find(n=>n.k==='elder');g.fillStyle='#ffd040';g.beginPath();g.arc(e.x*s,e.y*s,5,0,7);g.fill()}
  else{if(m.town)lab(m.town.n,m.town.x-m.otx,m.town.y);for(const L of m.R.lms)if((S.lm||{})[L.id])lab(L.name,L.x,L.y,'#ffe0a0');for(const D of DUNS)if(D.tx>=m.otx&&D.tx<m.otx+m.W){g.fillStyle='#2a1a10';g.fillRect((D.tx-m.otx)*s-4,D.ty*s-4,8,8);lab(D.n,D.tx-m.otx,D.ty,'#ffe0a0')}}
  for(const gv of S.graves||[]){const gm=mapAt(Math.floor(gv.x/TV));if(gm===m){graveMark(g,(gv.x/TV-m.otx)*s,gv.z/TV*s,1.8);lab('Your grave',gv.x/TV-m.otx,gv.z/TV+(14/s),'#ffe8e8')}}
  g.save();g.translate((tx-m.otx)*s,ty*s);g.rotate(-facing+Math.PI);g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(0,-8);g.lineTo(6,6);g.lineTo(-6,6);g.closePath();g.fill();g.stroke();g.restore()}
function sellPrice(shop,q){const b=(SHOPS[shop].bonus||{})[q]||1;return Math.max(1,Math.floor((IT[q]?IT[q].v:1)*b*perkSell(q)))}
function openShop(k,n){sfx('talk');const lines={tackle:SQLINES.tackle,inn:SQLINES.inn,forge:SQLINES.forge}[k]||LINES[n.label]||['Welcome! Have a look.'];openPanel('shop',{k,who:n.label,line:lines[Math.floor(Math.random()*lines.length)]})}
const SQLINES={tackle:['Bait makes all the difference. Ask any fisher.','Fresh off the boat? I\'ll buy it.','Fish, fish, fish. Never gets old.'],inn:['Welcome, traveler! Stew\'s hot and the beds are soft.','Sit, sit! You look half starved.','The Gull\'s Rest never turns anyone away.'],forge:['Steel. Stronger than iron, harder to work. Worth it.','Bring me steel bars and I\'ll make you tools that last a lifetime.','Hollow\'s smith is good. I\'m better.']};
function openStation(kind){swing(.3,null);openPanel('station',kind)}
function dialog(who,lines){sfx('talk');openPanel('talk',{who,lines})}
function equip(q){const e=IT[q].eq||{slot:'off'};let slot=e.slot;
  if(e.arm&&ARMREQ[e.arm]&&lv(DEF)<ARMREQ[e.arm])return say('You need Defence '+ARMREQ[e.arm]+'.');
  if(e.lv&&e.kind==='wand'&&lv(MAG)<e.lv)return say('You need Magic '+e.lv+'.');
  if(['eq_mhelm','eq_mbody','eq_mlegs'].includes(q)&&lv(MAG)<e.lv)return say('You need Magic '+e.lv+'.');
  if(TOOLREQ[e.tier]&&(slot==='axe'||slot==='pick')){const sk=slot==='axe'?WC:MIN;if(lv(sk)<TOOLREQ[e.tier])return say('You need '+SKN[sk]+' '+TOOLREQ[e.tier]+'.')}
  if(e.slot==='main'&&SWREQ[e.tier]&&lv(ATK)<SWREQ[e.tier])return say('You need Attack '+SWREQ[e.tier]+'.');
  if(S.eq[slot])give(S.eq[slot]);take(q);S.eq[slot]=q;say('Equipped '+nm(q)+'.');updateLook()}
function unequip(s){if(!S.eq[s])return;give(S.eq[s]);delete S.eq[s];updateLook()}
document.addEventListener('click',e=>{const tb=e.target.closest('[data-tab]');if(tb){openPanel(tb.dataset.tab);return}
  const b=e.target.closest('[data-a]');if(!b||!$('#pn').contains(b))return;const a=b.dataset.a;
  if(a==='close')return closePanel();
  if(a.startsWith('it_'))return openPanel('bag',a.slice(3));
  if(a.startsWith('eq_'))return equip(a.slice(3)),renderPanel();
  if(a.startsWith('ea_'))return eat(a.slice(3)),renderPanel();
  if(a.startsWith('dr_'))return take(a.slice(3)),renderPanel();
  if(a.startsWith('un_'))return unequip(a.slice(3)),renderPanel();
  if(a.startsWith('sk'))return openPanel('skills',+a.slice(2));
  if(a.startsWith('mk')||a.startsWith('ma')){const list=pnOpen==='craft'||pnArg==='bench'?CRAFTR:pnArg==='furnace'?SMELTR:pnArg==='anvil'?ANVILR:pnArg==='stove'?STOVER:BREWR;make(list[+a.slice(2)],a[1]==='a');return renderPanel()}
  if(a.startsWith('ck_')||a.startsWith('ca_'))return cook(a.slice(3),a[1]==='a',pnArg==='stove'),renderPanel();
  if(a.startsWith('by')){const[q,p,qn]=SHOPS[pnArg.k].sell[+a.slice(2)];if(S.gold<p)return say('Not enough gold.');const nn=qn||(q==='bait'||q==='arrow'||q==='iarrow'?10:1);/* 65: the daily stock */stkBuy(q,p,nn);return renderPanel()}
  if(a.startsWith('s1_')||a.startsWith('sa_')){const q=a.slice(3),n=a[1]==='a'?cnt(q):1,p=sellPrice(pnArg.k,q);take(q,n);S.gold+=p*n;sfx('buy');floatText('+'+p*n+' gold','#f8d848');return renderPanel()}
  if(a==='cam'){setMode(mode+1);return renderPanel()}
  if(a==='reset'){openPanel('new');return}
  if(a.startsWith('lk_')){const[,f,v]=a.split('_');S.look[f]=+v;updateLook();return renderPanel()}
  if(a==='newgo'){const n=($('#ncName').value||'').trim().slice(0,14);if(!n)return say('Pick a name first.');const look=S.look;Object.assign(S,JSON.parse(JSON.stringify(FRESH)));S.name=n;S.look=look;
    for(const p of plots){p.crop=null;p.stage=0;p.w=0;p.dirty=1}respawn();save();closePanel();startPlaying();toast('Welcome to Hollow Island, '+n+'!','#f0c040');return}});
document.addEventListener('change',e=>{if(e.target.id==='oSfx'){sfxOn=e.target.checked;store.set('sfx',sfxOn)}if(e.target.id==='oSh'){shadows=e.target.checked;store.set('sh',shadows)}});
document.addEventListener('input',e=>{if(e.target.id==='oRd'){R=+e.target.value;$('#oRdL').textContent=R;store.set('rd',R)}});
const FRESH=JSON.parse(JSON.stringify(S));
/* the character creator: SkillQuest's own options (2D section 003), saved in the 2D save's `ch` shape */
const hexs=c=>'#'+c.toString(16).padStart(6,'0');
function lookEditorHTML(){const L=S.look,sw=(f,list)=>'<div class="sws">'+list.map((c,i)=>'<button class="sw'+(L[f]===i?' on':'')+'" data-lk="'+f+'_'+i+'" style="background:'+hexs(c)+'" aria-label="'+f+' '+(i+1)+'"></button>').join('')+'</div>',
    tx=(f,names)=>'<div class="sws">'+names.map((n,i)=>'<button class="swt'+(L[f]===i?' on':'')+'" data-lk="'+f+'_'+i+'">'+n+'</button>').join('')+'</div>';
  return'<label class="lab">Skin</label>'+sw('sk',OPT2.skin.map(s=>s[0]))+'<label class="lab">Hair</label>'+tx('hs',HNAME)+sw('hc',OPT2.hair)+'<label class="lab">Shirt</label>'+sw('sh',OPT2.shirt.slice(0,8))+
    '<label class="lab">Pants</label>'+sw('pn',OPT2.pants.slice(0,6))+'<label class="lab">Shoes</label>'+sw('so',OPT2.shoe)+'<label class="lab">Hat</label>'+tx('ht',HATN)+(L.ht?sw('hcol',OPT2.hatc.slice(0,6)):'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lk]');if(!b)return;const[f,v]=b.dataset.lk.split('_');S.look[f]=+v;updateLook();sfx('talk');
  if($('#lookEd'))$('#lookEd').innerHTML=lookEditorHTML();if(pnOpen==='new'||pnOpen==='style')renderPanel()});
function newCharHTML(){return'<label class="lab">Your name</label><input id="ncName" type="text" maxlength="14" value="'+esc(S.name||'')+'" autocomplete="off">'+lookEditorHTML()+
  '<p class="dim">This starts a fresh character on this device.</p><button class="sb wide primary" data-a="newgo">Start the adventure</button>'}

/* --- camera & input --- */
const MODES=[{id:'tp',name:'Third person'},{id:'fp',name:'First person'},{id:'top',name:'Overhead'},{id:'cin',name:'Cinematic'}];
let mode=store.get('cam',0),yaw=.6,tpPitch=.35,fpPitch=0,camDist=7,R=store.get('rd',touch?7:9),shadows=store.get('sh',true);
const camModeId=()=>started?MODES[mode].id:'cin';
function setMode(m){mode=(m+MODES.length)%MODES.length;store.set('cam',mode);$('#camLbl').textContent='VIEW';if(started)toast(MODES[mode].name+' view','#7A5A3A');if(MODES[mode].id!=='fp'&&document.pointerLockElement)document.exitPointerLock()}
const keys={};let hitHeld=false,jumpHeld=false,sprintT=false,joy={id:null,x:0,y:0,vx:0,vy:0},looks=new Map(),pinch=0,drag=null;
addEventListener('keydown',e=>{audioOn();if(e.target.tagName==='INPUT')return;const c=e.code;keys[c]=true;
  if(c==='Space'||c.startsWith('Arrow'))e.preventDefault();if(!started)return;
  if(c==='Escape'){if(pnOpen)closePanel();else openSM();return}
  if(c==='KeyH'&&!pnOpen){$('#hint').classList.toggle('hidden');return}if(pnOpen&&!['KeyB','KeyK','KeyC','KeyQ','KeyM'].includes(c))return;
  if(c==='Space'&&!e.repeat){hitHeld=true;doHit()}if(c==='KeyE'&&!e.repeat)eatBest();if(c==='KeyF'&&!e.repeat)lightFire();if(c==='KeyT'&&!e.repeat)doHit();
  if(c==='KeyG'&&!e.repeat)toggleBoat();
  if(c==='KeyV')setMode(mode+1);const tab={KeyB:'bag',KeyK:'skills',KeyC:'craft',KeyQ:'quests',KeyM:'map'}[c];if(tab){pnOpen===tab?closePanel():openPanel(tab)}});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')hitHeld=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;hitHeld=jumpHeld=false});
let LOOKT=0;const look=(dx,dy)=>{LOOKT=performance.now();yaw-=dx*.0045;if(MODES[mode].id==='fp')fpPitch=clamp(fpPitch-dy*.0045,-1.5,1.5);else tpPitch=clamp(tpPitch+dy*.0045,-.25,1.35)};
canvas.addEventListener('pointerdown',e=>{audioOn();if(!started||pnOpen)return;canvas.focus();
  if(e.pointerType==='mouse'){if(MODES[mode].id==='fp'&&document.pointerLockElement!==canvas){try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(_){}}
    else if(document.pointerLockElement===canvas){doHit();return}drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()};return}
  if(e.clientX<innerWidth*.42&&joy.id===null){joy={id:e.pointerId,x:e.clientX,y:e.clientY,vx:0,vy:0};const j=$('#joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.classList.remove('hidden');$('#knob').style.transform=''}
  else{looks.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=0}try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){if(document.pointerLockElement===canvas)look(e.movementX,e.movementY);else if(drag){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}return}
  if(e.pointerId===joy.id){let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l}joy.vx=dx/m;joy.vy=dy/m;$('#knob').style.transform=`translate(${dx}px,${dy}px)`;return}
  const L=looks.get(e.pointerId);if(!L)return;
  if(looks.size>=2){L.x=e.clientX;L.y=e.clientY;const[a,b]=[...looks.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)camDist=clamp(camDist*pinch/d,2,14);pinch=d;return}
  look((e.clientX-L.x)*1.25,(e.clientY-L.y)*1.25);L.x=e.clientX;L.y=e.clientY});
const endPtr=e=>{if(e.pointerType==='mouse'){if(drag&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6&&performance.now()-drag.t<350)doHit();drag=null;return}
  if(e.pointerId===joy.id){joy={id:null,x:0,y:0,vx:0,vy:0};$('#joy').classList.add('hidden')}looks.delete(e.pointerId);pinch=0};
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('wheel',e=>{e.preventDefault();camDist=clamp(camDist*(1+e.deltaY*.0012),2,14)},{passive:false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const holdBtn=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();b.classList.add('on');on()});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{b.classList.remove('on');off&&off()})};
holdBtn('#hitBtn',()=>{hitHeld=true;doHit()},()=>hitHeld=false);holdBtn('#jumpBtn',()=>jumpHeld=true,()=>jumpHeld=false);
holdBtn('#eatBtn',()=>eatBest());holdBtn('#sailBtn',()=>toggleBoat());holdBtn('#fireBtn',()=>lightFire());
$('#runBtn').addEventListener('click',()=>{sprintT=!sprintT;$('#runBtn').classList.toggle('on',sprintT)});
$('#camBtn').addEventListener('click',()=>setMode(mode+1));
for(const[id,t]of[['#bOpts','opts']])$(id).addEventListener('click',()=>openPanel(t));
$('#mini').addEventListener('click',()=>openPanel('map'));
$('#pclose').addEventListener('click',closePanel);
$('#pn').addEventListener('pointerdown',e=>{if(e.target.id==='pn')closePanel()});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

/* items kept from SkillQuest that 3D can't use yet: shown in the Bag so nobody thinks they're gone */
function keepName(k){const w=/^w(\d+)_(.+)$/.exec(k);if(w)return(KEEPNAME[w[2]]||nm(w[2]))+' (used, '+w[1]+' durability)';if(/^pt_/.test(k))return'Painting';if(/^pw_/.test(k))return'Painting (hung)';return KEEPNAME[k]||(IT[k]&&IT[k].n)||k}
function keptHTML(){const K=S.keep;if(!K)return'';const it=Object.entries(K.items||{}).filter(([,n])=>n>0).sort((a,b)=>keepName(a[0]).localeCompare(keepName(b[0]))),wn=Object.entries(K.worn||{});if(!it.length&&!wn.length)return'';
  const total=it.reduce((a,[,n])=>a+n,0)+wn.length;
  return'<h4>Kept from SkillQuest ('+total.toLocaleString()+')</h4><p class="dim">These came across from SkillQuest and are safe in your save. They move into your bag by themselves once 3D adds what they need.</p>'+
    wn.map(([s,w])=>'<div class="row"><span class="grow"><b>Worn: '+esc(keepName(w.k))+(w.up?' +'+w.up:'')+'</b><small>'+esc(s)+' slot'+(w.dur!=null?' · '+w.dur.toLocaleString()+' durability':'')+'</small></span></div>').join('')+
    it.map(([k,n])=>'<div class="row"><span class="grow">'+esc(keepName(k))+'</span><b>×'+n.toLocaleString()+'</b></div>').join('')}

/* a gravestone on the maps: where you fell, with your things (as in SkillQuest, where your grave is on your map) */
function graveMark(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#202028';g.fillRect(-4,-6,8,11);g.beginPath();g.arc(0,-5,4,Math.PI,0);g.fill();
  g.fillStyle='#c8c8d4';g.fillRect(-3,-5,6,9);g.beginPath();g.arc(0,-5,3,Math.PI,0);g.fill();g.fillStyle='#202028';g.fillRect(-.5,-6,1,6);g.fillRect(-2,-4,4,1);g.restore()}

/* ===== 22 ultimates (2D sections 029, 086, 092, 165, 207, 224, 226 and the Magic and Brewing perks of 036/226) =====
   Your gear gives the ultimates: a wand (Inferno, Frost Nova, Thunderstorm, Void Rift, Meteor Fall), the Stone sledgehammer (Ground Slam),
   the Dragonsoul amulet (Dragon Form) and an off-hand dagger (Potion Burst with the potion you pin). With more than one you pick which the
   ULT button uses (2D 165, saved as `ultp`). 3D's key is X (V is the camera here), plus the ULT chip and the touch button.
   2D distances are pixels; 3D uses voxels: 16 px = 3 voxels. */
const PXV=3/16;
const ULT={cd:0,pick:null,fx:[]};const ULT_COST=10;
const DF={on:false,t:0,cd:0,tap:0,tick:0,ph:0,mesh:null};const DF_LIFE=120,DF_CD=60;
const SLAM={cd:0,R:84};let SLAMA=0,SHAKE=0;const SLAMD=.8;
const DAGU={cd:0,pin:'',coat:null,until:0};const COATS=20,COATP={pot_poison:'Your dagger drips with poison!',pot_napalm:'Your dagger bursts into flame!',pot_zap:'Your dagger crackles with lightning!'};
for(const id of['ultpower','ultfocus','cheapult','avatar','br_long','br_quick','br_venom','br_spark'])PWORKS.add(id);
const WN={fire:'Inferno',ice:'Frost Nova',storm:'Thunderstorm',void:'Void Rift',meteor:'Meteor Fall'};
function ultAvail(){const L=[];if(baseOf(S.eq.main)==='eq_sledge')L.push({k:'slam',n:'Ground Slam',from:nm(S.eq.main)});
  if(worn('ja_dsoul'))L.push({k:'dragon',n:'Dragon Form',from:'Dragonsoul amulet'});const w=wandOf(S.eq.off);if(w)L.push({k:'wand',n:WN[w.el]||'Wand ultimate',from:nm(S.eq.off)});
  const oe=eqOf(S.eq.off);if(oe&&oe.kind==='dagger')L.push({k:'dagger',n:'Potion Burst',from:nm(S.eq.off)});return L}
const ultChosen=()=>{const L=ultAvail();if(!L.length)return null;return L.find(o=>o.k===(S.ultp||ULT.pick))||L[0]};
const ultCut=()=>{const l=lv(MAG);return(l>=25?2:0)+(l>=55?2:0)+(P(MAG,'ultfocus')?8:0)};
let ULTBOOST=false;
function ultSpell(el){const off=S.eq.off;let d=wandOf(off)?gearSpell(perkSpell(spellBase(off)+(armorSet('m')>=2?1:0))):perkSpell(3);if(ULTBOOST&&P(MAG,'ultpower'))d=Math.ceil(d*1.5);return d}
const nearMobs=r=>mobs.filter(m=>!m.dead&&Math.hypot(m.x-pl.x,m.z-pl.z)<r*PXV);
const isBig=m=>!!MOBDEF[m.type].boss;
/* a ring of particles or flashes for each ultimate */
function ultRing(col,r,life=.7,y=1){const g=new T.Mesh(new T.RingGeometry(.3,.55,32),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:T.DoubleSide}));g.rotation.x=-Math.PI/2;g.position.set(pl.x*VS,(pl.y+y)*VS,pl.z*VS);scene.add(g);ULT.fx.push({m:g,t:0,life,r:r*PXV*VS})}
function ultBolt(m,col){const top=new T.Vector3(m.x*VS,(m.y+14)*VS,m.z*VS),bot=new T.Vector3(m.x*VS,(m.y+1)*VS,m.z*VS),pts=[];for(let i=0;i<=8;i++){const p=top.clone().lerp(bot,i/8);if(i&&i<8){p.x+=(Math.random()-.5)*.6;p.z+=(Math.random()-.5)*.6}pts.push(p)}
  const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:col}));scene.add(l);ULT.fx.push({m:l,t:0,life:.4})}
function ultTick(dt){ULT.cd=Math.max(0,ULT.cd-dt);if(!window.__FREEZE)SLAMA=Math.max(0,SLAMA-dt);SLAM.cd=Math.max(0,SLAM.cd-dt);DAGU.cd=Math.max(0,DAGU.cd-dt);
  if(DAGU.coat&&performance.now()>DAGU.until){DAGU.coat=null;say('Your dagger\'s coating wore off.')}
  for(const f of ULT.fx){f.t+=dt;const p=f.t/f.life;if(f.r)f.m.scale.setScalar(1+p*f.r*1.8);if(f.m.material)f.m.material.opacity=Math.max(0,1-p);if(f.fall){f.m.position.y=Math.max(f.y1,f.y0-(f.y0-f.y1)*Math.min(1,f.t/f.fall))}}
  for(let i=ULT.fx.length-1;i>=0;i--)if(ULT.fx[i].t>=ULT.fx[i].life){const f=ULT.fx[i];scene.remove(f.m);if(f.done)f.done();ULT.fx.splice(i,1)}
  dragonTick(dt)}
/* ---- wand ultimates (2D 029, 207, 224): 10 mana (5 with Effortless Ultimates), 20 s, less with Magic 25/55 and Ultimate Focus ---- */
function wandUlt(free){const w=wandOf(S.eq.off);if(!w)return say('Equip a wand in your off-hand to use an ultimate.');
  if(!free){if(ULT.cd>0){sfx('nomana');return say('Your ultimate is recharging ('+Math.ceil(ULT.cd)+'s).')}const cost=P(MAG,'cheapult')?5:ULT_COST;
    if(S.mana<cost){sfx('nomana');return say('You need '+cost+' mana for an ultimate.')}S.mana-=cost;ULT.cd=Math.max(0,20-ultCut())}
  ULTBOOST=true;let dmg;try{dmg=ultSpell(w.el)}finally{ULTBOOST=false}
  if(w.el==='fire'){for(const m of nearMobs(70)){hurtMob(m,dmg*2,'ult');m.burn=Math.max(m.burn||0,6)}ultRing(0xf88830,70);say('INFERNO!');sfx('zap')}
  else if(w.el==='ice'){for(const m of nearMobs(80)){hurtMob(m,dmg+1,'ult');m.frz=4;m.slow=0}ultRing(0xc8f0ff,80);say('FROST NOVA!');sfx('zap')}
  else if(w.el==='meteor'){const[fx,fz]=faceVec();let tx=pl.x+fx*70*PXV,tz=pl.z+fz*70*PXV,best=null,bd=1e9;
    for(const m of mobs){if(m.dead||Math.hypot(m.x-pl.x,m.z-pl.z)>150*PXV)continue;const k=Math.hypot(m.x-tx,m.z-tz);if(k<bd){bd=k;best=m}}if(best){tx=best.x;tz=best.z}
    const ty=best?best.y:pl.y,rock=new T.Mesh(boxG(.6,.6,.6),new T.MeshBasicMaterial({color:0x8a60e0}));rock.position.set(tx*VS,(ty+18)*VS,tz*VS);scene.add(rock);
    ULT.fx.push({m:rock,t:0,life:.55,fall:.5,y0:(ty+18)*VS,y1:(ty+.5)*VS,done:()=>{for(const m of mobs)if(!m.dead&&Math.hypot(m.x-tx,m.z-tz)<48*PXV)hurtMob(m,dmg*3,'ult');
      const g=new T.Mesh(new T.RingGeometry(.3,.6,32),new T.MeshBasicMaterial({color:0xff70c0,transparent:true,opacity:.9,side:T.DoubleSide}));g.rotation.x=-Math.PI/2;g.position.set(tx*VS,(ty+1)*VS,tz*VS);scene.add(g);ULT.fx.push({m:g,t:0,life:.6,r:48*PXV*VS});sfx('hit')}});say('METEOR FALL!');sfx('zap')}
  else{const L=nearMobs(120).sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z)).slice(0,5),vo=w.el==='void';
    for(const m of L){hurtMob(m,dmg*2+2,'ult');ultBolt(m,vo?0xb080f0:0xf8f048);if(vo&&S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+1);floatText('+1 heart','#d8b0ff')}}
    say(vo?'VOID RIFT!':'THUNDERSTORM!');sfx('zap')}}
/* Elemental Avatar: every 8th spell also unleashes a free ultimate (2D 036) */
let AVCNT=0;function ultOnSpell(){if(P(MAG,'avatar')&&++AVCNT>=8){AVCNT=0;wandUlt(true)}}
/* ---- Ground Slam (2D 092): 18 s; 12 + Attack/3 + Mining/10 + your melee bonus to every monster within 84 px, 1.4x up close; Attack XP 20 a monster ---- */
function slamUlt(){if(sailing)return say('Not while sailing!');if(SLAM.cd>0){sfx('nomana');return say('Ground Slam is recharging ('+Math.ceil(SLAM.cd)+'s).')}
  SLAM.cd=18;SLAMA=SLAMD;heldT=SLAMD;heldShow='sword';say('GROUND SLAM!');setTimeout(slamHit,SLAMD*.6*1000)}
/* the hammer meets the ground (60% into the animation): the damage, a shock ring and stone chips */
function slamHit(){if(dead)return;const[fx,fz]=faceVec(),cx=pl.x+fx*1.6,cz=pl.z+fz*1.6;const dmg=12+Math.floor(lv(ATK)/3)+Math.floor(lv(MIN)/10)+Math.floor(atkLv()/15);let n=0;
  for(let k=0;k<18;k++){const a=k/18*6.283,c=new T.Mesh(boxG(.16,.16,.16),new T.MeshLambertMaterial({color:k%3?0x9a8a78:0xc8b8a0,transparent:true}));c.position.set(cx*VS,(pl.y+.3)*VS,cz*VS);scene.add(c);
    const o={m:c,t:0,life:.6},vx=Math.cos(a)*(2+Math.random()*2),vz=Math.sin(a)*(2+Math.random()*2);let vy=2.5+Math.random()*2;const mv=()=>{if(o.t>=o.life)return;c.position.x+=vx/60;c.position.z+=vz/60;c.position.y+=vy/60;vy-=12/60;c.rotation.x+=.2;requestAnimationFrame(mv)};ULT.fx.push(o);mv()}
  {const g=new T.Mesh(new T.RingGeometry(.3,.6,32),new T.MeshBasicMaterial({color:0xe8c890,transparent:true,opacity:.9,side:T.DoubleSide}));g.rotation.x=-Math.PI/2;g.position.set(cx*VS,(pl.y+.15)*VS,cz*VS);scene.add(g);ULT.fx.push({m:g,t:0,life:.55,r:SLAM.R*PXV*VS})}
  for(const m of mobs){if(m.dead)continue;const dx=m.x-pl.x,dz=m.z-pl.z,d=Math.hypot(dx,dz)||1,big=isBig(m);if(d>(SLAM.R+(big?20:0))*PXV)continue;n++;
    hurtMob(m,Math.round(dmg*(d<34*PXV?1.4:1)),'slam');if(!big){m.kx=dx/d*16;m.kz=dz/d*16}}
  if(n){addXp(ATK,n*20);say('GROUND SLAM! '+n+' hit.')}sfx('mine');setTimeout(()=>sfx('mine'),70);SHAKE=Math.max(SHAKE||0,.25)}
/* ---- Dragon Form (2D 086): 2 minutes as a little dragon; hold attack to breathe a cone of fire; press ULT again to change back; 60 s cooldown after ---- */
/* Jace (4 Dec): Dragon Form is a player-sized version of the Ancient Dragon world boss's model */
function dragonMesh(){if(DF.mesh)return DF.mesh;const g=new T.Group(),R=wbModel('dragon');const bb=new T.Box3().setFromObject(hero.root),h=Math.max(1,bb.max.y-bb.min.y);R.root.scale.setScalar(h*1.05/R.h);R.root.position.y=0;g.add(R.root);g.userData.R=R;g.visible=false;hero.root.add(g);return DF.mesh=g}
function dfShow(on){const g=dragonMesh();g.visible=on;for(const c of hero.root.children)if(c!==g&&c.type!=='PointLight')c.visible=!on}
function dfStart(){DF.on=true;DF.t=DF_LIFE;dfShow(true);ultRing(0xf88830,60);say('DRAGON FORM! Hold attack to breathe fire.');sfx('zap')}
function dfEnd(why){if(!DF.on)return;DF.on=false;DF.cd=DF_CD;dfShow(false);updateLook();if(why)say(why)}
function dragonUlt(){if(DF.on)return dfEnd('You change back.');if(sailing)return say('Not while sailing!');if(DF.cd>0){sfx('nomana');return say('Dragon Form is recharging ('+Math.ceil(DF.cd)+'s).')}dfStart()}
function dragonTick(dt){if(DF.on&&dead){dfEnd();return}if(!DF.on){DF.cd=Math.max(0,DF.cd-dt);return}if(!worn('ja_dsoul'))return dfEnd('The dragon spirit leaves you.');if(sailing)return dfEnd('You change back to sail.');
  DF.t-=dt;if(DF.t<=0)return dfEnd('Your dragon form fades.');DF.ph+=dt;const g=dragonMesh();g.userData.R.anim(DF.ph*(hitHeld||DF.tap>0?1.6:1));
  for(const c of hero.root.children)if(c!==g&&c.type!=='PointLight'&&c.visible)c.visible=false;
  DF.tap=Math.max(0,DF.tap-dt);const breath=DF.tap>0||hitHeld;if(!breath)return;const[fx,fz]=faceVec();
  for(let k=0;k<2;k++){const sp=.3+Math.random()*.5,q=(Math.random()-.5)*.6,ca=Math.cos(q),sa=Math.sin(q),vx=fx*ca-fz*sa,vz=fx*sa+fz*ca,p=new T.Mesh(boxG(.14,.14,.14),new T.MeshBasicMaterial({color:[0xfff0a0,0xf8a020,0xf05010][k%3],transparent:true}));
    p.position.set((pl.x+fx*1.4)*VS,(pl.y+2)*VS,(pl.z+fz*1.4)*VS);scene.add(p);const o={m:p,t:0,life:.35};o.done=null;ULT.fx.push(o);const v=[vx*sp*30*VS,vz*sp*30*VS];const mv=()=>{if(o.t>=o.life)return;p.position.x+=v[0]/60;p.position.z+=v[1]/60;requestAnimationFrame(mv)};mv()}
  if((DF.tick-=dt)>0)return;DF.tick=.25;const dmg=Math.max(2,perkSpell(3));
  for(const m of mobs){if(m.dead)continue;const big=isBig(m),dx=m.x-pl.x,dz=m.z-pl.z,al=dx*fx+dz*fz,pe=Math.abs(dx*fz-dz*fx);if(al>-4*PXV&&al<(64+(big?20:0))*PXV&&pe<(8+(big?14:0))*PXV+al*.45)hurtMob(m,dmg,'bolt')}}
{const _dh=doHit;doHit=function(){if(DF.on){if(!dead)DF.tap=.3;return}return _dh.apply(this,arguments)}}
/* ---- the dagger: Potion Burst (2D 226): pin a potion in the bag; a coating coats the dagger for 20 s (Long Coat 30 s), anything else is drunk. 20 s (Quick Hands 12 s) ---- */
const COATK=new Set(['pot_poison','pot_napalm','pot_zap']);
function daggerUlt(){if(DAGU.cd>0){sfx('nomana');return say('Your dagger ult is recharging ('+Math.ceil(DAGU.cd)+'s).')}
  if(!DAGU.pin)return say('Pin a potion in your bag for your dagger\'s ULT (Bag > potion > ☆ DAGGER ULT).');if(!cnt(DAGU.pin))return say('You\'re out of '+nm(DAGU.pin).toLowerCase()+'.');
  if(COATK.has(DAGU.pin)){take(DAGU.pin);DAGU.coat=DAGU.pin;DAGU.until=performance.now()+COATS*1000*(P(BREW,'br_long')?1.5:1);say(COATP[DAGU.pin]);sfx('lvl');ultRing({pot_poison:0x80e060,pot_napalm:0xff9a26,pot_zap:0x70d8ff}[DAGU.pin],30)}
  else{eat(DAGU.pin);ultRing(0x70f090,48)}DAGU.cd=P(BREW,'br_quick')?12:20;S.dagu={pin:DAGU.pin}}
/* coated strikes: poison (6 s and 1 more damage), napalm (burning 5 s), electricity (lightning to the 2 nearest within 48 px, 60% then 70% of that; 3 with Spark) */
function coatStrike(m,dmg){if(!DAGU.coat||!m||m.dead)return;const extra=P(BREW,'br_venom')?1:0;
  if(DAGU.coat==='pot_poison'){m.psn=Math.max(m.psn||0,6);hurtMob(m,1+extra,'coat')}else if(DAGU.coat==='pot_napalm'){m.burn=Math.max(m.burn||0,5);if(extra)hurtMob(m,extra,'coat')}
  else{let from=m,hit=new Set([m]),d=Math.max(1,Math.round(dmg*.6));const jumps=P(BREW,'br_spark')?3:2;for(let j=0;j<jumps;j++){let best=null,bd=48*PXV;
    for(const o of mobs){if(hit.has(o)||o.dead)continue;const r=Math.hypot(o.x-from.x,o.z-from.z);if(r<bd){bd=r;best=o}}if(!best)break;ultBolt(best,0x70d8ff);hit.add(best);hurtMob(best,d,'coat');from=best;d=Math.max(1,Math.round(d*.7))}}}
const isPotion=k=>/^pot_/.test(k)||!!POTS[k];
/* ---- casting ---- */
function castUlt(){if(dead||pnOpen)return;const c=ultChosen();if(!c)return say('Your gear gives you no ultimate. A wand, the Stone sledgehammer, the Dragonsoul amulet or a dagger does.');
  if(DF.on&&c.k!=='dragon')return dragonUlt();if(c.k==='slam')slamUlt();else if(c.k==='dragon')dragonUlt();else if(c.k==='dagger')daggerUlt();else wandUlt(false)}
addEventListener('keydown',e=>{if(e.code==='KeyX'&&!e.repeat&&started){const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;castUlt()}});
function ultLabel(){const c=ultChosen();if(!c)return null;const cd=c.k==='slam'?SLAM.cd:c.k==='dragon'?(DF.on?0:DF.cd):c.k==='dagger'?DAGU.cd:ULT.cd;
  if(c.k==='dragon'&&DF.on)return'DRAGON '+Math.floor(DF.t/60)+':'+String(Math.floor(DF.t%60)).padStart(2,'0');return cd>0?'ULT '+Math.ceil(cd)+'s':'ULT'}
/* the ULT chip (tap it to cast) and touch button, and the coat timer */
{const b=document.createElement('button');b.id='ultBtn';b.className='oct';b.setAttribute('aria-label','Ultimate');b.textContent='ULT';b.style.display='none';const tb=$('#touchBtns');if(tb)tb.appendChild(b);
  b.addEventListener('touchstart',e=>{e.preventDefault();castUlt()},{passive:false});b.addEventListener('click',()=>castUlt());}
const ultChip=document.createElement('button');ultChip.className='g3 chip ultchip';ultChip.style.cursor='pointer';ultChip.style.display='none';ultChip.title='Your ultimate (X)';ultChip.addEventListener('click',()=>castUlt());
{const host=$('#chiprow')||$('#chips');if(host&&host.parentNode)host.parentNode.insertBefore(ultChip,host.nextSibling)}
let ULTLAB='';function ultHud(){const l=ultLabel(),coat=DAGU.coat?' · '+({pot_poison:'POISON',pot_napalm:'NAPALM',pot_zap:'ZAP'}[DAGU.coat])+' '+Math.max(0,Math.ceil((DAGU.until-performance.now())/1000))+'s':'';
  const t=l?l+coat:'';if(t===ULTLAB)return;ULTLAB=t;ultChip.style.display=t?'':'none';ultChip.textContent=t;const ub=$('#ultBtn');if(ub){ub.style.display=t&&document.body.classList.contains('touch')?'':'none';ub.innerHTML=l?l.replace(/^ULT /,'ULT<small>')+(l.includes(' ')?'</small>':''):'ULT'}}
/* the gear screen: which ultimate the button uses (2D 165) */
function ultPickHTML(){const L=ultAvail();if(!L.length)return'';const c=ultChosen();return'<h4>Ultimate</h4><p class="dim">'+(L.length>1?'Pick which ultimate the ULT button (X) uses:':'Your ULT button (X) uses:')+'</p>'+
  L.map(o=>'<button class="sb wide'+(c&&o.k===c.k?' primary':'')+'" data-ul="'+o.k+'">'+(c&&o.k===c.k?'★ ':'')+esc(o.n)+'<small> from '+esc(o.from)+'</small></button>').join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ul],[data-dpin]');if(!b||!$('#pn').contains(b))return;
  if(b.dataset.ul){S.ultp=b.dataset.ul;const o=ultAvail().find(x=>x.k===S.ultp);say('Your ULT button now uses '+(o?o.n:'that ultimate')+'.')}
  else{const k=b.dataset.dpin;DAGU.pin=DAGU.pin===k?'':k;S.dagu={pin:DAGU.pin};say(DAGU.pin?'Your dagger\'s ULT will use your '+nm(k).toLowerCase()+'.'+(eqOf(S.eq.off)&&eqOf(S.eq.off).kind==='dagger'?'':' Put a dagger in your off-hand to use it.'):'Unpinned.')}sfx('talk');renderPanel()});
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);try{if(pnOpen==='gear'){const P0=$('#pbody'),h=ultPickHTML();if(h)P0.insertAdjacentHTML('beforeend',h)}
  if(pnOpen==='bag'&&pnArg&&cnt(pnArg)&&isPotion(pnArg)){const on=DAGU.pin===pnArg,P0=$('#pbody'),acts=P0.querySelector('.acts')||P0;acts.insertAdjacentHTML('beforeend','<button class="sb'+(on?' primary':'')+'" data-dpin="'+pnArg+'">'+(on?'★ DAGGER ULT':'☆ DAGGER ULT')+'</button>')}}catch(e){console.warn(e)}}}
{const _l=load;load=function(){const r=_l.apply(this,arguments);DAGU.pin=S.dagu&&typeof S.dagu.pin==='string'?S.dagu.pin:'';return r}}
if(window.SQ3D_TEST)window.__squ={castUlt,ultAvail,ultChosen,wandUlt,slamUlt,dragonUlt,daggerUlt,DF,DAGU,ULT,SLAM,coatStrike,ultTick,ultHud};
/* the items no longer need to say ultimates are missing */
for(const k in IT){const it=IT[k];if(it&&typeof it.d==='string')it.d=it.d.replace(/\s*\((Ultimates are|The ground slam is|Meteor Fall is|Dragon Form is) not in 3D yet\.\)/g,'')}
if(window.SQ3D_TEST)window.__squ.setSlamA=v=>{SLAMA=v};

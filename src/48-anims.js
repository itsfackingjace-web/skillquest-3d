/* ===== 48 skilling you can see, and the dodge roll (2D sections 116, 021, 218) =====
   No more standing still behind a progress bar; the character shows the work, as 2D 116 draws it:
   - Lighting a fire: you kneel at a teepee of kindling (in the colours of the log) and strike flint and steel; each strike
     throws sparks onto it, smoke builds, then an ember and a first flame catch.
   - Cooking: you kneel at the fire turning your food on a stick; it browns as it cooks, drips and steams.
   - Fishing: a real cast (the rod swings back over your head and whips forward, the float flies out and lands with a ring),
     the float bobs with ripples, dips under with a splash on a bite, the rod bends and the line pulls taut while you reel
     the fish in through the water, and what you catch flies out of the water to you.
   - Smelting: tongs hold a crucible to the furnace until it glows, then it tips and pours glowing metal into a mould.
   - Smithing: the hammer rises and rings down on glowing metal on the anvil, throwing sparks.
   - Crafting: a saw works the piece in front of you; shavings fall.
   - Brewing: the cauldron bubbles while you stir (2D 218 bubbles the cauldron).
   Each blow, pour and saw stroke has its sound on the beat.
   - The dodge roll (2D 021): Z on a keyboard (Q is the quest log) or ROLL on touch rolls you about 3 tiles the way you're moving (or facing) in
     0.28 s; nothing can hurt you while you roll; 0.6 s before the next; it costs a little food; not while fishing or sailing.
     (R stays jump in 3D.) */
const AN={job:null,props:[],world:[],beat:0,fishSt:null,castT:0,castFrom:null,flyFx:[],ripT:0};
function anClear(){for(const p of AN.props)if(p.parent)p.parent.remove(p);for(const w of AN.world)scene.remove(w);AN.props=[];AN.world=[];if(heldObj)heldObj.visible=true}
function anProp(parent,build){const g=new T.Group();build(g);parent.add(g);AN.props.push(g);return g}
function anWorld(x,y,z,build){const g=new T.Group();build(g);g.position.set(x*VS,y*VS,z*VS);scene.add(g);AN.world.push(g);return g}
function anFront(d){const[fx,fz]=faceVec();const x=pl.x+fx*d,z=pl.z+fz*d;return{x,z,y:groundV(Math.floor(x),Math.floor(z))+1}}
function anStation(kinds){let best=null,bd=6;for(const s of STATIONS){if(!kinds.includes(s.kind))continue;const d=Math.hypot(s.x-pl.x,s.z-pl.z);if(d<bd){bd=d;best=s}}
  if(!best)return null;let top=best.y+2;if(best.mesh){try{top=new T.Box3().setFromObject(best.mesh).max.y/VS}catch(e){}}return{x:best.x,z:best.z,y:best.y,top}}
const LOGCOL={wood:0x9a6a3a,log:0x9a6a3a,oaklog:0x8a5a2a,willowlog:0x7a8a4a,maplelog:0xb0622a,yewlog:0x6a3a2a,voidlog:0x5a3a8a,pinelog:0x7a5a3a};
/* what each job is, from how it was started */
{const _sj=startJob;startJob=function(o){const L=o.label||'';o.kind=/^Building a campfire/.test(L)?'fire':/^Cooking/.test(L)?'cook':/^Smelting/.test(L)?'smelt':/^Forging/.test(L)?'smith':/^Brewing/.test(L)?'brew':'craft';
  if(o.kind==='cook'){const raw=L.replace(/^Cooking /,'');o.raw=raw}
  const ok=_sj.apply(this,arguments);if(ok){anClear();AN.job=JOB;anStart(JOB)}return ok}}
{const _lf=lightFire;lightFire=function(){AN.fireLog=null;const need=P(FM,'fi_kindle')?2:3,ok=LOGFM.filter(([k,l])=>cnt(k)>=need&&lv(FM)>=l);if(ok.length)AN.fireLog=ok[ok.length-1][0];return _lf.apply(this,arguments)}}
function anStart(J){const H=hero;if(heldObj)heldObj.visible=false;
  if(J.kind==='fire'){const at=anFront(2.6);J.at=at;const col=LOGCOL[AN.fireLog]||0x9a6a3a;
    J.kind_g=anWorld(at.x,at.y,at.z,g=>{for(let i=0;i<5;i++){const s=new T.Group();s.rotation.y=i*1.256;g.add(s);const st=part(.07,.62,.07,col,0,.26,.14,s);st.rotation.x=-.42}
      part(.26,.08,.26,0xc8b070,0,.04,0,g);const em=part(.12,.12,.12,0xff7020,0,.1,0,g);em.material=new T.MeshBasicMaterial({color:0xff7020});em.visible=false;g.userData.em=em;
      const fl=part(.14,.3,.14,0xffb030,0,.25,0,g);fl.material=new T.MeshBasicMaterial({color:0xffb030,transparent:true,opacity:.85});fl.visible=false;g.userData.fl=fl});
    J.pL=anProp(H.handL,g=>part(.13,.1,.1,0x8a8a92,0,-.05,.05,g));J.pR=anProp(H.hand,g=>part(.2,.05,.06,0x3a3a42,0,-.04,.05,g))}
  else if(J.kind==='cook'){const f=fires.filter(f=>Math.hypot(f.x-pl.x,f.z-pl.z)<7).sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0];J.fire=f||null;
    const raw=COOKS.find(c=>nm(c[0]).toLowerCase()===J.raw);const k=raw?raw[0]:'meat';J.rawCol=k==='meat'||/beef|steak|chicken/.test(k)?0xd8707a:/shrimp/.test(k)?0xf0a090:0x9ab0c0;
    J.stick=anProp(H.hand,g=>{part(.05,1.05,.05,0x8a5a2a,0,-.5,0,g);const fd=part(.2,.2,.24,J.rawCol,0,-.95,0,g);fd.material=fd.material.clone();g.userData.fd=fd})}
  else if(J.kind==='smelt'){J.st=anStation(['furnace']);const at=anFront(1.5);J.at=at;
    J.tongs=anProp(H.hand,g=>{part(.03,.7,.03,0x2a2a30,-.05,-.35,0,g);part(.03,.7,.03,0x2a2a30,.05,-.35,0,g);const cr=new T.Group();cr.position.set(0,-.78,0);g.add(cr);part(.2,.16,.2,0x6a6a70,0,0,0,cr);
      const m=part(.15,.03,.15,0x803010,0,.08,0,cr);m.material=new T.MeshBasicMaterial({color:0x803010});g.userData.cr=cr;g.userData.melt=m});
    J.mould=anWorld(at.x,at.y,at.z,g=>{part(.5,.14,.3,0x3a3a40,0,.07,0,g);const f=part(.4,.02,.2,0xff8020,0,.13,0,g);f.material=new T.MeshBasicMaterial({color:0xff8020});f.scale.x=.01;g.userData.fill=f;
      const s=part(.05,1,.05,0xffa030,0,.6,0,g);s.material=new T.MeshBasicMaterial({color:0xffa030});s.visible=false;g.userData.pour=s})}
  else if(J.kind==='smith'){J.st=anStation(['anvil']);const st=J.st||anFront(1.6);const top=J.st?J.st.top:st.y+.1;J.ax=st.x;J.az=st.z;J.ay=top;
    J.bar=anWorld(st.x,top,st.z,g=>{const b=part(.5,.07,.12,0xff7020,0,.04,0,g);b.material=new T.MeshBasicMaterial({color:0xff7020});g.userData.b=b});
    J.ham=anProp(H.hand,g=>{part(.05,.55,.05,0x6a4420,0,-.28,0,g);part(.2,.12,.12,0x50545c,0,-.56,.04,g)})}
  else if(J.kind==='craft'){const bs=anStation(['bench']);if(bs){J.piece=anWorld(bs.x,bs.top+.05,bs.z,g=>part(.7,.08,.28,0xc89a5a,0,.04,0,g));J.piece.rotation.y=facing}else J.piece=anProp(H.handL,g=>part(.08,.6,.26,0xc89a5a,0,-.3,.08,g));
    J.saw=anProp(H.hand,g=>{part(.05,.18,.06,0x6a4420,0,-.06,0,g);part(.04,.42,.16,0xb8c0c8,0,-.36,.04,g)})}
  else if(J.kind==='brew'){J.st=anStation(['cauldron']);J.spoon=anProp(H.hand,g=>part(.05,.8,.05,0x8a6a3a,0,-.4,0,g))}}
function anEnd(){anClear();AN.job=null;hero.body.position.y=0;hero.body.rotation.set(0,0,0)}
/* poses and effects, every frame after the game's own */
function anJob(dt,tm){const J=AN.job,H=hero;if(J!==JOB){anEnd();if(JOB){AN.job=JOB;anStart(JOB)}return}if(!J)return;
  const p=Math.min(1,J.t/J.secs);if(heldObj)heldObj.visible=false;
  const kneel=()=>{H.body.position.y=-.2;H.legL.rotation.x=-1.35;H.legR.rotation.x=.75};
  if(J.kind==='fire'){kneel();const c=(tm*2.2)%1,strike=c<.25?ease(c/.25):1-ease((c-.25)/.75);
    H.armL.rotation.set(-1.05,0,.25);H.armR.rotation.set(-1.45+strike*.65,0,-.2);H.hand.rotation.set(0,0,0);H.handL.rotation.set(0,0,0);
    const b=Math.floor(tm*2.2);if(b!==AN.beat){AN.beat=b;const a=J.at;aiPuff(a.x,a.y+.35,a.z,Math.random()<.5?0xffe060:0xffa030,4+Math.floor(p*4),1.6);sfx('swish')}
    const g=J.kind_g;if(Math.random()<dt*(2+p*10))aiPuff(J.at.x+(Math.random()-.5)*.4,J.at.y+.6+p*.6,J.at.z+(Math.random()-.5)*.4,p<.5?0xbcbcbc:0x8a8a8a,1,1.2);
    g.userData.em.visible=p>.55;g.userData.em.material.color.setHex(Math.sin(tm*14)>0?0xff7020:0xffb040);g.userData.fl.visible=p>.8;if(p>.8)g.userData.fl.scale.y=.5+(p-.8)*5+Math.sin(tm*20)*.15}
  else if(J.kind==='cook'){kneel();H.armR.rotation.set(-1.15,0,-.15);H.armL.rotation.set(-1.0,0,.35);H.hand.rotation.set(-.2,Math.sin(tm*1.5)*.3,0);
    if(J.fire){const ang=Math.atan2(J.fire.x-pl.x,J.fire.z-pl.z);let d=ang-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*8);hero.root.rotation.y=facing}
    const fd=J.stick.userData.fd;fd.rotation.y+=dt*2.5;fd.material.color.setHex(J.rawCol).lerp(new T.Color(0x7a4020),p*.9);
    if(Math.random()<dt*(1+p*5)){fd.getWorldPosition(tmp2);aiPuff(tmp2.x/VS,tmp2.y/VS+.1,tmp2.z/VS,0xf4f4f4,1,1.4)}
    if(p>.3&&Math.random()<dt*2){fd.getWorldPosition(tmp2);aiPuff(tmp2.x/VS,tmp2.y/VS-.2,tmp2.z/VS,0xc08040,1,-1)}
    const b=Math.floor(J.done);if(b!==AN.cookN){AN.cookN=b;fd.material.color.setHex(J.rawCol)}}
  else if(J.kind==='smelt'){const T2=J.tongs.userData,pour=p>.6,q=pour?(p-.6)/.4:p/.6;
    H.armR.rotation.set(pour?lerp(-1.25,-.75,Math.min(1,q*3)):-1.25,0,-.1);H.armL.rotation.set(-1.1,0,.3);H.hand.rotation.set(0,0,0);
    T2.cr.rotation.z=pour?Math.min(1.6,q*4):0;T2.melt.material.color.setHex(new T.Color(0x803010).lerp(new T.Color(0xffc040),pour?1:q).getHex());
    const M2=J.mould.userData;M2.pour.visible=pour&&q<.9;if(pour){M2.fill.scale.x=Math.max(.01,Math.min(1,q*1.1));if(Math.random()<dt*8)aiPuff(J.at.x,J.at.y+.3,J.at.z,0xffb030,1,1.2);
      const b=Math.floor(q*4);if(b!==AN.beat){AN.beat=b;sfx('fire')}}else if(J.st&&Math.random()<dt*4)aiPuff(J.st.x,J.st.y+1.6,J.st.z,0xff8020,1,1.5);
    if(!pour)M2.fill.scale.x=.01}
  else if(J.kind==='smith'){const c=(tm*2)%1,up=c<.6?ease(c/.6):1-ease((c-.6)/.4);H.armR.rotation.set(-.5-up*2.3,0,-.1);H.armL.rotation.set(-.7,0,.3);H.hand.rotation.set(.9-up*.4,0,0);
    if(J.ax!=null){const ang=Math.atan2(J.ax-pl.x,J.az-pl.z);let d=ang-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*8);hero.root.rotation.y=facing}
    const b=Math.floor(tm*2);if(b!==AN.beat){AN.beat=b;aiPuff(J.ax,J.ay+.2,J.az,0xffd050,8,3);sfx('anvil')}
    J.bar.userData.b.material.color.setHex(new T.Color(0xff7020).lerp(new T.Color(0x8a5040),p*.6).getHex())}
  else if(J.kind==='craft'){const s=Math.sin(tm*9);H.armR.rotation.set(-1.15+s*.25,0,-.1);H.armL.rotation.set(-1.0,0,.35);H.hand.rotation.set(1.3,0,0);
    const b=Math.floor(tm*9/Math.PI);if(b!==AN.beat){AN.beat=b;J.piece.getWorldPosition(tmp2);aiPuff(tmp2.x/VS,tmp2.y/VS,tmp2.z/VS,0xe0c080,2,.5);if(b%2)sfx('swish')}}
  else if(J.kind==='brew'){const a=tm*3;H.armR.rotation.set(-1.0+Math.sin(a)*.15,Math.cos(a)*.25,-.1);H.armL.rotation.set(-.5,0,.2);H.hand.rotation.set(.3,0,0);
    if(J.st&&Math.random()<dt*10){const r=Math.random()*.9;const an=Math.random()*6.28;aiPuff(J.st.x+Math.cos(an)*r,J.st.top-.1,J.st.z+Math.sin(an)*r,Math.random()<.5?0x80e080:0xb0f0b0,1,1.8)}
    if(J.st&&Math.floor(tm*1.5)!==AN.beat){AN.beat=Math.floor(tm*1.5);sfx('splash')}}}
/* ---- fishing ---- */
const FRIP=[];function fRipple(x,y,z,big){const m=new T.Mesh(new T.RingGeometry(.12,.17,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));
  m.position.set(x,y,z);scene.add(m);FRIP.push({m,t:0,life:big?1:1.6,big})}
function fFly(k,fromV){const g=new T.Group();part(.12,.16,.38,FISHCOL[k]||0x9ab8d0,0,0,0,g);part(.02,.14,.12,FISHCOL[k]||0x9ab8d0,0,0,-.24,g);g.position.copy(fromV);scene.add(g);AN.flyFx.push({g,t:0,from:fromV.clone()})}
const FISHCOL={shrimp:0xf0a090,trout:0x9ab890,salmon:0xe08a70,tuna:0x5a7aa0,swordfish:0x6a8ab0,shark:0x8a96a6,rainbow:0xe090e0,moonfin:0xd8e0ff,abyssaleel:0x3a3a6a,koi:0xf0a040};
{const _fc=fishCatch;fishCatch=function(){const inv0=Object.assign({},S.inv),out=_fc.apply(this,arguments);let k=null;for(const q in S.inv)if((S.inv[q]|0)>(inv0[q]|0)&&q!=='bait'&&!/^eq_|^w\d|gold/.test(q)){k=q;break}
  if(k)fFly(k,bob.position.clone());else if(fishing)fRipple(bob.position.x,bob.position.y+.05,bob.position.z,true);return out}}
function anFish(dt,tm){const F=fishing,H=hero;
  if(F!==AN.fishSt){AN.fishSt=F;if(F){AN.castT=.62;F.castFrom=null}}
  if(F){if(AN.castT>0){AN.castT-=dt;const p=1-AN.castT/.62;/* back over the head, then whip forward */H.armR.rotation.x=p<.45?lerp(-1.1,-3.0,ease(p/.45)):lerp(-3.0,-.95,ease((p-.45)/.55));H.hand.rotation.x=1.65;
      if(heldObj&&heldObj.userData.tip){if(!F.castFrom){heldObj.userData.tip.getWorldPosition(tmp2);F.castFrom=tmp2.clone()}const q=Math.max(0,(p-.4)/.6),to=new T.Vector3(F.x,F.y,F.z);
        if(q>0){bob.position.lerpVectors(F.castFrom,to,q);bob.position.y+=Math.sin(q*Math.PI)*1.2}else bob.position.copy(F.castFrom)}
      if(AN.castT<=0){fRipple(F.x,F.y+.06,F.z,true);aiPuff(F.x/VS,F.y/VS,F.z/VS,0xd0f0ff,4,2);sfx('splash')}}
    else if(F.reel!=null){/* reeling: rod bent back, line taut, the float pulled through the water toward you */const j=Math.sin(tm*18)*.05;H.armR.rotation.x=-1.55+j;H.armL.rotation.set(-1.2,0,.3);H.hand.rotation.x=2.05;
      const k=Math.min(1,(FISHREEL-F.reel)/FISHREEL)*.35,dx=pl.x*VS-F.x,dz=pl.z*VS-F.z;bob.position.set(F.x+dx*k,F.y-.08,F.z+dz*k);
      if(Math.random()<dt*10)aiPuff(bob.position.x/VS,bob.position.y/VS,bob.position.z/VS,0xe0f4ff,1,1.2);if((AN.ripT-=dt)<=0){AN.ripT=.18;fRipple(bob.position.x,F.y+.05,bob.position.z,false)}}
    else if(F.bite>0){bob.position.y=F.y-.22;if(!F.splashed){F.splashed=1;aiPuff(F.x/VS,F.y/VS+.2,F.z/VS,0xd0f0ff,8,3);fRipple(F.x,F.y+.05,F.z,true)}}
    else{F.splashed=0;if((AN.ripT-=dt)<=0){AN.ripT=1.4;fRipple(F.x,F.y+.05,F.z,false)}}}
  for(const r of FRIP){r.t+=dt;const s=1+r.t/r.life*(r.big?5:3);r.m.scale.set(s,1,s);r.m.material.opacity=.7*(1-r.t/r.life)}
  for(let i=FRIP.length-1;i>=0;i--)if(FRIP[i].t>=FRIP[i].life){scene.remove(FRIP[i].m);FRIP.splice(i,1)}
  for(const f of AN.flyFx){f.t+=dt/.55;const to=new T.Vector3(pl.x*VS,(rY+2.2)*VS,pl.z*VS),q=Math.min(1,f.t);f.g.position.lerpVectors(f.from,to,q);f.g.position.y+=Math.sin(q*Math.PI)*1.4;f.g.rotation.x+=dt*14}
  for(let i=AN.flyFx.length-1;i>=0;i--)if(AN.flyFx[i].t>=1){scene.remove(AN.flyFx[i].g);AN.flyFx.splice(i,1)}}
/* ---- the dodge roll ---- */
let ROLLT=0,ROLLCD=0,ROLLV=[0,0];
function roll(){if(dead||pnOpen||ROLLCD>0||fishing||sailing||!started||typeof DCT!=='undefined'&&DCT.m)return;let ix=vel.x,iz=vel.z,l=Math.hypot(ix,iz);
  if(l<1.5){const[fx,fz]=faceVec();ix=fx;iz=fz}else{ix/=l;iz/=l}ROLLV=[ix,iz];ROLLT=.28;ROLLCD=.6;S.food=Math.max(0,S.food-1.2*.225);if(JOB)stopJob('moved');sfx('swish')}
{const _hp=hurtPlayer;hurtPlayer=function(){if(ROLLT>0)return;return _hp.apply(this,arguments)}}
addEventListener('keydown',e=>{if(e.code!=='KeyZ'||e.repeat)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;roll()});
{const col=$('#jumpBtn')&&$('#jumpBtn').parentElement;if(col){const b=document.createElement('button');b.id='rollBtn';b.className='oct';b.textContent='ROLL';b.setAttribute('aria-label','Dodge roll');
  b.addEventListener('touchstart',e=>{e.preventDefault();roll()},{passive:false});b.addEventListener('click',()=>roll());col.insertBefore(b,$('#jumpBtn'))}}
{const h=$('#hint');if(h)h.innerHTML=h.innerHTML.replace('R: jump','R: jump · Z: dodge roll')}
function anRoll(dt){if(ROLLCD>0)ROLLCD-=dt;if(ROLLT>0){ROLLT-=dt;const p=1-Math.max(0,ROLLT)/.28;hero.body.rotation.x=p*Math.PI*2;hero.body.position.y=-.25*Math.sin(p*Math.PI);
    hero.legL.rotation.x=hero.legR.rotation.x=-1.4;hero.armL.rotation.x=hero.armR.rotation.x=-1.2;if(ROLLT<=0)hero.body.rotation.x=0}}
/* runs at the end of every frame (09) */
function animTick(dt,tm){try{anJob(dt,tm)}catch(e){if(!animTick.e1){animTick.e1=1;console.warn('anim job',e)}}try{anFish(dt,tm)}catch(e){if(!animTick.e2){animTick.e2=1;console.warn('anim fish',e)}}anRoll(dt)}
if(window.SQ3D_TEST)window.__sqan={setFace(a){facing=a},AN,roll,lightFire:()=>lightFire(),cook:(r,a)=>cook(r,a),make:(r,a)=>make(r,a),R:{SMELTR,ANVILR,CRAFTR,BREWR},setFish(o){fishing=o},get ROLLT(){return ROLLT},animTick};

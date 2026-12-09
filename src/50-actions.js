/* 50. Farming and foraging motions. 2D only swings for these; 3D gives each its own short animation,
   without changing any timing (the swing time still sets the pace):
   - watering: tip the can forward over the plot, water pouring out;
   - planting: kneel, drop a seed, pat the soil down twice (dirt puffs);
   - harvesting: crouch, grab with both hands and pull the crop up (it's in your hand for a moment);
   - picking (bushes, hazel, mushrooms, cacti): reach into the bush, pluck, bring it back, again while you keep picking.
   Tilling and filling a plot keep the overhead hoe chop. */
const ACOL={wheat:0xe0c050,carrot:0xf08030,pumpkin:0xe07a20,cotton:0xf4f0e8,bush:0xc03050,nutbush:0x8a5a30,shroom:0xd8c8b0,cactus:0x58a040};
let ACT=null,ACTX=null;
{const _fp=farmPlot;farmPlot=function(p){const c=p&&p.crop&&CROPS[p.crop];ACTX={crop:p&&p.crop,ready:!!(c&&p.stage>=c.max)};try{return _fp.apply(this,arguments)}finally{ACTX=null}}}
{const _g=gather;gather=function(n){ACTX={forage:n&&n.k};try{return _g.apply(this,arguments)}finally{ACTX=null}}}
{const _sw=swing;swing=function(dur,tool){const r=_sw.apply(this,arguments);try{actStart(dur,tool)}catch(e){}return r}}
function actStart(dur,tool){let k=null,col=0x78b050;const X=ACTX||{};
 if(tool==='can')k='water';
 else if(tool==='hoe'&&dur<=.3)k='plant';
 else if(tool==='hand'){if(X.forage&&FORG&&FORG[X.forage]){k='pick';col=ACOL[X.forage]||col}else{k='harvest';col=ACOL[X.crop]||0xc8b050}}
 if(!k)return;
 const len={water:.95,plant:.75,harvest:.7,pick:.5}[k];
 if(ACT&&ACT.k===k&&k==='pick'){ACT.len=Math.max(ACT.len,ACT.t+len);ACT.col=col;return}
 actEnd();ACT={k,t:0,len,col,x:pl.x,z:pl.z,f:anFront(1.6),ev:{}}}
function actEnd(){if(!ACT)return;if(ACT.item){ACT.item.parent&&ACT.item.parent.remove(ACT.item)}ACT=null;if(hero)hero.body.rotation.set(0,0,0);if(heldObj)heldObj.visible=true}
const DROPS=[];
function actTick(dt,tm){
 for(let i=DROPS.length-1;i>=0;i--){const d=DROPS[i];d.vy-=dt*14;d.m.position.x+=d.vx*dt;d.m.position.z+=d.vz*dt;d.m.position.y+=d.vy*dt;
  if(d.m.position.y<=d.gy){scene.remove(d.m);DROPS.splice(i,1);if(Math.random()<.3&&typeof aiPuff==='function')aiPuff(d.m.position.x/VS,d.gy/VS-.15,d.m.position.z/VS,0x6a9ad8,1,.6)}}
 if(!ACT)return;
 if(ACT.t>=ACT.len||dead||sailing||ROLLT>0||(AN&&AN.job)||fishing||Math.hypot(pl.x-ACT.x,pl.z-ACT.z)>.6){actEnd();return}
 const H=hero,A=ACT,t=A.t,p=t/A.len,ez=x=>x<0?0:x>1?1:x*x*(3-2*x),once=k=>{if(A.ev[k])return false;A.ev[k]=1;return true};if(!A.hold)A.t+=dt;
 const kneel=()=>{H.body.position.y=-.2;H.legL.rotation.x=-1.35;H.legR.rotation.x=.75};
 if(A.k==='water'){const tip=ez(p/.2)*(1-ez((p-.85)/.15));H.body.rotation.set(.08*tip,0,0);H.armR.rotation.set(-1.2,0,-.05);H.hand.rotation.set(1.2+tip*.85,0,0);H.armL.rotation.set(-.2,0,.15);
  if(heldObj){heldObj.visible=true;if(tip>.6&&Math.random()<dt*40){const s=heldObj.localToWorld(new T.Vector3(0,.1,.26));const[fx,fz]=faceVec();
   const m=new T.Mesh(boxG(.035,.07,.035),new T.MeshBasicMaterial({color:0x7ab4f0}));m.position.copy(s);scene.add(m);DROPS.push({m,vx:fx*.5+(Math.random()-.5)*.3,vz:fz*.5+(Math.random()-.5)*.3,vy:-.4,gy:(A.f.y)*VS})}}}
 else if(A.k==='plant'){kneel();H.armL.rotation.set(-.55,0,.3);if(heldObj)heldObj.visible=false;
  if(p<.35){const q=ez(p/.35);H.armR.rotation.set(-.35-q*.25,0,-.15)}
  else{const pat=Math.abs(Math.sin((p-.35)/.65*Math.PI*2));H.armR.rotation.set(-.6+pat*.35,0,-.15);if((p>.55&&once('p1'))||(p>.88&&once('p2'))){if(typeof aiPuff==='function')aiPuff(A.f.x,A.f.y-.6,A.f.z,0x7a5a3a,3,1.2)}}
  H.hand.rotation.set(.3,0,0);
  if(p>.3&&once('seed')){const s=new T.Vector3();H.hand.getWorldPosition(s);const m=new T.Mesh(boxG(.06,.06,.06),new T.MeshLambertMaterial({color:0x8a6a3a}));m.position.copy(s);scene.add(m);DROPS.push({m,vx:0,vz:0,vy:0,gy:(A.f.y)*VS})}}
 else if(A.k==='harvest'){if(heldObj)heldObj.visible=false;const dn=p<.45?ez(p/.3):1-ez((p-.45)/.3);
  H.body.position.y=-.16*dn;H.body.rotation.set(.38*dn,0,0);H.legL.rotation.x=H.legR.rotation.x=-.5*dn;
  const up=p<.45?0:ez((p-.45)/.35);H.armR.rotation.set(-.75*dn-1.9*up,0,-.1);H.armL.rotation.set(-.75*dn-1.9*up,0,.1);H.hand.rotation.set(.4,0,0);
  if(p>.42&&once('pull')){if(typeof aiPuff==='function')aiPuff(A.f.x,A.f.y-.6,A.f.z,0x7a5a3a,4,2);const g=new T.Group();part(.14,.18,.14,A.col,0,-.12,0,g);part(.05,.14,.05,0x4a9a3a,0,.04,0,g);part(.05,.12,.05,0x5aaa48,.05,.02,0,g);H.hand.add(g);A.item=g}}
 else if(A.k==='pick'){if(heldObj)heldObj.visible=false;const q=(t%.5)/.5;
  if(q<.45){const r=ez(q/.45);H.armR.rotation.set(-1.15-r*.35,0,-.05);H.armL.rotation.set(-.9-r*.2,0,.12);H.body.rotation.set(.1*r,0,0)}
  else{const r=ez((q-.45)/.55);H.armR.rotation.set(-1.5+r*1.0,0,-.05-r*.3);H.armL.rotation.set(-1.1+r*.7,0,.12);H.body.rotation.set(.1*(1-r),0,0)}
  H.hand.rotation.set(.5,0,0);const cyc=Math.floor(t/.5);
  if(q>=.42&&A.ev.c!==cyc){A.ev.c=cyc;if(typeof aiPuff==='function')aiPuff(A.f.x,A.f.y+.6,A.f.z,0x5aa048,2,1.5);
   if(A.item)A.item.parent&&A.item.parent.remove(A.item);const g=new T.Group();part(.08,.08,.08,A.col,0,-.1,0,g);H.hand.add(g);A.item=g}
  if(q<.4&&A.item){A.item.parent&&A.item.parent.remove(A.item);A.item=null}}
}
{const _at=animTick;animTick=function(dt,tm){_at.apply(this,arguments);try{actTick(dt,tm)}catch(e){if(!animTick.e4){animTick.e4=1;console.warn('action anim',e)}}}}
if(window.SQ3D_TEST)window.__sqact={get ACT(){return ACT},actStart,DROPS,ctx(o){ACTX=o}};

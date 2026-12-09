/* ===== 23 the Flame crown's little flame wisp (2D section 091) =====
   While you wear the crown, lighting a campfire calls a flame wisp to it. It roams inside the fire's light (64 px) and throws a
   fireball at the nearest monster within 80 px of the fire every 1.2 s: 2 + Firemaking/20 damage, Magic XP 4 a point, and the
   monster burns. One wisp at a time (a new campfire takes it over); it can't be hurt and it fades when the fire burns out.
   The wisp is the 2D Flame Wisp sprite (SQWBART.wisp, read pixel by pixel), drawn at 2D's size. */
const FWP={f:null,x:0,z:0,tx:0,tz:0,rt:0,cd:0,balls:[],t:0,mesh:null,seen:new Set()};const FW_R=64*PXV;
const fwDmg=()=>2+Math.floor(lv(FM)/20);
const fwLive=()=>!!(FWP.f&&fires.includes(FWP.f)&&FWP.f.life>0);
function fwMesh(){if(FWP.mesh)return FWP.mesh;const g=new T.Group();
  const W=WBM.wisp(.3);g.userData.R=W;g.add(W.root);
  const glow=new T.PointLight(0xffa040,1.1,5);glow.position.y=.6;g.add(glow);g.visible=false;scene.add(g);return FWP.mesh=g}
function wispTick(dt){
  /* a campfire you just lit, while wearing the crown */
  for(const f of fires)if(!FWP.seen.has(f)){FWP.seen.add(f);if(f.mine&&baseOf(S.eq.helm)==='eq_fcrown'&&f.life>0){const had=fwLive();FWP.f=f;FWP.x=f.x+14*PXV;FWP.z=f.z-12*PXV;FWP.rt=0;fwClear();
      say(had?'Your flame wisp moves to the new fire.':'A little flame wisp answers your crown!');ultRing(0xf8a030,24,.5,.6)}}
  for(const f of FWP.seen)if(!fires.includes(f))FWP.seen.delete(f);
  const m=fwMesh();if(!fwLive()){FWP.f=null;m.visible=false;fwClear();return}
  const f=FWP.f;FWP.t+=dt;
  if((FWP.rt-=dt)<=0){FWP.rt=1.5+Math.random()*2;const a=Math.random()*6.283,r=(10+Math.random()*(64-18))*PXV;FWP.tx=f.x+Math.cos(a)*r;FWP.tz=f.z+Math.sin(a)*r*.7}
  {const dx=FWP.tx-FWP.x,dz=FWP.tz-FWP.z,d=Math.hypot(dx,dz);if(d>.05){const sp=Math.min(d,28*PXV*dt);FWP.x+=dx/d*sp;FWP.z+=dz/d*sp}}
  const gy=Math.max(f.y,groundV(Math.floor(FWP.x),Math.floor(FWP.z))+1);
  m.visible=true;m.position.set(FWP.x*VS,(gy+1.6+Math.sin(FWP.t*3+FWP.x*.5)*.25)*VS,FWP.z*VS);{const dx=FWP.tx-FWP.x,dz=FWP.tz-FWP.z;if(Math.hypot(dx,dz)>.1)m.rotation.y=Math.atan2(dx,dz)}
  m.userData.R.anim(FWP.t);
  if((FWP.cd-=dt)<=0){let best=null,bd=1e9;for(const n of mobs){if(n.dead)continue;if(Math.hypot(n.x-f.x,n.z-f.z)>FW_R+16*PXV)continue;const dd=Math.hypot(n.x-FWP.x,n.z-FWP.z);if(dd<bd){bd=dd;best=n}}
    if(best){FWP.cd=1.2;const b=new T.Group(),o=new T.Mesh(boxG(.22,.22,.22),new T.MeshBasicMaterial({color:0xf86020})),c=new T.Mesh(boxG(.12,.12,.12),new T.MeshBasicMaterial({color:0xfff0a0}));b.add(o,c);
      b.position.copy(m.position);scene.add(b);FWP.balls.push({m:b,x:FWP.x,y:m.position.y/VS,z:FWP.z,n:best,t:0});sfx('fire')}else FWP.cd=.3}
  for(let i=FWP.balls.length-1;i>=0;i--){const b=FWP.balls[i],n=b.n;b.t+=dt;if(!n||n.dead||b.t>2){scene.remove(b.m);FWP.balls.splice(i,1);continue}
    const ty=(n.y||0)+1.2,ex=n.x-b.x,ey=ty-b.y,ez=n.z-b.z,el=Math.hypot(ex,ey,ez);
    if(el<5*PXV){scene.remove(b.m);FWP.balls.splice(i,1);const d=fwDmg();addXp(MAG,4*d);n.burn=Math.max(n.burn||0,4);hurtMob(n,d,'wisp');continue}
    const sp=Math.min(el,150*PXV*dt);b.x+=ex/el*sp;b.y+=ey/el*sp;b.z+=ez/el*sp;b.m.position.set(b.x*VS,b.y*VS,b.z*VS);b.m.rotation.x+=dt*8;b.m.rotation.y+=dt*6}}
function fwClear(){for(const b of FWP.balls)scene.remove(b.m);FWP.balls.length=0}
if(window.SQ3D_TEST)window.__sqw={FWP,fwLive,fwDmg};

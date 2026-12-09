/* ===== 41 dungeon bosses' attacks, as 2D does them =====
   The Slime King (014): no moves of its own; it crushes you on touch (3D's slime-splitting was mine, gone).
   The Bone Lord (021): a fan of three bones every 2.3 s; every 9 s two skeletons (while fewer than 4).
   The Frostfang Alpha (043): circles you, crouches (0.65 s), lunges (3 damage) and pauses; below 60% faster, lunges twice,
     calls up to two snow wolves every 10 s and lets out an icy roar (a ring warns you first) that slows you for 2.6 s.
   The Sandclaw Matriarch (045): claw, claw, tail (3 each, marked where they land), then a pause; below 65% it burrows,
     a mound follows you and it erupts at a marked spot (3) with up to two scorpions, and swaps the claws for a wide sweep;
     below 30% faster combos, longer rests.
   The Tidekeeper (047): circles you, water bolts (2) and trident thrusts (3); below 60% three-bolt fans, up to two tide
     slimes every 11 s, and a marked charge (3) followed by a long pause.
   The Thornheart (095): green rings near you, then roots burst out of them (1); at half health up to two briar wolves every 14 s.
   The Emberlord (096): orange rings under you that burst into flame for 3 s (1 a second inside), a fan of five fireballs (1);
     at half health faster, and up to three magma slimes every 13 s.
   2D's numbers are pixels (16 to a tile); APX (from 40) turns them into voxels. Bosses are bigger in 3D, so touch and
   melee reaches get a voxel of slack. */
MOBDEF.tidek.dmg=2;
const BMK=[];/* ground markers: a ring that fills before something lands */
function bMark(x,z,y,r,col,life,fill){const g=new T.Group(),mt=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});
  const ring=new T.Mesh(new T.RingGeometry(r*VS*.88,r*VS,40),mt(col,.75)),f=new T.Mesh(new T.CircleGeometry(r*VS,40),mt(fill||col,.35));
  for(const q of[ring,f]){q.rotation.x=-Math.PI/2;q.renderOrder=6;g.add(q)}f.scale.setScalar(.01);g.position.set(x*VS,(y+.08)*VS,z*VS);scene.add(g);
  const o={g,f,t:0,life};BMK.push(o);return o}
function bMarkTick(dt){for(const o of BMK){o.t+=dt;o.f.scale.setScalar(Math.max(.01,Math.min(1,o.t/o.life)))}
  for(let i=BMK.length-1;i>=0;i--)if(BMK[i].t>=BMK[i].life||BMK[i].dead){scene.remove(BMK[i].g);BMK.splice(i,1)}}
const bAdds=()=>mobs.filter(q=>q.add&&!q.dead).length;
function bSummon(m,type,n,max,r,o){let made=0;for(let k=bAdds();k<max&&made<n;k++){for(let t=0;t<8;t++){const a=Math.random()*6.283,x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r;
    if(mobCanGo({dun:m.dun,y:m.y},x,z)){spawnMob(type,x,z,m.y,Object.assign({dun:m.dun,add:1},o||{}));made++;break}}}return made}
function inArcV(m,r,ax,az,cosw){const dx=pl.x-m.x,dz=pl.z-m.z,d=Math.hypot(dx,dz);if(d>r)return false;if(d<6*APX)return true;return(dx*ax+dz*az)/d>=cosw}
const BFX=[];/* fireballs and bones of the bosses */
function bShot(m,ang,sp,life,y,col,sz,dmg,msg){const mesh=new T.Mesh(boxG(sz,sz,sz),new T.MeshBasicMaterial({color:col}));scene.add(mesh);BFX.push({x:m.x,z:m.z,y,vx:Math.cos(ang)*sp,vz:Math.sin(ang)*sp,t:life,mesh,dmg,msg})}
function bShotTick(dt){for(const s of BFX){s.t-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);s.mesh.rotation.y+=dt*10;
    if(Math.hypot(s.x-pl.x,s.z-pl.z)<9*APX+.6&&Math.abs(s.y-pl.y-1.5)<3){aiHurt(s.dmg,null,s.msg);s.t=0}const b=blockAt(s.x,s.y,s.z);if(b>0&&SOLID[b])s.t=0}
  for(let i=BFX.length-1;i>=0;i--)if(BFX[i].t<=0){scene.remove(BFX[i].mesh);BFX.splice(i,1)}}
const BOSSAI={
  slimeking(){},
  bonelord(m,dt,d,dx,dz){if(m.tcd==null){m.tcd=2;m.scd=9}m.tcd-=dt;m.scd-=dt;
    if(m.tcd<=0){m.tcd=2.3;const a0=Math.atan2(dz,dx);for(const da of[-.35,0,.35])bShot(m,a0+da,100*APX,2.2,m.y+2.4,0xeeeae0,.35,1,'Hit by a flying bone!');sfx('swish')}
    if(m.scd<=0){m.scd=9;if(mobs.filter(q=>!q.dead&&q.add&&q.type==='skel').length<4){bSummon(m,'skel',2,4,28*APX,{hp:6,max:6});say('The Bone Lord summons skeletons!')}}},
  alpha(m,dt,d,dx,dz,ox,oz,oy){const ph2=m.hp<m.max*.6,R=m.R.root;if(!m.as){m.as='circle';m.at=2;m.ang=Math.random()*6.28;m.combo=0;m.scd=4;m.rcd=5}
    if(ph2&&!m.p2){m.p2=1;say('The Frostfang Alpha howls in fury!');m.as='rest';m.at=.5}
    m.x=ox;m.z=oz;m.y=oy;m.bsc=m.bsc||R.scale.x;R.scale.y=m.bsc;
    if(m.as==='circle'){const sp=(ph2?60:46)*APX;m.ang+=dt*(sp/(62*APX))*(m.dir2||1);const r=62*APX,tx=pl.x+Math.cos(m.ang)*r,tz=pl.z+Math.sin(m.ang)*r,ex=tx-m.x,ez=tz-m.z,dd=Math.hypot(ex,ez)||1;
      if(!aiStep(m,ex/dd*Math.min(dd,sp*1.4*dt),ez/dd*Math.min(dd,sp*1.4*dt)))m.dir2=-(m.dir2||1);
      if((m.at-=dt)<=0&&aiLos(m)){m.as='prep';m.at=ph2?.45:.65}}
    else if(m.as==='prep'){R.scale.y=m.bsc*.8;m.tx=pl.x;m.tz=pl.z;if((m.at-=dt)<=0){m.as='lunge';m.at=.42;const l=Math.hypot(m.tx-m.x,m.tz-m.z)||1,sp=(ph2?225:195)*APX;m.vx=(m.tx-m.x)/l*sp;m.vz=(m.tz-m.z)/l*sp}}
    else if(m.as==='lunge'){if(!aiStep(m,m.vx*dt,m.vz*dt)){m.at=0;aiPuff(m.x,m.y+1,m.z,0xd8f0ff,8,2)}if(Math.hypot(pl.x-m.x,pl.z-m.z)<20*APX+1.5)aiHurt(3,m,"The Alpha's lunge slams into you!");
      if((m.at-=dt)<=0){if(ph2&&m.combo<1){m.combo++;m.as='prep';m.at=.3}else{m.combo=0;m.as='rest';m.at=ph2?.65:.95}}}
    else if(m.as==='rest'){if((m.at-=dt)<=0){m.as='circle';m.at=1.7+Math.random()*1.1;m.dir2=Math.random()<.5?-1:1}}
    else if(m.as==='roar'){if((m.at-=dt)<=0){m.as='circle';m.at=1.2;if(Math.hypot(pl.x-m.x,pl.z-m.z)<64*APX&&aiLos(m)){SLOWP=Math.max(SLOWP,2.6);say('The icy roar freezes you to the bone!')}aiPuff(m.x,m.y+1.5,m.z,0xc8ecff,20,1)}}
    if(ph2&&m.as==='circle'){m.scd-=dt;m.rcd-=dt;
      if(m.scd<=0){m.scd=10;if(bAdds()<2){bSummon(m,'wolf',2,2,26*APX+2);say('The Alpha calls its pack!')}}
      else if(m.rcd<=0&&d<80*APX){m.rcd=7.5;m.as='roar';m.at=.7;bMark(m.x,m.z,m.y,64*APX,0x9ad8ff,.7,0xc8ecff)}}},
  matri(m,dt,d,dx,dz,ox,oz,oy){const fr=m.hp/m.max,ph=fr<.3?3:fr<.65?2:1,R=m.R.root;if(!m.ms){m.ms='stalk';m.mt=1.5;m.seq=[];m.bcd=6;m.mph=1}
    if(ph>m.mph){m.mph=ph;say(ph===2?'The Matriarch shrieks and digs into the sand!':'The Matriarch goes into a frenzy!');if(!m.under){m.ms='rest';m.mt=.5;m.seq=[]}}
    if(!m.under){m.x=ox;m.z=oz;m.y=oy}const bx=m.under?m.mx:m.x,bz=m.under?m.mz:m.z,ex=pl.x-bx,ez=pl.z-bz,ed=Math.hypot(ex,ez)||1;
    const atkT={clawL:ph===3?.32:.45,clawR:ph===3?.28:.42,tail:ph===1?.75:ph===2?.6:.45,sweep:.6};
    const mark=()=>{const a=m.atk;if(a==='clawL'||a==='clawR'){const s=a==='clawL'?-1:1;m.cx=m.x+m.ax*20*APX-m.az*10*APX*s;m.cz=m.z+m.az*20*APX+m.ax*10*APX*s;m.mk=bMark(m.cx,m.cz,m.y,17*APX+.5,0xffd070,m.mt)}
      else if(a==='tail'){m.cx=m.x+m.ax*34*APX;m.cz=m.z+m.az*34*APX;m.mk=bMark(m.cx,m.cz,m.y,17*APX+.5,0xff8040,m.mt)}else m.mk=bMark(m.x,m.z,m.y,50*APX+1,0xffd070,m.mt)};
    if(m.ms==='stalk'){const sp=(ph===3?46:ph===2?40:34)*APX;if(ed>30*APX)aiStep(m,ex/ed*sp*dt,ez/ed*sp*dt);
      if(ph>=2&&(m.bcd-=dt)<=0&&ed<130*APX){m.ms='dig';m.mt=.55;m.bcd=ph===2?9:15;return}
      if((m.mt-=dt)<=0&&ed<46*APX+1){m.seq=ph===2?['sweep','tail']:['clawL','clawR','tail'];m.ms='wind';m.atk=m.seq.shift();m.mt=atkT[m.atk];m.ax=ex/ed;m.az=ez/ed;mark()}}
    else if(m.ms==='wind'){if(m.R.tail)m.R.tail.rotation.x=m.atk==='tail'?-.8:0;
      if((m.mt-=dt)<=0){const a=m.atk;let ok=false;
        if(a==='sweep')ok=inArcV(m,50*APX+1,m.ax,m.az,-.1);else ok=Math.hypot(pl.x-m.cx,pl.z-m.cz)<17*APX+.8||(a==='tail'&&inArcV(m,40*APX+1,m.ax,m.az,.85));
        if(ok)aiHurt(3,m,a==='tail'?"The Matriarch's tail strikes!":a==='sweep'?'A wide claw sweep knocks you back!':"The Matriarch's claw snaps shut on you!");
        aiPuff(a==='sweep'?m.x+m.ax*3:m.cx,m.y+.4,a==='sweep'?m.z+m.az*3:m.cz,0xffe090,6,1.5);sfx('swish');m.ms='hit';m.mt=.18}}
    else if(m.ms==='hit'){if((m.mt-=dt)<=0){if(m.R.tail)m.R.tail.rotation.x=0;if(m.seq.length){m.atk=m.seq.shift();m.ms='wind';m.mt=atkT[m.atk]*(ph===3?.8:1);const l=Math.hypot(pl.x-m.x,pl.z-m.z)||1;m.ax=(pl.x-m.x)/l;m.az=(pl.z-m.z)/l;mark()}else{m.ms='rest';m.mt=ph===3?1.7:ph===2?1.1:1.2}}}
    else if(m.ms==='rest'){if((m.mt-=dt)<=0){m.ms='stalk';m.mt=ph===3?.6:1.1}}
    else if(m.ms==='dig'){if(Math.random()<.7)aiPuff(m.x+(Math.random()-.5)*4,m.y,m.z+(Math.random()-.5)*4,0xd8b880,1,2);
      if((m.mt-=dt)<=0){m.ms='under';m.mt=ph===3?.9:1.3;m.under=1;m.mx=m.x;m.mz=m.z;m.my=m.y;if(!m.mound){m.mound=new T.Mesh(boxG(2.4,.4,2.4),new T.MeshLambertMaterial({color:0xc8a870}));scene.add(m.mound)}m.mound.visible=true}}
    else if(m.ms==='under'){const s=Math.min(ed,90*APX*dt),o={dun:m.dun,y:m.my,x:m.mx,z:m.mz};aiStep(o,ex/ed*s,ez/ed*s);m.mx=o.x;m.mz=o.z;if((m.mt-=dt)<=0){m.ms='mark';m.mt=.65;bMark(m.mx,m.mz,m.my,26*APX+1,0xffa040,.65)}}
    else if(m.ms==='mark'){if((m.mt-=dt)<=0){m.under=0;m.x=m.mx;m.z=m.mz;m.y=m.my;m.mound.visible=false;aiPuff(m.x,m.y,m.z,0xd8b880,22,4);
      if(Math.hypot(pl.x-m.x,pl.z-m.z)<26*APX+1)aiHurt(3,m,'The Matriarch erupts beneath you!');
      if(bSummon(m,'scorp',2,2,30*APX+2,{ss:'rest',st2:.6}))say('Sand scorpions pour out of the hole!');m.ms='rest';m.mt=ph===3?1.2:1}}
    if(m.under){m.x=pl.x+200*APX;m.z=pl.z;R.visible=false;m.mound.position.set(m.mx*VS,(m.my+.15)*VS,m.mz*VS);if(Math.random()<.4)aiPuff(m.mx,m.my,m.mz,0xd8b880,1,1.5)}},
  tidek(m,dt,d,dx,dz,ox,oz,oy){const ph2=m.hp<m.max*.6;if(!m.ks){m.ks='move';m.kt=1;m.ang=Math.random()*6.28;m.bcd=2;m.scd=0}
    if(ph2&&!m.p2){m.p2=1;say('The Tidekeeper raises its trident. The water surges!');m.ks='rest';m.kt=.6}
    m.x=ox;m.z=oz;m.y=oy;const ang=Math.atan2(dz,dx);
    if(m.ks==='move'){m.ang+=dt*(ph2?.55:.4)*(m.dir2||1);const r=64*APX,tx=pl.x+Math.cos(m.ang)*r,tz=pl.z+Math.sin(m.ang)*r,ex=tx-m.x,ez=tz-m.z,dd=Math.hypot(ex,ez)||1;
      if(!aiStep(m,ex/dd*Math.min(dd,26*APX*dt),ez/dd*Math.min(dd,26*APX*dt)))m.dir2=-(m.dir2||1);
      m.bcd-=dt;if(ph2){m.scd-=dt;m.ccd=(m.ccd==null?2:m.ccd)-dt}
      if(d<40*APX+1.5&&m.kt<=0){m.ks='thrust';m.kt=.5;m.ax=dx/d;m.az=dz/d;m.mk=bMark(m.x+m.ax*30*APX,m.z+m.az*30*APX,m.y,16*APX+.8,0x7ad8e8,.5)}
      else if(ph2&&m.scd<=0){m.scd=11;if(bSummon(m,'tslime',2,2,26*APX+2))say('Tide slimes rise from the glowing water!')}
      else if(ph2&&m.ccd<=0&&d>44*APX&&d<150*APX&&aiLos(m)){m.ccd=6;m.ks='cwind';m.kt=.6;m.ax=dx/d;m.az=dz/d;bMark(m.x+m.ax*45*APX,m.z+m.az*45*APX,m.y,20*APX+1,0x48c8e8,.6)}
      else if(m.bcd<=0&&aiLos(m)){m.ks='cast';m.kt=.45;m.bcd=ph2?2.8:2.3}
      m.kt-=dt}
    else if(m.ks==='cast'){if((m.kt-=dt)<=0){for(const da of ph2?[-.32,0,.32]:[0])bShot(m,ang+da,95*APX,1.6,m.y+2,0x60c8ff,.4,2,'A water bolt slams into you!');sfx('splash');m.ks='move';m.kt=.4}}
    else if(m.ks==='thrust'){if((m.kt-=dt)<=0){const cx=m.x+m.ax*30*APX,cz=m.z+m.az*30*APX;if(Math.hypot(pl.x-cx,pl.z-cz)<16*APX+.8||inArcV(m,36*APX+1,m.ax,m.az,.8))aiHurt(3,m,'The trident thrust catches you!');sfx('swish');m.ks='rest';m.kt=.7}}
    else if(m.ks==='cwind'){const l=Math.hypot(m.ax*.9+dx/d*.1,m.az*.9+dz/d*.1)||1;m.ax=(m.ax*.9+dx/d*.1)/l;m.az=(m.az*.9+dz/d*.1)/l;if((m.kt-=dt)<=0){m.ks='charge';m.kt=.5;m.vx=m.ax*170*APX;m.vz=m.az*170*APX}}
    else if(m.ks==='charge'){if(!aiStep(m,m.vx*dt,m.vz*dt)){m.kt=0;aiPuff(m.x,m.y+1,m.z,0x7ad8e8,10,2)}if(Math.hypot(pl.x-m.x,pl.z-m.z)<20*APX+1.5)aiHurt(3,m,'The Tidekeeper charges into you!');if((m.kt-=dt)<=0){m.ks='rest';m.kt=1.3;m.tired=1}}
    else if(m.ks==='rest'){if((m.kt-=dt)<=0){m.ks='move';m.kt=m.tired?.2:.6;m.tired=0;m.dir2=Math.random()<.5?-1:1}}},
  thornheart(m,dt,d,dx,dz,ox,oz,oy){if(m.rcd==null){m.rcd=3;m.scd=0;m.roots=[]}m.x=ox+(m.x-ox)*.45;m.z=oz+(m.z-oz)*.45;
    if((m.rcd-=dt)<=0){m.rcd=m.half?2.6:3.6;for(let k=0;k<3;k++){const a=Math.random()*6.283,r=k?(12+Math.random()*30)*APX:0,x=pl.x+Math.cos(a)*r,z=pl.z+Math.sin(a)*r;m.roots.push({x,z,t:1.1,mk:bMark(x,z,pl.y,14*APX+.5,0x5ad048,1.1)})}}
    for(const q of m.roots){q.t-=dt;if(q.t<=0&&!q.hit){q.hit=1;aiPuff(q.x,pl.y,q.z,0x4a7a2a,8,4);if(Math.hypot(pl.x-q.x,pl.z-q.z)<14*APX+.8)aiHurt(1,m,'Roots burst from the ground!')}}
    m.roots=m.roots.filter(q=>q.t>-.5);
    if(!m.half&&m.hp<=m.max/2){m.half=true;m.scd=0;say('The Thornheart howls, and the wolves of the wood answer!')}
    if(m.half&&(m.scd-=dt)<=0){m.scd=14;bSummon(m,'briarwolf',2,2,30*APX+2,{hp:22,max:22})}},
  emberlord(m,dt,d,dx,dz,ox,oz,oy){if(m.pcd==null){m.pcd=2.5;m.fcd=4;m.scd=0;m.pools=[]}m.x=ox+(m.x-ox)*.4;m.z=oz+(m.z-oz)*.4;
    if((m.pcd-=dt)<=0){m.pcd=m.half?2.4:3.4;for(let k=0;k<(m.half?3:2);k++){const a=Math.random()*6.283,r=k?(14+Math.random()*28)*APX:0,x=pl.x+Math.cos(a)*r,z=pl.z+Math.sin(a)*r;m.pools.push({x,z,y:pl.y,t:1.2,life:3,mk:bMark(x,z,pl.y,15*APX+.5,0xf88030,1.2)})}}
    for(const q of m.pools){q.t-=dt;if(q.t<=0){if(!q.fire){q.fire=bMark(q.x,q.z,q.y,15*APX+.5,0xff5010,3,0xffa020);q.fire.f.scale.setScalar(1);q.fire.t=-1e9;q.fire.life=1e9}
        q.life-=dt;q.hc=(q.hc||0)-dt;if(Math.random()<.3)aiPuff(q.x+(Math.random()-.5)*2,q.y,q.z+(Math.random()-.5)*2,Math.random()<.5?0xf86020:0xf8b030,1,3);
        if(q.hc<=0&&Math.hypot(pl.x-q.x,pl.z-q.z)<15*APX+.8){q.hc=1;aiHurt(1,m,'The ground erupts in flame!')}}}
    for(const q of m.pools)if(q.t<=0&&q.life<=0&&q.fire)q.fire.dead=1;m.pools=m.pools.filter(q=>q.t>0||q.life>0);
    if((m.fcd-=dt)<=0){m.fcd=m.half?2.8:4.2;const a0=Math.atan2(dz,dx);for(let k=-2;k<=2;k++)bShot(m,a0+k*.28,85*APX,3.2,m.y+2.5,0xff7020,.5,1,'A fireball hits you!');sfx('swish')}
    if(!m.half&&m.hp<=m.max/2){m.half=true;m.scd=0;say('The Emberlord roars, and the lava boils with slimes!')}
    if(m.half&&(m.scd-=dt)<=0){m.scd=13;bSummon(m,'mgslime',3,3,34*APX+2,{hp:30,max:30})}}};
bossAct=function(){};/* the moves are all below now */
{const _st=spawnTick;spawnTick=function(dt){const pos=mobs.filter(m=>BOSSAI[m.type]&&!m.wb&&!m.ibb).map(m=>[m,m.x,m.z,m.y]);_st.apply(this,arguments);
  if(!dead)for(const[m,ox,oz,oy]of pos){if(m.dead||m.gone||m.sleep)continue;const R=m.R.root;R.visible=!m.under&&!(m.hitT>0&&Math.floor(m.hitT*20)%2);
    if(m.frz>0){m.x=ox;m.z=oz;continue}const dx=pl.x-m.x,dz=pl.z-m.z,d=Math.hypot(dx,dz)||1;if(d>80)continue;
    BOSSAI[m.type](m,dt,d,dx,dz,ox,oz,oy);R.position.x=m.x*VS;R.position.z=m.z*VS;if(!m.under&&R.position.y<m.y*VS)R.position.y=m.y*VS;
    if(m.type==='alpha'||m.type==='tidek'||m.type==='matri')R.rotation.y=Math.atan2(pl.x-m.x,pl.z-m.z)}
  for(const m of mobs)if(m.mound&&(m.dead||m.gone)){scene.remove(m.mound);m.mound=null}
  bMarkTick(dt);bShotTick(dt)}}
/* a beaten boss takes its summons and its fires with it (2D 043/045/047) */
{const _hm=hurtMob;hurtMob=function(m){const was=m&&m.dead,out=_hm.apply(this,arguments);
  if(m&&!was&&m.dead&&BOSSAI[m.type]){for(const q of mobs)if(q.add&&!q.dead){q.dead=true;q.deadT=.6}for(const q of m.pools||[])if(q.fire)q.fire.dead=1;for(const q of m.roots||[])if(q.mk)q.mk.dead=1}return out}}
{const _cf=clearFloor;clearFloor=function(){for(const o of BMK)o.dead=1;for(const s of BFX)s.t=0;bMarkTick(0);bShotTick(0);return _cf.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqboss={BOSSAI,BMK,BFX};

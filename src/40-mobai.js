/* ===== 40 monsters' own attacks, as 2D does them (sections 021, 043, 045, 047) =====
   Runs after the normal monster update (like 2D's wrappers) and takes over where 2D's monsters have their own moves:
   - wolves (every kind) crouch for 0.4 s, then lunge at where you were (021); a snow wolf's lunge bites 1 deeper in Frostfang (043)
   - skeletons throw bones every 2.6-4 s from 5.6-26 voxels away (021); dust skeletons also back away when you're close (045)
   - bats circle you, flash, then dive (043); frost slimes chill you, slowing you for 1.6 s (043)
   - sand scorpions close in, raise a glowing tail, then sting in front of them for 2 (045)
   - burrowing beetles dig under, a sand mound moves toward you, then they burst out for 2 (045)
   - tide slimes squash down, then dash for 2; reef crawlers scuttle sideways, raise their claws and lunge for 2;
     drowned guardians walk slowly and fire water bolts for 2 (047)
   2D's numbers are in pixels (16 to a tile); APX turns them into voxels (3 to a tile). */
const APX=3/16;
const AIK={wolf:'wolf',briarwolf:'wolf',vwolf:'wolf',emberwolf:'wolf',skel:'skel',eskel:'skel',rskel:'skel',dskel:'dust',bat:'bat',ibat:'bat',
  fslime:'frost',scorp:'scorp',beetle:'beetle',cinderbeetle:'beetle',tslime:'tide',crab:'crab',guard:'guard'};
const AIFX=[];/* little dust and spark cubes */
function aiPuff(x,y,z,col,n,up){for(let k=0;k<n;k++){const c=new T.Mesh(boxG(.14,.14,.14),new T.MeshLambertMaterial({color:col}));c.position.set(x*VS,(y+.2)*VS,z*VS);scene.add(c);
  const a=Math.random()*6.283,s=1+Math.random()*2;AIFX.push({m:c,t:0,life:.5,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:(up||2)+Math.random()*2})}}
function aiFxTick(dt){for(const o of AIFX){o.t+=dt;o.m.position.x+=o.vx*dt;o.m.position.z+=o.vz*dt;o.m.position.y+=o.vy*dt;o.vy-=9*dt;o.m.scale.setScalar(Math.max(.05,1-o.t/o.life))}
  for(let i=AIFX.length-1;i>=0;i--)if(AIFX[i].t>=AIFX[i].life){scene.remove(AIFX[i].m);AIFX.splice(i,1)}}
function aiStep(m,mx,mz){let ok=true;if(mobCanGo(m,m.x+mx,m.z))m.x+=mx;else ok=false;if(mobCanGo(m,m.x,m.z+mz))m.z+=mz;else ok=false;
  if(!m.dun){const g=groundV(Math.floor(m.x),Math.floor(m.z))+1;m.y+=(g-m.y)*.5}return ok}
function aiLos(m){const n=Math.ceil(Math.hypot(pl.x-m.x,pl.z-m.z)/1.5);for(let k=1;k<n;k++){const t=k/n,x=m.x+(pl.x-m.x)*t,z=m.z+(pl.z-m.z)*t,b=blockAt(x,m.y+1.5,z);if(b>0&&SOLID[b])return false}return true}
function aiHurt(n,m,msg){if(hurtT>0||dead)return false;const h=S.hp;hurtPlayer(n,m);if(S.hp<h){say(msg);return true}return false}
function aiShot(m,ang,sp,life,dmg,kind){mobShots.push({raw:1,x:m.x,z:m.z,y:m.y+1.6,vx:Math.cos(ang)*sp,vz:Math.sin(ang)*sp,t:life,mesh:null,water:kind==='water'?1:0,dmg,
  msg:kind==='water'?'A water bolt slams into you!':'Hit by a flying bone!'});sfx(kind==='water'?'splash':'swish')}
/* projectiles: 2D's own speed, reach (9 px) and damage for these; the bosses' shots keep 3D's */
mobShotsTick=function(dt){for(const s of mobShots){s.t-=dt;if(!s.mesh){s.mesh=s.water?new T.Mesh(boxG(.3,.3,.3),new T.MeshBasicMaterial({color:0x60c8ff})):new T.Mesh(boxG(.5,.12,.12),M(0xeeeae0));scene.add(s.mesh)}
    if(s.raw){s.x+=s.vx*dt;s.z+=s.vz*dt}else{s.x+=s.vx*dt*2;s.z+=s.vz*dt*2}s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);s.mesh.rotation.y+=dt*14;
    if(Math.hypot(s.x-pl.x,s.z-pl.z)<(s.raw?9*APX+.6:1.6)&&Math.abs(s.y-pl.y-1.5)<3){if(s.raw)aiHurt(s.dmg||1,null,s.msg);else hurtPlayer(1);s.t=0}
    const b=blockAt(s.x,s.y,s.z);if(b>0&&SOLID[b])s.t=0}
  for(let i=mobShots.length-1;i>=0;i--)if(mobShots[i].t<=0){scene.remove(mobShots[i].mesh);mobShots.splice(i,1)}};
function aiMob(m,ox,oz,oy,dt,hit){const k=AIK[m.type],dx=pl.x-m.x,dz=pl.z-m.z,d=Math.hypot(dx,dz)||1,R=m.R.root;
  const hold=()=>{m.x=ox;m.z=oz;m.y=oy};
  if(k==='wolf'){m.lcd=(m.lcd||0)-dt;m.bsc=m.bsc||R.scale.x;R.scale.y=m.bsc;
    if(m.ls==='prep'){hold();R.scale.y=m.bsc*.78;if((m.lt-=dt)<=0){m.ls='go';m.lt=.28;const l=Math.hypot(m.px-m.x,m.pz-m.z)||1;m.vx=(m.px-m.x)/l*175*APX;m.vz=(m.pz-m.z)/l*175*APX}}
    else if(m.ls==='go'){hold();aiStep(m,m.vx*dt,m.vz*dt);if(hit&&m.dun&&m.type==='wolf'&&S.dun&&DUNS[S.dun.k]&&DUNS[S.dun.k].n==='Frostfang Den'&&d<14*APX+1){S.hp-=1;say("The snow wolf's lunge bites deep!")}if((m.lt-=dt)<=0){m.ls=null;m.lcd=2.2+Math.random()}}
    else if(d<60*APX&&d>16*APX&&m.lcd<=0&&!fires.some(f=>Math.hypot(f.x-m.x,f.z-m.z)<70*APX)){m.ls='prep';m.lt=.4;m.px=pl.x;m.pz=pl.z;hold()}}
  else if(k==='skel'||k==='dust'){m.tcd=(m.tcd==null?1+Math.random()*2:m.tcd)-dt;
    if(m.tcd<=0&&d>30*APX&&d<140*APX&&aiLos(m)){m.tcd=2.6+Math.random()*1.4;aiShot(m,Math.atan2(dz,dx),95*APX,1.8,1,'bone')}
    if(k==='dust'&&d<46*APX){hold();aiStep(m,-dx/d*30*APX*dt,-dz/d*30*APX*dt)}}
  else if(k==='bat'){if(!m.bs){m.bs='orbit';m.bt=1+Math.random();m.ba=Math.random()*6.28}hold();R.visible=true;
    if(m.bs==='orbit'){m.ba+=dt*2.3;const r=(40+Math.sin(m.ba*1.7)*6)*APX,tx=pl.x+Math.cos(m.ba)*r,tz=pl.z+Math.sin(m.ba)*r*.7,ex=tx-m.x,ez=tz-m.z,dd=Math.hypot(ex,ez)||1,s=Math.min(dd,78*APX*dt);
      aiStep(m,ex/dd*s,ez/dd*s);if((m.bt-=dt)<=0&&d<90*APX){m.bs='tele';m.bt=.38;m.tx=pl.x;m.tz=pl.z}}
    else if(m.bs==='tele'){R.visible=Math.floor(m.bt*20)%2===0;if((m.bt-=dt)<=0){m.bs='dive';m.bt=.32;const l=Math.hypot(m.tx-m.x,m.tz-m.z)||1;m.vx=(m.tx-m.x)/l*210*APX;m.vz=(m.tz-m.z)/l*210*APX;sfx('swish')}}
    else if(m.bs==='dive'){if(!aiStep(m,m.vx*dt,m.vz*dt))m.bt=0;if((m.bt-=dt)<=0){m.bs='orbit';m.bt=1.4+Math.random()*1.2}}}
  else if(k==='frost'){if(d<13*APX+1){if(!(SLOWP>0))say('Brr! The frost slime chills you.');SLOWP=Math.max(SLOWP,1.6)}}
  else if(k==='scorp'){if(!m.ss){m.ss='walk';m.st2=.8+Math.random()}hold();const tail=m.R.tail;
    if(m.ss==='walk'){if(d>24*APX&&d<160*APX)aiStep(m,dx/d*30*APX*dt,dz/d*30*APX*dt);if((m.st2-=dt)<=0&&d<34*APX){m.ss='wind';m.st2=.55;m.ax=dx/d;m.az=dz/d}}
    else if(m.ss==='wind'){if(tail){tail.rotation.x=-.7;tail.scale.setScalar(1.15+Math.sin(m.st2*40)*.1)}if(Math.random()<.4)aiPuff(m.x,m.y+1.6,m.z,0xffd070,1,1);
      if((m.st2-=dt)<=0){m.ss='strike';m.st2=.16;aiPuff(m.x+m.ax*20*APX,m.y+.6,m.z+m.az*20*APX,0xffd070,5,1);sfx('swish');
        const ex=pl.x-m.x,ez=pl.z-m.z,ed=Math.hypot(ex,ez);if(ed<32*APX+.8&&(ed<6*APX||(ex*m.ax+ez*m.az)/ed>=.55))aiHurt(2,m,"The scorpion's tail stings!")}}
    else if(m.ss==='strike'){if(tail)tail.rotation.x=.4;if((m.st2-=dt)<=0){m.ss='rest';m.st2=.8}}
    else if(m.ss==='rest'){if(tail){tail.rotation.x=0;tail.scale.setScalar(1)}if((m.st2-=dt)<=0){m.ss='walk';m.st2=.6+Math.random()*.8}}}
  else if(k==='beetle'){if(!m.bs){m.bs='walk';m.bt=1.5+Math.random()}
    if(m.bs==='walk'){hold();if(d>14*APX&&d<150*APX)aiStep(m,dx/d*20*APX*dt,dz/d*20*APX*dt);if((m.bt-=dt)<=0&&d<120*APX){m.bs='dig';m.bt=.35}}
    else if(m.bs==='dig'){hold();if(Math.random()<.5)aiPuff(m.x,m.y,m.z,0xd8b880,1,1.5);if((m.bt-=dt)<=0){m.bs='under';m.bt=1;m.under=1;m.mx=ox;m.mz=oz;m.my=oy;
        if(!m.mound){m.mound=new T.Mesh(boxG(1.1,.3,1.1),new T.MeshLambertMaterial({color:0xc8a870}));scene.add(m.mound)}m.mound.visible=true}}
    else if(m.bs==='under'||m.bs==='tele'){const gx=pl.x-m.mx,gz=pl.z-m.mz,gd=Math.hypot(gx,gz)||1;
      if(m.bs==='under'){const s=Math.min(gd,75*APX*dt),o={dun:m.dun,y:m.my,x:m.mx,z:m.mz};aiStep(o,gx/gd*s,gz/gd*s);m.mx=o.x;m.mz=o.z;m.my=o.y;if((m.bt-=dt)<=0){m.bs='tele';m.bt=.35}}
      else if((m.bt-=dt)<=0){m.bs='rest';m.bt=1.1;m.under=0;m.x=m.mx;m.z=m.mz;m.y=m.my;m.mound.visible=false;aiPuff(m.x,m.y,m.z,0xd8b880,10,3);
        if(Math.hypot(pl.x-m.x,pl.z-m.z)<16*APX+.8)aiHurt(2,m,'A beetle bursts from the sand!')}
      if(m.under){m.x=pl.x+200*APX;m.z=pl.z;m.y=m.my;R.visible=false;m.mound.position.set(m.mx*VS,(m.my+.1+(m.bs==='tele'?Math.random()*.1:0))*VS,m.mz*VS);if(Math.random()<.3)aiPuff(m.mx,m.my,m.mz,0xd8b880,1,1)}}
    else if(m.bs==='rest'){hold();if((m.bt-=dt)<=0){m.bs='walk';m.bt=1.6+Math.random()*1.2}}}
  else if(k==='tide'){if(!m.ds){m.ds='chase';m.dt2=1.5+Math.random()*2}
    if(m.ds==='chase'){if((m.dt2-=dt)<=0&&d<80*APX&&d>2.4){m.ds='squash';m.dt2=.32;hold()}}
    else if(m.ds==='squash'){hold();if(m.R.body)m.R.body.scale.set(1.25,.7,1.25);if((m.dt2-=dt)<=0){m.ds='dash';m.dt2=.26;m.vx=dx/d*150*APX;m.vz=dz/d*150*APX}}
    else if(m.ds==='dash'){hold();if(!aiStep(m,m.vx*dt,m.vz*dt))m.dt2=0;if(Math.hypot(pl.x-m.x,pl.z-m.z)<12*APX+.8)aiHurt(2,m,'A tide slime slams into you!');if((m.dt2-=dt)<=0){m.ds='chase';m.dt2=2+Math.random()*2}}}
  else if(k==='crab'){if(!m.cs){m.cs='side';m.ct=1+Math.random();m.cdir=Math.random()<.5?-1:1}hold();const tilt=v=>{if(m.R.body)m.R.body.rotation.x=v};
    if(m.cs==='side'){const px=-dz/d*m.cdir,pz=dx/d*m.cdir,keep=d>48*APX?.6:d<30*APX?-.6:0;if(!aiStep(m,(px+dx/d*keep)*40*APX*dt,(pz+dz/d*keep)*40*APX*dt))m.cdir*=-1;
      if((m.ct-=dt)<=0&&d<70*APX&&aiLos(m)){m.cs='prep';m.ct=.45;m.tx=pl.x;m.tz=pl.z}else if(m.ct<=0)m.ct=.5}
    else if(m.cs==='prep'){tilt(-.45);if((m.ct-=dt)<=0){m.cs='lunge';m.ct=.3;const l=Math.hypot(m.tx-m.x,m.tz-m.z)||1;m.vx=(m.tx-m.x)/l*185*APX;m.vz=(m.tz-m.z)/l*185*APX}}
    else if(m.cs==='lunge'){tilt(-.3);if(!aiStep(m,m.vx*dt,m.vz*dt))m.ct=0;if(Math.hypot(pl.x-m.x,pl.z-m.z)<13*APX+.8)aiHurt(2,m,"The reef crawler's claws catch you!");if((m.ct-=dt)<=0){m.cs='rest';m.ct=.7}}
    else if(m.cs==='rest'){tilt(0);if((m.ct-=dt)<=0){m.cs='side';m.ct=1+Math.random()*.8;m.cdir=Math.random()<.5?-1:1}}}
  else if(k==='guard'){hold();if(m.gcd==null)m.gcd=1.5+Math.random();if(d>34*APX)aiStep(m,dx/d*14*APX*dt,dz/d*14*APX*dt);
    if((m.gcd-=dt)<=0&&d<95*APX&&aiLos(m)){m.gcd=2.4+Math.random()*.6;m.fire=.35;if(m.R.arms)m.R.arms.forEach(a=>a.rotation.x=-1.4)}
    if(m.fire>0&&(m.fire-=dt)<=0)aiShot(m,Math.atan2(pl.z-m.z,pl.x-m.x),90*APX,1.1,2,'water')}
  R.position.x=m.x*VS;R.position.z=m.z*VS;if(k!=='bat'&&!m.under&&!(m.hitT>0))R.visible=true}
{const _st=spawnTick;spawnTick=function(dt){const pos=mobs.map(m=>[m,m.x,m.z,m.y]),h0=S.hp;_st.apply(this,arguments);const hit=S.hp<h0;
  if(!dead)for(const[m,ox,oz,oy]of pos){if(m.dead||m.gone||!AIK[m.type]||m.wb||m.ibb||m.sleep||m.frz>0)continue;
    if(!m.dun&&!isNight()&&m.type!=='slime'&&!m.zi&&AIK[m.type]!=='frost')continue;/* fleeing by day, as 3D's island monsters do */
    aiMob(m,ox,oz,oy,dt,hit)}
  for(const m of mobs)if(m.mound&&(m.dead||m.gone||!m.under)){if(m.dead||m.gone){scene.remove(m.mound);m.mound=null}else m.mound.visible=false}
  aiFxTick(dt)}}
if(window.SQ3D_TEST)window.__sqai={AIK,APX,aiMob,mobCanGo:(m,x,z)=>mobCanGo(m,x,z),get shots(){return mobShots}};

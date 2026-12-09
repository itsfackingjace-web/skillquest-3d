/* 68. Sharks in the Shattered Expanse (2D section 088, world/093; the 3D audit, 8 Dec).
   A few sharks (never more than three around you) cruise the deep water, with only a fin showing. They leave healthy players alone,
   but at half your hearts or less (3 or fewer) near the water they come for you, and they only bite on the water: from your boat or
   wading. A bite takes a heart and can't be blocked (2D takes it straight off). Fight back with HIT from the shore or your boat:
   16 health, your melee damage, and a shark is worth 25-54 gold, 60 Fishing XP and 30 Attack XP.
   2D's numbers in pixels are turned into voxels (16 pixels = one tile = 3 voxels): seen within 79 voxels, they appear 32-54
   voxels away every 9-17 seconds, cruise at 4.9 voxels a second and hunt at 10.9 from 41 voxels, and bite from 4. */
const SHK={list:[],cd:0},SHKPX=TV/16;
const shkOn=()=>{const m=curReg();return!!(m&&m.id==='shattered'&&started&&!S.dun)};
const shkWet=(x,z)=>{try{return!!waterCol(x,z)}catch(e){return false}};
const shkDeep=(x,z)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(!shkWet(x+a*TV,z+b*TV))return false;return true};
const shkWounded=()=>S.hp<=3;
function shkSpot(){if(sailing)return[pl.x,pl.z];for(const[a,b]of[[0,16],[0,-16],[16,0],[-16,0],[12,12],[-12,12],[12,-12],[-12,-12]]){const x=pl.x+a*SHKPX,z=pl.z+b*SHKPX;if(shkWet(x,z))return[x,z]}return null}
function shkMesh(){const g=new T.Group(),grey=new T.MeshLambertMaterial({color:0x5a6878}),dark=new T.MeshLambertMaterial({color:0x181018}),belly=new T.MeshLambertMaterial({color:0xd8dce4}),white=new T.MeshBasicMaterial({color:0xffffff});
  const B=(w,h,d,m,x,y,z,p)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||g).add(o);return o};
  const fin=new T.Group();g.add(fin);for(let k=0;k<5;k++)B(.12,.18,.42-k*.08,grey,0,.09+k*.17,-.04-k*.05,fin);
  const body=new T.Group();g.add(body);B(.5,.36,1.8,grey,0,-.25,0,body);B(.46,.12,1.7,belly,0,-.45,0,body);B(.12,.5,.3,grey,0,-.2,-1.0,body);
  const jaw=new T.Group();g.add(jaw);B(.5,.32,.7,grey,0,0,0,jaw);B(.48,.14,.66,belly,0,-.2,0,jaw);for(let k=0;k<5;k++)B(.06,.08,.04,white,-.18+k*.09,-.1,.34,jaw);B(.06,.06,.06,dark,.2,.08,.2,jaw);B(.06,.06,.06,dark,-.2,.08,.2,jaw);
  jaw.visible=false;g.userData={fin,body,jaw,mats:[grey]};scene.add(g);return g}
function shkSpawn(){for(let k=0;k<20;k++){const a=Math.random()*6.283,d=(170+Math.random()*120)*SHKPX,x=pl.x+Math.cos(a)*d,z=pl.z+Math.sin(a)*d;
  if(shkDeep(x,z)){SHK.list.push({x,z,hp:16,mhp:16,tx:x,tz:z,t:Math.random()*9,bite:0,hit:0,a:0,yaw:0,mesh:shkMesh()});return}}}
function shkClear(s){if(s.mesh){scene.remove(s.mesh);s.mesh=null}}
function shkBite(){if(hurtT>0||dead||ROLLT>0)return false;const r0=Math.random,dx0=S.xp[DEF];Math.random=()=>.999999;try{hurtPlayer(1,'shark')}finally{Math.random=r0;S.xp[DEF]=dx0}/* no block or shrug-off: 2D takes the heart straight off */say('A shark bites!');return true}
function shkTick(dt){if(!shkOn()||dead){if(SHK.list.length&&!shkOn()){SHK.list.forEach(shkClear);SHK.list.length=0}return}
  const live=[];for(const s of SHK.list){if(!s.dead&&Math.hypot(s.x-pl.x,s.z-pl.z)<420*SHKPX)live.push(s);else shkClear(s)}SHK.list=live;
  if(!pnOpen&&(SHK.cd-=dt)<=0&&SHK.list.length<3){SHK.cd=9+Math.random()*8;shkSpawn()}
  const spot=shkSpot(),hunt=shkWounded()&&spot,onW=sailing||shkWet(pl.x,pl.z),tm=performance.now()/1000;
  for(const s of SHK.list){s.t+=dt;s.bite=Math.max(0,s.bite-dt);s.hit=Math.max(0,s.hit-dt);s.a=Math.max(0,s.a-dt);let tx=s.tx,tz=s.tz,sp=26*SHKPX;
    const dP=Math.hypot(s.x-pl.x,s.z-pl.z);
    if(hunt&&dP<220*SHKPX){tx=spot[0];tz=spot[1];sp=58*SHKPX}
    else if(Math.hypot(tx-s.x,tz-s.z)<8*SHKPX||Math.random()<dt*.15){for(let k=0;k<8;k++){const a=Math.random()*6.283,d=(40+Math.random()*90)*SHKPX,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(shkWet(x,z)){s.tx=x;s.tz=z;break}}tx=s.tx;tz=s.tz}
    const dx=tx-s.x,dz=tz-s.z,d=Math.hypot(dx,dz);if(d>2*SHKPX){const m=Math.min(d,sp*dt),nx=s.x+dx/d*m,nz=s.z+dz/d*m;if(shkWet(nx,s.z))s.x=nx;if(shkWet(s.x,nz))s.z=nz;const want=Math.atan2(dx,dz);let dy=want-s.yaw;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;s.yaw+=dy*Math.min(1,dt*4)}
    if(hunt&&onW&&!pnOpen&&dP<22*SHKPX&&s.bite<=0&&shkBite()){s.bite=2.2;s.a=.5}
    const g=s.mesh;if(!g)continue;const U=g.userData;g.position.set(s.x*VS,(SEA+1)*VS-.05+Math.sin(s.t*2)*.03,s.z*VS);g.rotation.y=s.yaw;
    U.jaw.visible=s.a>0;U.fin.visible=!(s.a>0);U.body.visible=true;U.body.position.y=s.a>0?.15:0;U.jaw.position.set(0,s.a>0?.35:0,.95);U.fin.rotation.z=Math.sin(s.t*3)*.08;
    U.mats[0].color.setHex(s.hit>0?0xffffff:0x5a6878)}}
{const _v=vmTick;vmTick=function(dt){_v.apply(this,arguments);try{shkTick(Math.min(.1,dt))}catch(e){if(!shkTick.e){shkTick.e=1;console.warn('sharks',e)}}}}
/* HIT a shark in front of you, from the shore or your boat */
{const _h=doHit;doHit=function(){if(shkOn()&&!dead&&swingT<=0&&!fishing){const[fx,fz]=faceVec(),px=pl.x+fx*14*SHKPX,pz=pl.z+fz*14*SHKPX;
    const s=SHK.list.find(q=>!q.dead&&Math.hypot(q.x-px,q.z-pz)<20*SHKPX);
    if(s){swing(.45,null);const dmg=meleeDmg();s.hp-=dmg;s.hit=.25;floatText(String(dmg),'#ffffff');sfx('hit');
      if(s.hp<=0){s.dead=1;const gld=25+Math.floor(Math.random()*30);S.gold+=gld;addXp(FISH,60);addXp(ATK,30);say('The shark sinks away. +'+gld+' gold');floatText('+'+gld+' gold','#f8d848');shkClear(s);try{save()}catch(e){}}return}}
  return _h.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqshk={SHK,shkOn,shkSpawn,shkTick,shkDeep,get sailing(){return sailing},set hp(v){S.hp=v},hurt0(){hurtT=0}};

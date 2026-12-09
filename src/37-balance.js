/* ===== 37 island monsters as 2D has them (2D section 053) =====
   - a new group every 6 s by day and 3.2 s at night while below the island's cap, 11-15 tiles away, never near the pier;
   - wolves in packs: briar wolves in twos on Briarwood, snow wolves in threes on Ironcrest; crabs only by the shore;
   - at sunrise the night's undead and slimes crumble away;
   - creatures that wander within 4.5 tiles of the pier turn back;
   - the toughest lands hit harder: +1 on a creature's touch on Ironcrest and the Shattered Expanse (2D's `extra`). */
const RGPACK={briarwood:{briarwolf:2},ironcrest:{wolf:3}},RGEXTRA={ironcrest:1,shattered:1};
let RGSPT=0;
regionSpawn=function(dt){const m=curReg();if(!m||sailing||dead)return;const F=FAUNA[m.id];if(!F)return;const night=isNight(),cap=F.cap[night?1:0];
  const sp=m.R.spawn,dkx=(m.otx+sp[0]+.5)*TV,dkz=(sp[1]+.5)*TV;
  for(const q of mobs){if(q.dead||q.reg!==m.id)continue;
    /* sunrise: the night's creatures crumble */
    if(!night&&q.nightOnly){q.hp-=dt*Math.max(.8,(q.max||6)/5);if(q.hp<=0){q.dead=true;q.deadT=.6}}
    /* the pier is safe */
    const dd=Math.hypot(q.x-dkx,q.z-dkz);if(dd<13.5){const l=dd||1;q.x+=(q.x-dkx)/l*7.5*dt;q.z+=(q.z-dkz)/l*7.5*dt}}
  const alive=mobs.filter(q=>q.reg&&!q.dead);if((RGSPT-=dt)>0||alive.length>=cap)return;RGSPT=night?3.2:6;
  const L=night?F.night:F.day,r=Math.random(),e=L.find(q=>r<q[2])||L[L.length-1],key=e[0],coast=key==='crab',dayKinds=new Set(F.day.map(q=>q[0]));
  const ok=(x,z)=>{const stx=Math.floor(x/TV),sty=Math.floor(z/TV),t=tAt(stx,sty),gy=groundV(Math.floor(x),Math.floor(z))+1;
    if(!t||t===9||t===14||gy<=SEA+2||zoneAt(stx,sty)||isBridge(stx,sty)||fires.some(f=>Math.hypot(f.x-x,f.z-z)<14))return null;
    if(coast){let w=false;for(let b=-2;b<=2&&!w;b++)for(let a=-2;a<=2;a++)if(!LAND(tAt(stx+a,sty+b))){w=true;break}if(!w)return null}return gy};
  for(let k=0;k<16;k++){const a=Math.random()*6.283,d=33.75+Math.random()*11.25,x=pl.x+Math.cos(a)*d,z=pl.z+Math.sin(a)*d;
    if(!ok(x,z)||Math.hypot(x-dkx,z-dkz)<21)continue;
    const size=Math.min((RGPACK[m.id]&&RGPACK[m.id][key])||1,cap-alive.length);
    for(let j=0;j<size;j++){const X=x+(j?(j&1?1:-1)*3.75:0),Z=z+(j?(j>1?1:-1)*2.6:0),gy=ok(X,Z);if(gy==null)continue;
      spawnMob(key,X,Z,gy,{reg:m.id,hp:e[1],max:e[1],nightOnly:night&&!dayKinds.has(key)})}
    break}};
{const _hp=hurtPlayer;hurtPlayer=function(n,src){if(src&&typeof src==='object'&&src.reg&&RGEXTRA[src.reg]&&typeof n==='number')n+=RGEXTRA[src.reg];return _hp.call(this,n,src)}}
/* 2D's touch is 1 (the region's extra is added above); the giant scorpion's sting is 2; bandits' bullets and cactus needles 1 */
for(const k of['rskel','vwolf','bandit','cacti'])if(MOBDEF[k])MOBDEF[k].dmg=1;

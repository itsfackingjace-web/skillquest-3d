/* ===== 36 Ironcrest's caves: Frostvein Cave and Howling Cavern (2D section 088) =====
   Two six-floor caves in Ironcrest's dungeon slots, no boss at the bottom. Every floor: 6 + 2 a floor ore veins (rock, iron, gold,
   mithril and adamant, the better ores a little likelier deeper down), and 5 + 2 a floor of Ironcrest's creatures (snow wolves,
   rime skeletons, frost slimes and bats) with 12 + 5 a floor health (bats 70%), none near the way in. Chests as in any dungeon. */
const ICCAVE={
  icave:{n:'Frostvein Cave',blk:4,dun:0,W:60,H:44,floor:['#7c8ea0','#748698'],wall:'#506478',trim:'#2c3848',fog:0x101c28},
  icave2:{n:'Howling Cavern',blk:5,dun:1,W:62,H:44,floor:['#6c7a88','#647280'],wall:'#46525e',trim:'#262e38',fog:0x0e161e}};
{const m=WMAPS.find(q=>q.id==='ironcrest'),slots=m?m.R.res.filter(r=>r.kind==='dungeon'&&r.w>=6):[];
  for(const id in ICCAVE){const C=ICCAVE[id],q=slots[C.dun];if(!q)continue;let sp=null;const cx=q.x+Math.floor(q.w/2),cy=q.y+Math.floor(q.h/2);
    for(let r=0;r<14&&!sp;r++)for(let b=-r;b<=r&&!sp;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const x=cx+a,y=cy+b;let ok=true;
      for(let yy=-1;yy<=2&&ok;yy++)for(let xx=-1;xx<=1;xx++){const i=(y+yy)*m.W+x+xx,t=m.tile[i];if(!LAND(t)||m.bridge.has(i)){ok=false;break}}if(ok){sp=[m.otx+x,y];break}}
    if(!sp)continue;
    DUNS.push({id,icv:1,blk:C.blk,n:C.n,tx:sp[0],ty:sp[1],gen:'cave',floors:6,W:C.W,H:C.H,floor:hs(C.floor[0]),floor2:hs(C.floor[1]),wall:hs(C.wall),trim:hs(C.trim),fog:C.fog,mobs:DVIC,boss:'bat'});
    const k=DUNS.length-1;BLKK[C.blk]=k;
    for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){const n=nodeAtTile(sp[0]+i,sp[1]+j);if(n){n.gone=1;NODEAT.delete(nkey(sp[0]+i,sp[1]+j))}}
    addStation('entrance',sp[0]+.5,sp[1]+.5,C.n);const s=STATIONS[STATIONS.length-1];s.dun=k;s.r=1.4;s.mesh=entranceModel(2);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}
  cellsDirty=true}
{const _ef=enterFloor;enterFloor=function(k,f){const r=_ef.apply(this,arguments);const D=DUNS[k];if(!D.icv)return r;
  const F=dunFloor,f1=f+1,rnd=dRng(S.day*131+f1*977+D.id.length*7);
  for(const m of mobs)if(m.dun&&!m.dead){scene.remove(m.R.root);m.dead=true;m.deadT=0;m.gone=1}
  const B=dBfs(F.G,F.W,F.H,F.ex,F.H-5),used=new Set();for(const o of dunObjs)used.add(Math.floor((o.z-F.oz)/TV)*F.W+Math.floor((o.x-F.ox)/TV));
  const cells=[];for(let i=0;i<F.W*F.H;i++){const x=i%F.W,y=(i/F.W)|0;if(!F.G[i]&&B.d[i]>0&&x>2&&y>3&&x<F.W-3&&y<F.H-4&&(Math.abs(x-F.ex)>3||y<F.H-6))cells.push(i)}
  const free=i=>{const x=i%F.W,y=(i/F.W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=(y+b)*F.W+x+a;if(F.G[j]||used.has(j))return false}return true};
  /* ore veins */
  const nOre=6+2*f1;let placed=0;
  for(let t=0;t<800&&placed<nOre;t++){const i=cells[Math.floor(rnd()*cells.length)];if(i===undefined||!free(i))continue;const r=rnd(),deep=f1/3;
    const ty=r<.25?'rock':r<.5?'ore':r<.5+.22*(1-deep*.5)?'gold':r<.88?'mith':'adam',x=i%F.W,y=(i/F.W)|0;
    const ntx=(F.ox+x*TV)/TV,nty=(F.oz+y*TV)/TV,nd={tx:ntx,ty:nty,k:ty,dun:1,gy:FY+1,hp:NK[ty].hp,var:hash3(ntx,1,nty)<.5?0:1,rot:Math.floor(hash3(ntx,2,nty)*4),sc:.9+hash3(ntx,3,nty)*.2,st:0,acc:0};
    NODES.push(nd);NODEAT.set(nkey(ntx,nty),nd);DVNODES.push(nd);used.add(i);placed++}
  cellsDirty=true;
  /* Ironcrest's creatures, none near the way in */
  const nm=5+2*f1,ex=F.ex,ey=F.H;let n=0;
  for(let t=0;t<600&&n<nm;t++){const i=cells[Math.floor(rnd()*cells.length)];if(i===undefined||used.has(i))continue;const x=i%F.W,y=(i/F.W)|0;
    if(Math.hypot(x-ex,y-ey)<12.5)continue;const r=rnd(),hp0=12+5*f1,e=DVIC.find(q=>r<q[1])||DVIC[DVIC.length-1],hp=e[0]==='bat'?Math.round(hp0*.7):hp0;
    spawnMob(e[0],F.ox+x*TV+1.5,F.oz+y*TV+1.5,FY+1,{dun:1,sleep:1,hp,max:hp});n++}
  return r}}
{const _ed=enterDungeon;enterDungeon=function(k){const D=DUNS[k];const r=_ed.apply(this,arguments);if(D&&D.icv&&S.dun)say('You enter '+D.n+'. Six floors deep, rich in ore, with no boss at the bottom. Campfires work down here.');return r}}

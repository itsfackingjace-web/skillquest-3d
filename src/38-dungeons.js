/* ===== 38 dungeon floors as 2D builds them (2D sections 035, 043, 045, 047, 064, 088, 250) =====
   Monsters, chests and ore veins per floor (f counts from 1, as in 2D):
     Slime Caverns    12 + 5f slimes with 3 + f health; from floor 2, 35% are magma slimes with 9 + 2f
     Sunken Tomb      12 + 5f: 25% wolves (5 + 2f health), the rest skeletons (6 + 2f)
     Frostfang Den    10 + 4f: floor 1 bats 50%, frost slimes 40%, snow wolves 10%; floor 2 wolves 45%, bats 30%, slimes 25%;
                      floor 3 wolves 40%, bats 30%, slimes 30% (wolf 7, slime 8, bat 5 health)
     Scorpion Hollow  11 + 5f: floor 1 scorpions 55%, dust skeletons 30%, beetles 15%; then 40/30/30 (9, 10, 12 health)
     Drowned Grotto   10 + 4f: floor 1 tide slimes 55%, reef crawlers 35%, guardians 10%; then 35/35/30 (8, 10, 14 health)
     Thornroot Hollow 5 + 2f of moss slimes 30%, briar wolves 30%, bats 20%, skeletons 20%, with 8 + 5f health (bats 70%)
     Cinderdeep       5 + 2f of cinder beetles 30%, ember skeletons 25%, magma slimes 25%, bats 10%, scorpions 10%, 12 + 5f health
     The mines        twice 2D 088's count (2D 250), as 303 left it
   Chests: 3 + f on every floor (Frostfang Den's first floor one more); none at the bottom of a Deep Vein mine.
   Ore veins: 4-7 on every floor (2D 064: 45% rock, 25% iron, the rest iron or, deeper, gold, mithril and adamant), plus the island
   caves' own (Thornroot Hollow 4 + f, Cinderdeep 5 + f, Ironcrest's caves 6 + 2f: a quarter rock, a quarter iron, then gold,
   mithril and adamant, the better ones likelier deeper). Bosses are as before. */
const DG2D={
  cave:{n:f=>12+5*f,pick:(f,r)=>f>=2&&r<.35?['mgslime',9+2*f]:['slime',3+f]},
  tomb:{n:f=>12+5*f,pick:(f,r)=>r<.25?['wolf',5+2*f]:['skel',6+2*f]},
  frostfang:{n:f=>10+4*f,pick:(f,r)=>{const W=['wolf',7],S=['fslime',8],B=['ibat',5];return f===1?(r<.5?B:r<.9?S:W):f===2?(r<.45?W:r<.75?B:S):(r<.4?W:r<.7?B:S)}},
  scorpion:{n:f=>11+5*f,pick:(f,r)=>{const A=['scorp',9],K=['dskel',10],E=['beetle',12];return f===1?(r<.55?A:r<.85?K:E):(r<.4?A:r<.7?K:E)}},
  grotto:{n:f=>10+4*f,pick:(f,r)=>{const T=['tslime',8],C=['crab',10],G=['guard',14];return f===1?(r<.55?T:r<.9?C:G):(r<.35?T:r<.7?C:G)}},
  bwroot:{n:f=>5+2*f,far:1,ore:f=>4+f,pick:(f,r)=>{const hp=8+5*f,e=r<.3?'mslime':r<.6?'briarwolf':r<.8?'bat':'skel';return[e,e==='bat'?Math.round(hp*.7):hp]}},
  aflava:{n:f=>5+2*f,far:1,ore:f=>5+f,pick:(f,r)=>{const hp=12+5*f,e=r<.3?'cinderbeetle':r<.55?'eskel':r<.8?'mgslime':r<.9?'bat':'scorp';return[e,e==='bat'?Math.round(hp*.7):hp]}},
  icave:{ore:f=>6+2*f},icave2:{ore:f=>6+2*f}};
/* magma slimes: a slime in lava colours */
MOBDEF.mgslime={n:'Magma slime',hp:12,spd:2.4,dmg:1,drop:[['meat',.5]],gold:[3,6]};if(typeof DCMOB!=='undefined')DCMOB.mgslime='slime:magma';
{const _mm=makeMonster;makeMonster=function(type){if(type!=='mgslime')return _mm.apply(this,arguments);const R=_mm('slime');if(R.mat){R.mat=R.mat.clone();R.mat.color.setHex(0xe8582a);R.mat.emissive&&R.mat.emissive.setHex(0x401000);R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x58c860)o.material=R.mat})}R.type=type;return R}}
/* 2D 064's ore tiers (tierFor) */
function dgTier(t,deep){const r=Math.random(),p=(t==='ore'?.15:.04)+deep*.1;if(r<p*.15&&deep>.5)return'adam';if(r<p*.4&&deep>.3)return'mith';if(r<p)return'gold';return t}
function dgVein(F,x,y,ty){const ntx=(F.ox+x*TV)/TV,nty=(F.oz+y*TV)/TV,nd={tx:ntx,ty:nty,k:ty,dun:1,gy:FY+1,hp:NK[ty].hp,var:hash3(ntx,1,nty)<.5?0:1,rot:Math.floor(hash3(ntx,2,nty)*4),sc:.9+hash3(ntx,3,nty)*.2,st:0,acc:0};
  NODES.push(nd);NODEAT.set(nkey(ntx,nty),nd);DVNODES.push(nd)}
{const _ef=enterFloor;enterFloor=function(k,f){const r=_ef.apply(this,arguments);const D=DUNS[k],F=dunFloor;if(!F||D.gen==='arena'||D.gen==='roomx'||D.yard)return r;
  const f1=f+1,last=f>=(D.floors||3)-1,R=DG2D[D.id]||{},B=dBfs(F.G,F.W,F.H,F.ex,F.H-5),rnd=Math.random;
  const used=new Set();for(const o of dunObjs)used.add(Math.floor((o.z-F.oz)/TV)*F.W+Math.floor((o.x-F.ox)/TV));for(const n of DVNODES)used.add(Math.round((n.ty*TV-F.oz)/TV)*F.W+Math.round((n.tx*TV-F.ox)/TV));
  const open8=i=>{const x=i%F.W,y=(i/F.W)|0;if(x<2||y<3||x>F.W-3||y>F.H-3||B.d[i]<0)return false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=(y+b)*F.W+x+a;if(F.G[j]||used.has(j))return false}return Math.abs(x-F.ex)>3||y<F.H-4};
  const cells=[];for(let i=0;i<F.W*F.H;i++)if(!F.G[i]&&B.d[i]>=0)cells.push(i);
  const pickFar=min=>{for(let t=0;t<400;t++){const i=cells[Math.floor(rnd()*cells.length)];if(B.d[i]>=min&&!used.has(i))return i}return-1};
  /* monsters */
  if(R.pick&&!(D.dv&&last)){for(const m of mobs)if(m.dun&&!m.dead&&!m.boss){scene.remove(m.R.root);m.dead=true;m.deadT=0;m.gone=1}
    const n=R.n(f1);for(let j=0;j<n;j++){const i=pickFar(11);if(i<0)continue;const[type,hp]=R.pick(f1,rnd());spawnMob(type,F.ox+(i%F.W)*TV+1.5,F.oz+((i/F.W)|0)*TV+1.5,FY+1,{dun:1,sleep:1,hp,max:hp})}}
  if(D.dv&&!last){/* 2D 250: mines have twice the monsters */const M=DVM[D.dv],extra=mobs.filter(m=>m.dun&&!m.dead&&m.dv).length;for(let j=0;j<extra;j++){const i=pickFar(13);if(i<0)continue;const q=Math.random(),e=M.mob.find(z=>q<z[1])||M.mob[M.mob.length-1],hp=dvHp(M,f1,e[0]);
    spawnMob(e[0],F.ox+(i%F.W)*TV+1.5,F.oz+((i/F.W)|0)*TV+1.5,FY+1,{dun:1,sleep:1,hp,max:hp,dv:D.dv})}}
  /* chests: 3 + f, none at the bottom of a Deep Vein mine */
  const want=D.dv&&last?0:3+f1+(D.id==='frostfang'&&f1===1?1:0),have=dunObjs.filter(o=>o.kind==='chest');
  for(let c=have.length;c<want;c++){let i=-1;for(let t=0;t<60;t++){const j=pickFar(14);if(j>=0&&open8(j)){i=j;break}}if(i<0)continue;used.add(i);const id=S.day+':'+k+':'+f+':'+c;dObj('chest',F,i%F.W,(i/F.W)|0,'Treasure chest',{cid:id,opened:!!(S.chests||{})[id]})}
  /* ore veins: 2D 064's 4-7 everywhere but the mines, and the island caves' own */
  if(!D.dv){const nv=4+Math.floor(Math.random()*4),deep=Math.min(1,.3+f1*.25);let placed=0;
    for(let t=0;t<600&&placed<nv;t++){const i=Math.floor(Math.random()*F.W*F.H);if(!open8(i))continue;const q=Math.random(),ty=q<.45?'rock':q<.7?'ore':dgTier('ore',deep);dgVein(F,i%F.W,(i/F.W)|0,ty);used.add(i);placed++}
    if(R.ore&&!D.icv){const no=R.ore(f1);let p2=0;for(let t=0;t<800&&p2<no;t++){const i=cells[Math.floor(rnd()*cells.length)];if(i==null||!open8(i))continue;const q=rnd(),dp=f1/3;
      const ty=q<.25?'rock':q<.5?'ore':q<.5+.22*(1-dp*.5)?'gold':q<.88?'mith':'adam';dgVein(F,i%F.W,(i/F.W)|0,ty);used.add(i);p2++}}
    cellsDirty=true}
  return r}}

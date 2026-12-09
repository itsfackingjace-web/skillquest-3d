/* ===== 35 Deep Veins (2D sections 088 and 303), and dungeon floors below the third =====
   Floors 4 and deeper of the six-floor island dungeons used to land on rows the island boss arenas and rooms use; every floor below
   the third now has its own row further out, and the four mines have a block of their own.
   The four Deep Vein mines (2D 303), each with its ore's Mining level for every floor:
     Emberfield Mine (by Ashfall's Emberfield)       iron     Mining 5   6 floors   the mildest monsters
     Old Ironcrest Mine (by the first miners' camp)  gold     Mining 30  7 floors
     Deepvein Mine (by the second miners' camp)      mithril  Mining 45  8 floors
     Silverfall Deep (by Silverfall Valley)          adamant  Mining 60  9 floors   the nastiest
   Every floor has ore veins: 10 + 4 a floor, more of them the mine's own ore the deeper you go (35% on the first floor, +7.5% a
   floor, up to 80%; the rest lower ores, never a better one), and 5 + 2 a floor monsters (Ashfall's or Ironcrest's cave monsters,
   with 2D's health for the floor and the mine), hitting harder the deeper you go. The last floor has no monsters, veins or chests:
   just the Deep Vein in the far chamber. HIT it to mine it while you're away, like the Elder Tree: its own ore, at a tenth of the
   XP and a twentieth of the ore you'd get an hour mining it yourself; your pickaxe must be able to mine that ore; moving, HIT or
   0 food stops it (EAT doesn't). Reaching the bottom once (S.dvr, 2D's `dvr`, a bit per mine) opens the lift by the entrance:
   straight down to the vein, and back up. */
const DVXPF=.1,DVOREF=.05,DVZ0=8,DVMROW=14;
const DVASH=[['cinderbeetle',.35],['scorp',.62],['dskel',.85],['bat',1]],DVRIME=[['wolf',.3],['rskel',.68],['fslime',.86],['bat',1]],DVIC=[['wolf',.35],['rskel',.6],['fslime',.85],['bat',1]];
const DVM={
  dviron:{n:0,ore:'ore',lv:5,floors:6,hp:.7,dmg:.75,more:.8,name:'Emberfield Mine',rg:'ashfall',lm:'emberfield',dx:-6,dy:-9,W:52,H:38,floor:['#6a4c3c','#624636'],wall:'#3e2a20',trim:'#1e120c',mob:DVASH,fog:0x1a0e08},
  icmine:{n:1,ore:'gold',lv:30,floors:7,hp:1,dmg:1,more:1,name:'Old Ironcrest Mine',rg:'ironcrest',lm:'mcamp0',dx:4,dy:2,W:56,H:40,floor:['#6e5c48','#665440'],wall:'#4e4034',trim:'#2e2620',mob:DVIC,fog:0x16120e},
  icmine2:{n:2,ore:'mith',lv:45,floors:8,hp:1.2,dmg:1.15,more:1,name:'Deepvein Mine',rg:'ironcrest',lm:'mcamp1',dx:4,dy:2,W:58,H:42,floor:['#605448','#584c40'],wall:'#463c32',trim:'#28221c',mob:DVIC,fog:0x14100c},
  dvadam:{n:3,ore:'adam',lv:60,floors:9,hp:1.45,dmg:1.3,more:1.15,name:'Silverfall Deep',rg:'ironcrest',lm:'silverfall',dx:-7,dy:2,W:60,H:44,floor:['#4c5850','#445048'],wall:'#2c3830',trim:'#141c18',mob:DVRIME,fog:0x0c1410}};
/* 2D's order: 088's health (bats 70%), then 250's +25%, then 303's mine factor, each rounded */
const dvHp=(M,f1,type)=>{const b=12+5*f1,h=type==='bat'?Math.round(b*.7):b;return Math.round(Math.round(h*1.25)*M.hp)};
const DVLADDER=['rock','ore','gold','mith','adam'],DVON={ore:'iron ore',gold:'gold ore',mith:'mithril ore',adam:'adamant ore'};
const DVK={};// mine id -> its DUNS index
/* ---- where every floor goes ---- */
const BLKK={};/* block column -> DUNS index: the four mines 0-3, Ironcrest's two caves 4-5 */
const dvSlot=(k,f)=>{const D=DUNS[k];if(D.blk!=null){const mi=D.blk;return{ox:3*Math.floor((DOX+mi*DSTEP)/3),oz:(DVMROW+f)*FSTEP}}
  if(f>=3&&(D.gen==='cave'||D.gen==='tomb'))return{ox:DOX+k*DSTEP,oz:(DVZ0+f-3)*FSTEP};return null};
{const _fo=floorOf;floorOf=function(k,f){const key=k*10+f,had=FLOORS.get(key);if(had)return had;const F=_fo(k,f),s=dvSlot(k,f);if(!s||F.dvMoved)return F;
  const ddx=s.ox-F.ox,ddz=s.oz-F.oz,tm=new Map();for(const t of F.torch.values()){t.vx+=ddx;t.vz+=ddz;tm.set(t.vx*100000+t.vz,t)}F.torch=tm;F.ox=s.ox;F.oz=s.oz;F.dvMoved=1;return F}}
{const _dc=dunCol;dunCol=function(vx,vz){const row=Math.floor(vz/FSTEP),col=Math.floor((vx-DOX)/DSTEP);let k=-1,f=-1;
  if(row>=DVZ0&&row<DVMROW){k=col;f=row-DVZ0+3;const D=DUNS[k];if(!D||D.blk!=null||!(D.gen==='cave'||D.gen==='tomb')||f>=(D.floors||3))return null}
  else if(row>=DVMROW){k=BLKK[col];if(k==null)return null;f=row-DVMROW;if(f>=(DUNS[k].floors||3))return null}
  else return _dc(vx,vz);
  const F=floorOf(k,f),lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);return{F,open:tx>=0&&tz>=0&&tx<F.W&&tz<F.H&&!F.G[tz*F.W+tx],tx,tz}}}
/* the rooms and yards build their own chunks from z 1260 on; floors out here are built like any dungeon floor */
{const _gd=genDunChunk;genDunChunk=function(cx,cz){if(cz*CS<DVZ0*FSTEP-CS)return _gd(cx,cz);const d=new Uint8Array(CS*CS*H),x0=cx*CS,z0=cz*CS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const vx=x0+x,vz=z0+z,c=dunCol(vx,vz);
    if(!c||!c.open){for(let y=0;y<=CEIL+1;y++)d[(y*CS+z)*CS+x]=DWALL;if(c&&c.F.torch.has(vx*100000+vz))d[((FY+4)*CS+z)*CS+x]=TORCH;continue}
    for(let y=0;y<=FY;y++)d[(y*CS+z)*CS+x]=DFLOOR;d[(CEIL*CS+z)*CS+x]=DCEIL;d[((CEIL+1)*CS+z)*CS+x]=DCEIL}
  return{cx,cz,data:d,tint:new Float32Array(CS*CS),lo:FY-1,hi:CEIL+2,mesh:null,water:null}}}
/* ---- the four mines and their doors ---- */
function dvDoor(M){const m=WMAPS.find(q=>q.id===M.rg);if(!m)return null;const L=(m.R.lms||[]).find(l=>l.id===M.lm);if(!L)return null;const cx=L.x+M.dx,cy=L.y+M.dy;
  const ok=(x,y)=>{for(let b=-1;b<=2;b++)for(let a=-1;a<=1;a++){const lx=x+a,ly=y+b;if(lx<2||ly<2||lx>=m.W-2||ly>=m.H-2)return false;const i=ly*m.W+lx,t=m.tile[i];if(!LAND(t)||m.bridge.has(i)||t===9)return false}
    for(const s of STATIONS)if(Math.abs(s.x/TV-(m.otx+x+.5))<3.5&&Math.abs(s.z/TV-(y+.5))<3.5)return false;return true};
  for(let r=0;r<16;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(ok(cx+a,cy+b))return[m.otx+cx+a,cy+b]}return null}
for(const id in DVM){const M=DVM[id],sp=dvDoor(M);if(!sp)continue;
  DUNS.push({id,dv:id,n:M.name,tx:sp[0],ty:sp[1],gen:'cave',floors:M.floors,W:M.W,H:M.H,floor:hs(M.floor[0]),floor2:hs(M.floor[1]),wall:hs(M.wall),trim:hs(M.trim),fog:M.fog,mobs:M.mob,boss:'bat'});
  const k=DUNS.length-1;DVK[id]=k;DUNS[k].blk=M.n;BLKK[M.n]=k;
  for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){const n=nodeAtTile(sp[0]+i,sp[1]+j);if(n){n.gone=1;NODEAT.delete(nkey(sp[0]+i,sp[1]+j))}}
  addStation('entrance',sp[0]+.5,sp[1]+.5,M.name);const s=STATIONS[STATIONS.length-1];s.dun=k;s.r=1.4;s.mesh=entranceModel(1);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}
cellsDirty=true;
/* room for the mines' veins in the instanced meshes */
for(const k of DVLADDER)for(const v of[0,1])CAP[k+v]=(CAP[k+v]||0)+120;
const dvOf=()=>S.dun&&dunFloor&&dunFloor.D.dv?DVM[dunFloor.D.dv]:null;
const dvReached=id=>!!((S.dvr|0)&1<<DVM[id].n);
/* ---- building a mine floor: veins, monsters, the Deep Vein and the lift ---- */
let DVNODES=[];
function dvClearNodes(){if(!DVNODES.length)return;for(const n of DVNODES){const j=NODES.indexOf(n);if(j>=0)NODES.splice(j,1);if(NODEAT.get(nkey(n.tx,n.ty))===n)NODEAT.delete(nkey(n.tx,n.ty))}DVNODES=[];cellsDirty=true}
{const _cf=clearFloor;clearFloor=function(){dvStop(false);dvClearNodes();return _cf.apply(this,arguments)}}
function dvModel(kind){const g=new T.Group();
  if(kind==='dvein'){const oc=hs(ORECOLH[dvOf().ore]);
    const geo=vmodel(16,9,16,(x,y,z)=>{if(!ell(x,y,z,8,0,8,7.6,8,7.2,5))return null;const h=hash3(x,y*3,z);if(h<.3)return lerp3(oc,[1,1,1],h<.06?.6:0);return jit(lerp3(hx(0x4a4440),hx(0x2e2a28),hash3(x+3,y,z)),x,y,z,.2)});
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,emissive:new T.Color(oc[0]*.18,oc[1]*.18,oc[2]*.18)}));m.scale.setScalar(VS*.38*2);g.add(m);g.userData.m=m;
    const L=new T.PointLight(new T.Color(oc[0],oc[1],oc[2]),.8,12);L.position.y=2.5;g.add(L);g.userData.L=L}
  else{/* the lift: a wooden frame with a hanging cage */part(.12,2.6,.12,0x6a4a2e,-.6,1.3,-.5,g);part(.12,2.6,.12,0x6a4a2e,.6,1.3,-.5,g);part(.12,2.6,.12,0x6a4a2e,-.6,1.3,.5,g);part(.12,2.6,.12,0x6a4a2e,.6,1.3,.5,g);
    part(1.4,.12,1.2,0x5a3a20,0,2.6,0,g);part(.9,.08,.9,0x7a7468,0,.1,0,g);for(const s of[-1,1]){part(.06,.9,.9,0x8a847c,s*.45,.55,0,g);part(.9,.9,.06,0x8a847c,0,.55,s*.45,g)}part(.04,1.6,.04,0x3a3a3a,0,1.8,0,g);part(.3,.3,.3,0x8a6a3a,0,2.3,0,g)}
  return g}
const ORECOLH={ore:'#c07848',gold:'#f8d048',mith:'#5870e8',adam:'#40b868'};
function dvObj(kind,F,tx,ty,label,extra){const o=Object.assign({kind,x:F.ox+tx*TV+1.5,z:F.oz+ty*TV+1.5,y:FY+1,h:kind==='dvein'?3:2.6,r:kind==='dvein'?2.6:1,label},extra||{});
  o.mesh=dvModel(kind);o.mesh.position.set(o.x*VS,o.y*VS,o.z*VS);scene.add(o.mesh);STATIONS.push(o);dunObjs.push(o);return o}
{const _ef=enterFloor;enterFloor=function(k,f){dvClearNodes();const r=_ef.apply(this,arguments);const D=DUNS[k];if(!D.dv)return r;
  const M=DVM[D.dv],F=dunFloor,last=f>=M.floors-1,f1=f+1,rnd=dRng(S.day*977+f1*313+M.n*7919+11);
  /* the base floor's monsters and boss go; the mine's own come */
  for(const m of mobs)if(m.dun&&!m.dead){scene.remove(m.R.root);m.dead=true;m.deadT=0;m.gone=1}
  const B=dBfs(F.G,F.W,F.H,F.ex,F.H-5);let far=0,fi=0;for(let i=0;i<B.d.length;i++)if(B.d[i]>far){far=B.d[i];fi=i}
  const used=new Set();for(const o of dunObjs)used.add(Math.floor((o.z-F.oz)/TV)*F.W+Math.floor((o.x-F.ox)/TV));
  const free=i=>{const x=i%F.W,y=(i/F.W)|0;if(x<3||y<4||x>F.W-4||y>F.H-5||(Math.abs(x-F.ex)<=3&&y>=F.H-6))return false;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=(y+b)*F.W+x+a;if(F.G[j]||used.has(j))return false}return B.d[i]>0};
  if(last){for(const o of dunObjs.slice())if(o.kind==='chest'){const j=STATIONS.indexOf(o);if(j>=0)STATIONS.splice(j,1);scene.remove(o.mesh);dunObjs.splice(dunObjs.indexOf(o),1)}
    dvObj('dvein',F,fi%F.W,(fi/F.W)|0,'The Deep Vein of '+DVON[M.ore]);
    if(!dvReached(D.dv)){S.dvr=(S.dvr|0)|1<<M.n;save();setTimeout(()=>{say('You reach the Deep Vein of '+DVON[M.ore]+'! HIT it to mine it while you\'re away. The lift by the entrance now brings you straight down here.');sfx('lvl')},600)}}
  else{/* ore veins */
    const top=DVLADDER.indexOf(M.ore),own=Math.min(.8,.35+.075*(f1-1)),lower=DVLADDER.slice(0,top).reverse(),want=10+4*f1;const cells=[];for(let i=0;i<F.W*F.H;i++)if(free(i))cells.push(i);
    let n=0;for(let t=0;t<900&&n<want&&cells.length;t++){const j=Math.floor(rnd()*cells.length),i=cells[j];cells.splice(j,1);if(!free(i))continue;const x=i%F.W,y=(i/F.W)|0;
      const r=rnd();let ty=M.ore;if(r>=own&&lower.length){const q=(r-own)/(1-own);ty=lower[Math.min(lower.length-1,Math.floor(Math.pow(q,1.3)*lower.length))]}
      const ntx=(F.ox+x*TV)/TV,nty=(F.oz+y*TV)/TV,nd={tx:ntx,ty:nty,k:ty,dun:1,gy:FY+1,hp:NK[ty].hp,var:hash3(ntx,1,nty)<.5?0:1,rot:Math.floor(hash3(ntx,2,nty)*4),sc:.9+hash3(ntx,3,nty)*.2,st:0,acc:0};
      NODES.push(nd);NODEAT.set(nkey(ntx,nty),nd);DVNODES.push(nd);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)used.add((y+b)*F.W+x+a);n++}
    cellsDirty=true;
    /* monsters: 5 + 2 a floor, this mine's health, fewer or more of them */
    const nm=Math.max(4,Math.round((5+2*f1)*M.more)),opens=[];for(let i=0;i<B.d.length;i++)if(B.d[i]>12)opens.push(i);
    for(let j=0;j<nm&&opens.length;j++){const i=opens[Math.floor(rnd()*opens.length)],r=rnd(),e=M.mob.find(q=>r<q[1])||M.mob[M.mob.length-1],hp=dvHp(M,f1,e[0]);
      spawnMob(e[0],F.ox+(i%F.W)*TV+1.5,F.oz+((i/F.W)|0)*TV+1.5,FY+1,{dun:1,sleep:1,hp,max:hp,dv:D.dv})}}
  /* the lift: on the first floor down to the vein, on the last back up */
  if((f===0&&dvReached(D.dv))||last){let s=null;for(const[dx,dy]of[[3,-7],[-3,-7],[3,-6],[-3,-6],[4,-5],[-4,-5],[2,-8],[-2,-8],[3,-4],[-3,-4]]){const x=F.ex+dx,y=F.H+dy;if(free(y*F.W+x)||(x>1&&!F.G[y*F.W+x]&&!used.has(y*F.W+x))){s=[x,y];break}}
    if(s)dvObj('dvlift',F,s[0],s[1],last?'The lift up':'The lift down to the Deep Vein',{up:last?1:0,dk:k})}
  return r}}
/* the deeper, the harder they hit */
{const _hp=hurtPlayer;hurtPlayer=function(n,src){const M=dvOf();if(M&&typeof n==='number'&&src&&typeof src==='object'&&src.dv&&dunFloor.f<M.floors-1)n=Math.ceil(n*M.dmg*(1+.04*dunFloor.f)*10)/10;return _hp.call(this,n,src)}}
/* every floor needs the ore's Mining level */
{const _ed=enterDungeon;enterDungeon=function(k){const D=DUNS[k];if(D&&D.dv){const M=DVM[D.dv];if(lv(MIN)<M.lv){say('You need Mining '+M.lv+' to go down '+M.name+'.');return}
  const r=_ed.apply(this,arguments);say('You enter '+M.name+': '+M.floors+' floors down to a Deep Vein of '+DVON[M.ore]+(dvReached(D.dv)?' (the lift by the entrance goes straight down)':'')+'. The deeper you go, the more ore and the more monsters.');return r}return _ed.apply(this,arguments)}}
/* ---- mining the Deep Vein while you're away ---- */
let DVAFK=null;const DVPEND=[];
function dvRates(){const M=dvOf();if(!M)return null;const K=NK[M.ore],tier=toolTier('pick');if(tier<K.tl||lv(MIN)<K.lv)return null;const G=gatherRules(MIN),p=TPOWS[tier]||1,sec=K.tough/p*G.time(),per=3+(1+Math.max(1,G.limit()))/2,tph=3600/sec;
  return{item:K.item,xp:K.xp,hand:{xp:K.xp*tph,ore:per*tph},afk:{xp:K.xp*tph*DVXPF,ore:per*tph*DVOREF}}}
function dvStop(why){if(!DVAFK)return;const A=DVAFK;DVAFK=null;const mins=Math.max(1,Math.round((performance.now()-A.t0)/60000));
  if(why!==false)say((why||'You stop mining.')+(A.got?' ('+A.got+' '+nm(A.item).toLowerCase()+', '+fmtN(A.xp)+' Mining XP in '+mins+' min)':''))}
function dvVeinHit(o){if(DVAFK){const t=performance.now(),gap=t-DVAFK.hitAt;DVAFK.hitAt=t;if(gap<700)return swing(.2,null);dvStop();return swing(.3,null)}
  const M=dvOf(),K=NK[M.ore],tier=toolTier('pick');swing(.3,null);
  if(tier<1)return say('You need a pickaxe to mine the Deep Vein.');
  if(tier<K.tl)return say('Your pickaxe can\'t mine '+DVON[M.ore]+'. You need '+['','a wooden','a stone','an iron','a steel'][K.tl]+' pickaxe or better.');
  if(S.food<=0)return say('You\'re too hungry to mine. Eat something first.');
  const r=dvRates();DVAFK={x:pl.x,z:pl.z,sw:0,la:0,xa:0,t0:performance.now(),hitAt:performance.now(),got:0,xp:0,item:r.item};
  say('You start mining the Deep Vein: '+DVON[M.ore]+', about '+fmtN(r.afk.ore)+' an hour. Move or HIT again to stop (EAT keeps you mining).')}
function dvAfkTick(dt){for(let i=DVPEND.length-1;i>=0;i--){const p=DVPEND[i];p.t-=dt;if(p.t>0)continue;DVPEND.splice(i,1);give(p.k,1);floatText('+1 '+nm(p.k).toLowerCase(),'#d8b070')}
  if(!DVAFK)return;if(dead||!dvOf())return dvStop(false);
  if(Math.hypot(pl.x-DVAFK.x,pl.z-DVAFK.z)>.6)return dvStop();
  if(S.food<=0)return dvStop('You\'re too hungry to keep mining. Eat something!');
  const r=dvRates();if(!r)return dvStop('Your pickaxe can\'t mine this vein.');
  DVAFK.la+=r.afk.ore*dt/3600;
  if(DVAFK.la>=1){DVAFK.la-=1;DVAFK.xa+=r.afk.xp/r.afk.ore;const x=Math.floor(DVAFK.xa+1e-6);DVAFK.xa=Math.max(0,DVAFK.xa-x);if(x>0){addXp(MIN,x);DVAFK.xp+=x}DVPEND.push({t:.5,k:r.item});DVAFK.got++;wear('pick',1)}
  if((DVAFK.sw-=dt)<=0){DVAFK.sw=1.6;swing(.7,'pick');sfx('mine')}}
/* ---- HIT ---- */
{const _us=useStation;useStation=function(s){
  if(s.kind==='dvein')return dvVeinHit(s);
  if(DVAFK)dvStop();
  if(s.kind==='dvlift'){swing(.3,null);sfx('fire');const k=s.dk,D=DUNS[k];if(s.up){enterFloor(k,0);say('The lift creaks up to the entrance.')}else{enterFloor(k,D.floors-1);say('The lift rattles down to the Deep Vein.')}return}
  return _us.apply(this,arguments)}}
{const _hw=hitWord;hitWord=function(t){if(t&&t.kind==='station'){if(t.ref.kind==='dvein')return DVAFK?'STOP':'MINE';if(t.ref.kind==='dvlift')return'RIDE'}return _hw.apply(this,arguments)}}
function deepTick(dt){dvAfkTick(dt);for(const o of dunObjs)if(o.kind==='dvein'&&o.mesh.userData.L){const t=performance.now()/1000;o.mesh.userData.L.intensity=.7+.3*Math.sin(t*2.4)}}
if(window.SQ3D_TEST)window.__sqdv={DVM,DVK,dvRates,dunCol:(x,z)=>{const c=dunCol(x,z);return c&&{open:c.open,tx:c.tx,tz:c.tz,ox:c.F.ox,oz:c.F.oz,f:c.F.f,k:c.F.k}},genDunChunk,get afk(){return DVAFK},dvSlot};

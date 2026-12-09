/* ===== 10 dungeons: SkillQuest's three-floor dungeons, rebuilt each day (cave and tomb generators ported from section 35) ===== */
const DOX=3000,FY=20,CEIL=FY+10,DSTEP=400,FSTEP=300;
const DUNS=[
  {id:'cave',n:'Slime Caverns',tx:128,ty:53,gen:'cave',W:64,H:46,floor:hs('#6a6058'),floor2:hs('#625850'),wall:hs('#5a524a'),trim:hs('#2e2824'),fog:0x1c1814,mobs:[['slime',.65],['bat',1]],boss:'slimeking',leg:'eq_sword5'},
  {id:'tomb',n:'Sunken Tomb',tx:73,ty:172,gen:'tomb',W:62,H:46,floor:hs('#c8a870'),floor2:hs('#bc9c64'),wall:hs('#9a7848'),trim:hs('#5a4020'),fog:0x241a10,mobs:[['skel',.55],['bat',.75],['dskel',1]],boss:'bonelord',leg:'eq_bow3'},
  {id:'frostfang',n:'Frostfang Den',tx:92,ty:24,gen:'cave',W:56,H:42,floor:hs('#dce6ee'),floor2:hs('#cedae6'),wall:hs('#7c9cbe'),trim:hs('#34506c'),fog:0x1a2838,mobs:[['wolf',.4],['fslime',.75],['ibat',1]],boss:'alpha',leg:null},
  {id:'grotto',n:'Drowned Grotto',tx:7,ty:124,gen:'cave',W:58,H:44,floor:hs('#4e6e7c'),floor2:hs('#466674'),wall:hs('#2e4a72'),trim:hs('#0e1e34'),fog:0x0e1c2c,mobs:[['tslime',.4],['crab',.75],['guard',1]],boss:'tidek',leg:null},
  {id:'scorpion',n:'Scorpion Hollow',tx:150,ty:188,gen:'tomb',W:62,H:46,floor:hs('#dcbc84'),floor2:hs('#d0b078'),wall:hs('#b48a54'),trim:hs('#6a4820'),fog:0x2a1e10,mobs:[['scorp',.45],['dskel',.75],['beetle',1]],boss:'matri',leg:null}];
const GROTTO={n:'Drowned Grotto',tx:7,ty:124};
function dRng(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function dBfs(G,W,H,sx,sy){const d=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H);let h=0,t=0,c=0;const s=sy*W+sx;if(G[s])return{d,c};d[s]=0;q[t++]=s;
  while(h<t){const i=q[h++];c++;const x=i%W;for(const j of[i-1,i+1,i-W,i+W]){if(j<0||j>=W*H||(j===i-1&&x===0)||(j===i+1&&x===W-1))continue;if(!G[j]&&d[j]<0){d[j]=d[i]+1;q[t++]=j}}}return{d,c}}
function genCave(W,H,rnd){const ex=W>>1;let G,R2;
  for(let tries=0;tries<25;tries++){G=new Uint8Array(W*H).fill(1);for(let y=2;y<H-1;y++)for(let x=1;x<W-1;x++)G[y*W+x]=rnd()<.45?1:0;
    for(let it=0;it<5;it++){const n=G.slice();for(let y=2;y<H-1;y++)for(let x=1;x<W-1;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)c+=G[(y+dy)*W+x+dx];n[y*W+x]=c>=5?1:0}G=n}
    for(let y=H-9;y<H-1;y++)for(let x=ex-1;x<=ex+1;x++)G[y*W+x]=0;for(let x=0;x<W;x++)G[(H-1)*W+x]=1;for(let y=0;y<2;y++)for(let x=0;x<W;x++)G[y*W+x]=1;
    R2=dBfs(G,W,H,ex,H-2);if(R2.c>W*H*.32)break}
  for(let i=0;i<W*H;i++)if(!G[i]&&R2.d[i]<0)G[i]=1;return{G,ex}}
function genTomb(W,H,rnd){const G=new Uint8Array(W*H).fill(1),ex=W>>1,rooms=[{x:ex-4,y:H-9,w:9,h:7}];
  const carve=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(x>0&&y>1&&x<W-1&&y<H-1)G[y*W+x]=0};
  for(let t=0;t<400&&rooms.length<14;t++){const w=7+Math.floor(rnd()*8),h=6+Math.floor(rnd()*5),x=2+Math.floor(rnd()*(W-w-4)),y=3+Math.floor(rnd()*(H-h-13));
    if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;rooms.push({x,y,w,h})}
  for(const r of rooms)carve(r.x,r.y,r.x+r.w,r.y+r.h);
  const cx=r=>r.x+(r.w>>1),cy=r=>r.y+(r.h>>1),con=[rooms[0]],rest=rooms.slice(1).sort((a,b)=>Math.hypot(cx(a)-cx(rooms[0]),cy(a)-cy(rooms[0]))-Math.hypot(cx(b)-cx(rooms[0]),cy(b)-cy(rooms[0])));
  for(const r of rest){let b=con[0],bd=1e9;for(const c of con){const d=Math.abs(cx(c)-cx(r))+Math.abs(cy(c)-cy(r));if(d<bd){bd=d;b=c}}
    const x0=cx(r),y0=cy(r),x1=cx(b),y1=cy(b);if(rnd()<.5){carve(Math.min(x0,x1),y0,Math.max(x0,x1)+2,y0+2);carve(x1,Math.min(y0,y1),x1+2,Math.max(y0,y1)+2)}else{carve(x0,Math.min(y0,y1),x0+2,Math.max(y0,y1)+2);carve(Math.min(x0,x1),y1,Math.max(x0,x1)+2,y1+2)}con.push(r)}
  return{G,ex,rooms}}
/* floor grids, cached per day */
const FLOORS=new Map();let floorDay=-1;
function floorOf(k,f){if(floorDay!==S.day&&!S.dun){FLOORS.clear();floorDay=S.day}const key=k*10+f;let F=FLOORS.get(key);if(F)return F;
  const D=DUNS[k],rnd=dRng(S.day*7919+f*104729+k*31+7),g=D.gen==='cave'?genCave(D.W,D.H,rnd):genTomb(D.W,D.H,rnd);
  F={k,f,D,G:g.G,W:D.W,H:D.H,ex:g.ex,ox:DOX+k*DSTEP,oz:f*FSTEP,rnd,torch:new Map()};
  const open=(x,y)=>x>=0&&y>=0&&x<F.W&&y<F.H&&!F.G[y*F.W+x];
  for(let y=0;y<F.H;y++)for(let x=0;x<F.W;x++){if(open(x,y))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(open(x+dx,y+dy)&&hash3(x*7+k,y*13+f,dx*3+dy)<.07){
    const vx=F.ox+x*TV+1+dx,vz=F.oz+y*TV+1+dy;F.torch.set(vx*100000+vz,{vx,vz,dx,dy});break}}
  FLOORS.set(key,F);return F}
const inDun=x=>x>=DOX-CS;
function dunCol(vx,vz){const k=Math.floor((vx-DOX)/DSTEP),f=Math.floor(vz/FSTEP);if(k<0||k>=DUNS.length||f<0||f>2)return null;
  const F=floorOf(k,f),lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);
  const open=tx>=0&&tz>=0&&tx<F.W&&tz<F.H&&!F.G[tz*F.W+tx];return{F,open,tx,tz}}
function genDunChunk(cx,cz){const d=new Uint8Array(CS*CS*H),x0=cx*CS,z0=cz*CS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const vx=x0+x,vz=z0+z,c=dunCol(vx,vz);
    if(!c||!c.open){for(let y=0;y<=CEIL+1;y++)d[(y*CS+z)*CS+x]=DWALL;if(c&&c.F.torch.has(vx*100000+vz))d[((FY+4)*CS+z)*CS+x]=TORCH;continue}
    for(let y=0;y<=FY;y++)d[(y*CS+z)*CS+x]=DFLOOR;d[(CEIL*CS+z)*CS+x]=DCEIL;d[((CEIL+1)*CS+z)*CS+x]=DCEIL}
  return{cx,cz,data:d,tint:new Float32Array(CS*CS),lo:FY-1,hi:CEIL+2,mesh:null,water:null}}
const dunOpenV=(vx,vz)=>{const c=dunCol(Math.floor(vx),Math.floor(vz));return!!(c&&c.open)};

/* entrances on Hollow Island */
for(const D of DUNS)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const n=nodeAtTile(D.tx+i,D.ty+j);if(n){n.gone=1;NODEAT.delete(nkey(D.tx+i,D.ty+j))}}
for(let k=0;k<DUNS.length;k++){const D=DUNS[k];addStation('entrance',D.tx+.5,D.ty+.5,D.n);STATIONS[STATIONS.length-1].dun=k;STATIONS[STATIONS.length-1].r=1.4}
const outsideOf=k=>{const D=DUNS[k];for(let r=2;r<8;r++)for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]]){const tx=D.tx+dx*r,ty=D.ty+dy*r;if(tAt(tx,ty)&&!nodeAtTile(tx,ty)&&!isBridge(tx,ty)){const vx=tx*TV+1.5,vz=ty*TV+1.5;return[vx,groundV(Math.floor(vx),Math.floor(vz))+1,vz]}}return SPAWN.slice()};

/* entering, floors, leaving */
let dunFloor=null;const dunObjs=[],torchFlames=[];
function clearFloor(){for(const o of dunObjs){const i=STATIONS.indexOf(o);if(i>=0)STATIONS.splice(i,1);if(o.mesh)scene.remove(o.mesh)}dunObjs.length=0;
  for(const m of mobs)if(m.dun){m.gone=1}for(const t of torchFlames)scene.remove(t);torchFlames.length=0;dunFloor=null}
function dObj(kind,F,tx,ty,label,extra){const vx=F.ox+tx*TV+1.5,vz=F.oz+ty*TV+1.5,o=Object.assign({kind,x:vx,z:vz,y:FY+1,h:kind==='chest'?2:0,r:kind==='chest'?.8:0,label},extra||{});
  o.mesh=dunModel(kind,o);o.mesh.position.set(vx*VS,(FY+1)*VS,vz*VS);scene.add(o.mesh);STATIONS.push(o);dunObjs.push(o);return o}
function enterFloor(k,f){clearFloor();const F=floorOf(k,f),D=F.D,last=(D.floors||3)-1;dunFloor=F;S.dun={k,f};
  const sx=F.ex,sy=F.H-5;const B=dBfs(F.G,F.W,F.H,sx,sy);
  pl.x=F.ox+sx*TV+1.5;pl.z=F.oz+sy*TV+1.5;pl.y=FY+1;vel.set(0,0,0);rY=pl.y;facing=Math.PI;yaw=0;
  let far=0,fi=0;for(let i=0;i<B.d.length;i++)if(B.d[i]>far){far=B.d[i];fi=i}
  dObj('exit',F,sx,F.H-2,f?'Stairs up':'Way out');
  if(f<last)dObj('stairs',F,fi%F.W,(fi/F.W)|0,'Stairs down to floor '+(f+2));
  const rnd=dRng(S.day*131+k*17+f*7),opens=[];for(let i=0;i<B.d.length;i++)if(B.d[i]>12)opens.push(i);
  const pick=()=>opens[Math.floor(rnd()*opens.length)];
  const nChest=f===last?2:3;for(let c=0;c<nChest;c++){const i=pick();if(i==null)break;const id=S.day+':'+k+':'+f+':'+c;dObj('chest',F,i%F.W,(i/F.W)|0,'Treasure chest',{cid:id,opened:!!(S.chests||{})[id]})}
  const n=f===last?4:f>=1?14:10;
  for(let j=0;j<n;j++){const i=pick();if(i==null)break;const r=rnd(),type=D.mobs.find(e=>r<=e[1])[0];spawnMob(type,F.ox+(i%F.W)*TV+1.5,F.oz+((i/F.W)|0)*TV+1.5,FY+1,{dun:1,sleep:1})}
  if(f===last){const i=fi;spawnMob(D.boss,F.ox+(i%F.W)*TV+1.5,F.oz+((i/F.W)|0)*TV+1.5,FY+1,{dun:1,sleep:1,boss:1})}
  for(const t of F.torch.values()){const g=new T.Group();part(.12,.36,.12,0x5a3a20,0,0,0,g);const fl=part(.2,.26,.2,0,0,.28,0,g,new T.MeshBasicMaterial({color:0xffb040}));g.userData.fl=fl;
    g.position.set((t.vx+.5+t.dx*.6)*VS,(FY+4.6)*VS,(t.vz+.5+t.dy*.6)*VS);scene.add(g);torchFlames.push(g)}
  wantKey='';toast(D.n+' · floor '+(f+1),'#c8a060');sfx('fire')}
function enterDungeon(k){if(S.dun)return;S.lastOut=k;enterFloor(k,0);say('You climb down into the '+DUNS[k].n+'. It is rebuilt every day.')}
function leaveDungeon(msg){const k=S.dun?S.dun.k:S.lastOut;clearFloor();S.dun=null;[pl.x,pl.y,pl.z]=outsideOf(k||0);vel.set(0,0,0);rY=pl.y;S.spawnFixed=0;wantKey='';if(msg)say(msg)}
/* chest loot as SkillQuest has it (2D section 035, dLoot): gold by floor, one common item, gems, and a small chance of the dungeon's legendary */
function dLoot(D,f,boss){const r=Math.random,out=[['gold',Math.round((15+r()*25)*f*(boss?5:1))]];
  const com=[['arrow',8+f*4],['ibar',1+(f>1?1:0)],['cooked',2],['coin',1+Math.floor(r()*2)]];out.push(com[Math.floor(r()*com.length)]);if(boss)out.push(['coin',3+f]);
  if(r()<.4+.1*f||boss)out.push([r()<.5?'ruby':'sapphire',1]);if(r()<.07*f||boss)out.push(['emerald',1]);
  if(r()<.02*f+(boss?.4:0))out.push(['diamond',1]);if(r()<.02*f+(boss?.25:0))out.push(['elixir',1]);if(D.gen==='tomb'&&r()<.12*f)out.push(['sbar',1]);
  const lk=D.leg;if(lk&&!cnt(lk)&&!Object.values(S.eq).includes(lk)&&r()<(boss?.3:f===3?.05:f===2?.015:0))out.push([lk,1]);return out}
function payLoot(out,title){const names=[];for(const[k,n]of out){if(k==='gold'){S.gold+=n;names.push(n+' gold')}else{give(k,n);names.push(nm(k)+(n>1?' ×'+n:''))}}
  const leg=out.some(([k])=>IT[k]&&/LEGENDARY/.test(IT[k].d||'')),rare=out.some(([k])=>k==='diamond'||k==='elixir');
  toast((leg?'LEGENDARY! ':rare?'Rare! ':'')+title+': '+names.join(', '),leg?'#f0a020':rare?'#a050e0':'#a08060');sfx('buy')}
function openChest(o){if(o.opened)return say('This chest is empty.');o.opened=true;(S.chests=S.chests||{})[o.cid]=1;o.mesh.userData.lid.rotation.x=-1.2;
  payLoot(dLoot(dunFloor.D,Math.min(3,dunFloor.f+1),false),'Chest')}
function dunModel(kind,o){const g=new T.Group();
  if(kind==='chest'){part(.9,.5,.6,0x8a5a2a,0,.25,0,g);const lid=new T.Group();lid.position.set(0,.5,-.3);part(.9,.2,.6,0x9a6a32,0,.1,.3,lid);part(.15,.15,.05,0xe8c040,0,0,.62,lid);g.add(lid);g.userData.lid=lid;if(o.opened)lid.rotation.x=-1.2;part(.94,.06,.64,0xc8a040,0,.48,0,g)}
  else if(kind==='stairs'){part(1.4,.05,1.4,0x101010,0,.02,0,g);for(let i=0;i<3;i++)part(1.2,.08,.3,0x3a3632,0,-.1-i*.2,-.4+i*.3,g);const m=new T.Mesh(new T.RingGeometry(.75,.9,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd060}));m.position.y=.05;g.add(m)}
  else if(kind==='exit'){for(let i=0;i<4;i++)part(1.2,.25+i*.25,.35,0x8a847c,0,(.25+i*.25)/2,.5-i*.35,g);const m=new T.Mesh(new T.RingGeometry(.75,.9,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x80d0ff}));m.position.y=.05;g.add(m)}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
function entranceModel(k){const g=new T.Group(),c=k===2?0x8aa0b8:k===1||k===3?0xb48a54:0x6a625a;
  for(const[x,h]of[[-1.1,1.9],[1.1,1.9]])part(.6,h,.8,c,x,h/2,0,g);part(2.8,.6,.9,c,0,2.1,0,g);part(1.6,1.8,.2,0x0a0806,0,.9,.35,g);part(.5,.5,.5,c,-1.5,.25,.3,g);part(.4,.4,.4,c,1.5,.2,-.2,g);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return g}

/* gravestones: what was in your bag waits where you fainted */
function makeGrave(x,y,z,inv){const o={kind:'grave',x,y,z,h:2,r:.5,label:'Your gravestone',inv};const g=new T.Group();part(.7,.9,.2,0x8a8a92,0,.45,0,g);part(.5,.2,.22,0x8a8a92,0,.95,0,g);part(.8,.12,.5,0x6a5a3a,0,.06,.2,g);
  g.position.set(x*VS,y*VS,z*VS);g.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(g);o.mesh=g;STATIONS.push(o);return o}
function collectGrave(o){for(const k in o.inv)give(k,o.inv[k]);const i=STATIONS.indexOf(o);if(i>=0)STATIONS.splice(i,1);scene.remove(o.mesh);S.graves=(S.graves||[]).filter(g=>!(g.x===o.x&&g.z===o.z));say('You pick up everything from your gravestone.');sfx('buy')}

for(const s of STATIONS)if((s.kind==='entrance'||s.kind==='grotto')&&!s.mesh){s.mesh=entranceModel(s.kind==='grotto'?3:s.dun);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}

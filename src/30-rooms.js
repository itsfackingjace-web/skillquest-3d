/* ===== 30 building interiors (2D section 012 and the villages' rooms): walk through a door into the room inside =====
   Jace (4 Dec): "step into a room", like 2D. Every village building, the island towns' buildings, Dustwater's saloon, sheriff and shacks
   and the hermit's hut open into 2D's own room: its size, colours and furniture (shelves, racks, counters, tables, beds, barrels,
   furnaces, the saloon's piano and the sheriff's cell...). Shopkeepers and townsfolk work inside, where 2D puts them (behind their counters).
   Walk up into a door to go in (or HIT it), walk back out through the doorway to leave. Signs and shelves with writing can be read
   (HIT them); the Sleepy Fern's beds heal you. Rooms are built far from the world (a row past the dungeons and arenas), each a one-floor
   "dungeon", so no monsters or weather come in and a save made inside wakes up at the door. */
const RMZ=1260,RMCELL=60,RMCOLS=Math.floor((RTX0*TV-200-DOX)/RMCELL);
const RNAME={gen:'General Store',smith:'Blacksmith',tackle:'Tackle Shop',inn:'The Inn',forge:'The Forge',sm1:'A Saltmere house',sm2:'A Saltmere house',sm3:'A Saltmere house',hv1:'A Hollow cottage',hv2:'A Hollow cottage',
  fh_pine:'The Pine Store',fh_lodge:'The Lodge',fh_work:'The Workshop',fh_ranger:'Ranger Station',fh1:'A Frosthollow cabin',fh2:'A Frosthollow cabin',fh3:'A Frosthollow cabin',fh4:'A Frosthollow cabin',
  dh_market:'The Market',dh_forge:'The Desert Forge',dh_rest:'The Rest House',dh_hall:'The Hall',dh1:'A Dusthaven home',dh2:'A Dusthaven home',dh3:'A Dusthaven home',dh4:'A Dusthaven home',
  tw_tackle:'Tidewatch Tackle',tw_kitchen:'The Kitchen',tw_post:'The Post',tw_nav:'The Navigator\'s House',tw1:'A Tidewatch cottage',tw2:'A Tidewatch cottage',tw3:'A Tidewatch cottage',tw4:'A Tidewatch cottage',
  bwlodge:'The Ranger Lodge',bwinn:'The Sleepy Fern',afforge:'Emberwatch Forge',afhall:'The Warden\'s Hall',gallery:'Patron Art Gallery',hermithut:'The hermit\'s hut',
  nmsaloon:'The Last Chance Saloon',nmsheriff:'The Sheriff\'s Office',nmshack1:'An empty shack',nmshack2:'An empty shack',nmshack3:'An empty shack'};
const RMSG={bwlodge:'The Ranger Lodge. Maps and bows line the walls.',bwinn:'The Sleepy Fern. A bed here heals you up.',afforge:'Emberwatch Forge. The heat hits you like a wall.',afhall:'The Warden\'s Hall. It smells of smoke and old maps.',
  gen:'Welcome to the General Store!',smith:'The forge is warm. The blacksmith is at the counter.',nmsaloon:'The Last Chance Saloon. The piano hasn\'t been tuned in years.'};
/* which room each building opens into (the island towns' buildings are 3D's own: their shop uses 2D's island room where 2D has one) */
const RISL={briarwood:['bwinn','bwlodge','hv1','hv2','sm1'],ashfall:['afforge','afhall','dh1','dh2','dh3'],ironcrest:['gen','fh1','fh2','fh3','fh4'],shattered:['gen','tw1','tw2','tw3','tw4'],nomans:['nmsaloon','nmsheriff','nmshack1','nmshack2','nmshack3']};
const roomFor=b=>{if(ROOMS2D[b.k])return b.k;const m=/^rg_([a-z]+)(\d)$/.exec(b.k);if(m&&RISL[m[1]])return RISL[m[1]][+m[2]];return null};
/* every entrance gets its own copy of its room (one "dungeon" each, in its own cell), so a save made inside knows which door it came in by */
for(const id in ROOMS2D){const R=ROOMS2D[id];R.solid=new Set();for(const it of R.items)if(it.solid)for(let dy=0;dy<(it.sh||1);dy++)for(let dx=0;dx<(it.w||1);dx++)R.solid.add((it.y+dy)*R.w+it.x+dx)}
const RMK0=DUNS.length,RMINST=[];
function rmInst(rid,name,door){const R=ROOMS2D[rid];if(!R)return null;const c=RMINST.length,k=DUNS.length;
  DUNS.push({id:'rm_'+c,room:rid,n:name||RNAME[rid]||'Inside',gen:'roomx',W:R.w,H:R.h,floors:1,floor:hs(R.floor[0]),floor2:hs(R.floor[1]),wall:hs(R.wall),trim:hs(R.trim),fog:0x16120e,mobs:[['slime',1]],boss:null,
    cell:{ox:DOX+8+(c%RMCOLS)*RMCELL,oz:RMZ+8+Math.floor(c/RMCOLS)*RMCELL},tx:Math.floor(door.x/TV),ty:Math.floor(door.z/TV),door});const I={k,rid,door,name:name||RNAME[rid]};RMINST.push(I);return I}
const RMOFF=k=>DUNS[k].cell;
{const _fo=floorOf;floorOf=function(k,f){const D=DUNS[k];if(!D||D.gen!=='roomx')return _fo(k,f);const key=k*10;let F=FLOORS.get(key);if(F)return F;const R=ROOMS2D[D.room],c=RMOFF(k);
  const G=new Uint8Array(R.w*R.h);for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++)G[y*R.w+x]=y<2||R.solid.has(y*R.w+x)?1:0;
  F={k,f:0,D,G,W:R.w,H:R.h,ex:R.ex,ox:c.ox,oz:c.oz,rnd:dRng(k),torch:new Map(),room:R};FLOORS.set(key,F);return F}}
/* the room in blocks: a checked floor, tall back and side walls, a low front wall with the doorway, and no roof so the camera sees in */
/* a room bigger than its 60-voxel slot (the castle hall is 22 tiles, 66 voxels) spills into the slots to its right and below: those
   points belong to it too, or the far walls and floor are never built (Jace, 9 Dec: "I'm able to walk right off the edge of my floor") */
const roomAt=(vx,vz)=>{if(vz<RMZ)return null;const c=Math.floor((vx-DOX)/RMCELL),r=Math.floor((vz-RMZ)/RMCELL);let own=null;
  for(const[dc,dr]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const cc=c+dc,rr=r+dr;if(cc<0||cc>=RMCOLS||rr<0)continue;const I=RMINST[rr*RMCOLS+cc];if(!I)continue;const F=floorOf(I.k,0);
    const inside=vx>=F.ox-2&&vx<=F.ox+F.W*TV+2&&vz>=F.oz-2&&vz<=F.oz+F.H*TV+2;if(inside)return F;if(!dc&&!dr)own=F}return own};
{const _dc=dunCol;dunCol=function(vx,vz){if(vz<RMZ)return _dc(vx,vz);const F=roomAt(vx,vz);if(!F)return null;const lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);return{F,open:tx>=0&&tz>=2&&tx<F.W&&tz<F.H,tx,tz}}}
const RWH=8;/* wall height in voxels (4 m) */
{const _gd=genDunChunk;genDunChunk=function(cx,cz){if(cz*CS+CS<=RMZ)return _gd(cx,cz);const d=new Uint8Array(CS*CS*H),x0=cx*CS,z0=cz*CS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const vx=x0+x,vz=z0+z,F=roomAt(vx,vz);if(!F)continue;const R=F.room,lx=vx-F.ox,lz=vz-F.oz,X1=R.w*TV,Z0=2*TV,Z1=R.h*TV;
    const put=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)d[(y*CS+z)*CS+x]=id};
    const ex0=Math.floor(R.ex)*TV,ex1=(R.ex%1?Math.ceil(R.ex):Math.floor(R.ex))*TV+TV;
    if(lx>=-1&&lx<=X1&&lz>=Z0-1&&lz<=Z1){put(FY-3,FY,DFLOOR);
      if(lz===Z0-1||lx===-1||lx===X1)put(FY+1,FY+RWH,DWALL);
      else if(lz===Z1&&!(lx>=ex0&&lx<ex1))put(FY+1,FY+1,DWALL)}
    else if(lz>Z1&&lz<=Z1+3&&lx>=ex0&&lx<ex1)put(FY-3,FY,DFLOOR)}
  return{cx,cz,data:d,tint:new Float32Array(CS*CS),lo:FY-4,hi:FY+RWH+2,mesh:null,water:null}}}
/* a save made inside a room wakes up at its door */
{const _ef=enterFloor;enterFloor=function(k,f){if(DUNS[k]&&DUNS[k].gen==='roomx'){S.dun=null;leaveDungeon('');return}return _ef.apply(this,arguments)}}
/* ---------- furniture ---------- */
const RFC={wood:0xa87850,dark:0x7a4a20,lite:0xd0a060,iron:0x606878,ironL:0xa0a8b8};
function rfModel(it,R){const g=new T.Group(),w=(it.w||1)*TM,d=(it.sh||1)*TM,B=(W,Hh,D,c,x=0,y=0,z=0,m)=>part(W,Hh,D,c,x,y+Hh/2,z,g,m),glow=c=>new T.MeshBasicMaterial({color:c});
  switch(it.t){
  case'window':B(1.1,1.0,.08,0x6a4a2a,0,1.3,.02);B(.95,.85,.06,0xa8d8f8,0,1.38,.06,glow(0xbfe4ff));B(.06,.85,.07,0xf8f8f8,0,1.38,.07);B(.95,.06,.07,0xf8f8f8,0,1.78,.07);break;
  case'shelf':case'nmshelf':{B(w-.1,2.2,.45,RFC.wood,0,0,.25);for(const y of[.55,1.15,1.75])B(w-.16,.06,.42,RFC.dark,0,y,.27);if(it.t==='shelf'){const C=[0xe03040,0x48a838,0xf8d848,0x5878b8,0xf08830,0xb03070];let n=0;for(const y of[.6,1.2,1.8])for(let x=-w/2+.25;x<w/2-.2;x+=.22)B(.14,.3+(n%3)*.05,.24,C[n++%C.length],x,y,.3)}else for(let k=0;k<4;k++)B(.3,.06,.3,0xd8d0c0,-w/4+k*.3,1.2,.3)}break;
  case'rack':B(w-.1,1.9,.2,0x7a5a3a,0,0,.12);for(let x=-w/2+.4;x<w/2-.2;x+=.5){B(.07,1.1,.07,0xd0d8e0,x,.55,.25);B(.24,.06,.08,0xd8a22a,x,.62,.25);B(.07,.22,.07,RFC.dark,x,.38,.25)}break;
  case'mapboard':B(w-.2,1.2,.08,0x6a4a2a,0,.9,.06);B(w-.4,1.0,.06,0xe8dcb8,0,1.0,.1);for(let k=0;k<5;k++)B(.3,.04,.02,0x3a6aa8,-w/3+k*.35,1.1+((k*7)%5)*.12,.14);B(.1,.1,.02,0xd83030,.3,1.2,.14);break;
  case'nmposter':B(.7,.9,.04,0xe8d8a8,0,1.3,.06);B(.5,.12,.02,0x3a2010,0,1.62,.09);B(.4,.3,.02,0x5a3a20,0,1.32,.09);break;
  case'hmrods':for(let k=0;k<3;k++){B(.05,1.6,.05,0x8a5a2a,-.3+k*.3,.8,.1);B(.06,.06,.06,0xc0c0c0,-.3+k*.3,.3,.14)}break;
  case'nmbar':B(w-.1,2.0,.4,0x5a3a20,0,0,.24);for(const y of[.7,1.3])B(w-.16,.06,.38,0x3a2010,0,y,.26);for(let k=0;k<8;k++)B(.1,.28,.1,[0x6a8a3a,0x8a5a2a,0x5a6a8a][k%3],-w/2+.3+k*(w-.6)/7,(k%2?1.3:.7)+.04,.3);break;
  case'fireplace':{B(w,1.5,.6,0x8a7a6a,0,0,.3);B(w-.5,.9,.3,0x1a1410,0,0,.48);for(let k=0;k<3;k++){const f=B(.2,.3+k%2*.15,.2,0,-.3+k*.3,.05,.5,glow(k%2?0xf8b040:0xf86020));f.userData.fl=1}B(w+.2,.15,.75,0x6a5a4a,0,1.5,.32)}break;
  case'counter':B(w,.95,1.2,RFC.wood);B(w+.06,.1,1.28,RFC.lite,0,.95);for(let x=-w/2+.5;x<w/2;x+=.75)B(.04,.8,.02,RFC.dark,x,.05,.61);break;
  case'table':B(w-.15,.08,d*.8,0xc89858,0,.72);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(.09,.72,.09,0x9a6c3c,a*(w/2-.2),0,b*(d*.4-.12));if(it.goods)for(let k=0;k<4;k++)B(.22,.22,.22,[0xe03040,0xf8d848,0x48a838,0xa87850][k],-w/2+.4+k*(w-.8)/3,.8,0);break;
  case'rug':B(w-.1,.03,d-.2,0xf8d848,0,0);B(w-.25,.035,d-.35,0x5878b8,0,0);B(w-.6,.04,d-.7,0x6890d0,0,0);break;
  case'plant':B(.5,.5,.5,0xb05030);B(.8,.8,.8,0x48a838,0,.55);B(.4,.3,.4,0x78d058,.1,1.2,.1);break;
  case'barrel':B(.8,1.0,.8,0xa86830);B(.84,.06,.84,0x604020,0,.2);B(.84,.06,.84,0x604020,0,.75);B(.7,.04,.7,0xc88840,0,1.0);break;
  case'urn':B(.6,.7,.6,0xb07040);B(.4,.25,.4,0xc88850,0,.7);break;
  case'bed':B(1.2,.45,d-.15,0x7a4a20,0,0);B(1.1,.12,d-.3,0x5878b8,0,.45,.15);B(1.0,.15,.5,0xf8f8f8,0,.45,-d/2+.4);B(1.2,.8,.1,0x7a4a20,0,0,-d/2+.1);break;
  case'chest':B(.9,.6,.7,0xa86830);B(.94,.2,.74,0xc88840,0,.6);B(.12,.18,.06,0xf8d048,0,.5,.37);break;
  case'furnace':{B(1.3,2.0,1.2,0x8a7a6a);for(let y=.4;y<2;y+=.45)B(1.32,.04,1.22,0x6a5a4a,0,y);B(.6,.55,.1,0x1a1410,0,.4,.6);const f=B(.45,.4,.06,0,0,.45,.64,glow(0xf88830));f.userData.fl=1}break;
  case'stove':B(1.2,.9,1.1,0x404048);B(1.24,.08,1.14,0x2a2a30,0,.9);B(.4,.3,.06,0x1a1410,0,.3,.56);B(.35,.25,.35,0x707078,.25,.98,0);break;
  case'anvil':B(.8,.3,.5,0x4a505c);B(.4,.4,.4,0x4a505c,0,.3);B(1.1,.25,.55,0x606878,0,.7);B(1.1,.04,.55,0xa0a8b8,0,.95);break;
  case'orecase':B(1.3,1.1,.8,0x6a4a2a);B(1.2,.6,.06,0xa8d8f8,0,.45,.42,glow(0xbfe4ff));for(let k=0;k<4;k++)B(.18,.18,.18,[0xd8945a,0xf8d048,0x6880f0,0x48c070][k],-.45+k*.3,.55,.2);break;
  case'telescope':B(.1,1.2,.1,0x3a2a1a,-.15,0,0);B(.1,1.2,.1,0x3a2a1a,.15,0,0);const tl=B(.2,.2,1.2,0xb08a3a,0,1.25,-.1);tl.rotation.x=-.5;break;
  case'pillar':case'c_pillar':B(.7,3.4,.7,0xc8c0b0);B(.9,.2,.9,0xa8a090,0,0);B(.9,.2,.9,0xa8a090,0,3.2);break;
  case'crystal':B(.5,1.4,.5,0xa8e0ff,0,0,0,new T.MeshLambertMaterial({color:0xa8e0ff,emissive:0x406080}));B(.35,.9,.35,0x78c0f0,.3,0,.2);break;
  case'boulder':B(1.2,.9,1.1,0x8a847c);B(.9,.4,.8,0x9a948c,0,.8);break;
  case'bones':B(.8,.1,.15,0xeeeae0,0,0);B(.15,.1,.6,0xeeeae0,.1,0,.1);B(.25,.2,.25,0xeeeae0,-.35,.05,-.1);break;
  case'dummy':B(.12,1.1,.12,0x7a4a20);B(.5,.6,.35,0xd8c088,0,.9);B(.3,.3,.3,0xd8c088,0,1.55);break;
  case'nmstool':B(.45,.08,.45,0x6a4a2a,0,.6);B(.08,.6,.08,0x4a2a10);break;
  case'nmpiano':B(w-.1,1.3,.8,0x3a2010,0,0,.1);B(w-.2,.1,.35,0xf4f0e0,0,.8,.5);for(let x=-w/2+.2;x<w/2-.2;x+=.18)B(.06,.04,.2,0x181010,x,.88,.48);break;
  case'nmcell':for(let x=-w/2+.15;x<w/2;x+=.3)B(.06,2.4,.06,0x484850,x,0,-d/2+.2);B(w,.08,.08,0x484850,0,2.3,-d/2+.2);B(w,.08,.08,0x484850,0,.1,-d/2+.2);break;
  case'nmweb':{const m=new T.Mesh(new T.PlaneGeometry(.9,.9),new T.MeshBasicMaterial({color:0xf0f0f0,transparent:true,opacity:.35,side:T.DoubleSide}));m.position.set(0,2.4,.15);g.add(m)}break;
  case'_pte':B(.9,1.1,.12,0x5a3a20,0,.9);B(.75,.95,.06,0xe8d8b0,0,.98,.06);B(.12,.9,.12,0x5a3a20,0,0);break;
  case'c_throne':B(w-.4,.5,1.0,0x6a4a2a,0,0,.1);B(w-.6,.12,.9,0xc83030,0,.5,.1);B(w-.4,2.2,.25,0x6a4a2a,0,0,-.4);B(w-.7,1.6,.06,0xc83030,0,.6,-.26);for(const x of[-(w-.4)/2,(w-.4)/2])B(.2,.9,1.0,0x6a4a2a,x,0,.1);B(.3,.3,.1,0xf8d048,0,2.2,-.4);break;
  case'c_banner':B(.9,1.8,.06,0xc83030,0,1.1,.06);B(1.0,.08,.08,0x6a4a2a,0,2.9,.06);B(.4,.4,.02,0xf8d048,0,2.1,.1);break;
  case'c_torch':{B(.12,.5,.12,0x5a3a20,0,1.6,.15);const f=B(.22,.3,.22,0,0,2.1,.15,glow(0xffb040));f.userData.fl=1}break;
  case'c_window':B(1.0,1.6,.08,0x4a443c,0,1.3,.02);B(.8,1.3,.06,0x2a3a5a,0,1.42,.06,glow(0x6a8ac8));B(.06,1.3,.07,0x4a443c,0,1.42,.07);break;
  default:B(.8,.8,.8,0x8a7a6a)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
const RWALLT=new Set(['window','shelf','nmshelf','rack','mapboard','nmposter','hmrods','nmbar','fireplace','nmweb','c_window','c_banner','c_torch']);
/* ---------- going in and out ---------- */
let curRoom=null;const RMOBJ=[];
function enterRoom(I){if(!I)return;const k=I.k,id=I.rid,door=I.door;if(pnOpen)closePanel();clearFloor();const F=floorOf(k,0),R=F.room;dunFloor=F;S.dun={k,f:0};curRoom={id,F,door};
  pl.x=F.ox+R.ex*TV+(R.ex%1?0:1.5);pl.z=F.oz+(R.h-1)*TV+1.5;pl.y=FY+1;vel.set(0,0,0);rY=pl.y;facing=Math.PI;yaw=0;
  for(const it of R.items){const wallI=RWALLT.has(it.t)&&it.y<2,m=rfModel(it,R),cx=F.ox+(it.x+(it.w||1)/2)*TV,cz=wallI?F.oz+2*TV:F.oz+(it.y+(it.sh||1)/2)*TV;
    m.position.set(cx*VS,(FY+1)*VS,cz*VS);if(!wallI&&it.t==='bed')m.rotation.y=0;scene.add(m);RMOBJ.push(m);
    if(it.solid&&!wallI)for(let dy=0;dy<(it.sh||1);dy++)for(let dx=0;dx<(it.w||1);dx++){const s={kind:'rsolid',x:F.ox+(it.x+dx+.5)*TV,z:F.oz+(it.y+dy+.5)*TV,y:FY+1,h:3,r:1.45,nohit:1,label:''};STATIONS.push(s);dunObjs.push(s)}
    if(it.use==='look'||it.use==='bwrest'){const s={kind:it.use==='look'?'rlook':'rrest',x:cx,z:wallI?F.oz+2*TV+1.2:cz,y:FY+1,h:0,r:0,label:it.name||(it.use==='bwrest'?'A soft bed':'Look'),text:it.text||''};STATIONS.push(s);dunObjs.push(s)}}
  /* a warm light over the room */
  const L=new T.PointLight(0xfff0d8,.9,R.w*TM*1.4);L.position.set((F.ox+R.w*TV/2)*VS,(FY+7)*VS,(F.oz+R.h*TV/2)*VS);scene.add(L);RMOBJ.push(L);
  /* townsfolk who work here */
  wantKey='';sfx('door');say(RMSG[id]||(I.name||'Inside')+'.')}
function leaveRoom(){const r=curRoom;for(const m of RMOBJ)scene.remove(m);RMOBJ.length=0;clearFloor();S.dun=null;curRoom=null;
  if(r&&r.door){pl.x=r.door.x;pl.z=r.door.z;pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1}else[pl.x,pl.y,pl.z]=SPAWN;
  vel.set(0,0,0);rY=pl.y;facing=0;S.spawnFixed=0;wantKey='';sfx('door')}
{const _ld=leaveDungeon;leaveDungeon=function(msg){if(curRoom||(S.dun&&DUNS[S.dun.k]&&DUNS[S.dun.k].gen==='roomx')){leaveRoom();if(msg)say(msg);return}return _ld.apply(this,arguments)}}
{const _cf=clearFloor;clearFloor=function(){if(!curRoom)for(const m of RMOBJ)scene.remove(m);return _cf.apply(this,arguments)}}
/* ---------- the doors ---------- */
const RDOORS=[];
for(const b of BLDS){const id=roomFor(b);if(!id)continue;const mid=b.x0+((b.x1-b.x0)>>1),door={x:mid+.5,z:b.z1+2.6};const I=rmInst(id,b.n||RNAME[id],door);if(!I)continue;I.b=b;RDOORS.push({I,b,x:mid+.5,dz:b.z1,label:I.name})}
/* landmark buildings: Dustwater's saloon, sheriff and shacks, the hermit's hut */
{let sh=0;for(const s of STATIONS){let id=null;if(s.kind==='landmark'&&s.isl==='nomans'&&(s.lk==='nmsaloon'||s.lk==='nmshack'))id=s.lk==='nmsaloon'?'nmsaloon':['nmsheriff','nmshack1','nmshack2','nmshack3'][Math.min(3,sh++)];else if(s.kind==='hut')id='hermithut';
  if(id){const I=rmInst(id,RNAME[id],{x:s.x,z:s.z+(s.r||1)+2.2});if(I){s.rinst=I;s.label=RNAME[id]}}}}
for(const d of RDOORS)STATIONS.push({kind:'rdoor',x:d.x,z:d.dz+1,y:d.b.gy,h:0,r:0,label:'Enter: '+d.label,door:d});
/* shopkeepers and townsfolk work inside, at their 2D spots (the island shopkeepers in their town's first building) */
function rmPlaceNpc(n,I){const F=floorOf(I.k,0),p=ROOMNPC[I.rid]||[F.room.ex,2.6];n.x=(F.ox/TV)+p[0];n.y=(F.oz/TV)+p[1];n.wx=n.x*TM;n.wz=n.y*TM;n.gy=FY+1;n.R.root.position.set(n.wx,n.gy*VS,n.wz);n.R.root.rotation.y=0}
for(const n of MAP.NPC){if(!n.sc||!n.R)continue;let I=null;if(/^rgshop_/.test(n.sc))I=RMINST.find(q=>q.b&&q.b.k==='rg_'+n.sc.slice(7)+'0');else I=RMINST.find(q=>q.b&&q.b.k===n.sc);if(I){n.rinst=I;rmPlaceNpc(n,I)}}
function roomTick(dt){
  /* fainting or anything else that took you out of the room */
  if(curRoom&&!(S.dun&&dunFloor===curRoom.F)){for(const m of RMOBJ)scene.remove(m);RMOBJ.length=0;curRoom=null}
  if(curRoom){if(curRoom.home)return;const F=curRoom.F,R=F.room;if(pl.z>F.oz+R.h*TV+.6&&!dead)leaveRoom();return}
  if(S.dun||sailing||dead||!started)return;
  /* walking up into a door goes in */
  if(vel.z<-1.5)for(const d of RDOORS){if(Math.abs(pl.x-d.x)<1.6&&pl.z<d.dz+1.5&&pl.z>d.dz-.5&&Math.abs(pl.y-d.b.gy)<2){enterRoom(d.I);return}}}
/* HIT on a door, a sign, a bed */
{const _us=useStation;useStation=function(s){
  if(s.kind==='rdoor'){swing(.3,null);return enterRoom(s.door.I)}
  if(s.rinst){swing(.3,null);return enterRoom(s.rinst)}
  if(s.kind==='rlook'){swing(.3,null);return dialog(s.label,[s.text])}
  if(s.kind==='rrest'){swing(.3,null);S.hp=maxHp();sfx('eat');return say('You rest for a while. You feel much better.')}
  return _us.apply(this,arguments)}}
/* the scene inside is lit like a room, not a dungeon */
if(window.SQ3D_TEST)window.__sqrm={ROOMS2D,RDOORS,RMINST,enterRoom,leaveRoom,get cur(){return curRoom}};

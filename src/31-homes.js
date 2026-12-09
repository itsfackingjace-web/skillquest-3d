/* ===== 31 homes: houses and castles (2D sections 011, 012, 013, 033, 066, 077, 149, 150, 154, 179, 214) =====
   - A House (100 wood, Crafting 5) or a Castle (the Stone Giant's rare drop) goes outside on any island, on clear flat ground away from
     towns. One home per player. Walk up into its door to go in. HIT its walls to pack it up (with everything inside, and its yard).
   - Inside: 2D's house room (14 x 10, four windows) or castle hall (22 x 14, pillars, banners, torches, the throne). Decorate it: craft
     furniture (Craft tab) and PLACE it from the Bag, facing the spot. HIT furniture to pick it up. A bed is where you wake up (HIT it at
     night to sleep till morning; HIT it again within 3 s to pick it up); a chest stores things (HIT it); stations work like the village's.
     Hunger doesn't drop inside your home. Workstations use the materials in your home's chests as well as your bag (2D section 033).
   - Out the back door: a backyard (22 x 16: lawn, patio, pond, trees) or, from a castle, a courtyard (40 x 28) to decorate too.
   - Pets placed at home wander about, nap and come over to see you.
   - Jace (4 Dec): no home tax for now; players' 2D homes stay as items in their bags (they place them again). */
const HOMEK=new Set(['house','castle']);
const FURN2D=[{k:'fpaint',n:'Painting',v:3000,d:'A landscape of Hollow Island in a gilded frame.'},{k:'fclock',n:'Grandfather clock',v:4000,d:'Tick, tock. Keeps the island\'s time.'},{k:'ffire',n:'Fireplace',v:6000,d:'A stone fireplace with a cozy fire.'},
  {k:'faqua',n:'Aquarium',v:8000,d:'Little fish swim in circles.'},{k:'ftroph',n:'Slime King trophy',v:10000,d:'The crown of a defeated Slime King, mounted on a plinth.'},{k:'fstatue',n:'Golden statue',v:25000,d:'A solid gold statue. Of you, obviously.'}];
/* items, recipes (Crafting, 2D's costs, levels and XP) and Marlo's fine furniture */
for(const r of BREC2D){if(!IT[r.k])IT[r.k]={n:KEEPNAME[r.k]||r.n,d:BDESC2D[r.k]||'',v:Math.max(5,Object.entries(r.c).reduce((a,[k,n])=>a+((IT[k]&&IT[k].v)||2)*n,0)),eq:null};CRAFTR.push(RC(r.k,CRAFT,r.req,r.xp,r.c))}
IT.castle=IT.castle||{n:'Castle',d:'A royal castle! Place it like a house, on any island: inside is a great hall to decorate, and out the back a courtyard.',v:4000,eq:null};
for(const f of FURN2D){IT[f.k]=IT[f.k]||{n:f.n,d:f.d+' Fine furniture from Marlo\'s Emporium.',v:Math.round(f.v/2),eq:null};SHOPS.emporium.sell.push([f.k,f.v])}
const placeable=k=>HOMEK.has(k)||BREC2D.some(r=>r.k===k&&r.k!=='house')||FURN2D.some(f=>f.k===k)||/^pet_/.test(k)&&IT[k];
/* ---------- the home's rooms: one house room, one castle hall, one backyard, one courtyard (built once, far from the world) ---------- */
ROOMS2D.home=HOMEROOMS.home;ROOMS2D.castle=HOMEROOMS.castle;for(const id of['home','castle']){const R=ROOMS2D[id];R.solid=new Set();for(const it of R.items)if(it.solid)for(let dy=0;dy<(it.sh||1);dy++)for(let dx=0;dx<(it.w||1);dx++)R.solid.add((it.y+dy)*R.w+it.x+dx)}
const HROOM={home:rmInst('home','Your house',{x:0,z:0}),castle:rmInst('castle','Your castle',{x:0,z:0})};
/* yards are bigger than a room cell: they get their own spot past the rooms */
const YZ=RMZ+8+3*RMCELL,YARDI={};
{let x=DOX+8;for(const id of['yard','court']){const Y=YARDS2D[id],k=DUNS.length;Y.solid=new Set();
  DUNS.push({id:'rm_'+id,room:id,n:id==='yard'?'Your backyard':'Your courtyard',gen:'roomx',W:Y.w,H:Y.h,floors:1,floor:hs(Y.floor[0]),floor2:hs(Y.floor[1]),wall:hs(Y.wall),trim:hs(Y.trim),fog:0x2a4a2a,mobs:[['slime',1]],boss:null,cell:{ox:x+30,oz:YZ+30},tx:0,ty:0,yard:id});
  YARDI[id]={k,rid:id,door:{x:0,z:0},name:DUNS[k].n,yard:1};x+=Y.w*TV+80}}
{const _fo=floorOf;floorOf=function(k,f){const D=DUNS[k];if(!D||!D.yard)return _fo(k,f);const key=k*10;let F=FLOORS.get(key);if(F)return F;const Y=YARDS2D[D.yard];
  const G=new Uint8Array(Y.w*Y.h);for(let i=0;i<G.length;i++)G[i]=Y.lay[i]==='w'?1:0;F={k,f:0,D,G,W:Y.w,H:Y.h,ex:Y.w>>1,ox:D.cell.ox,oz:D.cell.oz,rnd:dRng(k),torch:new Map(),room:Y,yard:D.yard};FLOORS.set(key,F);return F}}
const yardAt=(vx,vz)=>{for(const id in YARDI){const F=floorOf(YARDI[id].k,0);if(vx>=F.ox-24&&vx<F.ox+F.W*TV+24&&vz>=F.oz-30&&vz<F.oz+F.H*TV+24)return F}return null};
{const _dc=dunCol;dunCol=function(vx,vz){if(vz<YZ)return _dc(vx,vz);const F=yardAt(vx,vz);if(!F)return null;const lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);return{F,open:tx>=0&&tz>=0&&tx<F.W&&tz<F.H,tx,tz}}}
/* the yard in blocks: lawn, patio stones, the path, a sunken pond; a hedge all round; outside it, forest floor */
{const _gd=genDunChunk;genDunChunk=function(cx,cz){if(cz*CS+CS<=YZ)return _gd(cx,cz);const d=new Uint8Array(CS*CS*H),x0=cx*CS,z0=cz*CS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const vx=x0+x,vz=z0+z,F=yardAt(vx,vz);if(!F)continue;const Y=F.room,lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);const put=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)d[(y*CS+z)*CS+x]=id};
    if(tx>=0&&tz>=0&&tx<Y.w&&tz<Y.h){const c=Y.lay[tz*Y.w+tx];if(c==='w'){put(FY-4,FY-2,SAND);put(FY-1,FY,WATER)}else put(FY-4,FY,c==='p'?COBBLE:c==='P'?PATH:GRASS)}
    else{put(FY-4,FY,GRASS);if(lx>=-1&&lx<=Y.w*TV&&lz>=-1&&lz<=Y.h*TV)put(FY+1,FY+3,DWALL)/* the back too (9 Dec): the house or castle wall only covers the middle, so the sides of the back edge were open */}}
  return{cx,cz,data:d,tint:new Float32Array(CS*CS),lo:FY-5,hi:FY+6,mesh:null,water:null}}}
/* ---------- furniture models (on top of 30's room furniture) ---------- */
function hfModel(t){const g=new T.Group(),B=(W,Hh,D,c,x=0,y=0,z=0,m)=>part(W,Hh,D,c,x,y+Hh/2,z,g,m),glow=c=>new T.MeshBasicMaterial({color:c});
  switch(t){
  case'chair':B(.6,.06,.6,0xa87850,0,.45);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(.07,.45,.07,0x7a4a20,a*.24,0,b*.24);B(.6,.6,.07,0xa87850,0,.5,-.27);break;
  case'lamp':B(.3,.08,.3,0x4a4a50);B(.06,1.1,.06,0x4a4a50,0,.08);B(.45,.35,.45,0xf8e0a0,0,1.15,0,glow(0xffe8a0));break;
  case'wardrobe':B(1.2,2.1,.7,0x8a5a30);B(.04,1.9,.02,0x5a3010,0,.1,.36);for(const x of[-.12,.12])B(.06,.15,.04,0xf8d048,x,1.0,.37);break;
  case'planter':B(1.1,.45,.7,0x8a5a30);B(1.0,.08,.6,0x5a3a20,0,.45);for(let k=0;k<3;k++)B(.18,.35,.18,0x58a848,-.3+k*.3,.5);break;
  case'trash':B(.6,.8,.6,0x707880);B(.66,.08,.66,0x50585e,0,.8);break;
  case'cauldron':B(.9,.6,.9,0x303038,0,.15);B(.75,.06,.75,0x58c860,0,.72,0,glow(0x60d070));for(const[a,b]of[[-1,-1],[1,1],[-1,1]])B(.08,.2,.08,0x303038,a*.3,0,b*.3);break;
  case'cardframe':B(.8,1.0,.08,0xc8a040,0,.6);B(.6,.8,.04,0x284a6a,0,.7,.05);B(.3,.4,.02,0xf8f0d8,0,.9,.08);B(.1,.6,.1,0x7a4a20);break;
  case'smithbench':B(1.4,.12,.8,0x7a5a3a,0,.8);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(.1,.8,.1,0x5a3a20,a*.6,0,b*.32);B(.5,.25,.3,0x606878,.3,.92);B(.2,.4,.05,0xd0d8e0,-.4,.92);break;
  case'bench':B(1.4,.12,.7,0xa87a48,0,.75);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(.12,.75,.12,0x7a5230,a*.6,0,b*.28);B(.3,.2,.2,0x888888,.3,.87);break;
  case'wwall':B(1.5,1.2,.2,0x9a6a38);for(const x of[-.6,0,.6])B(.14,1.4,.24,0x7a4a20,x);break;
  case'swall':B(1.5,1.6,.5,0x8a847c);B(1.5,.1,.52,0x6a645c,0,.7);break;
  case'door':B(1.3,2.0,.18,0x8a5a30);B(.08,.08,.06,0xf8d048,.45,1.0,.12);break;
  case'fpaint':B(1.0,.8,.08,0xe8b830,0,1.0);B(.86,.66,.06,0x78b8f0,0,1.07,.04);B(.86,.26,.065,0x58a848,0,1.07,.045);B(.2,.2,.07,0xf8f8f0,.15,1.3,.05);B(.1,1.0,.1,0x5a3a20);break;
  case'fclock':B(.6,2.0,.45,0x6a3a18);B(.42,.42,.05,0xf4ecd4,0,1.45,.24);B(.04,.18,.02,0x181010,0,1.62,.27);B(.25,.5,.04,0xd8b040,0,.5,.24);break;
  case'ffire':{B(1.4,1.4,.6,0x8a7a6a);B(.9,.8,.3,0x1a1410,0,0,.18);for(let k=0;k<3;k++){const f=B(.22,.3+k%2*.15,.2,0,-.3+k*.3,.05,.2,glow(k%2?0xf8b040:0xf86020));f.userData.fl=1}B(1.6,.14,.7,0x6a5a4a,0,1.4)}break;
  case'faqua':B(1.3,.4,.6,0x6a4a30);B(1.25,.75,.55,0x5898e0,0,.4,0,new T.MeshLambertMaterial({color:0x5898e0,transparent:true,opacity:.7}));B(.18,.12,.06,0xf08830,-.2,.8,.1);B(.12,.08,.05,0xf8d848,.25,.6,-.05);B(.06,.3,.06,0x48a838,.4,.4);break;
  case'ftroph':B(.8,.8,.8,0xa8a090);B(.6,.35,.6,0x58b8f8,0,.8);B(.5,.2,.5,0xf8d048,0,1.15);for(const x of[-.18,0,.18])B(.1,.18,.1,0xf8d048,x,1.35);break;
  case'fstatue':B(.9,.4,.9,0xa8a090);B(.45,.9,.35,0xf0c040,0,.4);B(.38,.38,.38,0xf8d860,0,1.3);for(const s of[-1,1])B(.14,.6,.14,0xf0c040,s*.3,.65);break;
  default:return rfModel({t,w:1,sh:t==='bed'?1:1},null)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
const HSTATION={furnace:'furnace',anvil:'anvil',stove:'stove',cauldron:'cauldron',bench:'bench',smithbench:'anvil'};
/* ---------- your home outside ---------- */
let HOMEOBJ=[];
const HFOOT=c=>c?{w:9,d:4}:{w:7,d:3};
function homeMap(){return S.home?WMAPS.find(m=>m.id===S.home.isl):null}
function homeModel(c){const g=new T.Group(),F=HFOOT(c),W=F.w*TM,D=F.d*TM,B=(w,h,d,col,x,y,z)=>part(w,h,d,col,x,y+h/2,z,g);
  if(!c){B(W,3.2,D,0xf0e0c0,0,0,0);for(const x of[-W/2+.1,W/2-.1])for(const z of[-D/2+.1,D/2-.1])B(.25,3.2,.25,0x8a6038,x,0,z);
    for(let k=0;k<6;k++)B(W+.6,.35,D+.6-k*(D+.6)/6,0x4870c0,0,3.2+k*.35,0);B(1.2,2.2,.12,0x8a5a30,0,0,D/2+.04);B(.1,.1,.1,0xf8d048,.4,1.1,D/2+.12);
    for(const x of[-W/3,W/3]){B(1.0,.9,.08,0xa8d8f8,x,1.4,D/2+.03);B(1.1,.1,.1,0x8a6038,x,1.35,D/2+.05)}B(.7,1.4,.7,0x8a847c,W/3,4.6,-D/5)}
  else{B(W,4.2,D,0x9a9284,0,0,0);B(W+.1,.25,D+.1,0x7a7266,0,4.2,0);for(let x=-W/2+.4;x<W/2;x+=.9)B(.5,.5,.5,0x9a9284,x,4.45,D/2-.25);
    for(const x of[-W/2,W/2])for(const z of[-D/2,D/2]){B(1.8,5.8,1.8,0x8a8478,x,0,z);for(let a=0;a<4;a++)B(.5,.5,.5,0x8a8478,x+(a%2?.6:-.6),5.8,z+(a>1?.6:-.6));B(.3,1.2,.06,0xc83030,x,4.2,z+.92)}
    B(2.0,3.0,.15,0x4a3018,0,0,D/2+.04);B(2.2,.3,.2,0x6a645c,0,3.0,D/2+.06);for(const x of[-W/4,W/4])B(.5,1.0,.08,0x2a2a3a,x,2.0,D/2+.03)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
function homeClear(){for(const o of HOMEOBJ){if(o.mesh)scene.remove(o.mesh);const i=STATIONS.indexOf(o);if(i>=0)STATIONS.splice(i,1)}HOMEOBJ=[];HDOOR=null}
let HDOOR=null;
function homeBuild(){homeClear();const h=S.home;if(!h)return;const F=HFOOT(h.castle),gy=h.gy;
  const mesh=homeModel(h.castle),cx=(h.tx+.5)*TV,cz=(h.tz-F.d/2+1)*TV;mesh.position.set(cx*VS,gy*VS,cz*VS);scene.add(mesh);
  /* foundation down to the ground where it dips */
  const fd=new T.Mesh(boxG(F.w*TM+.4,3,F.d*TM+.4),M(0x8a847c));fd.position.set(cx*VS,gy*VS-1.5,cz*VS);mesh.add(fd);fd.position.set(0,-1.5,0);
  HOMEOBJ.push({mesh});
  for(let dz=0;dz<F.d;dz++)for(let dx=0;dx<F.w;dx++){const s={kind:'hwall',x:(h.tx-(F.w>>1)+dx+.5)*TV,z:(h.tz-F.d+1+dz+.5)*TV,y:gy,h:14,r:1.5,label:h.castle?'Your castle':'Your house'};if(!(dz===F.d-1&&dx===(F.w>>1)))s.nohit=dx!==0&&dx!==F.w-1;STATIONS.push(s);HOMEOBJ.push(s)}
  HDOOR={x:cx,dz:(h.tz+1)*TV,gy};const ds={kind:'hdoor',x:cx,z:(h.tz+1)*TV+.6,y:gy,h:0,r:0,label:'Enter your '+(h.castle?'castle':'house')};STATIONS.push(ds);HOMEOBJ.push(ds);
  HROOM.home.door=HROOM.castle.door={x:cx,z:(h.tz+1)*TV+2.6};DUNS[HROOM.home.k].tx=DUNS[HROOM.castle.k].tx=Math.floor(cx/TV);DUNS[HROOM.home.k].ty=DUNS[HROOM.castle.k].ty=h.tz+2}
/* where a home would go: in front of you, its door facing you */
function homeSpot(castle){const[fx,fz]=faceVec(),F=HFOOT(castle),tx=Math.floor((pl.x+fx*TV*2.5)/TV),tz=Math.floor((pl.z+fz*TV*2.5)/TV)-1;let lo=1e9,hi=-1e9,why='';
  const m=curMap();if(!m||S.dun||sailing)return{ok:false,why:'Homes go outside, on an island.'};
  for(let dz=-F.d;dz<=1;dz++)for(let dx=-(F.w>>1)-1;dx<=(F.w>>1)+1;dx++){const x=tx+dx,z=tz+dz;if(!tAt(x,z)||isBridge(x,z))return{ok:false,why:'Not enough clear land here.'};
    if(zoneAt(x,z))return{ok:false,why:'You can\'t build inside a town.'};if(nodeAtTile(x,z))return{ok:false,why:'Trees or rocks are in the way.'};
    const g=groundV(x*TV+1,z*TV+1);if(g<=SEA)return{ok:false,why:'Too close to the water.'};lo=Math.min(lo,g);hi=Math.max(hi,g)}
  if(hi-lo>4)return{ok:false,why:'The ground here is too steep.'};
  if(STATIONS.some(s=>Math.abs(s.x/TV-tx)<F.w/2+3&&Math.abs(s.z/TV-(tz-F.d/2))<F.d/2+3))return{ok:false,why:'Something else is in the way.'};
  return{ok:true,tx,tz,gy:hi+1,isl:m.id}}
function placeHome(k){const castle=k==='castle';if(S.home)return say('You already have a home. Pack it up first (HIT its walls).');if(!cnt(k))return;const p=homeSpot(castle);if(!p.ok)return say(p.why);
  take(k,1);S.home={isl:p.isl,tx:p.tx,tz:p.tz,gy:p.gy,castle,f:{},yf:{},hp:12};homeBuild();sfx('chop');setTimeout(()=>sfx('lvl'),150);
  say(castle?'Your castle stands! Walk up into its gate to go in.':'Your new house is ready! It\'s empty inside: craft furniture and decorate it.');closePanel();try{save()}catch(e){}}
function packHome(){const h=S.home;if(!h)return;let n=0;give(h.castle?'castle':'house');
  for(const f of[h.f,h.yf])for(const i in f){const e=f[i];give(e[0]);n++;if(e[1])for(const k in e[1])give(k,e[1][k])}
  if(S.spawnHome)S.spawnHome=0;S.home=null;homeClear();say('You packed up your '+(h.castle?'castle':'house')+' and everything in it'+(n?' ('+n+' pieces)':'')+'.');sfx('pick');try{save()}catch(e){}}
/* ---------- inside: the room, its furniture ---------- */
let HIN=null;/* {room:'home'|'castle'|'yard'|'court', map:'f'|'yf', F} */
const hIdx=(R,x,y)=>y*R.w+x;
function hRoomData(){return HIN?S.home[HIN.map]:null}
function hFurnBuild(){if(!HIN)return;for(const o of HIN.objs||[]){if(o.mesh)scene.remove(o.mesh);const i=STATIONS.indexOf(o);if(i>=0)STATIONS.splice(i,1);const j=dunObjs.indexOf(o);if(j>=0)dunObjs.splice(j,1)}HIN.objs=[];HPETS.length=0;
  const F=HIN.F,R=F.room,data=hRoomData();
  for(const i in data){const e=data[i],t=e[0],x=i%R.w,y=(i/R.w)|0,cx=F.ox+(x+.5)*TV,cz=F.oz+(y+.5)*TV;
    if(/^pet_/.test(t)){const pk=t.slice(4),PM=petModel3D(pk);if(PM){const g=new T.Group(),q=PM.root.clone();g.add(q);g.position.set(cx*VS,(FY+1)*VS,cz*VS);scene.add(g);const o={mesh:g,pet:pk,x:cx,z:cz,hx:cx,hz:cz,t:Math.random()*5,st:'idle',a:0};HPETS.push(o);HIN.objs.push(o)}
      const s={kind:'hfurn',idx:+i,x:cx,z:cz,y:FY+1,h:0,r:0,label:nm(t)+' (HIT to pick up)'};STATIONS.push(s);HIN.objs.push(s);continue}
    const m=hfModel(t);m.position.set(cx*VS,(FY+1)*VS,cz*VS);scene.add(m);const s={kind:'hfurn',idx:+i,x:cx,z:cz,y:FY+1,h:t==='rug'?0:3,r:t==='rug'?0:1.4,label:nm(t),mesh:m};
    if(t==='lamp'){const L=new T.PointLight(0xffe0a0,.7,8);L.position.y=1.5;m.add(L)}
    STATIONS.push(s);HIN.objs.push(s)}}
const HPETS=[];
function hEnter(which,fromYard){const isYard=which==='yard'||which==='court',I=isYard?YARDI[which]:HROOM[which];if(pnOpen)closePanel();endPlace();for(const m of RMOBJ)scene.remove(m);RMOBJ.length=0;clearFloor();
  const F=floorOf(I.k,0),R=F.room;dunFloor=F;S.dun={k:I.k,f:0};HIN={room:which,map:isYard?'yf':'f',F,objs:[]};
  if(isYard){const dx=R.w>>1;pl.x=F.ox+dx*TV+1.5;pl.z=F.oz+1.5*TV;facing=0}
  else{const back=fromYard;pl.x=F.ox+(R.ex%1?Math.floor(R.ex)*TV+3:R.ex*TV+1.5);pl.z=back?F.oz+2*TV+2:F.oz+(R.h-1)*TV+1.5;if(back)pl.x=F.ox+(which==='castle'?(R.w>>1)*TV:R.ex*TV+1.5);facing=back?0:Math.PI}
  pl.y=FY+1;vel.set(0,0,0);rY=pl.y;yaw=0;
  if(!isYard){for(const it of R.items){const wallI=RWALLT.has(it.t)&&it.y<2,m=rfModel(it,R),cx=F.ox+(it.x+(it.w||1)/2)*TV,cz=wallI?F.oz+2*TV:F.oz+(it.y+(it.sh||1)/2)*TV;m.position.set(cx*VS,(FY+1)*VS,cz*VS);scene.add(m);RMOBJ.push(m);
      if(it.t==='c_torch'){const L=new T.PointLight(0xffb060,.8,10);L.position.set(0,2.4,.4);m.add(L)}
      if(it.solid&&!wallI)for(let dy=0;dy<(it.sh||1);dy++)for(let dx=0;dx<(it.w||1);dx++){const s={kind:'rsolid',x:F.ox+(it.x+dx+.5)*TV,z:F.oz+(it.y+dy+.5)*TV,y:FY+1,h:3,r:1.45,nohit:1,label:''};STATIONS.push(s);dunObjs.push(s)}}
    /* the back door(s) to the yard */
    const bx=which==='castle'?[(R.w>>1)-2,(R.w>>1)+1]:[R.ex];for(const x of bx){const d=new T.Group();part(1.3,2.2,.14,0x8a5a30,0,1.1,0,d);part(.1,.1,.06,0xf8d048,.4,1.1,.1,d);d.position.set((F.ox+(x+.5)*TV)*VS,(FY+1)*VS,(F.oz+2*TV+.1)*VS);scene.add(d);RMOBJ.push(d);
      const s={kind:'hback',x:F.ox+(x+.5)*TV,z:F.oz+2*TV+1,y:FY+1,h:0,r:0,label:which==='castle'?'Out to the courtyard':'Out to the backyard'};STATIONS.push(s);dunObjs.push(s)}
    const L=new T.PointLight(0xfff0d8,.9,R.w*TM*1.4);L.position.set((F.ox+R.w*TV/2)*VS,(FY+7)*VS,(F.oz+R.h*TV/2)*VS);scene.add(L);RMOBJ.push(L)}
  else yardDecor(F,which);
  curRoom=isYard?{id:which,F,door:null,home:1,yard:1}:{id:which,F,door:HROOM[which].door,home:1};
  hFurnBuild();wantKey='';sfx('door');if(!fromYard&&!isYard)say(which==='castle'?'Your castle hall.':'Welcome home!')}
/* the yard: its trees (a forest ring outside the hedge), bushes, and your house's back wall along the top with its door */
function yardDecor(F,which){const Y=F.room,trunk=new T.InstancedMesh(boxG(.5,1.6,.5),M(0x7a4a20),Y.objs.length),leafA=new T.InstancedMesh(boxG(1.9,1.6,1.9),M(0x3f8a3a),Y.objs.length),leafB=new T.InstancedMesh(boxG(1.3,1.0,1.3),M(0x58a848),Y.objs.length);
  const m4=new T.Matrix4();let n=0;
  for(const[x,y,t,ring]of Y.objs){const cx=(F.ox+(x+.5)*TV)*VS,cz=(F.oz+(y+.5)*TV)*VS,gy=(FY+1)*VS,big=t!=='bush'&&t!=='nutbush',s=ring?1.2:big?1:.5;
    m4.makeScale(s,s,s).setPosition(cx,gy+.8*s,cz);trunk.setMatrixAt(n,m4);m4.makeScale(s,s,s).setPosition(cx,gy+(big?2.3:.4)*s,cz);leafA.setMatrixAt(n,m4);m4.makeScale(s,s,s).setPosition(cx,gy+(big?3.3:.9)*s,cz);leafB.setMatrixAt(n,m4);n++;
    if(!ring&&x>=0&&y>=0&&x<Y.w&&y<Y.h){const st={kind:'rsolid',x:F.ox+(x+.5)*TV,z:F.oz+(y+.5)*TV,y:FY+1,h:3,r:big?1.2:.8,nohit:1,label:''};STATIONS.push(st);dunObjs.push(st)}}
  trunk.count=leafA.count=leafB.count=n;for(const q of[trunk,leafA,leafB]){q.castShadow=true;scene.add(q);RMOBJ.push(q)}
  const wall=new T.Group(),W=(which==='court'?12:8)*TM,c=which==='court'?0x9a9284:0xf0e0c0;part(W,3.6,.6,c,0,1.8,0,wall);part(W+.4,.4,.8,which==='court'?0x7a7266:0x4870c0,0,3.8,0,wall);part(1.3,2.2,.14,which==='court'?0x4a3018:0x8a5a30,0,1.1,.36,wall);
  wall.position.set((F.ox+(Y.w>>1)*TV)*VS,(FY+1)*VS,(F.oz+.2)*VS);scene.add(wall);RMOBJ.push(wall);
  const s={kind:'hback',x:F.ox+(Y.w>>1)*TV,z:F.oz+1.6,y:FY+1,h:0,r:0,label:'Back inside'};STATIONS.push(s);dunObjs.push(s)}
function hLeave(){const r=curRoom;HIN=null;for(const m of RMOBJ)scene.remove(m);RMOBJ.length=0;clearFloor();S.dun=null;curRoom=null;HPETS.length=0;
  if(HDOOR){pl.x=HDOOR.x;pl.z=HDOOR.dz+2.6;pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1}else[pl.x,pl.y,pl.z]=SPAWN;vel.set(0,0,0);rY=pl.y;facing=0;S.spawnFixed=0;wantKey='';sfx('door')}
{const _lr=leaveRoom;leaveRoom=function(){if(curRoom&&curRoom.home){if(curRoom.yard)return hEnter(S.home.castle?'castle':'home',true);return hLeave()}return _lr.apply(this,arguments)}}
{const _cf=clearFloor;clearFloor=function(){if(HIN&&HIN.objs){for(const o of HIN.objs){if(o.mesh)scene.remove(o.mesh);const i=STATIONS.indexOf(o);if(i>=0)STATIONS.splice(i,1)}HIN.objs=[]}return _cf.apply(this,arguments)}}
/* ---------- placing furniture ---------- */
let HPLACE=null,hGhost=null;
const hFront=()=>{if(!HIN)return null;const F=HIN.F,R=F.room,[fx,fz]=faceVec(),x=Math.floor((pl.x+fx*TV*.9-F.ox)/TV),y=Math.floor((pl.z+fz*TV*.9-F.oz)/TV);return{x,y,i:hIdx(R,x,y)}};
function hCanPlace(k,p){if(!HIN||!p)return false;const F=HIN.F,R=F.room,yard=!!F.yard;if(p.x<0||p.y<0||p.x>=R.w||p.y>=R.h)return false;if(!yard&&p.y<2)return false;
  if(yard){if(R.lay[p.i]==='w'||p.y<2&&Math.abs(p.x-(R.w>>1))<5)return false;if(R.objs.some(o=>!o[3]&&o[0]===p.x&&o[1]===p.y))return false}
  else{if(R.solid&&R.solid.has(p.i))return false;if(p.y>=R.h-1&&Math.abs(p.x-R.ex)<1)return false;if(p.y===2&&(HIN.room==='castle'?Math.abs(p.x-((R.w>>1)-.5))<3:p.x===R.ex))return false}
  if(hRoomData()[p.i])return false;return true}
function startPlace(k){if(HOMEK.has(k)){if(curRoom)return say('Homes go outside.');return placeHome(k)}
  if(!HIN)return say('Furniture goes inside your home. Walk in through the door first.');if(!cnt(k))return;closePanel();HPLACE={k};
  if(hGhost)scene.remove(hGhost);hGhost=/^pet_/.test(k)?(()=>{const P0=petModel3D(k.slice(4));return P0?P0.root.clone():hfModel('chest')})():hfModel(k);hGhost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.55;o.castShadow=false}});scene.add(hGhost);
  placeChip(true);say('Placing: '+nm(k)+'. Face a spot and HIT to put it down. DONE when you\'re finished.')}
function endPlace(msg){HPLACE=null;if(hGhost){scene.remove(hGhost);hGhost=null}placeChip(false);if(msg)say(msg)}
function doPlace(){const k=HPLACE.k,p=hFront();if(!hCanPlace(k,p)){say('You can\'t put that there.');sfx('swing');return}take(k,1);hRoomData()[p.i]=[k];swing(.3,null);sfx('chop');hFurnBuild();try{save()}catch(e){}if(!cnt(k))endPlace('Placed your last '+nm(k).toLowerCase()+'.')}
function placeTick(){if(!HPLACE||!hGhost)return;if(!HIN){endPlace();return}const p=hFront(),F=HIN.F,ok=hCanPlace(HPLACE.k,p);if(!p)return;hGhost.position.set((F.ox+(p.x+.5)*TV)*VS,(FY+1)*VS+.02,(F.oz+(p.y+.5)*TV)*VS);
  hGhost.traverse(o=>{if(o.isMesh&&o.material.color)o.material.emissive&&o.material.emissive.setHex(ok?0x104010:0x501010)})}
const chip=document.createElement('button');chip.id='hplace';chip.textContent='DONE';chip.style.cssText='position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 120px);transform:translateX(-50%);z-index:12;display:none;padding:10px 22px;border-radius:8px;border:2px solid #f4f0d8;background:#38a828;color:#fff;font:700 15px var(--pf);cursor:pointer';document.body.appendChild(chip);
chip.onclick=()=>endPlace('Done decorating.');function placeChip(on){chip.style.display=on?'block':'none'}
function pickFurn(i){const data=hRoomData(),e=data&&data[i];if(!e)return;delete data[i];give(e[0]);let extra='';if(e[1]){for(const k in e[1])give(k,e[1][k]);if(Object.keys(e[1]).length)extra=' and everything inside'}
  if(e[0]==='bed'&&S.spawnHome&&S.spawnHome.i===i&&S.spawnHome.m===HIN.map)S.spawnHome=0;say('Picked up the '+nm(e[0]).toLowerCase()+extra+'.');sfx('chop');setTimeout(()=>sfx('pick'),90);hFurnBuild();try{save()}catch(e2){}}
let bedPick=null;
function useFurn(s){const data=hRoomData(),e=data&&data[s.idx];if(!e)return;const t=e[0];swing(.3,null);
  if(t==='chest')return openPanel('hchest',s.idx);
  if(t==='bed'){if(bedPick&&bedPick.i===s.idx&&performance.now()-bedPick.at<3000){bedPick=null;return pickFurn(s.idx)}
    S.spawnHome={i:s.idx,m:HIN.map};bedPick={i:s.idx,at:performance.now()};
    if(isNight()){S.time=(Math.floor(S.time/DAYLEN)+1)*DAYLEN+1;S.day++;S.hp=Math.min(maxHp(),S.hp+2);S.food=Math.max(0,S.food-15);say('You slept soundly at home. Good morning!');sfx('lvl')}else{say('You\'ll wake up here from now on. Sleep here at night to skip it. (HIT again to pick it up.)');sfx('talk')}try{save()}catch(e2){}return}
  if(HSTATION[t])return openStation(HSTATION[t]);
  if(t==='wardrobe'){sfx('talk');return openPanel('style')}
  if(t==='trash')return openPanel('htrash');
  return pickFurn(s.idx)}
/* chests: put things in and take them out; pick the chest up (contents go to the bag) */
function chestHTML(i){const e=hRoomData()[i];if(!e)return'<p class="dim">That chest is gone.</p>';const C=e[1]=e[1]||{};const inside=Object.keys(C).filter(k=>C[k]>0),mine=Object.keys(S.inv).filter(k=>IT[k]&&!Object.values(S.eq).includes(k)&&!isCardKey(k)&&k!=='dc_binder');
  const cell=(k,n,a)=>'<button class="slot" data-hc="'+a+'_'+k+'" title="'+esc(nm(k))+'"><img src="'+icon(k)+'"><i>'+n+'</i></button>';
  return'<h4>In the chest</h4>'+(inside.length?'<div class="grid">'+inside.map(k=>cell(k,C[k],'o')).join('')+'</div>':'<p class="dim">Empty. Tap something in your bag to put it in.</p>')+
    '<h4>Your bag</h4>'+(mine.length?'<div class="grid">'+mine.map(k=>cell(k,cnt(k),'i')).join('')+'</div>':'<p class="dim">Your bag is empty.</p>')+
    '<p class="dim">Tap to move a whole stack.</p><button class="sb wide" data-hc="all_">Put everything in</button><button class="sb wide" data-hc="take_">Take everything out</button><button class="sb wide" data-hc="pick_">Pick up this chest (contents go to your bag)</button>'}
function trashHTML(){const mine=Object.keys(S.inv).filter(k=>IT[k]&&!Object.values(S.eq).includes(k)&&!isCardKey(k)&&k!=='dc_binder');
  return'<p class="dim">Throw things away for good. Tap one to throw away one; it can\'t be undone.</p>'+(mine.length?'<div class="grid">'+mine.map(k=>'<button class="slot" data-hc="t_'+k+'" title="'+esc(nm(k))+'"><img src="'+icon(k)+'"><i>'+cnt(k)+'</i></button>').join('')+'</div>':'<p class="dim">Your bag is empty.</p>')+'<button class="sb wide" data-hc="pickt_">Pick up the trash can</button>'}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='hchest'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Chest';$('#pbody').innerHTML=chestHTML(pnArg);return}if(pnOpen==='htrash'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Trash can';$('#pbody').innerHTML=trashHTML();return}return _rp.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hc]');if(!b||!$('#pn').contains(b))return;const a=b.dataset.hc,u=a.indexOf('_'),op=a.slice(0,u),k=a.slice(u+1);
  if(pnOpen==='htrash'){if(op==='t'&&cnt(k)){take(k,1);sfx('swing')}else if(op==='pickt'){const i=Object.keys(hRoomData()).find(j=>hRoomData()[j][0]==='trash');closePanel();if(i!=null)pickFurn(+i);return}renderPanel();return}
  const e2=hRoomData()&&hRoomData()[pnArg];if(!e2)return;const C=e2[1]=e2[1]||{};
  if(op==='o'&&C[k]){give(k,C[k]);delete C[k]}else if(op==='i'&&cnt(k)){C[k]=(C[k]|0)+cnt(k);take(k,cnt(k))}
  else if(op==='all'){for(const q of Object.keys(S.inv)){if(!IT[q]||Object.values(S.eq).includes(q)||isCardKey(q)||q==='dc_binder')continue;C[q]=(C[q]|0)+cnt(q);take(q,cnt(q))}}
  else if(op==='take'){for(const q in C){give(q,C[q]);delete C[q]}}else if(op==='pick'){closePanel();return pickFurn(pnArg)}
  sfx('pick');try{save()}catch(e3){}renderPanel()});
/* workstations draw on the home's chests (2D section 033): what a recipe needs and the bag lacks comes from the chests, and goes back if unused */
{const _mk=make;make=function(r,all){if(!HIN||!S.home)return _mk.apply(this,arguments);const chests=[S.home.f,S.home.yf].flatMap(d=>Object.values(d).filter(e=>e[0]==='chest'&&e[1]).map(e=>e[1]));if(!chests.length)return _mk.apply(this,arguments);
  const moved={};for(const k in r.c){for(const C of chests){if(!C[k])continue;moved[k]=(moved[k]|0)+C[k];give(k,C[k]);delete C[k]}}
  const before={};for(const k in moved)before[k]=cnt(k);const out=_mk.apply(this,arguments);
  const back=()=>{for(const k in moved){const n=Math.min(moved[k],cnt(k));if(n>0){take(k,n);chests[0][k]=(chests[0][k]|0)+n}}try{save()}catch(e){}};
  if(JOB)setTimeout(function w(){if(JOB)return setTimeout(w,300);back()},300);else back();return out}}
/* ---------- HIT and use ---------- */
{const _us=useStation;useStation=function(s){
  if(s.kind==='hdoor'){swing(.3,null);return hEnter(S.home.castle?'castle':'home')}
  if(s.kind==='hback'){swing(.3,null);return curRoom&&curRoom.yard?hEnter(S.home.castle?'castle':'home',true):hEnter(S.home.castle?'court':'yard')}
  if(s.kind==='hfurn')return useFurn(s);
  if(s.kind==='hwall'){swing(.4,null);S.home.hp=(S.home.hp||12)-(1+tierOf('axe'));sfx('chop');if(S.home.hp>0){if(S.home.hp<=4)say('The '+(S.home.castle?'castle':'house')+' is about to come down... (HIT again to pack it up)');else say('Keep hitting the walls to pack your home up.');return}return packHome()}
  return _us.apply(this,arguments)}}
{const _dh=doHit;doHit=function(){if(HPLACE&&!dead&&swingT<=0){doPlace();return}return _dh.apply(this,arguments)}}
const tierOf=s=>{try{const q=S.eq[s];return q&&IT[q]&&IT[q].eq&&IT[q].eq.tier||0}catch(e){return 0}};
/* Bag: PLACE for anything you can put down */
{const _ii=itemInfo;itemInfo=function(q){let h=_ii.apply(this,arguments);if(placeable(q)&&cnt(q)){const b='<button class="sb" data-a="pl_'+q+'">'+(HOMEK.has(q)?'Place '+(q==='castle'?'castle':'house'):'Place')+'</button>';h=h.replace('<button class="sb" data-a="dr_',b+'<button class="sb" data-a="dr_')}return h}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a^="pl_"]');if(!b)return;e.stopPropagation();startPlace(b.dataset.a.slice(3))},true);
/* walking up into your door goes in; walking out the doorway or up into the back door goes through */
function homeTick(dt){placeTick();
  if(HIN){if(!(S.dun&&dunFloor===HIN.F)){HIN=null;endPlace();return}const F=HIN.F,R=F.room;
    if(!F.yard){/* no hunger at home (2D section 154) */S.food=Math.max(S.food,HIN.food0==null?(HIN.food0=S.food):HIN.food0);HIN.food0=S.food;
      if(pl.z>F.oz+R.h*TV+.6&&!dead)return hLeave();
      if(vel.z<-1.5&&pl.z<F.oz+2*TV+1.3){const bx=HIN.room==='castle'?[(R.w>>1)-2,(R.w>>1)+1]:[R.ex];for(const x of bx)if(Math.abs(pl.x-(F.ox+(x+.5)*TV))<1.6)return hEnter(S.home.castle?'court':'yard')}}
    else if(vel.z<-1.5&&pl.z<F.oz+2.2&&Math.abs(pl.x-(F.ox+(R.w>>1)*TV))<2)return hEnter(S.home.castle?'castle':'home',true);
    petsTick(dt);return}
  if(!S.home||S.dun||sailing||dead||!started||!HDOOR)return;
  if(vel.z<-1.5&&Math.abs(pl.x-HDOOR.x)<1.8&&pl.z<HDOOR.dz+1.5&&pl.z>HDOOR.dz-.8)hEnter(S.home.castle?'castle':'home')}
/* pets at home (2D section 214): they wander, stop and look about, nap, and trot over to you */
function petsTick(dt){const t=performance.now()/1000;for(const p of HPETS){p.t-=dt;const dxp=pl.x-p.x,dzp=pl.z-p.z,dp=Math.hypot(dxp,dzp);
  if(p.t<=0){const r=Math.random();if(dp<10&&r<.35){p.st='greet'}else if(r<.6){p.st='walk';const a=Math.random()*6.283,d=2+Math.random()*6;p.tx=p.hx+Math.cos(a)*d;p.tz=p.hz+Math.sin(a)*d}else p.st=isNight()&&r<.85?'nap':'idle';p.t=2+Math.random()*4}
  let mv=0;if(p.st==='walk'||p.st==='greet'){const tx=p.st==='greet'?pl.x-dxp/dp*2:p.tx,tz=p.st==='greet'?pl.z-dzp/dp*2:p.tz,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d>.3){const sp=Math.min(d,3.5*dt);p.x+=dx/d*sp;p.z+=dz/d*sp;p.a=Math.atan2(dx,dz);mv=1}}
  p.mesh.position.set(p.x*VS,(FY+1)*VS,p.z*VS);p.mesh.rotation.y=p.st==='greet'&&!mv?Math.atan2(dxp,dzp):p.a;const s=p.st==='nap'?.85:1;p.mesh.scale.set(1,s,1)}}
/* waking up: at your home bed, if you made it your spawn */
{const _rs=respawn;respawn=function(msg){const had=S.spawnHome&&S.home;_rs.apply(this,arguments);if(had){const which=S.spawnHome.m==='yf'?(S.home.castle?'court':'yard'):(S.home.castle?'castle':'home');hEnter(which);const F=HIN.F,R=F.room,i=S.spawnHome.i,x=i%R.w,y=(i/R.w)|0;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=hIdx(R,x+dx,y+dy);if(x+dx>=0&&x+dx<R.w&&y+dy>=2&&y+dy<R.h&&!hRoomData()[q]&&!(R.solid&&R.solid.has(q))){pl.x=F.ox+(x+dx+.5)*TV;pl.z=F.oz+(y+dy+.5)*TV;break}}say('You wake up at home, safe and sound.')}}}
/* a save made inside your home comes back outside its door (like the other rooms); build the home outside on load */
setTimeout(()=>{try{homeBuild()}catch(e){console.warn(e)}},0);
{const _lo=load;load=function(){const r=_lo.apply(this,arguments);try{homeBuild()}catch(e){console.warn(e)}return r}}
if(window.SQ3D_TEST)window.__sqh={placeHome,packHome,startPlace,endPlace,doPlace,hEnter,hLeave,homeSpot,get HIN(){return HIN},get HPLACE(){return HPLACE},useFurn,pickFurn,HROOM,YARDI};

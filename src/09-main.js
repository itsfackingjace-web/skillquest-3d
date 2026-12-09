/* ===== 09 main: people and props in the world, the frame loop, starting up ===== */
let started=false;
/* hero */
const hero=chibi({ch:{sk:1,hs:0,hc:1,sh:2,pn:1,ht:0,hcol:0,so:0}});scene.add(hero.root);
/* worn gear on the player, as the 2D sprite shows it: metal armour tints and plates, the ranger hood and vest, the wizard hat and robe */
/* items with their own look (2D icons): the Flame crown, Outlaw's hat, and the Dev Suite's Mushroom, Spider and Ancient pieces */
const LOOKST={eq_fcrown:{st:'crown'},eq_ohat:{st:'ohat'},eq_cu_dark_wizard_s_hat:{st:'mush',kind:'wizard',col:0xc02828},eq_cu_mushroom_robe:{st:'mush',kind:'wizard',col:0xc02828},eq_cu_mushroom_leggings:{st:'mush',col:0xc02828},
  eq_cu_spider_hood:{st:'spider',kind:'ranger',col:0x2a2030},eq_cu_spider_weaver_robe:{st:'spider',kind:'ranger',col:0x2a2030},eq_cu_ancient_helmet:{st:'ancient',col:0x337056},eq_mhelm9:{st:'meteor',col:0x3a2c6a}};
function gearLook(){const G={},k=S.eq,kindOf=q=>clsOf(q)==='r'?'ranger':clsOf(q)==='m'?'wizard':'metal';
  for(const s of['helm','body','legs'])if(k[s]){const o={kind:kindOf(k[s]),col:armCol(k[s]),key:baseOf(k[s])},L=LOOKST[baseOf(k[s])];if(L)Object.assign(o,L);G[s]=o}return G}
function updateLook(){if(!S.look||S.look.sk==null)S.look=lookFromOld(S.look);buildPerson(hero,{ch:S.look,gear:gearLook()});heldKey=''}
const lookFromOld=L=>({sk:Math.min(4,(L&&L.skin)|0),hs:0,hc:1,sh:L&&L.shirt!=null?L.shirt%8:2,pn:1,ht:0,hcol:0,so:0});
const armCol=q=>{const e=eqOf(q);return e&&e.cls==='r'?ARMCOL.r:e&&e.cls==='m'?ARMCOL.m:e&&(typeof e.col==='string'||!ARMCOL[e.arm])?colOf(q):e&&e.arm?ARMCOL[e.arm]:ARMCOL.m};
let heldKey='',heldLKey='';
function updateHeld(){let kind=null,col=0;const off=S.eq.off&&IT[S.eq.off].eq,sw=S.eq.main&&IT[S.eq.main].eq;
  if(fishing)kind='rod';
  else if(heldT>0&&heldShow&&heldShow!=='hand'){kind=heldShow;const slot={axe:'axe',pick:'pick',sword:'main'}[kind];if(slot&&S.eq[slot])col=colOf(S.eq[slot]);if(kind==='wand'&&off)col=wandOf(S.eq.off).c}
  else if(sw)kind='sword',col=colOf(S.eq.main);else if(off&&(off.kind==='bow'||off.kind==='wand'))kind=off.kind,col=off.kind==='wand'?wandOf(S.eq.off).c:colOf(S.eq.off);
  if(kind==='sword'&&baseOf(S.eq.main)==='eq_sledge')kind='sledge';
  /* an off-hand dagger shows in the left hand */
  {const de=off&&off.kind==='dagger'&&!fishing&&!sailing?colOf(S.eq.off):null,dk=de==null?'':'d'+de;if(dk!==heldLKey||(dk&&!hero.handL.children.length)){heldLKey=dk;hero.handL.clear();if(dk){const d=heldModel('dagger',de);hero.handL.add(d)}}}
  const key=kind+col;if(key===heldKey&&(!kind||hero.hand.children.length))return;heldKey=key;hero.hand.clear();heldObj=null;if(kind){heldObj=heldModel(kind,col);heldObj.userData.kind=kind;hero.hand.add(heldObj)}}
let heldObj=null,swingD=.6;
/* the line from the rod tip to the bobber */
const fishLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xf4f4f0}));fishLine.frustumCulled=false;fishLine.visible=false;scene.add(fishLine);
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
/* poses: arms, hand and body for each action. p = 0..1 through the swing */
function poseHero(dt,sw,tm){const H=hero,k=heldObj&&heldObj.userData.kind;let ax=-sw*.9,bx=sw*.9,twist=0,lean=0,hx=1.1,hz=0;
  /* Ground Slam: both hands lift the hammer high over the head, then bring it down into the ground in front, crouching into it */
  if(SLAMA>0){const p=1-SLAMA/SLAMD;let cr=0;if(p<.45){const q=ease(p/.45);bx=lerp(-.4,-3.05,q);hx=lerp(1.6,1.15,q);lean=lerp(0,-.16,q)}
    else if(p<.6){const q=ease((p-.45)/.15);bx=lerp(-3.05,-1.0,q);hx=lerp(1.15,2.75,q);lean=lerp(-.16,.34,q);cr=.16*q}
    else{const q=ease((p-.6)/.4);bx=lerp(-1.0,-.45,q);hx=lerp(2.75,2.4,q);lean=lerp(.34,.08,q);cr=.16*(1-q)}
    H.armR.rotation.set(bx,0,-.12);H.armL.rotation.set(bx,0,.38);H.hand.rotation.set(hx,0,0);H.body.rotation.set(lean,0,0);H.body.position.y=-cr;return}
  H.body.position.y=0;
  if(swingT>0){const p=Math.min(1,1-swingT/swingD);
    if(k==='axe'){/* a woodcutter's swing: both hands on the haft, turn the hips and pull the axe back over the right shoulder,
         then swing it across into the trunk at waist height, blade first, and follow through */
      AXEP=1;/* keyframes [p, bx, hx, hz, twist, lean], solved so the haft points back over the right shoulder at the top,
         sideways through the swing and straight at the trunk on impact, with the blade's edge leading */
      const K=AXEK;let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const A0=K[i],A1=K[i+1],q=ease(Math.min(1,Math.max(0,(p-A0[0])/(A1[0]-A0[0]))));
      bx=lerp(A0[1],A1[1],q);hx=lerp(A0[2],A1[2],q);hz=lerp(A0[3],A1[3],q);twist=lerp(A0[4],A1[4],q);lean=lerp(A0[5],A1[5],q);AXL=[lerp(A0[6],A1[6],q),lerp(A0[7],A1[7],q)];}
    else if(k==='pick'||k==='hoe'||k==='sledge'){/* overhead chop: wind up behind the head, strike down in front with a wrist snap, settle */
      if(p<.4){const q=ease(p/.4);bx=lerp(-.4,-3,q);hx=lerp(1.6,1.4,q);lean=-.08*q}
      else if(p<.62){const q=ease((p-.4)/.22);bx=lerp(-3,-.6,q);hx=lerp(1.4,2.5,q);lean=lerp(-.08,.22,q)}
      else{const q=(p-.62)/.38;bx=lerp(-.6,-.5,q);hx=lerp(2.5,2.2,q);lean=lerp(.22,.05,q)}ax=bx*.8}
    else if(k==='sword'){/* a slash: the blade goes up over the right shoulder, then sweeps down across the body to the
         lower left, edge first, the hips turning with it (angles solved for the blade and edge directions) */
      SWP=1;const K=SWK;let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const A0=K[i],A1=K[i+1],q=ease(Math.min(1,Math.max(0,(p-A0[0])/(A1[0]-A0[0]))));
      bx=lerp(A0[1],A1[1],q);SWB=lerp(A0[2],A1[2],q);hx=lerp(A0[3],A1[3],q);SWH=lerp(A0[4],A1[4],q);hz=lerp(A0[5],A1[5],q);twist=lerp(A0[6],A1[6],q);lean=lerp(A0[7],A1[7],q);ax=-.25-.3*q}
    else if(k==='rod'){bx=lerp(-2.6,-1.05,ease(p));hx=1.65}
    else if(k==='bow'){bx=-1.5;ax=-1.4;hx=1.5}
    else if(k==='wand'){bx=lerp(-2.4,-1.3,ease(p));hx=1.6}
    else{bx=-1.6+Math.sin(p*Math.PI)*.6;ax=-sw*.6}}
  else if(fishing){bx=-1.05+Math.sin(tm*1.5)*.03;ax=-.5;hx=1.65}
  else if(sailing){ax=bx=-.6}
  else if(inWater){const st=Math.sin(tm*5);ax=-2.4+st*.5;bx=-2.4-st*.5}
  else if(k==='sword'){bx=sw*.6-.15;hx=2.6}
  else if(k==='axe'||k==='pick'||k==='sledge'){hx=2}
  H.armR.rotation.set(bx,0,SWP?SWB:0);if(AXEP)H.armL.rotation.set(AXL[0],0,AXL[1]);else H.armL.rotation.set(ax,0,0);H.hand.rotation.set(hx,SWP?SWH:0,hz);SWP=0;H.body.rotation.set(lean,twist,0);if(heldObj&&k==='axe')heldObj.rotation.y=AXEP?AXEY:0;AXEP=0}
let AXEP=0,AXEY=-Math.PI/2,AXL=[0,0],SWP=0,SWB=0,SWH=0;
/* sword slash keyframes [p, arm x, arm z, wrist x, wrist y, wrist z, hips, lean] */
const SWK=[[0,-.15,0,2.6,0,0,0,0],[.3,-2.77,.34,2.67,-.93,-.25,.75,-.08],[.47,-1.73,.26,2.26,-.83,-.88,.25,0],[.6,-1.23,.18,3.54,-1.04,.56,-.6,.15],[.8,-.9,.12,3.2,-.6,.3,-.3,.06],[1,-.15,0,2.6,0,0,0,0]];
/* [p, bx, hx, hz, twist, lean, left arm x, left arm z]: the left hand rides the haft just below the right */
const AXEK=[[0,-1.1,2.2,0,0,0,-.71,1.08],[.42,-2.62,2.78,-.97,1.0,-.08,.45,2.13],[.51,-1.47,3.03,-.89,.3,0,-1.42,1.03],[.6,-1.37,2.85,-.13,-.35,.16,-1.18,1.16],[.78,-1.19,2.85,.62,-.12,.04,-1.02,1.18],[1,-.6,2.1,0,0,0,-.2,.4]];

/* townsfolk */
const LOOKFOR=n=>({ch:n.ch||{}});
const NPCNAMES={elder:'Elder Rowan',chess:'Grandmaster Orla',trader:'Desert trader',emporium:'Marlo',cardsharp:'Ace the Card Sharp',banker:'Penny the Banker',gen:'Shopkeeper',smith:'Blacksmith'};
for(const n of MAP.NPC){const o=LOOKFOR(n);if(n.k==='elder'){o.hair=0xf0f0f0;o.shirt=0x5a7a3a}const R=chibi(o);n.R=R;n.mesh=R.root;
  n.label=n.n||NPCNAMES[n.k]||(SHOPS[n.sc]&&SHOPS[n.sc].who)||'Villager';if(n.sc&&SHOPS[n.sc])n.label+=' · '+SHOPS[n.sc].n;
  const vx=Math.floor(n.x*TV),vz=Math.floor(n.y*TV);n.wx=n.x*TM;n.wz=n.y*TM;n.gy=groundV(vx,vz)+1;n.ph=hash3(vx,1,vz)*6;
  R.root.position.set(n.wx,n.gy*VS,n.wz);R.root.rotation.y=n.sc?0:hash3(vx,2,vz)*6.28;scene.add(R.root)}
const markG=new T.Group();{const m=new T.MeshBasicMaterial({color:0xffd040});part(.12,.4,.12,0,0,.25,0,markG,m);part(.12,.12,.12,0,0,-.05,0,markG,m)}scene.add(markG);
/* stations */
function stationModel(k){const g=new T.Group();
  if(k==='furnace'){part(1.1,1.2,1,0x7a746e,0,.6,0,g);part(.5,.4,.08,0xff8a30,0,.4,.5,g,new T.MeshBasicMaterial({color:0xff8a30}));part(.3,.6,.3,0x6a645e,.3,1.4,-.2,g)}
  else if(k==='anvil'){part(.4,.4,.4,0x5a4a3a,0,.2,0,g);part(.5,.25,.35,0x48484e,0,.5,0,g);part(.9,.18,.42,0x58585e,0,.7,0,g)}
  else if(k==='stove'){part(1,.9,.8,0x8a8a92,0,.45,0,g);part(.9,.06,.7,0x30303a,0,.92,0,g);part(.4,.3,.05,0xffa040,0,.35,.41,g,new T.MeshBasicMaterial({color:0xffa040}))}
  else if(k==='cauldron'){part(.9,.6,.9,0x2a2a30,0,.45,0,g);part(.7,.05,.7,0x50d070,0,.76,0,g,new T.MeshBasicMaterial({color:0x50d070}));for(const[x,z]of[[-.3,-.3],[.3,-.3],[0,.35]])part(.1,.2,.1,0x2a2a30,x,.1,z,g)}
  else if(k==='bench'){part(1.4,.12,.7,0xa87a48,0,.75,0,g);for(const[x,z]of[[-.6,-.28],[.6,-.28],[-.6,.28],[.6,.28]])part(.12,.75,.12,0x7a5230,x,.37,z,g);part(.3,.2,.2,0x888,.3,.9,0,g)}
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return g}
for(const s of STATIONS){s.mesh=stationModel(s.kind);s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh)}
/* plots */
for(const p of plots){const g=new T.Group();part(1.35,.2,1.35,0x6a4428,0,.1,0,g);g.position.set((p.tx+.5)*TM,(groundV(p.tx*TV+1,p.ty*TV+1)+1)*VS,(p.ty+.5)*TM);p.mesh=g;p.crops=new T.Group();g.add(p.crops);scene.add(g);p.dirty=1}
function plotVisual(p){p.crops.clear();if(!p.crop)return;const c=CROPS[p.crop],t=p.stage/c.max,ready=p.stage>=c.max;
  const col={wheat:ready?0xe8c860:0x8ac050,carrot:0x58b048,pumpkin:0x58a040}[p.crop];
  for(const[x,z]of[[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]]){const h=.15+t*.5;part(.14,h,.14,col,x,.2+h/2,z,p.crops);
    if(ready&&p.crop==='pumpkin')part(.36,.3,.36,0xf08a30,x,.32,z,p.crops);if(ready&&p.crop==='carrot')part(.12,.08,.12,0xf08030,x,.22,z,p.crops)}}
/* campfires */
const fireLights=[0,1,2,3].map(()=>{const l=new T.PointLight(0xff9a40,0,10,2);scene.add(l);return l});
const heroLight=new T.PointLight(0xffe0b0,0,16,1.6);scene.add(heroLight);
function fireMesh(f){const g=new T.Group();for(let i=0;i<4;i++){const m=part(.12,.12,.7,0x6a4428,0,.08,0,g);m.rotation.y=i*.8}
  const fl=new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.9});f.flames=[0,1,2].map(i=>part(.22-i*.05,.3,.22-i*.05,0,(i-1)*.08,.3+i*.12,0,g,i?new T.MeshBasicMaterial({color:i===1?0xffd060:0xff6020}):fl));
  for(let i=0;i<6;i++)part(.16,.12,.16,0x8a8580,Math.cos(i)*.45,.06,Math.sin(i)*.45,g);g.position.set(f.x*VS,f.y*VS,f.z*VS);scene.add(g);return g}
/* fishing bobber */
const bob=new T.Group();part(.12,.12,.12,0xffffff,0,.06,0,bob);part(.12,.06,.12,0xe03030,0,.15,0,bob);bob.visible=false;scene.add(bob);
const ring=new T.Mesh(new T.RingGeometry(.55,.68,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe060,transparent:true,opacity:.85,depthWrite:false}));ring.visible=false;scene.add(ring);

let MPAUSE=0,MLAST=0;
/* --- chunk streaming --- */
let wanted=[],wantKey='',loadTotal=1;
function updateChunks(){const pcx=Math.floor(pl.x/CS),pcz=Math.floor(pl.z/CS),k=pcx+','+pcz+','+R;
  if(k!==wantKey){wantKey=k;wanted=[];for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const d=i*i+j*j;if(d<=(R+.5)*(R+.5))wanted.push([pcx+i,pcz+j,d])}wanted.sort((a,b)=>a[2]-b[2]);loadTotal=wanted.length;
    for(const[key,c]of chunks){const dx=c.cx-pcx,dz=c.cz-pcz;if(dx*dx+dz*dz>(R+3)*(R+3)){disposeMeshes(c);chunks.delete(key)}}}
  const end=performance.now()+(started?6:14);let done=0;
  for(const[cx,cz]of wanted){const c=chunks.get(ckey(cx,cz));if(c&&c.mesh){done++;continue}if(performance.now()>end)continue;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)ensureData(cx+i,cz+j);meshChunk(chunks.get(ckey(cx,cz)));done++}
  return done/loadTotal}
const chunkReady=(x,z)=>{const c=chunks.get(ckey(Math.floor(x/CS),Math.floor(z/CS)));return c&&c.mesh};
/* until the blocks around you are built (just after a long jump), a dark cover hides the half-built scene */
const tpEl=document.createElement('div');tpEl.id='tpfade';tpEl.style.cssText='position:fixed;inset:0;z-index:8;background:#0c0a10;pointer-events:none;opacity:0;transition:none';document.body.appendChild(tpEl);let tpA=0;
function tpCover(dt){if(!started){tpEl.style.opacity=0;return}let ok=true;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(!chunkReady(pl.x+i*CS,pl.z+j*CS)){ok=false;break}
  tpA=ok?Math.max(0,tpA-dt*4):1;tpEl.style.opacity=tpA.toFixed(2)}

/* --- sky and time --- */
const C3=h=>new T.Color(h),SKY={nT:C3(0x0b0d26),nH:C3(0x1d1f45),tT:C3(0x4b4a8c),tH:C3(0xf7a072),dT:C3(0x4f9be0),dH:C3(0xcdeaf3)};
const cTop=new T.Color(),cHor=new T.Color(),sunDir=new T.Vector3(),lightDir=new T.Vector3(),cA=new T.Color(),cB=new T.Color();
function skyPhase(){const p=S.time%DAYLEN;return p<DAYLIGHT?.22+p/DAYLIGHT*.56:.78+(p-DAYLIGHT)/(DAYLEN-DAYLIGHT)*.44}
function updateSky(){const tod=skyPhase()%1,a=(tod-.25)*Math.PI*2;sunDir.set(Math.cos(a),Math.sin(a),.38).normalize();const e=sunDir.y;
  if(e<0){const k=sstep(clamp((e+.22)/.22,0,1));cTop.copy(SKY.nT).lerp(SKY.tT,k);cHor.copy(SKY.nH).lerp(SKY.tH,k)}else{const k=sstep(clamp(e/.32,0,1));cTop.copy(SKY.tT).lerp(SKY.dT,k);cHor.copy(SKY.tH).lerp(SKY.dH,k)}
  const day=sstep(clamp((e+.06)/.26,0,1)),night=1-sstep(clamp((e+.2)/.2,0,1));const u=sky.material.uniforms;u.uTop.value.copy(cTop);u.uHor.value.copy(cHor);u.uSun.value.copy(sunDir);u.uNight.value=night;u.uSunCol.value.setRGB(1,.72+.26*day,.48+.44*day);
  stars.material.opacity=night*.9;hemi.intensity=.24+.24*day;hemi.color.copy(cA.setRGB(.55,.58,.9).lerp(cB.setRGB(.88,.93,1),day));hemi.groundColor.setRGB(.28+.18*day,.22+.13*day,.24+.05*day);
  const w=sstep(clamp(e/.3,0,1));if(e>-.04){sun.intensity=.54*day;sun.color.setRGB(1,.74+.26*w,.55+.43*w);lightDir.copy(sunDir)}else{sun.intensity=.22*night;sun.color.setRGB(.62,.68,1);lightDir.copy(sunDir).negate()}
  cloudMat.emissive.setRGB(.3*day+.05+.12*(1-w)*day,.28*day+.05,.3*day+.1);return{day,night}}
function placeFly(i,px,pz){const x=px+(Math.random()-.5)*44,z=pz+(Math.random()-.5)*44,h=groundV(Math.floor(x/VS),Math.floor(z/VS));ffBase[i]=[x,Math.max(h+1,SEA+1)*VS+.4+Math.random()*2,z,Math.random()*6.283,.4+Math.random()*.8]}

/* --- frame --- */
let last=performance.now(),tm=0,uiT=0,saveT=0,dayInfo={day:1,night:0},target=null,lastArea='';
let CAMBEH=0;const camTarget=new T.Vector3(),tmp=new T.Vector3(),tmp2=new T.Vector3();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;
  const prog=updateChunks();updateCells(pl.x/TV,pl.z/TV,R*CS/TV+2);
  if(!started)$('#loadMsg').textContent=prog<.999?'Building Hollow Island… '+Math.floor(prog*100)+'%':'Hollow Island is ready.';
  if(started&&!pnOpen||started&&pnOpen){const ph0=S.time%DAYLEN;S.time+=dt;if(S.time%DAYLEN<ph0)S.day++}
  const ready=chunkReady(pl.x,pl.z);
  /* input → movement */
  let mx=0,mz=0;if(started&&!pnOpen&&!dead){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.vy,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.vx;
    const sy=Math.sin(yaw),cy=Math.cos(yaw);mx=-sy*f+cy*s;mz=-cy*f-sy*s;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}}
  if(ready&&started&&sailing&&!dead){boatTick(dt,mx,mz);if(Math.hypot(mx,mz)>.1&&fishing)fishing=null;S.food=Math.max(0,S.food-dt*foodMul(dt)*.225);S.mana=Math.min(maxMana(),S.mana+dt/3);swingT=window.__FREEZE?swingT:Math.max(0,swingT-dt);heldT=Math.max(0,heldT-dt);if(hitHeld&&swingT<=0&&!pnOpen)doHit();fishTick(dt);spawnTick(dt);nightTick();voyTick()}
  else if(ready&&started){
    if(!S.spawnFixed){let n=0;while(hit(pl.x,pl.y,pl.z)&&n++<60)pl.y++;S.spawnFixed=1;rY=pl.y}
    const jump=jumpHeld||keys.KeyR,was=onGround;inWater=blockAt(pl.x,pl.y+1.2,pl.z)===WATER;
    const run=keys.ShiftLeft||keys.ShiftRight||sprintT,spd=(inWater?5.2:run?13.5:8.4)*(S.buffs.swift?1.15:1)*(1+Math.min(50,fxOn('spd'))/100)*(swingT>0&&!run?.8:1)*(SLOWP>0?.55:1),ctl=1-Math.exp(-dt*(onGround||inWater?14:4));
    vel.x+=(mx*spd-vel.x)*ctl;vel.z+=(mz*spd-vel.z)*ctl;if(ROLLT>0){vel.x=ROLLV[0]*31;vel.z=ROLLV[1]*31}
    if(inWater){vel.y=(vel.y-14*dt)*(1-Math.min(1,dt*2.5));if(jump)vel.y=Math.min(vel.y+40*dt,6.5);else vel.y=Math.max(vel.y,-2)+(blockAt(pl.x,pl.y+2.4,pl.z)===WATER?8*dt:0)}
    else{vel.y-=52*dt;if(jump&&onGround)vel.y=15.2}vel.y=Math.max(vel.y,-80);
    const blocked=move(vel.x*dt,vel.y*dt,vel.z*dt,was||inWater);if(blocked&&inWater&&Math.hypot(mx,mz)>.2)vel.y=Math.max(vel.y,9);
    if(Math.hypot(mx,mz)>.1&&fishing){fishing=null;say('You stop fishing.')}
    if(pl.y<-20)respawn();
    /* hunger and health */
    S.food=Math.max(0,S.food-dt*foodMul(dt)*(1-Math.min(90,fxOn('hun'))/100)*.225*(run&&Math.hypot(mx,mz)>.1&&!S.buffs.swift?2:1));/* 2D 015: sprinting drains food twice as fast */
    if(S.food<=0&&Math.random()<dt*.6)hurtPlayer(1);/* 2D 001: starving */
    const nearF=fires.some(f=>Math.hypot(f.x-pl.x,f.z-pl.z)<9.4);/* 2D: 50 px */if(nearF&&S.food>0&&S.hp<maxHp()&&Math.random()<dt*.25)S.hp=Math.min(maxHp(),S.hp+1);
    /* mana as 2D has it: 028's base (+40% a mage piece), 036's Magic level and Recovery, 086's sapphire, 179's gear, 202's x1-x3 by
       Magic 25, and 273's pause: any mana spent stops the refill for 1.5 s */
    if(S.mana<MLAST-1e-6)MPAUSE=1.5;if(MPAUSE>0)MPAUSE=Math.max(0,MPAUSE-dt);
    else if(S.mana<maxMana()){const L=lv(MAG),b=.5*(1+.4*armorSet('m'));S.mana=Math.min(maxMana(),S.mana+dt*(b*(1+.01*(L-1)+(P(MAG,'recovery')?.5:0))+(worn('jr_sapphire')?.25:0))*(1+fxOn('mreg')/100)*(1+2*Math.min(1,Math.max(0,(L-1)/24))))}
    MLAST=S.mana;
    for(const k in S.buffs){S.buffs[k]-=dt;if(S.buffs[k]<=0)delete S.buffs[k]}
    swingT=window.__FREEZE?swingT:Math.max(0,swingT-dt);heldT=Math.max(0,heldT-dt);hurtT=Math.max(0,hurtT-dt);
    if(hitHeld&&swingT<=0&&!pnOpen)doHit();
    jobTick(dt);perkTick(dt);gearTick(dt);petTick(dt);capeTick(performance.now()/1000);ultTick(dt);ultHud();wispTick(dt);DCT.tick();wbTick(dt);chessTick();ibTick(dt);roomTick(dt);homeTick(dt);outlawTick(dt);meteorTick(dt);elderTick(dt);deepTick(dt);fishTick(dt);farmTick(dt);spawnTick(dt);regionSpawn(dt);shotsTick(dt);nightTick();discoverTick();lavaTick(dt);
    if(dead){deadT-=dt;if(deadT<=0){dead=false;respawn()}}
    /* nodes grow back */
    for(const n of NODES)if(n.st&&S.time>=n.re&&Math.hypot(pl.x-(n.tx+.5)*TV,pl.z-(n.ty+.5)*TV)>7.5){n.st=0;n.hp=NK[n.k].hp;nodeChanged(n)}}
  rY+=(pl.y-rY)*Math.min(1,dt*16);if(Math.abs(pl.y-rY)>4)rY=pl.y;
  flushCells();
  /* hero animation */
  const hs=Math.hypot(vel.x,vel.z)*VS;if(hs>.3&&Math.hypot(mx,mz)>.05){const tg=Math.atan2(vel.x,vel.z);let d=tg-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*12)}
  if(target&&swingT>0&&target.kind!=='water'){const tg=Math.atan2(target.x-pl.x*VS,target.z-pl.z*VS);let d=tg-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*14)}
  walk+=((onGround&&hs>.3?1:0)-walk)*Math.min(1,dt*10);phase+=dt*hs*3.4;const sw=Math.sin(phase)*.8*walk;
  hero.root.position.set(pl.x*VS,rY*VS,pl.z*VS);hero.root.rotation.y=facing;hero.legL.rotation.x=sailing?-1.4:sw;hero.legR.rotation.x=sailing?-1.4:-sw;if(sailing)hero.root.position.y=(SEA+.95)*VS;
  poseHero(dt,sw,tm);
  hero.cape.rotation.x=Math.min(1.1,hs*.13+(onGround?0:.3))+Math.sin(tm*6+phase)*.06*(.3+walk);hero.cape.rotation.z=Math.sin(phase)*.09*walk+Math.sin(tm*1.3)*.015;/* 2D: it swings side to side as you walk and stirs standing */hero.body.position.y=Math.abs(Math.sin(phase))*.05*walk+Math.sin(tm*2)*.008;
  hero.root.visible=!dead||Math.floor(tm*8)%2===0;updateHeld();
  /* camera */
  /* after a long jump (dungeons, floors, arenas, respawning, travel) the camera snaps to you instead of sweeping across the world */
  const md=camModeId();tmp.set(pl.x*VS,rY*VS+1.25,pl.z*VS);if(camTarget.distanceToSquared(tmp)>36)camTarget.copy(tmp);else camTarget.lerp(tmp,1-Math.exp(-dt*14));
  tpCover(dt);
  /* third person follows from behind (Jace, 7 Dec): as you move, the camera eases round behind you, turning by how much you're
     going sideways, so walking toward it doesn't spin it; it waits 1.2 s after you turn it yourself. It starts behind you. */
  if(md==='tp'&&started){if(!CAMBEH){CAMBEH=1;yaw=facing+Math.PI}
    const mv=Math.min(1,Math.hypot(mx,mz)),idle=performance.now()-LOOKT>1200;
    if(mv>.1&&idle&&!pnOpen){let d=(facing+Math.PI)-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const s=Math.sin(d),c=Math.cos(d);
      /* mostly sideways turns it; when nearly behind already, it settles the rest of the way */yaw+=(c>.2?d*Math.min(1,dt*3.2):s*dt*2.4)*mv}}
  else if(md!=='tp')CAMBEH=0;
  if(md==='fp'){hero.root.visible=false;camera.position.set(pl.x*VS,rY*VS+1.45,pl.z*VS);camera.rotation.set(fpPitch,yaw,0,'YXZ')}
  else{let d=camDist,p=tpPitch;if(md==='top'){d=Math.max(16,camDist*2.6);p=1.08}else if(md==='cin'){yaw+=dt*.1;d=started?9:12;p=.2}
    const dx=Math.sin(yaw)*Math.cos(p),dy=Math.sin(p),dz=Math.cos(yaw)*Math.cos(p);let dd=d;
    for(let t=.35;t<d;t+=.15){const b=blockAtW(camTarget.x+dx*t,camTarget.y+dy*t,camTarget.z+dz*t);if(b<0||SOLID[b]){dd=Math.max(.5,t-.25);break}}
    camera.position.set(camTarget.x+dx*dd,camTarget.y+dy*dd,camTarget.z+dz*dd);camera.lookAt(camTarget);if(md==='tp'&&dd<.9)hero.root.visible=false}
  if(SHAKE>0){SHAKE=Math.max(0,SHAKE-dt);camera.position.x+=(Math.random()-.5)*SHAKE*.8;camera.position.y+=(Math.random()-.5)*SHAKE*.8}
  /* target ring and label */
  target=started&&!pnOpen?findTarget():null;
  if(target&&target.kind!=='water'){ring.visible=true;ring.position.set(target.x,(target.kind==='mob'?target.ref.y:target.kind==='node'?target.ref.gy:target.kind==='npc'?target.ref.gy:target.kind==='station'?target.ref.y:target.kind==='fire'?target.ref.y:groundV(Math.floor(target.x/VS),Math.floor(target.z/VS))+1)*VS+.06,target.z);ring.scale.setScalar(target.kind==='node'&&NK[target.ref.k].sk!==FOR?1.6:1)}else ring.visible=false;
  /* world life */
  for(const n of MAP.NPC){if(!n.R)continue;const d=Math.hypot(n.wx-pl.x*VS,n.wz-pl.z*VS);n.R.root.visible=d<34;if(!n.R.root.visible)continue;
    n.R.body.position.y=Math.sin(tm*2+n.ph)*.01;if(n.mark&&n.mark.visible)n.mark.rotation.y=tm*2;n.R.head.rotation.y=d<5?clamp(Math.atan2(pl.x*VS-n.wx,pl.z*VS-n.wz)-n.R.root.rotation.y,-.8,.8):Math.sin(tm*.6+n.ph)*.3}
  const e=MAP.NPC.find(n=>n.k==='elder');const qq=curQuest(),showMark=qq&&(!S.q.acc||questProgress()[0]>=questProgress()[1]);markG.visible=!!showMark;if(e&&showMark){markG.position.set(e.wx,e.gy*VS+2.1+Math.sin(tm*3)*.1,e.wz);markG.rotation.y=tm*2}
  for(const p of plots)if(p.dirty){p.dirty=0;plotVisual(p)}
  for(let i=fires.length-1;i>=0;i--){const f=fires[i];if(!f.mesh)f.mesh=fireMesh(f);f.life-=dt;const k=clamp(f.life/10,0,1);f.flames.forEach((m,j)=>{m.scale.set(1,(.7+Math.sin(tm*12+j*2)*.3)*k+.05,1)});if(f.life<=0){scene.remove(f.mesh);fires.splice(i,1)}}
  const lits=fires.map(f=>[Math.hypot(f.x-pl.x,f.z-pl.z),f.x,f.y+1.6,f.z,.6+dayInfo.night*1.6]);for(const t of torchFlames){const x=t.position.x/VS,z=t.position.z/VS;lits.push([Math.hypot(x-pl.x,z-pl.z),x,t.position.y/VS,z,1.3])}
  lits.sort((a,b)=>a[0]-b[0]);fireLights.forEach((l,i)=>{const f=lits[i];if(f&&f[0]<60){l.position.set(f[1]*VS,f[2]*VS,f[3]*VS);l.intensity=f[4]*(.85+Math.sin(tm*13+i)*.15)}else l.intensity=0});
  boatVisual(tm);sparkle.visible=!dunFloor;
  bob.visible=!!fishing;if(fishing){bob.position.set(fishing.x,fishing.y+Math.sin(tm*4)*.04-(fishing.next-fishing.t<.5?.1:0),fishing.z)}
  if(typeof animTick==='function')animTick(dt,tm);
  fishLine.visible=!!(fishing&&heldObj&&heldObj.userData.tip&&hero.root.visible);if(fishLine.visible){const a=heldObj.userData.tip.getWorldPosition(tmp2),p=fishLine.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,bob.position.x,bob.position.y+.12,bob.position.z);p.needsUpdate=true}
  for(const n of NODES)if(n.shake>0)n.shake-=dt;
  /* sky, light, fog */
  dayInfo=updateSky();sky.position.copy(camera.position);stars.position.copy(camera.position);
  sun.position.copy(camTarget).addScaledVector(lightDir,120);sun.target.position.copy(camTarget);sun.castShadow=shadows;
  const under=blockAtW(camera.position.x,camera.position.y,camera.position.z)===WATER,far=R*CS*VS-3,dn=!!dunFloor;
  sky.visible=clouds.visible=!dn;if(dn){stars.material.opacity=0;sun.intensity=0;sun.castShadow=false;hemi.intensity=dunFloor.room?.95:.42;hemi.color.setHex(0xffe8c8);hemi.groundColor.setHex(dunFloor.room?0x806850:0x403020);fireflies.material.opacity=0}
  heroLight.intensity=dn?(dunFloor.room?.6:1.5):0;heroLight.position.set(pl.x*VS,rY*VS+2.2,pl.z*VS);
  for(const t of torchFlames){const f=t.userData.fl;f.scale.y=.8+Math.sin(tm*14+t.position.x)*.25}
  if(dn){scene.fog.color.setHex(dunFloor.D.fog);scene.fog.near=6;scene.fog.far=36}else if(under){scene.fog.color.setRGB(.1,.42,.48).multiplyScalar(.35+.65*dayInfo.day);scene.fog.near=.3;scene.fog.far=14}else{scene.fog.color.copy(cHor);scene.fog.near=far*.4;scene.fog.far=far}
  renderer.setClearColor(scene.fog.color);$('#water').classList.toggle('hidden',!under);
  const wu=waterMat.uniforms;wu.uTime.value=tm;wu.uSun.value.copy(sunDir);wu.uCam.value.copy(camera.position);wu.uFog.value.copy(scene.fog.color);wu.uSky.value.copy(cTop).lerp(cHor,.5);wu.uNear.value=scene.fog.near;wu.uFar.value=scene.fog.far;wu.uLight.value=.3+.75*dayInfo.day;wu.uDay.value=dayInfo.day;
  wind+=dt*1.2;const px=pl.x*VS,pz=pl.z*VS,bx=wind+Math.floor((px-wind)/CT)*CT,bz=Math.floor(pz/CT)*CT;clouds.children.forEach((m,i)=>m.position.set(bx+(i%3-1)*CT,CY,bz+(Math.floor(i/3)-1)*CT));
  if(dayInfo.night>.01){for(let i=0;i<FF;i++){const b=ffBase[i];if(!b||Math.abs(b[0]-px)>26||Math.abs(b[2]-pz)>26){placeFly(i,px,pz);continue}ffPos[i*3]=b[0]+Math.sin(tm*b[4]+b[3])*.8;ffPos[i*3+1]=b[1]+Math.sin(tm*b[4]*1.7+b[3]*2)*.35;ffPos[i*3+2]=b[2]+Math.cos(tm*b[4]*.8+b[3])*.8}
    ffGeo.attributes.position.needsUpdate=true;fireflies.material.opacity=dayInfo.night*(.75+.25*Math.sin(tm*3))}else fireflies.material.opacity=0;
  /* HUD */
  floatsTick(dt);msgTick(dt);
  if(started&&(uiT-=dt)<=0){uiT=.15;updateHUD();drawMini();const w=hitWord(target);$('#hitBtn').firstChild.textContent=w;
    const boss=mobs.find(m=>MOBDEF[m.type].boss&&!m.dead&&!m.sleep&&Math.hypot(m.x-pl.x,m.z-pl.z)<50);const bb=$('#bossbar');bb.classList.toggle('hidden',!boss);if(boss){$('#bossN').textContent=MOBDEF[boss.type].n;$('#bossSub').textContent=(dunFloor?dunFloor.D.n+' · ':'')+Math.max(0,Math.ceil(boss.hp))+' / '+boss.max;$('#bossHp').style.width=Math.max(0,boss.hp/boss.max*100)+'%'}
    const sb=$('#sailBtn'),sv=canBoard()||canLand();sb.classList.toggle('hidden',!sv);if(sv)sb.textContent=sailing?'LAND':'SAIL';
    const lab=targetLabel(target)||(sv&&!touch?(sailing?'Press G to go ashore':'Press G to set sail'):'');const tl=$('#tlabel');tl.textContent=lab;tl.classList.toggle('hidden',!lab);
    const {tx,ty}=tilePos(),area=regionName(tx,ty);if(area!==lastArea){lastArea=area;const ab=$('#area');ab.textContent=area;ab.classList.remove('show');void ab.offsetWidth;ab.classList.add('show')}
    if(pnOpen==='bag'&&bagDirty){bagDirty=false;renderPanel()}updateMarks()}
  if(started&&(saveT+=dt)>10){saveT=0;save()}
  if(typeof vmTick==='function')try{vmTick(dt)}catch(e){}
  renderer.render(scene,camera);if(typeof vmRender==='function')vmRender()}
function startPlaying(){started=true;$('#start').classList.add('hidden');$('#hud').classList.remove('hidden');
  document.body.classList.toggle('touch',!!touch);const tall=()=>document.body.classList.toggle('tall',innerHeight>=innerWidth);tall();addEventListener('resize',tall);
  if(touch){$('#touchUI').classList.remove('hidden');$('#hint').classList.add('hidden')}
  setMode(mode);updateLook();hudQuestDirty=true;
  if(!S.q.acc&&S.q.i===0)say('Welcome to Hollow Island! Talk to Elder Rowan, just ahead (look for the gold marker).');canvas.focus()}

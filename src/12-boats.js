/* ===== 12 boats: Captain Ida's sailboat, the outer islets (Gull Rock, Wreck Isle, Hermit's Isle) ===== */
const BOAT_PRICE=250;
const ISLES=[{id:'gull',n:'Gull Rock',x:194,y:26},{id:'wreck',n:'Wreck Isle',x:192,y:196},{id:'hermit',n:"Hermit's Isle",x:18,y:168},{id:'grotto',n:'Drowned Grotto islet',x:8,y:123}];
let sailing=false;
const waterCol=(vx,vz)=>groundV(Math.floor(vx),Math.floor(vz))<=SEA;
const boatOK=(x,z)=>waterCol(x,z)&&waterCol(x+1.2,z)&&waterCol(x-1.2,z)&&waterCol(x,z+1.2)&&waterCol(x,z-1.2)&&!!mapAt(Math.floor(x/TV))&&z>-150&&z<700;
function frontScan(want){const[fx,fz]=faceVec();for(const r of[2,3,4,5,6,7,8]){const x=pl.x+fx*r,z=pl.z+fz*r;const w=waterCol(x,z);if(want==='water'?w&&boatOK(x,z):!w&&!bldAtV(Math.floor(x),Math.floor(z)))return[x,z]}return null}
function canBoard(){return S.boat&&!sailing&&!S.dun&&!dead&&frontScan('water')}
function canLand(){return sailing&&frontScan('land')}
function toggleBoat(){if(sailing){const p=frontScan('land');if(!p)return say('Sail up to the shore to go ashore.');sailing=false;pl.x=p[0];pl.z=p[1];pl.y=groundV(Math.floor(p[0]),Math.floor(p[1]))+1;S.spawnFixed=0;vel.set(0,0,0);say('You go ashore.');return}
  if(!S.boat)return say('Captain Ida in Saltmere sells a sailboat.');const p=frontScan('water');if(!p)return say('Face open water to set sail.');
  fishing=null;sailing=true;pl.x=p[0];pl.z=p[1];pl.y=SEA+1;vel.set(0,0,0);say('You set sail! Face land and press SAIL again (or G) to go ashore.');sfx('splash')}
function boatTick(dt,mx,mz){const run=keys.ShiftLeft||keys.ShiftRight||sprintT,spd=run?24:17,ctl=1-Math.exp(-dt*2.5);
  vel.x+=(mx*spd-vel.x)*ctl;vel.z+=(mz*spd-vel.z)*ctl;const nx=pl.x+vel.x*dt,nz=pl.z+vel.z*dt;
  if(boatOK(nx,nz)){pl.x=nx;pl.z=nz}else if(boatOK(nx,pl.z)){pl.x=nx;vel.z*=.3}else if(boatOK(pl.x,nz)){pl.z=nz;vel.x*=.3}else vel.set(0,0,0);pl.y=SEA+1;onGround=true}
/* the sailboat: you sit at the stern on a bench; the mast and sail stand in front of you */
const boat=new T.Group();{const hull=0x8a5a2a,dk=0x6a4420;part(1.1,.3,2.4,hull,0,.15,0,boat);part(1.3,.25,.2,dk,0,.42,1.15,boat);part(1.3,.25,.2,dk,0,.42,-1.15,boat);part(.15,.25,2.4,dk,.6,.42,0,boat);part(.15,.25,2.4,dk,-.6,.42,0,boat);
  part(.7,.2,.5,hull,0,.15,1.4,boat);part(1,.08,.36,0xa87a48,0,.4,-.7,boat);part(.08,2.4,.08,0x6a4a2a,0,1.4,.6,boat);part(.06,.06,.9,0x6a4a2a,0,.75,.15,boat);
  const sail=part(.04,1.5,.85,0xf4ecdc,.06,1.55,.16,boat);part(.05,.28,.87,0xd9543f,.07,2.22,.16,boat);boat.userData.sail=sail}
boat.visible=false;scene.add(boat);
/* islet props: the wreck and the hermit's hut */
function wreckModel(){const g=new T.Group(),w=0x6a4a2e,d=0x4a3220;const h=new T.Group();h.rotation.z=.35;h.rotation.y=.4;g.add(h);
  part(2.2,.9,4.4,w,0,.45,0,h);part(2.3,.3,.3,d,0,.95,1.9,h);part(2.3,.3,.3,d,0,.95,-1.9,h);part(.18,2.6,.18,d,0,1.9,.3,h).rotation.z=-.5;part(1.6,.08,1.2,0xc8b8a0,.2,.95,-.8,h);
  part(.8,.6,.6,0x8a5a2a,1.6,.3,1.4,g);part(.84,.08,.64,0xc8a040,1.6,.62,1.4,g);g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
function hutModel(){const g=new T.Group();part(3,2,2.4,0xb8946a,0,1,0,g);part(3.4,.3,2.8,0x8a6a3a,0,2.15,0,g);part(2.6,.3,2.2,0x8a6a3a,0,2.45,0,g);part(1.8,.3,1.4,0x8a6a3a,0,2.75,0,g);part(.7,1.3,.08,0x5a3a20,0,.65,1.22,g);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return g}
{const W=ISLES[1],Hm=ISLES[2];addStation('wreck',W.x+.5,W.y-.5,'Shipwreck');const s=STATIONS[STATIONS.length-1];s.r=2.4;s.mesh=wreckModel();s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh);
  addStation('hut',Hm.x+.5,Hm.y-1.2,"Hermit's hut");const h=STATIONS[STATIONS.length-1];h.r=2.6;h.mesh=hutModel();h.mesh.position.set(h.x*VS,h.y*VS,h.z*VS);scene.add(h.mesh);
  for(const I of ISLES)for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const n=nodeAtTile(I.x+i,I.y+j);if(n&&I.id!=='gull'&&Math.hypot(i,j)<3){n.gone=1;NODEAT.delete(nkey(I.x+i,I.y+j))}}}
/* the shipwreck as SkillQuest has it (2D section 026): once a day, 120-199 gold, a steel bar, 10 iron arrows, and a 35% chance of an iron lantern */
function lootWreck(){if(S.wreck===S.day)return say("You've searched the wreck today. The tide brings more tomorrow.");S.wreck=S.day;
  const g=120+Math.floor(Math.random()*80);S.gold+=g;give('sbar');give('iarrow',10);const ln=Math.random()<.35;if(ln)give('lantern');
  say('Salvage! +'+g+' gold, a steel bar, 10 iron arrows'+(ln?', an iron lantern':'')+'.');sfx('buy')}
/* sparkling water around Gull Rock, where rainbow fish bite */
const nearGull=()=>Math.hypot(pl.x/TV-ISLES[0].x,pl.z/TV-ISLES[0].y)<8;
const sparkle=(()=>{const n=60,p=new Float32Array(n*3),G=ISLES[0];for(let i=0;i<n;i++){const a=Math.random()*6.28,r=4+Math.random()*9;p[i*3]=(G.x+Math.cos(a)*r)*TM;p[i*3+1]=(SEA+1)*VS;p[i*3+2]=(G.y+Math.sin(a)*r)*TM}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const s=new T.Points(g,new T.PointsMaterial({color:0xfff8c0,size:touch?5:4,sizeAttenuation:false,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));scene.add(s);return s})();
function boatVisual(tm){boat.visible=sailing;if(!sailing)return;boat.position.set(pl.x*VS+Math.sin(facing)*.7,(SEA+.75)*VS+Math.sin(tm*1.6)*.04,pl.z*VS+Math.cos(facing)*.7);boat.rotation.y=facing;boat.rotation.z=Math.sin(tm*1.3)*.04;boat.rotation.x=Math.sin(tm*1.1)*.03;
  boat.userData.sail.scale.z=1+Math.min(.3,Math.hypot(vel.x,vel.z)*.01)}

/* ===== 99 start: loading a save, the start screen, the first frame ===== */
/* start screen */
const hadSave=load();
if(S.dun){const k=S.dun.k;S.dun=null;[pl.x,pl.y,pl.z]=outsideOf(k);S.spawnFixed=0}
for(const g of S.graves||[])makeGrave(g.x,g.y,g.z,g.inv);
if(S.sail&&waterCol(pl.x,pl.z)){sailing=true;pl.y=SEA+1}
if(S.chests)for(const k in S.chests)if(+k.split(':')[0]<S.day-1)delete S.chests[k];
if(hadSave){$('#cont').classList.remove('hidden');$('#contName').textContent=S.name||'your hero';$('#newWrap').classList.add('hidden')}else{[pl.x,pl.y,pl.z]=SPAWN;$('#newChar').classList.add('hidden')}
rY=pl.y;camTarget.set(pl.x*VS,pl.y*VS,pl.z*VS);
$('#cont').addEventListener('click',()=>{audioOn();startPlaying()});
$('#newChar').addEventListener('click',()=>{$('#newWrap').classList.remove('hidden');$('#cont').classList.add('hidden');$('#newChar').classList.add('hidden')});
$('#go').addEventListener('click',()=>{audioOn();const n=($('#sName').value||'').trim().slice(0,14);if(!n){$('#sName').focus();$('#sName').placeholder='Type a name first';return}
  const look=S.look;Object.assign(S,JSON.parse(JSON.stringify(FRESH)));S.look=look;S.name=n;for(const p of plots){p.crop=null;p.stage=0;p.w=0;p.dirty=1}[pl.x,pl.y,pl.z]=SPAWN;rY=pl.y;save();startPlaying()});
function startSwatches(){$('#lookEd').innerHTML=lookEditorHTML()}
startSwatches();updateLook();
$('#sName').addEventListener('keydown',e=>{if(e.key==='Enter')$('#go').click()});
requestAnimationFrame(frame);
if(window.SQ3D_TEST)window.__sq={get yaw(){return yaw},setAxeY(v){AXEY=v},FRESH,hurtPlayer,drawBigMap,get facing(){return facing},updateLook,pose(s,tool,d){swingT=s;swingD=d||1;heldShow=tool;heldT=9},cam(d,y,p){camDist=d;yaw=y;tpPitch=p},setFishing(o){fishing=o},hero,hurtMob,dunObjs:()=>dunObjs,openChest,jobTick,stopJob,make,cook,lightFire,SMELTR,ANVILR,CRAFTR,P,pSpeed,gSpeed,gRare,fishTick,startFishing,farmPlot,plots,get JOB(){return JOB},sellPrice,blockChance,maxMana,PTREE,gather,gatherRules,pickPerk,perkPicks,NK,say,openSM,importRecord,importSummary,QUESTS,IT,WMAPS,REG,mapAt,tAt,travelTo,voyStart,voyReport,voyReady,fitUpgrade,seraHTML,routesHTML,regionSpawn,curReg,DUNS,BUOYS,tilePos,MOBDEF,spawnMob,hurtMob,S,pl,vel,NODES,NODEAT,mobs,fires,plots,STATIONS,doHit,give,take,cnt,findTarget,openPanel,closePanel,renderPanel,talkTo,lightFire,setMode,eatBest,make,cook,equip,lv,addXp,
  hit,groundV,blockAt,MAP,resetSwing(){swingT=0},TPL,enterDungeon,enterFloor,leaveDungeon,toggleBoat,canBoard,canLand,frontScan,boatOK,faceVec,groundVx:(x,z)=>groundV(x,z),get sailing(){return sailing},ISLES,jobFor,vState,vQuest,sideEvent,doJob,dunObjs,useStation,spawnMob,MOBDEF,get dunFloor(){return dunFloor},QUESTS,questProgress,camera,scene,renderer,chunks,cells,spawnTick,keys,get facing(){return facing},set facing(v){facing=v},set yaw(v){yaw=v},get target(){return target},hurtPlayer,SPAWN,save,NK,TV,VS};

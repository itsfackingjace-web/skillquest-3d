/* 60. The training dummy (2D 022/033): HIT it to practise. While Attack is under 30 each hit gives 4 Attack XP and 1 Tactics XP;
   after that it has nothing more to teach. 3D has one action button where 2D has HIT and USE, so picking it up is a PICK UP button
   that shows for a few seconds after you hit it. (2D also trains Archery and Magic on it with arrows and spells; 3D's shots home in
   on monsters, so that waits.) */
const DUMCAP=30;let DUMI=null,DUMT=0,DUMTIP=false;
{const _u=useFurn;useFurn=function(s){const data=hRoomData(),e=data&&data[s.idx];if(!e||e[0]!=='dummy')return _u.apply(this,arguments);
  swing(.4,null);sfx('hit');if(s.mesh){s.mesh.userData.wob=.3}
  if(lv(ATK)<DUMCAP){addXp(ATK,4);addXp(TAC,1);if(!DUMTIP){DUMTIP=true;say('Practice! The dummy teaches Attack up to level '+DUMCAP+'.')}}else say('You\'ve learned all a dummy can teach. Try real enemies!');
  DUMI=s.idx;DUMT=performance.now();dumChip(true)}}
let dumBtn=null;
function dumChip(on){if(!dumBtn){dumBtn=document.createElement('button');dumBtn.id='dumBtn';dumBtn.textContent='PICK UP DUMMY';dumBtn.className='sb';
  dumBtn.style.cssText='position:absolute;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:8;display:none;font-weight:800';
  dumBtn.addEventListener('click',e=>{e.stopPropagation();if(DUMI!=null)pickFurn(DUMI);DUMI=null;dumChip(false)});(document.getElementById('game')||document.body).appendChild(dumBtn)}
 dumBtn.style.display=on?'block':'none'}
setInterval(()=>{if(DUMI!=null&&(performance.now()-DUMT>4000||!HIN)){DUMI=null;dumChip(false)}
 /* the wobble */try{for(const o of HIN&&HIN.objs||[])if(o.mesh&&o.mesh.userData.wob>0){o.mesh.userData.wob-=.05;o.mesh.rotation.z=Math.sin(performance.now()/25)*.08*(o.mesh.userData.wob/.3);if(o.mesh.userData.wob<=0)o.mesh.rotation.z=0}}catch(e){}},50);

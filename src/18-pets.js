/* ===== 18 pets: SkillQuest's pets as items in a PET slot, following you, with their own abilities and the Dev Suite's pet powers =====
   2D sections 066/085 (Marlo's pets), 088/093 (wolf pets and treelings), 095/098 (squirrel and golems), 103 (pets are items),
   118 (treeling logs, Mushling, Glowcap), 187 (Dev Suite pet powers) and 242 (Dev Suite new pets). Looks: the Dev Suite's pet
   drawings where it has one, otherwise the 2D game's own drawing, read pixel by pixel, both turned into little voxel models. */
const PX=1.5/16*.7;// one 2D pixel in world units (a tile is 16 px and 1.5 m), scaled to the chibi hero, who is shorter than the 2D sprite
/* ---- the items ---- */
const PETOWN={
  ptree:{ch:.10,kin:'tree'},ptoak:{ch:.12,kin:'oak'},ptwil:{ch:.14,kin:'willow'},ptmap:{ch:.16,kin:'maple'},ptpine:{ch:.16,kin:'pine'},ptyew:{ch:.20,kin:'yew'},ptdead:{ch:.18,kin:'dead'},ptvoid:{ch:.22,kin:'dark'}};
const PETFETCH={psquir:{every:80,bring(){const r=Math.random();if(r<.03)return[['pot_heal',1]];if(r<.15)return[['$',5+Math.floor(Math.random()*21)]];if(r<.45)return[['berry',2+Math.floor(Math.random()*3)]];
    if(r<.65)return[['nuts',1+Math.floor(Math.random()*3)]];if(r<.82)return[['shroom',1+Math.floor(Math.random()*2)]];return[['cfruit',1+Math.floor(Math.random()*2)]]}},
  pgiron:{every:110,ore:'iron',bring:()=>[['iron',1+Math.floor(Math.random()*2)]]},pggold:{every:130,ore:'goldore',bring:()=>[['goldore',1+(Math.random()<.3?1:0)]]},
  pgmith:{every:150,ore:'mithore',bring:()=>[['mithore',1]]},pgadam:{every:170,ore:'adamore',bring:()=>[['adamore',1]]}};
function ownText(k){if(k==='imp')return'Fights: when something hurts you it runs at it and stabs with a poison dagger (1 damage + 1 per 25 Attack levels, poison for 4 s).';
  if(PETOWN[k])return'When you chop trees it can shake loose an extra log ('+Math.round(PETOWN[k].ch*100)+'%, twice as often on its own kind of tree).';
  if(PETFETCH[k])return'Brings you things about every '+PETFETCH[k].every+' s: '+(k==='psquir'?'berries, nuts, mushrooms, cactus fruit, a little gold or a healing potion.':nm(PETFETCH[k].ore).toLowerCase()+'.');
  if(k==='pmush')return'Heals you 1 heart every 45-65 s when you\'re hurt; otherwise brings you mushrooms now and then.';
  if(k==='pglow')return'When something hits you, 45% chance to burst into spores that slow every monster near you (once every 6 s). Glows in the dark.';return''}
/* the Dev Suite's pet powers, cleaned the way 2D section 187 does */
const PDEFR={melee:40,ranged:140,magic:120,aoe:48},PDEFC={melee:'#f8f0d0',ranged:'#c8a060',magic:'#a070f0',aoe:'#f87830'};
function petRule(k){const o=PETAB[k];if(!o)return null;const r={own:o.own===0?0:1},cl=(v,a,b,d)=>{v=Number(v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
  if(['melee','ranged','magic','aoe'].includes(o.at)){r.at=o.at;r.ag=['hurt','near','yours'].includes(o.ag)?o.ag:'hurt';r.dmg=Math.round(cl(o.dmg,1,50,2));r.gr=o.gr===0?0:1;r.cd=cl(o.cd,.3,10,1.2);r.rng=cl(o.rng,16,200,PDEFR[r.at]);r.col=o.col||PDEFC[r.at];r.fx=o.fx||{}}
  if(o.heal&&o.heal.h>0)r.heal={h:o.heal.h|0,e:cl(o.heal.e,5,600,45)};if(o.fetch&&o.fetch.k)r.fetch={k:o.fetch.k,n:Math.max(1,o.fetch.n|0),e:cl(o.fetch.e,10,3600,120)};
  if(o.ex&&o.ex.c>0)r.ex={s:o.ex.s==null?-1:o.ex.s|0,c:o.ex.c};for(const f of['xp','gold','guard'])if(o[f]>0)r[f]=+o[f];return r}
function powerText(k){const r=petRule(k);if(!r)return'';const t=[];
  if(r.at){t.push('Fights '+{hurt:'when something hurts you',near:'at monsters near you',yours:'at what you\'re fighting'}[r.ag]+': it '+{melee:'dashes in and bites',ranged:'shoots arrows',magic:'casts homing magic',aoe:'bursts, hitting everything around it'}[r.at]+' for '+r.dmg+(r.gr?'+':'')+' damage');
    const fx=Object.entries(r.fx).map(([f,[c]])=>c+'% '+f);if(fx.length)t.push('Its hits can '+fx.join(', '))}
  if(r.heal)t.push('Heals you '+r.heal.h+' heart'+(r.heal.h>1?'s':'')+' every '+r.heal.e+' s when you\'re hurt');if(r.fetch&&IT[r.fetch.k])t.push('Brings you '+r.fetch.n+' '+nm(r.fetch.k).toLowerCase()+' every '+r.fetch.e+' s');
  if(r.ex)t.push(r.ex.c+'% chance of an extra '+(r.ex.s<0?'item when you gather':SKN[r.ex.s].toLowerCase()+' item'));if(r.xp)t.push(r.xp+'% more XP');if(r.gold)t.push(r.gold+'% more gold from monsters');if(r.guard)t.push(r.guard+'% chance to stop a hit');
  return t.length?' Powers: '+t.join('. ')+'.':''}
const ownOn=k=>{const r=petRule(k);return!(r&&r.own===0)};
for(const k in PETDATA){const p=PETDATA[k],src=PETSRC[k],own=ownText(k);
  IT['pet_'+k]={n:p.n+' (pet)',v:p.rare?250:Math.floor((p.v|0)/4),eq:{slot:'pet',pet:k},
    d:(p.d?p.d.trim()+' ':p.rare?'A rare pet'+(src?' (from '+src+')':'')+'. ':'A pet from Marlo\'s Emporium. ')+'Put it in your PET slot (Equip) and it follows you everywhere.'+(own&&ownOn(k)?' '+own:'')+powerText(k)}}
/* Marlo sells the shop pets at his 2D prices */
for(const k of['cat','dog','slime','fox'])SHOPS.emporium.sell.push(['pet_'+k,PETDATA[k].v]);
const petKind=()=>{const q=S.eq.pet;return q&&IT[q]&&IT[q].eq&&IT[q].eq.pet||null};
/* a new pet goes straight into the PET slot, and the one it replaces waits in the bag (2D section 103) */
function givePet(k){const q='pet_'+k;if(!IT[q])return;const had=petKind()===k||cnt(q)>0;if(S.eq.pet)give(S.eq.pet);S.eq.pet=q;petModel(true);
  toast(had?'Another '+PETDATA[k].n.toLowerCase()+'! The one you had waits in your bag.':'A '+PETDATA[k].n.toUpperCase()+' PET! It follows you now.','#f0c040');sfx('lvl')}

/* ---- the look: each opaque pixel becomes a voxel, thicker in the middle so the pet is rounded ---- */
const PETMESH={};const PETSC=1;
function spriteMesh(fr,s){const H=fr.r.length,W=fr.r[0].length,on=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&fr.r[j][i]!=='.';
  const dist=[];for(let j=0;j<H;j++){dist[j]=[];for(let i=0;i<W;i++){if(!on(i,j)){dist[j][i]=0;continue}let d=1;while(d<4&&on(i-d,j)&&on(i+d,j)&&on(i,j-d)&&on(i,j+d))d++;dist[j][i]=d}}
  const vox=new Map(),key=(i,j,z)=>i+','+j+','+z,col={};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(!on(i,j))continue;const t=Math.min(4,dist[j][i]);for(let z=-t;z<t;z++){vox.set(key(i,j,z),fr.p[parseInt(fr.r[j][i],36)])}}
  const P=[],C=[],sc=PX/s,cx=W/2,T3=new T.Color();
  const F=[[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],.82],[-1,0,0,[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],.82],[0,-1,0,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],1.08],[0,1,0,[[0,0,1],[1,0,1],[1,0,0],[0,0,0]],.6],[0,0,1,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],.95],[0,0,-1,[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],.95]];
  for(const[k,c]of vox){const[i,j,z]=k.split(',').map(Number);T3.set(c);for(const[dx,dy,dz,q,sh]of F){if(vox.has(key(i+dx,j+dy,z+dz)))continue;
    const v=q.map(([a,b,e])=>[(i+a-cx)*sc,(H-(j+b))*sc,(z+e)*sc]);for(const ix of[0,1,2,0,2,3]){P.push(...v[ix]);C.push(T3.r*sh,T3.g*sh,T3.b*sh)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))}
function petMeshes(k){if(PETMESH[k])return PETMESH[k];const L=PETLOOK[k];if(!L)return null;const o={};for(const f in L.f)o[f]=spriteMesh(L.f[f],L.s);return PETMESH[k]=o}
const PET={k:null,root:new T.Group(),x:0,y:0,z:0,ph:0,mv:0,dash:0,fl:0,cd:0,dead:0,ft:null,ht:0,gcd:0,mt:40,glow:null};scene.add(PET.root);PET.root.visible=false;
function petModel(force){const k=petKind();if(k===PET.k&&!force)return;PET.k=k;PET.root.clear();PET.ft=null;PET.mt=40;PET.cd=0;if(!k){PET.root.visible=false;return}
  PET.R=petModel3D(k);if(PET.R){PET.R.root.scale.setScalar(PETSC);PET.root.add(PET.R.root)}else{const M=petMeshes(k);if(M)for(const f in M){const m=M[f];m.visible=f==='a';PET.root.add(m)}}
  if(k==='pglow'||(PETLOOK[k]&&PETLOOK[k].gh)){const l=new T.PointLight(k==='pglow'?0x78b0f8:0xa0ffe0,.0,4);PET.glow=l;PET.root.add(l)}else PET.glow=null;
  PET.x=pl.x-2;PET.z=pl.z-2;PET.y=pl.y;PET.root.visible=true}
/* ---- every frame: follow, animate, use its abilities ---- */
let PETHURT=null,PETYOURS=null;const petShots=[];
const petGrow=at=>at==='melee'?ATK:at==='ranged'?ARCH:MAG;
function petTick(dt){petModel();const k=PET.k;if(!k||dead){PET.root.visible=!!k&&!sailing;return}
  PET.root.visible=!sailing;if(sailing)return;
  /* follow: about two voxels behind you; too far away and it catches up at once */
  const dx=pl.x-PET.x,dz=pl.z-PET.z,d=Math.hypot(dx,dz);
  if(d>40){PET.x=pl.x-dx/d*3;PET.z=pl.z-dz/d*3;PET.y=pl.y}
  let mv=0;if(PET.dash>0){PET.dash-=dt}else if(d>3.2){const sp=Math.min(d-2.6,(d>8?16:9)*dt);PET.x+=dx/d*sp;PET.z+=dz/d*sp;mv=1;PET.fa=Math.atan2(dx,dz)}
  const gy=S.dun?pl.y:groundV(Math.floor(PET.x),Math.floor(PET.z))+1;PET.y+=((Math.abs(gy-pl.y)<6?gy:pl.y)-PET.y)*Math.min(1,dt*10);
  PET.ph+=dt*(mv?10:3);const L=PETLOOK[k],gh=L&&L.gh,bob=gh?.25+Math.sin(PET.ph*.4)*.08:mv?Math.abs(Math.sin(PET.ph))*.12:0;
  PET.root.position.set(PET.x*VS,PET.y*VS+(PET.R?(PET.R.hover!=null||PET.R.squash?0:bob*.4):bob),PET.z*VS);if(PET.fa!=null)PET.root.rotation.y=PET.R?PET.fa:PET.fa-Math.PI/2;
  if(PET.R){petAnimate(PET.R,performance.now()/1000,mv,PET.ph);if(PET.glow)PET.glow.intensity=isNight()||S.dun?.9:0}else{
  const fr=mv?(Math.floor(PET.ph/3)%2?(L&&L.f.d?'d':L&&L.f.b?'b':'a'):(L&&L.f.b?'b':'a')):(Math.floor(performance.now()/500)%2&&L&&L.f.c?'c':'a');
  for(const m of PET.root.children)if(m.isMesh)m.visible=m===PETMESH[k][fr]}
  if(PET.glow)PET.glow.intensity=isNight()||S.dun?.9:0;
  /* its own ability */
  if(ownOn(k)){const F=PETFETCH[k];if(F){if(PET.ft==null)PET.ft=F.every*.6;PET.ft-=dt;if(PET.ft<=0){PET.ft=F.every*(.8+Math.random()*.4);petBrings(F.bring())}}
    if(k==='pmush'){PET.mt-=dt;if(PET.mt<=0){if(S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+1);PET.mt=45+Math.random()*20;say('Your mushling puffs healing spores at you. +1 heart');floatText('+1 heart','#f86868')}
      else{PET.mt=110+Math.random()*40;const n=1+(Math.random()<.4?1:0);give('shroom',n);say('Your mushling brings you '+n+' mushroom'+(n>1?'s':'')+'!')}}}}
  const r=petRule(k);
  if(r&&r.heal){PET.ht+=dt;if(PET.ht>=r.heal.e){PET.ht=0;if(S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+r.heal.h);floatText('+'+r.heal.h+' HP (pet)','#5DA84A')}}}
  if(r&&r.fetch){if(PET.fe==null)PET.fe=r.fetch.e*.6;PET.fe-=dt;if(PET.fe<=0){PET.fe=r.fetch.e;if(IT[r.fetch.k])petBrings([[r.fetch.k,r.fetch.n]])}}
  /* fighting: the imp's dagger, or the Dev Suite's attack */
  PET.cd-=dt;PET.gcd-=dt;const atk=k==='imp'&&ownOn(k)?{at:'melee',ag:'hurt',dmg:1,gr:1,cd:1.2,rng:40,col:'#e04030',fx:{poison:[100,4]},imp:1}:r&&r.at?r:null;
  if(atk&&PET.cd<=0){const R=atk.rng*3/16,near=m=>m&&!m.dead&&Math.hypot(m.x-PET.x,m.z-PET.z)<(atk.ag==='near'?R+6:22);let tg=null;
    if(atk.ag==='hurt'&&PETHURT&&S.time-PETHURT.t<4&&near(PETHURT.m))tg=PETHURT.m;
    else if(atk.ag==='yours'&&PETYOURS&&S.time-PETYOURS.t<6&&near(PETYOURS.m))tg=PETYOURS.m;
    else if(atk.ag==='near'){let bd=R+6;for(const m of mobs){if(m.dead)continue;const dd=Math.hypot(m.x-PET.x,m.z-PET.z);if(dd<bd){bd=dd;tg=m}}}
    if(tg){PET.cd=atk.cd;petAttack(atk,tg,R)}}
  for(const s of petShots){const ddx=s.m.x-s.x,ddz=s.m.z-s.z,dd=Math.hypot(ddx,ddz);const st=Math.min(dd,30*dt);s.x+=ddx/(dd||1)*st;s.z+=ddz/(dd||1)*st;s.mesh.position.set(s.x*VS,(s.m.y+1)*VS,s.z*VS);
    if(dd<.8||s.m.dead){s.done=1;if(!s.m.dead)petHit(s.a,s.m)}}
  for(let i=petShots.length-1;i>=0;i--)if(petShots[i].done){scene.remove(petShots[i].mesh);petShots.splice(i,1)}}
function petDmg(a){return a.dmg+(a.gr?Math.floor(lv(petGrow(a.at))/25):0)}
function petHit(a,m){const d=petDmg(a);hurtMob(m,d,'pet');for(const f in a.fx||{}){const[c,t]=a.fx[f];if(Math.random()*100>=c)continue;
    if(f==='slow')m.slow=Math.max(m.slow||0,t);else if(f==='burn')m.burn=Math.max(m.burn||0,t);else if(f==='poison')m.psn=Math.max(m.psn||0,t);else if(f==='freeze'&&!MOBDEF[m.type].boss)m.frz=Math.max(m.frz||0,t)}}
function petAttack(a,m,R){const c=parseInt(String(a.col).slice(1),16)||0xffffff;
  if(a.at==='melee'){const dx=m.x-PET.x,dz=m.z-PET.z,d=Math.hypot(dx,dz)||1;PET.x=m.x-dx/d*1.5;PET.z=m.z-dz/d*1.5;PET.fa=Math.atan2(dx,dz);PET.dash=.35;petHit(a,m)}
  else if(a.at==='aoe'){let n=0;for(const o of mobs)if(!o.dead&&Math.hypot(o.x-PET.x,o.z-PET.z)<R){petHit(a,o);n++}const ring=new T.Mesh(new T.RingGeometry(.2,.35,24),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,side:T.DoubleSide}));
    ring.rotation.x=-Math.PI/2;ring.position.set(PET.x*VS,PET.y*VS+.1,PET.z*VS);scene.add(ring);let t=0;const grow=()=>{t+=.05;ring.scale.setScalar(1+t*R*VS*1.4);ring.material.opacity=.8-t;if(t<.8)requestAnimationFrame(grow);else scene.remove(ring)};grow()}
  else{const mesh=new T.Mesh(boxG(.16,.16,a.at==='ranged'?.4:.16),new T.MeshBasicMaterial({color:c}));scene.add(mesh);petShots.push({x:PET.x,z:PET.z,m,a,mesh})}}
function petBrings(list){const txt=[];for(const[it,n]of list){if(it==='$'){S.gold+=n;txt.push(n+' gold')}else{give(it,n);txt.push(n+' '+nm(it).toLowerCase())}}
  say('Your '+PETDATA[PET.k].n.toLowerCase()+' brings you '+txt.join(' and ')+'!');floatText('+'+txt[0],'#f8d048');sfx('buy')}
/* ---- hooks the rest of the game calls ---- */
/* when something hurts you: remember it (pets that fight back), the Glowcap's spores, a guard pet stopping the hit */
function petOnHurt(src){if(src&&typeof src==='object')PETHURT={m:src,t:S.time};const k=PET.k;
  if(k==='pglow'&&ownOn(k)&&PET.gcd<=0&&Math.random()<.45){PET.gcd=6;let n=0;for(const m of mobs)if(!m.dead&&Math.hypot(m.x-pl.x,m.z-pl.z)<10.5){m.slow=Math.max(m.slow||0,3);n++}if(n)say('Your glowcap bursts into spores! '+n+' monster'+(n>1?'s are':' is')+' slowed.')}}
function petGuard(){const r=PET.k&&petRule(PET.k);if(r&&r.guard&&Math.random()*100<r.guard){floatText('Your pet blocks it!','#a0c0ff');return true}return false}
const petXp=()=>{const r=PET.k&&petRule(PET.k);return r&&r.xp||0},petGold=()=>{const r=PET.k&&petRule(PET.k);return r&&r.gold||0};
/* when you gather: treeling logs, the Dev Suite's extra loot, and finding a pet */
const TREEKIN={tree:'tree',pine:'pine',oak:'oak',willow:'willow',maple:'maple',yew:'yew',dead:'dead',void:'dark'},TREEPET={tree:'ptree',pine:'ptpine',oak:'ptoak',willow:'ptwil',maple:'ptmap',yew:'ptyew',dead:'ptdead',void:'ptvoid'};
const GOLEM={iron:'pgiron',goldore:'pggold',mithore:'pgmith',adamore:'pgadam'};
function petGather(nodeK,sk,item,got){if(!(got>0))return;const k=PET.k;
  if(k&&PETOWN[k]&&ownOn(k)&&sk===WC){const T=PETOWN[k];if(Math.random()<T.ch*(TREEKIN[nodeK]===T.kin?2:1)){give(item);floatText('+1 '+nm(item).toLowerCase(),'#7cd060');if(Math.random()<.35)say('Your '+PETDATA[k].n.toLowerCase()+' shakes loose an extra '+nm(item).toLowerCase()+'!')}}
  const r=k&&petRule(k);if(r&&r.ex&&(r.ex.s===sk||(r.ex.s<0&&[WC,MIN,FOR,FISH,FARM].includes(sk)))&&Math.random()*100<r.ex.c){give(item);floatText('+1 '+nm(item).toLowerCase()+' (pet)','#7cd060')}
  if(sk===WC&&TREEPET[nodeK]&&Math.random()<1/5000)givePet(TREEPET[nodeK]);
  if(sk===MIN&&GOLEM[item]&&Math.random()<1/2000)givePet(GOLEM[item]);
  if(sk===FOR&&item==='berry'&&Math.random()<1/1000)givePet('psquir');
  if(sk===FOR&&item==='shroom'){if(Math.random()<1/1000)givePet('pmush');else if(Math.random()<1/2500)givePet('pglow')}}
/* wolves: 1 in 1,000 of each kind gives its pet (2D section 088) */
function petOnKill(m){let k=null;if(m.type==='briarwolf')k='pbriar';else if(m.type==='vwolf')k='pvoid';
  else if(m.type==='wolf'){const r=curReg&&curReg();k=m.dun||(r&&r.id==='ironcrest')||tAt(Math.floor(m.x/TV),Math.floor(m.z/TV))===4?'psnow':'pwolf'}
  if(k&&Math.random()<1/1000)givePet(k)}
if(window.SQ3D_TEST)window.__sqp={givePet,petTick,PET,petRule,petMeshes,petOnHurt,petGather,petOnKill,powerText,ownText,setHurt:m=>{PETHURT={m,t:S.time}}};

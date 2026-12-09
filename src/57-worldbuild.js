/* 57. Dev Suite > World: build in the 3D world.
   START BUILDING closes the suite and gives you a flying camera: W A S D to fly, Space / E up, Shift / Q down, right-drag (or the
   arrow keys) to look, the wheel to fly forward and back. Left-click does the tool: put a block on the face you point at, erase a
   block, plant a tree / rock / bush / ore on that tile (or clear one), or place a sculpture or prop made in Models (R turns it).
   Middle-click or Alt-click picks the block you point at. Esc or EXIT goes back to playing; your character waits where they were.
   Stored in the overlay as DEVL.world = {b:{"x,y,z":block}, n:{"tx,ty":node kind or ''}, p:{id:{m,x,y,z,r}}}: whole-world voxel and
   tile coordinates (the islands share one coordinate space), so the same file covers every island. */
const BLOCKS=[[GRASS,'Grass'],[SOIL,'Soil'],[ROCK,'Rock'],[SAND,'Sand'],[PATH,'Path'],[SNOW,'Snow'],[WATER,'Water'],[PLANK,'Planks'],[WALL,'Wall'],[ROOF,'Roof'],[GLASS,'Glass'],[COBBLE,'Cobble'],[TIMBER,'Timber'],
 [DFLOOR,'Dungeon floor'],[DWALL,'Dungeon wall'],[TORCH,'Torch'],[DGRASS,'Dark grass'],[BSAND,'Beach sand'],[ASHB,'Ash'],[SPATH,'Stone path'],[ICEB,'Ice'],[VOIDG,'Void ground'],[LAVA,'Lava'],[TUFT,'Grass tuft'],[FL_R,'Red flower'],[FL_Y,'Yellow flower'],[FL_B,'Blue flower'],[FL_W,'White flower']];
const wGet=()=>{const W=devGet('world');return{b:W.b||{},n:W.n||{},p:W.p||{}}};
function wL(){DEVL.world=DEVL.world||{};for(const k of['b','n','p'])DEVL.world[k]=DEVL.world[k]||{};return DEVL.world}
/* ---- blocks: written into each chunk as it's built, and straight into live chunks while editing ---- */
let WBIDX=null;function wIndex(){WBIDX=new Map();const B=wGet().b;for(const k in B){const[x,y,z]=k.split(',').map(Number),ck=ckey(Math.floor(x/CS),Math.floor(z/CS));if(!WBIDX.has(ck))WBIDX.set(ck,[]);WBIDX.get(ck).push([x,y,z,B[k]])}}
{const _g=genChunk;genChunk=function(cx,cz){const c=_g.apply(this,arguments);try{if(!WBIDX)wIndex();const L=WBIDX.get(ckey(cx,cz));if(L&&c&&c.data)for(const[x,y,z,id]of L){if(y<0||y>=H)continue;c.data[(y*CS+(z-cz*CS))*CS+(x-cx*CS)]=id;if(id&&y+1>c.hi)c.hi=Math.min(H-1,y+1);if(y-1<c.lo)c.lo=Math.max(0,y-1)}}catch(e){}return c}}
function wSetBlock(x,y,z,id){if(y<0||y>=H)return false;const cx=Math.floor(x/CS),cz=Math.floor(z/CS),c=chunks.get(ckey(cx,cz));if(!c)return false;const i=(y*CS+(z-cz*CS))*CS+(x-cx*CS);if(c.data[i]===id)return false;
 c.data[i]=id;if(id&&y+1>c.hi)c.hi=Math.min(H-1,y+1);if(y-1<c.lo)c.lo=Math.max(0,y-1);
 wL().b[x+','+y+','+z]=id;WBIDX=null;const re=[c];const lx=x-cx*CS,lz=z-cz*CS;for(const[dx,dz]of[[lx===0?-1:lx===CS-1?1:0,0],[0,lz===0?-1:lz===CS-1?1:0]])if(dx||dz){const n=chunks.get(ckey(cx+dx,cz+dz));if(n)re.push(n)}
 for(const r of re)if(r.mesh)meshChunk(r);return true}
/* ---- nature: trees, rocks, ore, bushes on a tile ---- */
function wNodeRemove(n){n.gone=1;NODEAT.delete(nkey(n.tx,n.ty));nodeChanged(n)}
function wNodeAdd(k,tx,ty){if(!NK[k])return null;const old=NODEAT.get(nkey(tx,ty));if(old)wNodeRemove(old);const nd={tx,ty,k,hp:NK[k].hp,var:hash3(tx,1,ty)<.5?0:1,rot:Math.floor(hash3(tx,2,ty)*4),sc:.9+hash3(tx,3,ty)*.2,st:0,acc:0,re:0,dvw:1,id:NODES.length};
 nd.gy=nodeBase(nd);NODES.push(nd);NODEAT.set(nkey(tx,ty),nd);
 /* the drawn batch for this kind has a fixed size: grow it (it's rebuilt on the next draw) */const key=tkey(nd)+nd.var;CAP[key]=(CAP[key]||0)+64;for(const st of[0,1]){const ik=tkey(nd)+st+nd.var,im=IMS.get(ik);if(im&&im.instanceMatrix.count<CAP[key]){scene.remove(im);IMS.delete(ik)}}
 nodeChanged(nd);return nd}
function wApplyNodes(){const N=wGet().n;for(const k in N){const[tx,ty]=k.split(',').map(Number);if(N[k])wNodeAdd(N[k],tx,ty);else{const o=NODEAT.get(nkey(tx,ty));if(o)wNodeRemove(o)}}}
/* ---- props and sculptures (voxel models from 56) ---- */
const WPROP=new T.Group();scene.add(WPROP);
function wbProps(){for(const c of[...WPROP.children])WPROP.remove(c);const P=wGet().p,ms=voxModels();for(const id in P){const p=P[id];if(!p||p.del||!ms[p.m])continue;const m=voxMesh(p.m,ms[p.m]);m.position.set(p.x*VS,p.y*VS,p.z*VS);m.rotation.y=(p.r||0)*Math.PI/2;m.userData.pid=id;WPROP.add(m)}}
try{wApplyNodes();wbProps()}catch(e){console.warn('world edits',e)}
/* ================= build mode ================= */
const BLD={on:false,pos:new T.Vector3(),yaw:0,pitch:-.3,tool:'block',blk:PLANK,nk:'tree',prop:'',rot:0,look:null,hov:null,undo:[]};
const wGhost=new T.Mesh(new T.BoxGeometry(VS*1.02,VS*1.02,VS*1.02),new T.MeshBasicMaterial({color:0xffffff,wireframe:true}));wGhost.visible=false;scene.add(wGhost);
let wBar=null;
function buildStart(){closeDevSuite();if(document.pointerLockElement)document.exitPointerLock();BLD.on=true;pnOpen='build';BLD.pos.copy(camera.position);BLD.yaw=yaw+Math.PI;BLD.pitch=-.35;
 if(!wBar){wBar=document.createElement('div');wBar.id='wbar';document.body.appendChild(wBar);wBar.addEventListener('pointerdown',e=>e.stopPropagation());wBar.addEventListener('keydown',e=>e.stopPropagation())}wBar.style.display='flex';wDrawBar();
 toast('Building: WASD fly · Space/Shift up/down · right-drag to look · click to build · Esc to stop','#7A5A3A')}
function buildStop(){BLD.on=false;wGhost.visible=false;if(wBar)wBar.style.display='none';if(pnOpen==='build')pnOpen=null;devSaveL();try{wbProps()}catch(e){}}
function wDrawBar(){const ms=voxModels(),props=Object.keys(ms).filter(id=>ms[id].use==='prop');if(!BLD.prop&&props.length)BLD.prop=props[0];
 const T0=[['block','Block'],['erase','Erase'],['node','Nature'],['clear','Clear nature'],['prop','Prop'],['delprop','Remove prop']];
 wBar.innerHTML=T0.map(([k,n])=>'<button data-wb="'+k+'" class="'+(BLD.tool===k?'on':'')+'">'+n+'</button>').join('')+
  (BLD.tool==='block'?'<select data-ws="blk">'+BLOCKS.map(([id,n])=>'<option value="'+id+'"'+(id===BLD.blk?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+
  (BLD.tool==='node'?'<select data-ws="nk">'+Object.keys(NK).filter(k=>!/^(farm|plot)/.test(k)).map(k=>'<option value="'+k+'"'+(k===BLD.nk?' selected':'')+'>'+esc(NK[k].n||k)+'</option>').join('')+'</select>':'')+
  (BLD.tool==='prop'?(props.length?'<select data-ws="prop">'+props.map(id=>'<option value="'+id+'"'+(id===BLD.prop?' selected':'')+'>'+esc(ms[id].n)+'</option>').join('')+'</select><button data-wb="rot">⟳ '+BLD.rot*90+'°</button>':'<span>Make a model "Used as: Sculpture / prop" in Models first.</span>'):'')+
  '<button data-wb="undo">↶ Undo</button><span class="wpos"></span><button data-wb="exit" class="red">EXIT</button>'}
{const st=document.createElement('style');st.textContent='#wbar{position:fixed;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));z-index:30;display:none;gap:5px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:96vw;padding:6px 8px;background:rgba(28,22,16,.92);border:2px solid #000;font:600 12px var(--pf,monospace);color:#f4e6c8}'+
 '#wbar button,#wbar select{font:inherit;font-weight:700;padding:5px 9px;border:2px solid #000;background:#e8d4a8;color:#2a1a08;cursor:pointer}#wbar button.on{background:#ffd060}#wbar button.red{background:#e07060}#wbar .wpos{color:#9fe0ff;min-width:120px;text-align:center}';document.head.appendChild(st)}
/* the voxel under the mouse: step through the grid along the ray */
const wRay=new T.Raycaster(),wNdc=new T.Vector2();
function wPick(cx,cy){const r=canvas.getBoundingClientRect();wNdc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);wRay.setFromCamera(wNdc,camera);const o=wRay.ray.origin.clone().divideScalar(VS),d=wRay.ray.direction;
 let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);const sx=Math.sign(d.x),sy=Math.sign(d.y),sz=Math.sign(d.z),tdx=Math.abs(1/d.x),tdy=Math.abs(1/d.y),tdz=Math.abs(1/d.z);
 let tx=(sx>0?x+1-o.x:o.x-x)*tdx,ty=(sy>0?y+1-o.y:o.y-y)*tdy,tz=(sz>0?z+1-o.z:o.z-z)*tdz,prev=null;
 for(let i=0;i<260;i++){const b=blockAt(x,y,z);if(b>0){/* a prop in front of the block? */const ph=wRay.intersectObjects(WPROP.children,false)[0];return{x,y,z,b,prev,prop:ph&&ph.distance<Math.hypot((x+.5)*VS-wRay.ray.origin.x,(y+.5)*VS-wRay.ray.origin.y,(z+.5)*VS-wRay.ray.origin.z)?ph.object:null}}
  prev=[x,y,z];if(tx<ty&&tx<tz){x+=sx;tx+=tdx}else if(ty<tz){y+=sy;ty+=tdy}else{z+=sz;tz+=tdz}}const ph=wRay.intersectObjects(WPROP.children,false)[0];return ph?{prop:ph.object}:null}
function wAct(h,alt){if(!h)return;const t=BLD.tool;
 if(alt){if(h.b>0){BLD.blk=h.b;BLD.tool='block';wDrawBar()}return}
 if(t==='block'&&h.prev){const[x,y,z]=h.prev;const was=blockAt(x,y,z);if(wSetBlock(x,y,z,BLD.blk))BLD.undo.push(['b',x,y,z,was])}
 else if(t==='erase'&&h.b>0){if(wSetBlock(h.x,h.y,h.z,AIR))BLD.undo.push(['b',h.x,h.y,h.z,h.b])}
 else if(t==='node'||t==='clear'){const tx=Math.floor(h.x/TV),ty=Math.floor(h.z/TV),k=nkey(tx,ty),old=NODEAT.get(k);const before=old?old.k:'';if(t==='node')wNodeAdd(BLD.nk,tx,ty);else if(old)wNodeRemove(old);else return;wL().n[tx+','+ty]=t==='node'?BLD.nk:'';BLD.undo.push(['n',tx,ty,before])}
 else if(t==='prop'&&BLD.prop&&h.prev){const id='p'+Date.now().toString(36);wL().p[id]={m:BLD.prop,x:h.prev[0]+.5,y:h.prev[1],z:h.prev[2]+.5,r:BLD.rot};BLD.undo.push(['p',id]);wbProps()}
 else if(t==='delprop'&&h.prop){const id=h.prop.userData.pid,P=wL().p;const was=wGet().p[id];if((DEVB.world&&DEVB.world.p||{})[id])P[id]={del:1};else delete P[id];BLD.undo.push(['pd',id,was]);wbProps()}
 devCount();clearTimeout(wSaveT);wSaveT=setTimeout(devSaveL,800)}
let wSaveT=0;
function wUndo(){const u=BLD.undo.pop();if(!u)return;if(u[0]==='b')wSetBlock(u[1],u[2],u[3],u[4]);else if(u[0]==='n'){if(u[3])wNodeAdd(u[3],u[1],u[2]);else{const o=NODEAT.get(nkey(u[1],u[2]));if(o)wNodeRemove(o)}wL().n[u[1]+','+u[2]]=u[3]}
 else if(u[0]==='p'){delete wL().p[u[1]];wbProps()}else if(u[0]==='pd'){wL().p[u[1]]=u[2];wbProps()}devSaveL()}
/* input */
addEventListener('pointerdown',e=>{if(!BLD.on||e.target!==canvas)return;e.stopImmediatePropagation();e.preventDefault();if(e.button===2){BLD.look={x:e.clientX,y:e.clientY};return}if(e.button===1){wAct(wPick(e.clientX,e.clientY),true);return}wAct(wPick(e.clientX,e.clientY),e.altKey)},true);
addEventListener('pointermove',e=>{if(!BLD.on)return;if(BLD.look){BLD.yaw-=(e.clientX-BLD.look.x)*.005;BLD.pitch=Math.max(-1.5,Math.min(1.5,BLD.pitch-(e.clientY-BLD.look.y)*.005));BLD.look={x:e.clientX,y:e.clientY};e.stopImmediatePropagation();return}
 if(e.target===canvas){BLD.hov={x:e.clientX,y:e.clientY};e.stopImmediatePropagation()}},true);
addEventListener('pointerup',e=>{if(!BLD.on)return;if(BLD.look){BLD.look=null}if(e.target===canvas)e.stopImmediatePropagation()},true);
addEventListener('contextmenu',e=>{if(BLD.on&&e.target===canvas)e.preventDefault()},true);
addEventListener('wheel',e=>{if(!BLD.on||e.target!==canvas)return;const f=new T.Vector3(Math.sin(BLD.yaw)*Math.cos(BLD.pitch),Math.sin(BLD.pitch),Math.cos(BLD.yaw)*Math.cos(BLD.pitch)).multiplyScalar(-Math.sign(e.deltaY)*1.2);BLD.pos.add(f);e.preventDefault()},{capture:true,passive:false});
addEventListener('keydown',e=>{if(!BLD.on)return;if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key==='Escape'){buildStop();e.stopImmediatePropagation();e.preventDefault();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){wUndo();e.preventDefault();e.stopImmediatePropagation();return}if(e.code==='KeyR'&&!e.repeat){BLD.rot=(BLD.rot+1)%4;wDrawBar();e.stopImmediatePropagation()}},true);
document.addEventListener('click',e=>{if(!wBar||!wBar.contains(e.target))return;const b=e.target.closest('[data-wb]');if(!b)return;const t=b.dataset.wb;
 if(t==='exit')buildStop();else if(t==='undo')wUndo();else if(t==='rot'){BLD.rot=(BLD.rot+1)%4;wDrawBar()}else{BLD.tool=t;wDrawBar()}});
document.addEventListener('change',e=>{if(!wBar||!wBar.contains(e.target))return;const s=e.target.dataset.ws;if(s==='blk')BLD.blk=+e.target.value;else if(s==='nk')BLD.nk=e.target.value;else if(s==='prop')BLD.prop=e.target.value;e.target.blur()});
/* each frame (after the game's camera): fly, aim the camera, show where the click lands */
function buildTick(dt){if(!BLD.on)return;if(pnOpen!=='build'){buildStop();return}const k=keys,sp=(k.ShiftLeft&&(k.KeyW||k.KeyA||k.KeyS||k.KeyD)&&!k.Space?1:1)*14*VS*dt;
 if(k.ArrowLeft)BLD.yaw+=dt*1.8;if(k.ArrowRight)BLD.yaw-=dt*1.8;if(k.ArrowUp)BLD.pitch=Math.min(1.5,BLD.pitch+dt*1.4);if(k.ArrowDown)BLD.pitch=Math.max(-1.5,BLD.pitch-dt*1.4);
 const fw=new T.Vector3(-Math.sin(BLD.yaw),0,-Math.cos(BLD.yaw)),rt=new T.Vector3(Math.cos(BLD.yaw),0,-Math.sin(BLD.yaw));
 const f=(k.KeyW?1:0)-(k.KeyS?1:0),s=(k.KeyD?1:0)-(k.KeyA?1:0),u=(k.Space||k.KeyE?1:0)-(k.ShiftLeft||k.ShiftRight||k.KeyQ?1:0);BLD.pos.addScaledVector(fw,f*sp*1.6).addScaledVector(rt,s*sp*1.6);BLD.pos.y+=u*sp*1.4;
 camera.position.copy(BLD.pos);camera.rotation.set(BLD.pitch,BLD.yaw,0,'YXZ');hero.root.visible=true;
 const H=BLD.hov?wPick(BLD.hov.x,BLD.hov.y):null,t=BLD.tool;let c=null;if(H){if((t==='block'||t==='prop')&&H.prev)c=H.prev;else if((t==='erase')&&H.b>0)c=[H.x,H.y,H.z];else if((t==='node'||t==='clear')&&H.b>0)c=[Math.floor(H.x/TV)*TV+1,H.y+1,Math.floor(H.z/TV)*TV+1]}
 wGhost.visible=!!c&&t!=='delprop';if(c){wGhost.position.set((c[0]+.5)*VS,(c[1]+.5)*VS,(c[2]+.5)*VS);const sc=t==='node'||t==='clear'?TV:1;wGhost.scale.set(sc,t==='node'||t==='clear'?.3:1,sc);wGhost.material.color.set(t==='erase'||t==='clear'?0xff6050:0xffffff)}
 const wp=wBar&&wBar.querySelector('.wpos');if(wp&&H&&H.x!=null)wp.textContent=(curMap()?curMap().n+' · ':'')+H.x+', '+H.y+', '+H.z}
{const _v=vmTick;vmTick=function(dt){_v.apply(this,arguments);try{buildTick(dt)}catch(e){if(!buildTick.e){buildTick.e=1;console.warn('build',e)}}}}
/* the suite tab */
DVTABS.push(['world','World']);
DVTABR.world=function(B){const W=wGet(),nb=Object.keys(W.b).length,nn=Object.keys(W.n).length,np=Object.keys(W.p).filter(k=>W.p[k]&&!W.p[k].del).length;
 B.innerHTML='<div class="main"><h3 style="margin-top:0">Build in the world</h3><p>Fly around the islands and change them in 3D: blocks, trees, rocks, ore and bushes, and the sculptures and props you make in Models.</p>'+
 '<p><button data-wb2="start" class="on">START BUILDING</button></p><p class="hint">Keyboard and mouse: W A S D fly · Space / E up · Shift / Q down · right-drag or arrow keys to look · wheel to move forward · click to use the tool · middle- or Alt-click picks a block · R turns a prop · Ctrl+Z undo · Esc to stop. Touch screens aren\'t supported for building yet.</p>'+
 '<p>In the world now: <b>'+nb+'</b> blocks changed · <b>'+nn+'</b> nature changes · <b>'+np+'</b> props.</p><p class="hint">Building works in the open world (Hollow and the islands), not inside dungeons or rooms. EXPORT sends it all to be baked in for everyone.</p></div>'};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wb2]');if(b&&b.dataset.wb2==='start'){if(S.dun){toast('Leave the dungeon first.','#c83020');return}buildStart()}});
if(window.SQ3D_TEST)window.__sqwb3={BLD,wPick,wSetBlock,wNodeAdd,buildStart,buildStop,wGet,wbProps};

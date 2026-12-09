/* 56. Voxel models (Dev Suite > Models, and the patrons' Art Room in 58).
   A model: {n name, use 'prop'|'held'|'pet'|'mob', tgt (item key / pet kind / monster type), w,h,d grid size (4-48),
   s voxel size in game units, pal [16 hex colours], v (w*h*d characters: '.' empty, else an index into pal in VCH), rev}.
   Index of a voxel: ((y*d)+z)*w+x. The model's origin is the bottom centre of its grid: a held item's grip, the ground under
   a pet, monster or sculpture.
   In the game: a 'held' model replaces the look of that item in your hand (third and first person), a 'pet' model replaces
   that pet's model and a 'mob' model that monster's; their original parts stay (hidden), so the animations still run and the
   new model moves and turns with them. 'prop' models are sculptures and props placed with the World builder (57). */
const VCH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const VPAL0=['#e8d8b8','#8a5a2a','#5a3a1a','#c8c8d0','#7a7a88','#3a3a44','#d84a3a','#f0a030','#f8e060','#58b048','#2a7a3a','#58a8e8','#2a4a98','#a868d8','#f8f8f8','#1a1a1a'];
function voxNew(n,use){return{n:n||'New model',use:use||'prop',tgt:'',w:16,h:16,d:16,s:use==='held'?.05:use==='prop'?.25:.07,pal:VPAL0.slice(),v:'.'.repeat(16*16*16),rev:1}}
const vIdx=(M,x,y,z)=>((y*M.d)+z)*M.w+x;
function vAt(M,x,y,z){if(x<0||y<0||z<0||x>=M.w||y>=M.h||z>=M.d)return-1;const c=M.v[vIdx(M,x,y,z)];return c==='.'?-1:VCH.indexOf(c)}
function vSet(M,x,y,z,c){if(x<0||y<0||z<0||x>=M.w||y>=M.h||z>=M.d)return false;const i=vIdx(M,x,y,z),ch=c<0?'.':VCH[c];if(M.v[i]===ch)return false;M.v=M.v.slice(0,i)+ch+M.v.slice(i+1);return true}
function vResize(M,w,h,d){const o={w:M.w,h:M.h,d:M.d,v:M.v};let v='';for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){const ox=x-Math.floor((w-o.w)/2),oz=z-Math.floor((d-o.d)/2);v+=(ox>=0&&oz>=0&&y<o.h&&ox<o.w&&oz<o.d)?o.v[((y*o.d)+oz)*o.w+ox]:'.'}M.w=w;M.h=h;M.d=d;M.v=v}
/* the mesh: only faces that touch air, each voxel coloured from the palette */
const VFACES=[[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],[-1,0,0,[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]],[0,1,0,[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[0,0,1,[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]],[0,0,-1,[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]]];
function voxGeo(M,unit){const s=unit==null?M.s:unit,P=[],N=[],C=[],cols=M.pal.map(h=>new T.Color(h)),ox=M.w/2,oz=M.d/2;
 for(let y=0;y<M.h;y++)for(let z=0;z<M.d;z++)for(let x=0;x<M.w;x++){const c=vAt(M,x,y,z);if(c<0)continue;const col=cols[c]||cols[0];
  for(const[nx,ny,nz,q]of VFACES){if(vAt(M,x+nx,y+ny,z+nz)>=0)continue;const v=q.map(([a,b,e])=>[(x+a-ox)*s,(y+b)*s,(z+e-oz)*s]);for(const k of[0,1,2,0,2,3]){P.push(...v[k]);N.push(nx,ny,nz);C.push(col.r,col.g,col.b)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g}
const VMAT=new T.MeshLambertMaterial({vertexColors:true});const VGC={};
function voxMesh(id,M){const key=id+'@'+(M.rev||0)+'@'+M.s;let g=VGC[id];if(!g||g.key!==key){if(g)g.geo.dispose();g=VGC[id]={key,geo:voxGeo(M)}}const m=new T.Mesh(g.geo,VMAT);m.castShadow=true;m.receiveShadow=true;m.userData.vox=id;return m}
/* models in play: baked + this device's (developers), without deleted ones */
function voxModels(){const all=devGet('models'),out={};for(const id in all){const M=all[id];if(M&&!M.del&&M.v)out[id]=M}return out}
function voxFor(use,tgt){if(!tgt)return null;const all=voxModels();for(const id in all)if(all[id].use===use&&all[id].tgt===tgt)return[id,all[id]];return null}
/* held items: the item in that hand */
const vHeldKey=kind=>{const e=S.eq||{},m={axe:e.axe,pick:e.pick,sword:e.main,sledge:e.main,bow:e.off,wand:e.off,dagger:e.off,rod:e.rod,hoe:'eq_hoe',can:'eq_can'}[kind];return m?baseOf(m):''};
{const _u=updateHeld;updateHeld=function(){_u.apply(this,arguments);try{if(!heldObj)return;const f=voxFor('held',vHeldKey(heldObj.userData.kind)),want=f?f[0]+'@'+(f[1].rev||0):'';if((heldObj.userData.vmk||'')===want)return;
  heldObj.userData.vmk=want;for(const c of heldObj.children)if(!c.userData.vox&&c!==heldObj.userData.tip)c.visible=!f;for(const c of[...heldObj.children])if(c.userData.vox)heldObj.remove(c);if(f)heldObj.add(voxMesh(f[0],f[1]))}catch(e){}}}
/* pets and monsters */
{const _p=petModel3D;petModel3D=function(k){const R=_p.apply(this,arguments);try{if(!R)return R;const f=voxFor('pet',k),want=f?f[0]+'@'+(f[1].rev||0):'';if((R.vmk||'')!==want){R.vmk=want;for(const c of[...R.root.children])if(c.userData.vox)R.root.remove(c);for(const c of R.root.children)c.visible=!f;if(f)R.root.add(voxMesh(f[0],f[1]))}}catch(e){}return R}}
{const _m=makeMonster;makeMonster=function(type){const R=_m.apply(this,arguments);try{const f=voxFor('mob',type);if(f&&R&&R.root){for(const c of R.root.children)c.visible=false;R.root.add(voxMesh(f[0],f[1]))}}catch(e){}return R}}
/* after an edit: refresh what's in play */
function voxRefresh(){try{heldKey='';updateHeld()}catch(e){}try{if(typeof PET!=='undefined')petModel(true)}catch(e){}
 try{for(const m of mobs){const f=voxFor('mob',m.type);if(!m.R||!m.R.root)continue;for(const c of[...m.R.root.children])if(c.userData.vox)m.R.root.remove(c);for(const c of m.R.root.children)c.visible=!f;if(f)m.R.root.add(voxMesh(f[0],f[1]))}}catch(e){}
 try{if(typeof wbProps==='function')wbProps()}catch(e){}}
/* ================= the editor (shared with the Art Room) ================= */
function voxEditor(host,M,opt){opt=opt||{};const E={M,tool:'add',col:1,mir:false,undo:[],redo:[],yaw:.7,pitch:.55,dist:0,alive:true,hover:null};
 host.innerHTML='<div class="vxbar"></div><div class="vxview"><canvas></canvas><div class="vxhelp">Click to '+'build · drag to turn · wheel or ± to zoom · right-click erases · Alt-click picks a colour · Ctrl+Z / Ctrl+Y</div></div><div class="vxpal"></div>';
 const cv=host.querySelector('canvas'),view=host.querySelector('.vxview'),R3=new T.WebGLRenderer({canvas:cv,antialias:true});R3.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const SC=new T.Scene();SC.background=new T.Color(0x2a3440);SC.add(new T.HemisphereLight(0xffffff,0x667788,.8));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(.6,1,.4);SC.add(dl);
 const CAM=new T.PerspectiveCamera(40,1,.1,500),G=new T.Group();SC.add(G);let mesh=null,grid=null,box=null;
 const ghost=new T.Mesh(new T.BoxGeometry(1.02,1.02,1.02),new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.8}));SC.add(ghost);
 function rebuild(){if(mesh){G.remove(mesh);mesh.geometry.dispose()}mesh=new T.Mesh(voxGeo(E.M,1),VMAT);G.add(mesh);
  if(!grid||grid.userData.k!==E.M.w+'x'+E.M.d){if(grid){SC.remove(grid);SC.remove(box)}grid=new T.GridHelper(Math.max(E.M.w,E.M.d),Math.max(E.M.w,E.M.d),0x8899aa,0x445566);grid.userData.k=E.M.w+'x'+E.M.d;SC.add(grid);
   box=new T.Box3Helper(new T.Box3(new T.Vector3(-E.M.w/2,0,-E.M.d/2),new T.Vector3(E.M.w/2,E.M.h,E.M.d/2)),0x556677);SC.add(box)}
  if(!E.dist)E.dist=Math.max(E.M.w,E.M.h,E.M.d)*2.2}
 function changed(){E.M.rev=(E.M.rev||0)+1;rebuild();if(opt.onChange)opt.onChange(E.M)}
 function push(){E.undo.push(E.M.v);if(E.undo.length>80)E.undo.shift();E.redo=[]}
 function doUndo(r){const A=r?E.redo:E.undo,B=r?E.undo:E.redo;if(!A.length)return;B.push(E.M.v);E.M.v=A.pop();changed()}
 /* tools */
 const TOOLS=[['add','✚ Build'],['erase','✖ Erase'],['paint','🖌 Paint'],['pick','💧 Pick']];
 function bar(){host.querySelector('.vxbar').innerHTML=TOOLS.map(([k,n])=>'<button data-vt="'+k+'" class="'+(E.tool===k?'on':'')+'">'+n+'</button>').join('')+'<button data-vt="mir" class="'+(E.mir?'on':'')+'">⇆ Mirror</button><button data-vt="undo">↶</button><button data-vt="redo">↷</button><button data-vt="zin">＋</button><button data-vt="zout">－</button>'+
  '<span class="vxsz">Size <input data-vs="w" value="'+E.M.w+'">×<input data-vs="h" value="'+E.M.h+'">×<input data-vs="d" value="'+E.M.d+'"></span><button data-vt="clear" class="red">Clear</button>'}
 function pal(){host.querySelector('.vxpal').innerHTML=E.M.pal.map((c,i)=>'<button data-vc="'+i+'" style="background:'+c+'" class="'+(i===E.col?'on':'')+'"></button>').join('')+'<input type="color" data-vcol value="'+E.M.pal[E.col]+'"><span class="hint">Pick a colour slot, then change it here</span>'}
 bar();pal();rebuild();
 /* picking a cell */
 const rc=new T.Raycaster(),mv=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),tmpv=new T.Vector3();
 function hit(ev){const r=cv.getBoundingClientRect();mv.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);rc.setFromCamera(mv,CAM);const ox=E.M.w/2,oz=E.M.d/2;
  const h=mesh&&rc.intersectObject(mesh)[0];if(h){const n=h.face.normal,p=h.point;const ix=Math.floor(p.x+ox-n.x*.5),iy=Math.floor(p.y-n.y*.5),iz=Math.floor(p.z+oz-n.z*.5);return{on:[ix,iy,iz],out:[ix+n.x,iy+n.y,iz+n.z]}}
  if(rc.ray.intersectPlane(plane,tmpv)){const ix=Math.floor(tmpv.x+ox),iz=Math.floor(tmpv.z+oz);if(ix>=0&&iz>=0&&ix<E.M.w&&iz<E.M.d)return{on:null,out:[ix,0,iz]}}return null}
 function act(H,tool){if(!H)return;let ch=false;const mir=c=>E.mir?[c,[E.M.w-1-c[0],c[1],c[2]]]:[c];
  if(tool==='add'&&H.out){push();for(const c of mir(H.out))ch=vSet(E.M,c[0],c[1],c[2],E.col)||ch}
  else if(tool==='erase'&&H.on){push();for(const c of mir(H.on))ch=vSet(E.M,c[0],c[1],c[2],-1)||ch}
  else if(tool==='paint'&&H.on){push();for(const c of mir(H.on))ch=vSet(E.M,c[0],c[1],c[2],E.col)||ch}
  else if(tool==='pick'&&H.on){E.col=Math.max(0,vAt(E.M,...H.on));pal();E.tool='add';bar();return}
  if(ch)changed();else E.undo.pop()}
 let drag=null;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,b:e.button,moved:false,alt:e.altKey}});
 cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(drag.moved){E.yaw-=dx*.01;E.pitch=Math.max(-.2,Math.min(1.5,E.pitch+dy*.01));drag.x=e.clientX;drag.y=e.clientY}return}
  const H=hit(e),t=E.tool;const c=t==='add'?H&&H.out:H&&H.on;ghost.visible=!!c;if(c)ghost.position.set(c[0]-E.M.w/2+.5,c[1]+.5,c[2]-E.M.d/2+.5);ghost.material.color.set(t==='erase'?0xff6050:t==='add'?0xffffff:0xffd060)});
 cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved)return;const H=hit(e);if(d.b===2)act(H,'erase');else if(d.alt||e.altKey)act(H,'pick');else act(H,E.tool)});
 cv.addEventListener('wheel',e=>{e.preventDefault();E.dist=Math.max(4,Math.min(200,E.dist*(e.deltaY>0?1.1:.9)))},{passive:false});
 host.addEventListener('click',e=>{const b=e.target.closest('[data-vt],[data-vc]');if(!b)return;if(b.dataset.vc!=null){E.col=+b.dataset.vc;pal();return}const t=b.dataset.vt;
  if(t==='undo')doUndo(false);else if(t==='redo')doUndo(true);else if(t==='mir'){E.mir=!E.mir;bar()}else if(t==='zin')E.dist=Math.max(4,E.dist*.85);else if(t==='zout')E.dist=Math.min(200,E.dist*1.18);
  else if(t==='clear'){if(confirm('Clear every block of this model?')){push();E.M.v='.'.repeat(E.M.w*E.M.h*E.M.d);changed()}}else{E.tool=t;bar()}});
 host.addEventListener('input',e=>{if(e.target.dataset.vcol!=null){E.M.pal[E.col]=e.target.value;const b=host.querySelector('[data-vc="'+E.col+'"]');if(b)b.style.background=e.target.value;changed()}});
 host.addEventListener('change',e=>{const s=e.target.dataset.vs;if(!s)return;const n=Math.max(2,Math.min(48,parseInt(e.target.value)||16));push();vResize(E.M,s==='w'?n:E.M.w,s==='h'?n:E.M.h,s==='d'?n:E.M.d);E.dist=0;changed();bar()});
 const onKey=e=>{if(!host.isConnected){removeEventListener('keydown',onKey,true);return}if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){doUndo(e.shiftKey);e.preventDefault()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){doUndo(true);e.preventDefault()}else if(/^[1-4]$/.test(e.key)){E.tool=TOOLS[+e.key-1][0];bar()}};
 addEventListener('keydown',onKey,true);
 function loop(){if(!E.alive||!host.isConnected){E.alive=false;R3.dispose();return}requestAnimationFrame(loop);const w=view.clientWidth,h=view.clientHeight;if(w&&h&&(cv.width!==Math.round(w*R3.getPixelRatio())||cv.height!==Math.round(h*R3.getPixelRatio()))){R3.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()}
  const cy=E.M.h/2;CAM.position.set(Math.sin(E.yaw)*Math.cos(E.pitch)*E.dist,cy+Math.sin(E.pitch)*E.dist,Math.cos(E.yaw)*Math.cos(E.pitch)*E.dist);CAM.lookAt(0,cy,0);R3.render(SC,CAM)}
 loop();E.stop=()=>{E.alive=false};E.set=m=>{E.M=m;E.undo=[];E.redo=[];E.dist=0;bar();pal();rebuild()};return E}
{const st=document.createElement('style');st.textContent=`.vxed{display:flex;flex-direction:column;height:100%}.vxbar,.vxpal{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:6px}.vxbar button,.vxpal button{padding:4px 8px}
.vxview{flex:1;position:relative;min-height:240px}.vxview canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}.vxhelp{position:absolute;left:8px;bottom:6px;font-size:11px;color:#c8d4e0;pointer-events:none;text-shadow:0 1px 0 #000}
.vxpal button{width:26px;height:26px;padding:0!important}.vxpal button.on{outline:3px solid #ffd060}.vxpal input[type=color]{width:40px;height:28px;padding:0;border:2px solid #000}#dvs3 .vxsz input,.vxsz input{width:38px!important;text-align:center;font:inherit;padding:3px;margin:0 2px}#dvs3 .vxpal input[type=color]{width:44px!important;height:28px;padding:0}`;document.head.appendChild(st)}
/* ================= Dev Suite > Models ================= */
const DVTABR=window.DVTABR||{};DVTABS.push(['models','Models']);
let dvMod=null,dvEd=null;
const USES=[['prop','Sculpture / prop'],['held','Held item'],['pet','Pet'],['mob','Monster']];
function vTargets(use){if(use==='held')return Object.keys(IT).filter(k=>{const e=IT[k]&&IT[k].eq;return e&&(['axe','pick','rod'].includes(e.slot)||['sword','bow','wand','dagger','hoe','can'].includes(e.kind))}).map(k=>[k,IT[k].n]).sort((a,b)=>a[1].localeCompare(b[1]));
 if(use==='pet')return(typeof PMODEL!=='undefined'?Object.keys(PMODEL):[]).map(k=>[k,(IT['pet_'+k]&&IT['pet_'+k].n)||k]);if(use==='mob')return Object.keys(MOBDEF).filter(k=>!/^wb_/.test(k)).map(k=>[k,MOBDEF[k].n||k]);return[]}
DVTABR.models=function(B){const all=voxModels(),ids=Object.keys(all);if(dvMod&&!all[dvMod])dvMod=null;if(!dvMod&&ids.length)dvMod=ids[0];
 B.innerHTML='<div class="side"><div style="padding:6px;display:flex;gap:4px;flex-wrap:wrap"><button data-vm="new">＋ NEW</button><button data-vm="dup"'+(dvMod?'':' disabled')+'>DUPLICATE</button><button data-vm="del" class="red"'+(dvMod?'':' disabled')+'>DELETE</button></div><div class="list">'+
  ids.map(id=>'<div data-vmid="'+esc(id)+'" class="'+(id===dvMod?'sel ':'')+((DEVL.models||{})[id]?'ed':'')+'">'+esc(all[id].n)+' <span class="hint">'+esc((USES.find(u=>u[0]===all[id].use)||['',''])[1]+(all[id].tgt?' · '+all[id].tgt:''))+'</span></div>').join('')+'</div><div class="vxprops" style="padding:8px"></div></div><div class="main" style="padding:0"><div class="vxed"></div></div>';
 const P=B.querySelector('.vxprops'),H=B.querySelector('.vxed');if(dvEd)dvEd.stop();dvEd=null;
 if(!dvMod){H.innerHTML='<p class="hint" style="padding:16px">No models yet. Press ＋ NEW to start one: sculptures and props to place in the world, or new looks for held items, pets and monsters.</p>';return}
 const M=JSON.parse(JSON.stringify(all[dvMod]));
 const tg=vTargets(M.use);P.innerHTML='<label>Name</label><input data-vp="n" value="'+esc(M.n)+'"><label>Used as</label><select data-vp="use">'+USES.map(([k,n])=>'<option value="'+k+'"'+(k===M.use?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
  (tg.length?'<label>Replaces</label><select data-vp="tgt"><option value="">(nothing yet)</option>'+tg.map(([k,n])=>'<option value="'+esc(k)+'"'+(k===M.tgt?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>':'')+
  '<label>Block size in the game</label><input data-vp="s" value="'+M.s+'"><p class="hint">'+({held:'0.05 makes 16 blocks about the length of an axe.',pet:'0.07 makes 12 blocks about the size of a dog.',mob:'0.08 makes 16 blocks about player height.',prop:'0.25 is half a world block; 0.5 is a whole one.'}[M.use]||'')+'</p>';
 for(const el of P.querySelectorAll('input,select'))el.style.cssText='width:100%;box-sizing:border-box;font:inherit;padding:4px;background:#f4e6c8;color:#2a1a08;border:2px solid #000';
 dvEd=voxEditor(H,M,{onChange:m=>{vStore(dvMod,m)}})};
let vSaveT=0;function vStore(id,M){DEVL.models=DEVL.models||{};DEVL.models[id]=JSON.parse(JSON.stringify(M));clearTimeout(vSaveT);vSaveT=setTimeout(()=>{devSaveL();voxRefresh()},350)}
document.addEventListener('click',e=>{if(!DVS||!DVS.contains(e.target))return;const t=e.target.closest('[data-vm],[data-vmid]');if(!t)return;
 if(t.dataset.vmid){dvMod=t.dataset.vmid;dvRender();return}const a=t.dataset.vm,all=voxModels();
 if(a==='new'){const id='m'+Date.now().toString(36);DEVL.models=DEVL.models||{};DEVL.models[id]=voxNew('Model '+(Object.keys(all).length+1));dvMod=id;devSaveL();dvRender()}
 else if(a==='dup'&&all[dvMod]){const id='m'+Date.now().toString(36),M=JSON.parse(JSON.stringify(all[dvMod]));M.n+=' copy';M.tgt='';DEVL.models[id]=M;dvMod=id;devSaveL();dvRender()}
 else if(a==='del'&&all[dvMod]&&confirm('Delete "'+all[dvMod].n+'"?')){DEVL.models=DEVL.models||{};if((DEVB.models||{})[dvMod])DEVL.models[dvMod]={del:1};else delete DEVL.models[dvMod];dvMod=null;devSaveL();voxRefresh();dvRender()}});
document.addEventListener('change',e=>{if(!DVS||!DVS.contains(e.target)||!e.target.dataset.vp||!dvMod)return;const f=e.target.dataset.vp,all=voxModels(),M=JSON.parse(JSON.stringify((DEVL.models||{})[dvMod]||all[dvMod]));
 if(f==='s')M.s=Math.max(.005,Math.min(4,+e.target.value||M.s));else M[f]=e.target.value;if(f==='use'){M.tgt='';if(M.use==='held'&&M.s>.2)M.s=.05;if(M.use==='prop'&&M.s<.1)M.s=.25}M.rev=(M.rev||0)+1;
 DEVL.models=DEVL.models||{};DEVL.models[dvMod]=M;devSaveL();voxRefresh();if(f==='use'||f==='n')dvRender();else if(dvEd)dvEd.M.s=M.s,dvEd.M.tgt=M.tgt});
window.DVTABR=DVTABR;
if(window.SQ3D_TEST)window.__sqvox3={voxNew,voxGeo,vSet,vAt,voxModels,voxFor,voxRefresh};

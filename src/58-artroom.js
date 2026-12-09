/* 58. The Art Room 3D (Jace, 8 Dec: "patrons need to be able to make 3D art as well").
   Open to active Patrons who aren't under 13 (2D 219's rule: badges.patron.u in the future, age band not 'c'), and developers:
   Menu > Art Room. Three kinds of piece:
   - Sculpture: a voxel sculpture (the 3D model editor from 56) for homes and, later, the gallery;
   - Model for the game: a new look for an item, pet, monster or prop, with a note for the developer;
   - Painting: pixel art (up to 64x64) that hangs framed in 3D.
   Pieces are drafts on this device (localStorage sq3d_art). SEND reaches the developer once SkillQuest 3D has accounts (Firebase).
   Dev Suite > Art inbox lists the pieces on the developer's device and approves them: a sculpture becomes a placeable item
   (sc_<id>) drawn from its model, a painting a placeable item (pt_<id>) on an easel, a model goes into Models with its use set.
   Approvals live in the Dev Suite overlay (art + models), so they're baked in for everyone with the rest. */
const ART=(()=>{try{return JSON.parse(localStorage.getItem('sq3d_art')||'null')||{pieces:{}}}catch(e){return{pieces:{}}}})();
function artSave(){try{localStorage.setItem('sq3d_art',JSON.stringify(ART))}catch(e){toast('Could not save your art on this device: '+e.message,'#c83020')}}
const artBadges=()=>{try{return(S.keep&&S.keep.fields&&S.keep.fields.badges)||{}}catch(e){return{}}};
function isPatron(){const b=artBadges(),p=b.patron;return !!(p&&+p.u>Date.now()&&b.age!=='c')}
function artAllowed(){return isDev()||isPatron()}
/* ---------------- approved art in the game ---------------- */
function artItems(){const A=devGet('art');for(const id in A){const a=A[id];if(!a||a.del)continue;const k=(a.kind==='painting'?'pt_':'sc_')+id;
 IT[k]={n:a.n||(a.kind==='painting'?'Painting':'Sculpture'),d:(a.kind==='painting'?'A painting':'A sculpture')+(a.by?' by '+a.by:'')+'. Place it in your home.',v:a.v||500}}}
try{artItems()}catch(e){}
const ARTTEX={};
function artTex(id,a){const key=id+'@'+(a.rev||0);if(ARTTEX[id]&&ARTTEX[id].key===key)return ARTTEX[id].t;const c=document.createElement('canvas');c.width=a.w;c.height=a.h;const X=c.getContext('2d');
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const ch=a.px[y*a.w+x];if(ch==='.'||ch==null)continue;X.fillStyle=a.pal[VCH.indexOf(ch)]||'#000';X.fillRect(x,y,1,1)}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;ARTTEX[id]={key,t};return t}
/* furniture looks: a painting on an easel, a sculpture from its model */
{const _hf=hfModel;hfModel=function(t){const m=/^(pt|sc)_(.+)$/.exec(t||'');if(!m)return _hf.apply(this,arguments);const A=devGet('art')[m[2]],g=new T.Group();if(!A)return _hf('chest');
  if(m[1]==='pt'){const asp=A.w/A.h,H0=.9,W0=Math.min(1.3,H0*asp),h0=W0/asp;const B=(w,h,d,c,x,y,z,rx)=>{const p=part(w,h,d,c,x,y,z,g);if(rx)p.rotation.x=rx;return p};
   B(.06,1.25,.06,0x6a4420,-.3,.62,.08,-.12);B(.06,1.25,.06,0x6a4420,.3,.62,.08,-.12);B(.06,1.2,.06,0x6a4420,0,.6,-.22,.3);B(.8,.05,.1,0x6a4420,0,.55,.02);
   const fr=new T.Group();fr.position.set(0,.55+h0/2+.04,.13);fr.rotation.x=-.12;g.add(fr);part(W0+.1,h0+.1,.05,0xd8a830,0,0,0,fr);const pic=new T.Mesh(new T.PlaneGeometry(W0,h0),new T.MeshLambertMaterial({map:artTex(m[2],A)}));pic.position.z=.03;fr.add(pic)}
  else{const ms=voxModels(),M=ms[A.model];if(M)g.add(voxMesh(A.model,M));else part(.4,.4,.4,0x888888,0,.2,0,g)}return g}}
/* placeable at home: 31's list plus art (placeable is a const there, so ask through itemInfo's PLACE button) */
{const _ii=itemInfo;itemInfo=function(q){let h=_ii.apply(this,arguments);if(/^(pt|sc)_/.test(q)&&IT[q]&&cnt(q)&&!/data-a="pl_/.test(h)){const b='<button class="sb" data-a="pl_'+q+'">Place</button>';h=h.includes('<button class="sb" data-a="dr_')?h.replace('<button class="sb" data-a="dr_',b+'<button class="sb" data-a="dr_'):h+b}return h}}
/* ---------------- the Art Room window ---------------- */
let ARW=null,arSel=null,arEd=null;
{const src=[...document.querySelectorAll('style')].find(s=>s.textContent.includes('#dvs3{'));if(src){const st=document.createElement('style');st.textContent=src.textContent.replace(/#dvs3/g,'#art3');document.head.appendChild(st)}}
function openArtRoom(){if(!artAllowed()){toast('The Art Room is for Patrons.','#c83020');return}if(!ARW){ARW=document.createElement('div');ARW.id='art3';document.body.appendChild(ARW);ARW.addEventListener('keydown',e=>e.stopPropagation());ARW.addEventListener('keyup',e=>e.stopPropagation())}
 if(document.pointerLockElement)document.exitPointerLock();ARW.style.display='block';arRender()}
function closeArtRoom(){if(ARW)ARW.style.display='none';if(arEd&&arEd.stop)arEd.stop();arEd=null}
const AKIND=[['sculpture','Sculpture'],['model','Model for the game'],['painting','Painting']];
function arNew(kind){const id='a'+Date.now().toString(36);const p={kind,n:kind==='painting'?'New painting':kind==='model'?'New model':'New sculpture',t:Date.now(),note:'',st:'draft'};
 if(kind==='painting')p.P={w:32,h:24,pal:VPAL0.slice(),px:'.'.repeat(32*24)};else{p.M=voxNew(p.n,kind==='model'?'held':'prop');if(kind==='sculpture'){p.M.s=.12}}ART.pieces[id]=p;arSel=id;artSave();arRender()}
function arRender(){const P=ART.pieces,ids=Object.keys(P).sort((a,b)=>P[b].t-P[a].t);if(arSel&&!P[arSel])arSel=null;if(!arSel&&ids.length)arSel=ids[0];if(arEd&&arEd.stop)arEd.stop();arEd=null;
 ARW.innerHTML='<div class="top"><b>ART ROOM</b><span class="hint">Make sculptures, models and paintings for SkillQuest 3D</span><span class="sp"></span><button data-ar="close">✕</button></div><div class="body"><div class="side"><div style="padding:6px;display:flex;gap:4px;flex-wrap:wrap">'+
  AKIND.map(([k,n])=>'<button data-arn="'+k+'">＋ '+n+'</button>').join('')+'</div><div class="list">'+ids.map(id=>'<div data-ari="'+id+'" class="'+(id===arSel?'sel':'')+'">'+esc(P[id].n)+' <span class="hint">'+esc((AKIND.find(k=>k[0]===P[id].kind)||['',''])[1])+(P[id].st==='ok'?' · approved':'')+'</span></div>').join('')+'</div><div class="arprops" style="padding:8px"></div></div><div class="main" style="padding:0"><div class="vxed"></div></div></div>';
 const props=ARW.querySelector('.arprops'),H=ARW.querySelector('.vxed');const p=P[arSel];
 if(!p){H.innerHTML='<p class="hint" style="padding:16px">Start a piece with one of the ＋ buttons. Your pieces are kept on this device. When SkillQuest 3D has accounts, SEND passes them to the developer, who can add them to the game with your name on them.</p>';return}
 const inp='style="width:100%;box-sizing:border-box;font:inherit;padding:4px;background:#f4e6c8;color:#2a1a08;border:2px solid #000"';
 props.innerHTML='<label>Name</label><input data-arp="n" '+inp+' value="'+esc(p.n)+'">'+(p.kind==='model'?'<label>For</label><select data-arp="use" '+inp+'>'+[['held','An item you hold'],['pet','A pet'],['mob','A monster'],['prop','A prop']].map(([k,n])=>'<option value="'+k+'"'+(p.M.use===k?' selected':'')+'>'+n+'</option>').join('')+'</select>':'')+
  '<label>Note for the developer</label><textarea data-arp="note" '+inp+' style="height:60px">'+esc(p.note||'')+'</textarea>'+
  '<p><button data-ar="send" disabled title="Comes with accounts">SEND</button> <button data-ar="del" class="red">DELETE</button></p><p class="hint">SEND works once SkillQuest 3D has accounts. Until then your piece stays here, safe on this device.</p>';
 if(p.kind==='painting')arEd=pixEditor(H,p.P,()=>{p.P.rev=(p.P.rev||0)+1;artSave()});else arEd=voxEditor(H,p.M,{onChange:()=>{artSave()}})}
document.addEventListener('click',e=>{if(!ARW||ARW.style.display==='none'||!ARW.contains(e.target))return;const b=e.target.closest('[data-ar],[data-arn],[data-ari]');if(!b)return;
 if(b.dataset.arn){arNew(b.dataset.arn);return}if(b.dataset.ari){arSel=b.dataset.ari;arRender();return}const a=b.dataset.ar;
 if(a==='close')closeArtRoom();else if(a==='del'&&arSel&&confirm('Delete "'+ART.pieces[arSel].n+'"?')){delete ART.pieces[arSel];arSel=null;artSave();arRender()}});
document.addEventListener('change',e=>{if(!ARW||!ARW.contains(e.target)||!e.target.dataset.arp||!arSel)return;const p=ART.pieces[arSel],f=e.target.dataset.arp;if(f==='use'){p.M.use=e.target.value;p.M.s=p.M.use==='held'?.05:p.M.use==='prop'?.25:.07}else p[f]=e.target.value;artSave();if(f==='n'){const L=ARW.querySelector('[data-ari="'+arSel+'"]');if(L)L.firstChild.textContent=p.n+' '}});
/* ---------------- the painting editor ---------------- */
function pixEditor(host,P,onChange){const E={tool:'pen',col:1,undo:[],redo:[],alive:true};
 host.innerHTML='<div class="vxbar"></div><div class="vxview" style="display:flex;align-items:center;justify-content:center;background:#2a3440"><canvas style="position:static;image-rendering:pixelated;touch-action:none;cursor:crosshair;background:repeating-conic-gradient(#ddd 0 25%,#bbb 0 50%) 0 0/16px 16px"></canvas></div><div class="vxpal"></div>';
 const cv=host.querySelector('canvas'),view=host.querySelector('.vxview'),X=cv.getContext('2d');
 const TOOLS=[['pen','✏ Pen'],['erase','✖ Eraser'],['fill','🪣 Fill'],['pick','💧 Pick']];
 function bar(){host.querySelector('.vxbar').innerHTML=TOOLS.map(([k,n])=>'<button data-pt="'+k+'" class="'+(E.tool===k?'on':'')+'">'+n+'</button>').join('')+'<button data-pt="undo">↶</button><button data-pt="redo">↷</button><span class="vxsz">Size <input data-ps="w" value="'+P.w+'">×<input data-ps="h" value="'+P.h+'"></span><button data-pt="clear" class="red">Clear</button>'}
 function pal(){host.querySelector('.vxpal').innerHTML=P.pal.map((c,i)=>'<button data-pc="'+i+'" style="background:'+c+'" class="'+(i===E.col?'on':'')+'"></button>').join('')+'<input type="color" data-pcol value="'+P.pal[E.col]+'">'}
 function fit(){const w=view.clientWidth-24,h=view.clientHeight-24,s=Math.max(2,Math.floor(Math.min(w/P.w,h/P.h)));cv.width=P.w;cv.height=P.h;cv.style.width=P.w*s+'px';cv.style.height=P.h*s+'px';draw()}
 function draw(){X.clearRect(0,0,P.w,P.h);for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const ch=P.px[y*P.w+x];if(ch==='.')continue;X.fillStyle=P.pal[VCH.indexOf(ch)]||'#000';X.fillRect(x,y,1,1)}}
 const at=(x,y)=>x<0||y<0||x>=P.w||y>=P.h?null:P.px[y*P.w+x];
 function set(x,y,ch){if(at(x,y)==null)return false;const i=y*P.w+x;if(P.px[i]===ch)return false;P.px=P.px.slice(0,i)+ch+P.px.slice(i+1);return true}
 function fill(x,y,ch){const from=at(x,y);if(from==null||from===ch)return false;const a=P.px.split(''),st=[[x,y]];while(st.length){const[cx,cy]=st.pop();if(cx<0||cy<0||cx>=P.w||cy>=P.h)continue;const i=cy*P.w+cx;if(a[i]!==from)continue;a[i]=ch;st.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1])}P.px=a.join('');return true}
 const cell=e=>{const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/r.width*P.w),Math.floor((e.clientY-r.top)/r.height*P.h)]};
 function apply(e,first){const[x,y]=cell(e),t=e.button===2?'erase':E.tool,ch=t==='erase'?'.':VCH[E.col];if(first){E.undo.push(P.px);if(E.undo.length>80)E.undo.shift();E.redo=[]}
  if(t==='pick'){const c=at(x,y);if(c&&c!=='.'){E.col=VCH.indexOf(c);pal()}E.tool='pen';bar();return}let ch2=false;if(t==='fill')ch2=fill(x,y,ch);else ch2=set(x,y,ch);if(ch2){draw();onChange&&onChange()}}
 let down=false;cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);down=true;apply(e,true)});cv.addEventListener('pointermove',e=>{if(down&&(E.tool==='pen'||E.tool==='erase'||e.buttons===2))apply(e,false)});cv.addEventListener('pointerup',()=>{down=false});
 host.addEventListener('click',e=>{const b=e.target.closest('[data-pt],[data-pc]');if(!b)return;if(b.dataset.pc!=null){E.col=+b.dataset.pc;pal();return}const t=b.dataset.pt;
  if(t==='undo'||t==='redo'){const A=t==='undo'?E.undo:E.redo,B=t==='undo'?E.redo:E.undo;if(A.length){B.push(P.px);P.px=A.pop();draw();onChange&&onChange()}}
  else if(t==='clear'){if(confirm('Clear the painting?')){E.undo.push(P.px);P.px='.'.repeat(P.w*P.h);draw();onChange&&onChange()}}else{E.tool=t;bar()}});
 host.addEventListener('input',e=>{if(e.target.dataset.pcol!=null){P.pal[E.col]=e.target.value;const b=host.querySelector('[data-pc="'+E.col+'"]');if(b)b.style.background=e.target.value;draw();onChange&&onChange()}});
 host.addEventListener('change',e=>{const s=e.target.dataset.ps;if(!s)return;const n=Math.max(8,Math.min(64,parseInt(e.target.value)||32)),w=s==='w'?n:P.w,h=s==='h'?n:P.h;let px='';for(let y=0;y<h;y++)for(let x=0;x<w;x++)px+=(x<P.w&&y<P.h)?P.px[y*P.w+x]:'.';E.undo.push(P.px);P.w=w;P.h=h;P.px=px;fit();bar();onChange&&onChange()});
 bar();pal();setTimeout(fit,0);const ro=new ResizeObserver(()=>{if(!host.isConnected){ro.disconnect();return}fit()});ro.observe(view);return{stop(){E.alive=false;ro.disconnect()}}}
/* ---------------- Dev Suite > Art inbox ---------------- */
DVTABS.push(['art','Art inbox']);
DVTABR.art=function(B){const P=ART.pieces,ids=Object.keys(P).sort((a,b)=>P[b].t-P[a].t),A=devGet('art');
 B.innerHTML='<div class="main"><h3 style="margin-top:0">Art inbox</h3><p class="hint">Patrons\' pieces arrive here once SkillQuest 3D has accounts. For now this lists the pieces made in the Art Room on this device, so you can try approving them. Approved art is part of your Dev Suite changes: EXPORT to bake it in for everyone.</p>'+
 (ids.length?ids.map(id=>{const p=P[id],ok=A['art_'+id]&&!A['art_'+id].del;return'<div style="border:2px solid #000;background:#2c2218;padding:8px;margin:8px 0;display:flex;gap:12px;align-items:center"><canvas data-arpv="'+id+'" width="96" height="96" style="background:#2a3440;image-rendering:pixelated"></canvas><div style="flex:1"><b>'+esc(p.n)+'</b> <span class="hint">'+esc((AKIND.find(k=>k[0]===p.kind)||['',''])[1])+(p.kind==='model'?' · for '+esc(p.M.use):'')+'</span><div class="hint">'+esc(p.note||'')+'</div>'+
  '<div style="margin-top:6px">'+(ok?'<b style="color:#9fe0ff">Approved</b> <button data-aib="undo" data-id="'+id+'">UNDO</button>':'By <input data-aiby="'+id+'" value="'+esc(S.name||'')+'" style="width:120px;font:inherit;padding:3px"> '+(p.kind!=='model'?'Price <input data-aiv="'+id+'" value="'+(p.kind==='painting'?3000:5000)+'" style="width:70px;font:inherit;padding:3px"> ':'')+'<button data-aib="ok" data-id="'+id+'" class="on">APPROVE</button>')+'</div></div></div>'}).join(''):'<p>No pieces on this device yet.</p>')+'</div>';
 for(const c of B.querySelectorAll('[data-arpv]')){const p=P[c.dataset.arpv],X=c.getContext('2d');if(p.kind==='painting'){const s=Math.min(96/p.P.w,96/p.P.h);for(let y=0;y<p.P.h;y++)for(let x=0;x<p.P.w;x++){const ch=p.P.px[y*p.P.w+x];if(ch==='.')continue;X.fillStyle=p.P.pal[VCH.indexOf(ch)];X.fillRect(x*s,y*s,Math.ceil(s),Math.ceil(s))}}
  else{/* a front view of the model */const M=p.M,s=Math.min(96/M.w,96/M.h);for(let x=0;x<M.w;x++)for(let y=0;y<M.h;y++)for(let z=0;z<M.d;z++){const ci=vAt(M,x,y,z);if(ci<0)continue;X.fillStyle=M.pal[ci];X.fillRect(x*s,(M.h-1-y)*s,Math.ceil(s),Math.ceil(s));break}}}};
document.addEventListener('click',e=>{if(!DVS||!DVS.contains(e.target))return;const b=e.target.closest('[data-aib]');if(!b)return;const id=b.dataset.id,p=ART.pieces[id];if(!p)return;const aid='art_'+id;DEVL.art=DEVL.art||{};DEVL.models=DEVL.models||{};
 if(b.dataset.aib==='undo'){if((DEVB.art||{})[aid])DEVL.art[aid]={del:1};else delete DEVL.art[aid];const mid='mart_'+id;if((DEVB.models||{})[mid])DEVL.models[mid]={del:1};else delete DEVL.models[mid];devSaveL();voxRefresh();dvRender();return}
 const by=(DVS.querySelector('[data-aiby="'+id+'"]')||{}).value||'',v=+((DVS.querySelector('[data-aiv="'+id+'"]')||{}).value||0);
 if(p.kind==='painting'){DEVL.art[aid]={kind:'painting',n:p.n,by,v:v||3000,w:p.P.w,h:p.P.h,pal:p.P.pal.slice(),px:p.P.px,rev:1,t:Date.now()}}
 else{const mid='mart_'+id,M=JSON.parse(JSON.stringify(p.M));M.n=p.n+(by?' (by '+by+')':'');if(p.kind==='sculpture')M.use='prop';DEVL.models[mid]=M;if(p.kind==='sculpture')DEVL.art[aid]={kind:'sculpture',n:p.n,by,v:v||5000,model:mid,t:Date.now()}}
 p.st='ok';artSave();devSaveL();artItems();voxRefresh();toast(p.kind==='model'?'Added to Models: set what it replaces there.':'Approved: '+(p.kind==='painting'?'pt_':'sc_')+aid+' can now be given with /give and placed at home.','#5DA84A');dvRender()});
if(window.SQ3D_TEST)window.__sqart={ART,isPatron,artAllowed,openArtRoom,arNew,artItems,hf:t=>hfModel(t)};

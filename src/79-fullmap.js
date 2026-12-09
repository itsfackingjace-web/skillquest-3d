/* 79. The full-screen map (Jace's review, 9 Dec: on a phone the map was ~280px wide and its labels overlapped). Map (menu, tab or M)
   opens it over the whole screen: drag to move, pinch or the +/− buttons to zoom (double-tap zooms in), ◎ centres on you. Names show
   only once you've zoomed in enough for them to fit; town names first, then dungeons and landmarks. Everything the old map showed is
   here: towns, dungeons, Elder Rowan, landmarks you've found, your grave, your home, the world boss and its lair, and you.
   Inside a dungeon, Map still shows the floor note in the panel (the minimap shows the floor). */
const FM3={open:false,m:null,z:2,x:0,y:0,pts:new Map(),pinch:null,lastTap:0,raf:0};
{const st=document.createElement('style');st.textContent=`
#fmap{position:fixed;inset:0;z-index:58;background:#2c6aa8;display:none;touch-action:none;user-select:none;-webkit-user-select:none}
#fmap canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#fmap .fmt{position:absolute;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));font:700 18px "Pixelify Sans",monospace;padding:8px 14px}
#fmap .fmb{position:absolute;right:max(12px,env(safe-area-inset-right));display:flex;flex-direction:column;gap:10px}
#fmap .fmb button{width:52px;height:52px;font:700 24px "Pixelify Sans",monospace;padding:0}
#fmap .fmx{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:52px;height:52px;font:700 22px "Pixelify Sans",monospace;padding:0}
#fmap .fmk{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));right:90px;font:600 12px "Pixelify Sans",monospace;padding:6px 10px;line-height:1.35}`;document.head.appendChild(st)}
const fmEl=document.createElement('div');fmEl.id='fmap';
fmEl.innerHTML='<canvas></canvas><div class="fmt g3" id="fmT"></div><button class="fmx g3" data-fm="x" aria-label="Close the map">✕</button>'+
  '<div class="fmb" style="bottom:calc(max(12px,env(safe-area-inset-bottom)) + 4px)"><button class="g3" data-fm="in" aria-label="Zoom in">+</button><button class="g3" data-fm="out" aria-label="Zoom out">−</button><button class="g3" data-fm="me" aria-label="Centre on me">◎</button></div>'+
  '<div class="fmk g3">● Elder Rowan · ■ dungeon · ▲ you · house: your home · red ring: world boss lair. Pinch or drag.</div>';
document.body.appendChild(fmEl);
const fmCv=fmEl.querySelector('canvas');
function fmFit(){const W=innerWidth,H=innerHeight,m=FM3.m;return Math.min(W/m.W,H/m.H)*.96}
function fmCentre(){const{tx,ty}=tilePos(),m=FM3.m;FM3.x=tx-m.otx;FM3.y=ty}
function openFullMap(){if(dunFloor){openPanel('map');return}const{tx}=tilePos();FM3.m=mapAt(Math.floor(tx))||WMAPS[0];FM3.open=true;fmEl.style.display='block';
  FM3.z=Math.max(fmFit()*1.6,4);fmCentre();$('#fmT').textContent=FM3.m.n||(FM3.m===WMAPS[0]?'Hollow Island':'');fmLoop()}
function closeFullMap(){FM3.open=false;fmEl.style.display='none';cancelAnimationFrame(FM3.raf)}
function fmClamp(){const m=FM3.m,lo=fmFit(),hi=Math.max(lo*14,40);FM3.z=Math.max(lo,Math.min(hi,FM3.z));FM3.x=Math.max(0,Math.min(m.W,FM3.x));FM3.y=Math.max(0,Math.min(m.H,FM3.y))}
function fmDraw(){const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(fmCv.width!==Math.round(W*dpr)){fmCv.width=Math.round(W*dpr);fmCv.height=Math.round(H*dpr)}
  const g=fmCv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#2c6aa8';g.fillRect(0,0,W,H);fmClamp();
  const m=FM3.m,z=FM3.z,ox=W/2-FM3.x*z,oy=H/2-FM3.y*z,P=(x,y)=>[ox+x*z,oy+y*z];g.drawImage(mapCanvas(m),ox,oy,m.W*z,m.H*z);
  const labs=[],lab=(t,x,y,col,pri)=>labs.push([t,x,y,col,pri]);
  const town=z>=3,small=z>=6;
  if(m===WMAPS[0]){for(const t of MAP.TOWNS)if(town)lab(t.name,...P(t.x,t.y),'#fff',2);
    for(const D of DUNS){if(D.tx>=RTX0-60||!D.n||D.yard)continue;const[x,y]=P(D.tx,D.ty);if(D.gen==='roomx'){if(z>=10&&!/^Your /.test(D.n))lab(D.n,x,y,'#f0e8d8',0);continue}g.fillStyle='#2a1a10';g.fillRect(x-5,y-5,10,10);if(small)lab(D.n,x,y,'#ffe0a0',1)}
    const e=MAP.NPC.find(n=>n.k==='elder');if(e){const[x,y]=P(e.x,e.y);g.fillStyle='#ffd040';g.strokeStyle='#5a3a00';g.lineWidth=2;g.beginPath();g.arc(x,y,6,0,7);g.fill();g.stroke();if(small)lab('Elder Rowan',x,y,'#ffe890',1)}}
  else{if(m.town&&town)lab(m.town.n,...P(m.town.x-m.otx,m.town.y),'#fff',2);for(const L of m.R.lms||[])if((S.lm||{})[L.id]&&small)lab(L.name,...P(L.x,L.y),'#ffe0a0',1);
    for(const D of DUNS)if(D.tx>=m.otx&&D.tx<m.otx+m.W&&D.n&&!D.yard&&D.gen!=='roomx'){const[x,y]=P(D.tx-m.otx,D.ty);g.fillStyle='#2a1a10';g.fillRect(x-5,y-5,10,10);if(small)lab(D.n,x,y,'#ffe0a0',1)}}
  for(const gv of S.graves||[]){if(mapAt(Math.floor(gv.x/TV))!==m)continue;const[x,y]=P(gv.x/TV-m.otx,gv.z/TV);try{graveMark(g,x,y,2)}catch(e){}lab('Your grave',x,y+18,'#ffe8e8',3)}
  const h=S.home;if(h&&mapAt(Math.floor(h.tx))===m){const[x,y]=P(h.tx-m.otx+.5,h.tz+.5);try{mmHouse(g,x,y,h.castle)}catch(e){}lab(h.castle?'Your castle':'Your house',x,y-6,'#fff4c0',3)}
  try{const B=WB.b;if(B&&wbHp(B)>0&&wbMap(B)===m){const L=wbLair(B);if(L){const[lx,ly]=P(L.x/16,L.y/16),t=performance.now()/1000;g.strokeStyle='#ff3030';g.lineWidth=3;g.beginPath();g.arc(lx,ly,12+Math.sin(t*4)*2,0,7);g.stroke();
    const p=wbPos(B,L,wbNow()),[bx,by]=P(p.x/16,p.y/16);g.fillStyle='#000a';g.beginPath();g.arc(bx,by,10,0,7);g.fill();g.font='15px sans-serif';g.textAlign='center';g.fillText(B.T.ic||'💀',bx,by+5);lab(B.T.n+"'s lair",lx,ly-10,'#ffb0a0',3)}}}catch(e){}
  /* labels: biggest priority first, skipping any that would overlap one already drawn */
  g.font='bold 13px "Pixelify Sans",monospace';g.textAlign='center';const box=[];labs.sort((a,b)=>b[4]-a[4]);
  for(const[t,x,y,col]of labs){const w=g.measureText(t).width+6,r=[x-w/2,y-24,x+w/2,y-8];if(r[2]<0||r[0]>W||r[3]<0||r[1]>H)continue;if(box.some(q=>!(r[2]<q[0]||r[0]>q[2]||r[3]<q[1]||r[1]>q[3])))continue;box.push(r);
    g.fillStyle='#000a';g.fillText(t,x+1,y-11);g.fillStyle=col;g.fillText(t,x,y-12)}
  const{tx,ty}=tilePos();if(mapAt(Math.floor(tx))===m){const[x,y]=P(tx-m.otx,ty);g.save();g.translate(x,y);g.rotate(-facing+Math.PI);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-11);g.lineTo(8,8);g.lineTo(-8,8);g.closePath();g.fill();g.stroke();g.restore()}}
function fmLoop(){if(!FM3.open)return;try{fmDraw()}catch(e){console.warn('map',e)}FM3.raf=requestAnimationFrame(fmLoop)}
/* gestures */
const fmZoomAt=(f,cx,cy)=>{const W=innerWidth,H=innerHeight,z0=FM3.z,wx=FM3.x+(cx-W/2)/z0,wy=FM3.y+(cy-H/2)/z0;FM3.z*=f;fmClamp();FM3.x=wx-(cx-W/2)/FM3.z;FM3.y=wy-(cy-H/2)/FM3.z};
fmCv.addEventListener('pointerdown',e=>{fmCv.setPointerCapture(e.pointerId);FM3.pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(FM3.pts.size===1){const t=performance.now();if(t-FM3.lastTap<300)fmZoomAt(2,e.clientX,e.clientY);FM3.lastTap=t}
  if(FM3.pts.size===2){const[a,b]=[...FM3.pts.values()];FM3.pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:FM3.z}}});
fmCv.addEventListener('pointermove',e=>{if(!FM3.pts.has(e.pointerId))return;const[px,py]=FM3.pts.get(e.pointerId);FM3.pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(FM3.pts.size===1){FM3.x-=(e.clientX-px)/FM3.z;FM3.y-=(e.clientY-py)/FM3.z}
  else if(FM3.pts.size===2&&FM3.pinch){const[a,b]=[...FM3.pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),f=FM3.pinch.z*d/FM3.pinch.d/FM3.z;fmZoomAt(f,(a[0]+b[0])/2,(a[1]+b[1])/2)}});
const fmUp=e=>{FM3.pts.delete(e.pointerId);if(FM3.pts.size<2)FM3.pinch=null};fmCv.addEventListener('pointerup',fmUp);fmCv.addEventListener('pointercancel',fmUp);
fmCv.addEventListener('wheel',e=>{e.preventDefault();fmZoomAt(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
fmEl.addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(!b)return;const a=b.dataset.fm;sfx('pick');
  if(a==='x')closeFullMap();else if(a==='in')fmZoomAt(1.6,innerWidth/2,innerHeight/2);else if(a==='out')fmZoomAt(1/1.6,innerWidth/2,innerHeight/2);else if(a==='me')fmCentre()});
window.addEventListener('keydown',e=>{if(!FM3.open)return;if(e.code==='Escape'||e.code==='KeyM'){closeFullMap();e.preventDefault();e.stopImmediatePropagation()}else if(!/^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code))e.stopImmediatePropagation();
  else{fmZoomAt(/Equal|Add/.test(e.code)?1.4:1/1.4,innerWidth/2,innerHeight/2)}},true);
/* Map, from anywhere, opens it */
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='map'&&!dunFloor){closePanel();openFullMap();return}return _rp.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqfm={openFullMap,closeFullMap,FM3};

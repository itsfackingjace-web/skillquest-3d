/* 71. Sloped ground (Jace, 8 Dec: "make the terrain stop looking like minecraft"). A test, switched in Options (localStorage sq3d_slope,
   off by default). Outdoors the ground is one surface height per column, so wherever a column sits next to one exactly one block lower,
   the corners they share drop to the lower column: the stairstep becomes a ramp. Steps of one or two blocks slope; three or more stay as banks and cliffs. Only natural
   ground with nothing built on it slopes (walls, buildings, bridges, placed blocks and dungeons don't). Grass tufts and flowers follow
   the slope, and the hero, monsters and your pet are drawn on it. Walking and collisions still use the blocks underneath. */
let SLOPE=false;try{SLOPE=localStorage.getItem('sq3d_slope2')==='1'}catch(e){}
const SLNAT=new Set([GRASS,SOIL,ROCK,SAND,PATH,SNOW,DGRASS,BSAND,ASHB,SPATH,ICEB,VOIDG]);
const slOutdoor=vx=>!(vx>=DOX-CS&&vx<RTX0*TV-200);
/* a column's surface: its height, if it's bare natural ground (else null) */
function slCol(x,z){const h=groundV(x,z),id=blockAt(x,h,z),up=blockAt(x,h+1,z);if(!SLNAT.has(id)||(SOLID[up]&&!DECO[up]))return null;return h}
/* a ground corner at (X,Z): the four columns touching it. If they're all bare ground and differ by one or two blocks, the corner
   sits at the lowest column's top, so every higher column slopes down to it there. Three or more blocks stay a cliff. */
const SLMAX=2;
function slCorner(X,Z,cache){const k=X+','+Z;if(cache&&cache.has(k))return cache.get(k);let mn=1e9,mx=-1e9,ok=true,sum=0;
  for(const[a,b]of[[X-1,Z-1],[X,Z-1],[X-1,Z],[X,Z]]){const h=slCol(a,b);if(h==null){ok=false;break}sum+=h;if(h<mn)mn=h;if(h>mx)mx=h}
  /* at the water's edge (the land is kept above the sea and the seabed below it) a beach may run down four blocks */
  const r=ok&&mx>mn&&mx-mn<=(mn<=SEA&&mx<=SEA+3?4:SLMAX)?{to:sum/4+1,lo:mn+1,hi:mx+1}:{to:null};if(cache)cache.set(k,r);return r}
/* how far below (or above) its block top a point on a column's top is drawn */
function slDrop(x,z,cache){const cx=Math.floor(x),cz=Math.floor(z),h=groundV(cx,cz),u=x-cx,v=z-cz;
  const c=(X,Z)=>{const r=slCorner(X,Z,cache);return r.to!=null?h+1-r.to:0};
  return(c(cx,cz)*(1-u)+c(cx+1,cz)*u)*(1-v)+(c(cx,cz+1)*(1-u)+c(cx+1,cz+1)*u)*v}
function slApply(c){if(!SLOPE||!c||!c.mesh||!c.mesh.geometry)return;if(!slOutdoor(c.cx*CS))return;const g=c.mesh.geometry,P=g.attributes.position,a=P.array,cache=new Map();let n=0;
  for(let i=0;i<a.length;i+=3){const x=a[i],y=a[i+1],z=a[i+2];
    if(Number.isInteger(x)&&Number.isInteger(z)&&Number.isInteger(y)){const r=slCorner(x,z,cache);if(r.to!=null&&y>=r.lo&&y<=r.hi&&y!==r.to){a[i+1]=r.to;n++}}
    else{const cx=Math.floor(x),cz=Math.floor(z),h=groundV(cx,cz);if(y>=h+1&&y<h+2.2&&slCol(cx,cz)!=null){const d=slDrop(x,z,cache);if(d){a[i+1]=y-d;n++}}}}
  /* split each sloped square along its gentler diagonal (a chamfer, not a fold) */
  const I=g.index.array;
  for(let q=0;q*6<I.length;q++){const b0=q*4,y=k=>a[(b0+k)*3+1],dA=Math.abs(y(0)-y(2)),dB=Math.abs(y(1)-y(3));if(dA===dB)continue;
    if(dA<dB){I[q*6]=b0;I[q*6+1]=b0+1;I[q*6+2]=b0+2;I[q*6+3]=b0;I[q*6+4]=b0+2;I[q*6+5]=b0+3}else{I[q*6]=b0+1;I[q*6+1]=b0+2;I[q*6+2]=b0+3;I[q*6+3]=b0+1;I[q*6+4]=b0+3;I[q*6+5]=b0}}
  g.index.needsUpdate=true;P.needsUpdate=true;g.computeVertexNormals();
  /* smooth the ground: where top surfaces meet at a corner, they share one normal and one colour (no facets, no checkerboard) */
  const N=g.attributes.normal.array,C=g.attributes.color.array,grp=new Map();
  for(let i=0;i<a.length;i+=3){if(N[i+1]<.3||!Number.isInteger(a[i])||!Number.isInteger(a[i+2]))continue;const k=a[i]+','+a[i+1]+','+a[i+2];let G=grp.get(k);if(!G)grp.set(k,G=[]);G.push(i)}
  for(const G of grp.values()){if(G.length<2)continue;let nx=0,ny=0,nz=0,r=0,gg=0,bb=0;for(const i of G){nx+=N[i];ny+=N[i+1];nz+=N[i+2];r+=C[i];gg+=C[i+1];bb+=C[i+2]}
    const l=Math.hypot(nx,ny,nz)||1,m=G.length;for(const i of G){N[i]=nx/l;N[i+1]=ny/l;N[i+2]=nz/l;C[i]=r/m;C[i+1]=gg/m;C[i+2]=bb/m}}
  g.attributes.normal.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere()}
/* block-corner shading darkens the foot of every step; on a slope there's no step, so outdoors it's softened (the slope's own lighting does the shading) */
const AOV0=AOV.slice(),AOVS=[.8,.88,.95,1];
/* the sea's colour comes from its depth, counted in whole blocks per column; with slopes on it follows the smoothed seabed instead (the
   average of the four columns around each corner), so shallows fade into deep water without squares */
function slWater(c){if(!SLOPE||!c||!c.water||!c.water.geometry||!slOutdoor(c.cx*CS))return;const g=c.water.geometry,P=g.attributes.position.array,D=g.attributes.aDepth;if(!D)return;const A=D.array,cache=new Map();
  for(let i=0,j=0;j<A.length;i+=3,j++){const X=P[i],Z=P[i+2];if(!Number.isInteger(X)||!Number.isInteger(Z))continue;const k=X+','+Z;let v=cache.get(k);
    if(v==null){let s=0;for(const[a,b]of[[X-1,Z-1],[X,Z-1],[X-1,Z],[X,Z]])s+=Math.min(groundV(a,b),SEA+1);v=Math.max(.15,SEA+1-s/4);cache.set(k,v)}A[j]=v}
  D.needsUpdate=true}
{const _mc=meshChunk;meshChunk=function(c){const soft=SLOPE&&c&&slOutdoor(c.cx*CS);if(soft)AOVS.forEach((v,i)=>AOV[i]=v);let r;try{r=_mc.apply(this,arguments)}finally{if(soft)AOV0.forEach((v,i)=>AOV[i]=v)}try{slApply(c);slWater(c)}catch(e){if(!slApply.e){slApply.e=1;console.warn('slopes',e)}}return r}}
/* how far below the block top a thing standing at (x,z) should be drawn, in voxels */
function slOff(x,z,y){if(!SLOPE||S.dun||!slOutdoor(x))return 0;const cx=Math.floor(x),cz=Math.floor(z),h=groundV(cx,cz);if(Math.abs(y-(h+1))>.15||slCol(cx,cz)==null)return 0;return slDrop(x,z)}
function slTick(){if(!SLOPE||!started)return;
  if(!sailing&&hero&&hero.root){const P0=hero.root.position;if(Math.abs(P0.y-rY*VS)<.01){const d=slOff(pl.x,pl.z,pl.y);if(d)P0.y=(rY-d)*VS}}
  for(const m of mobs){if(m.dead||!m.R||!m.R.root||m.dun)continue;const D=MOBDEF[m.type]||{};if(D.fly||D.boss)continue;const P0=m.R.root.position;if(Math.abs(P0.y-m.y*VS)>.01)continue;const d=slOff(m.x,m.z,m.y);if(d)P0.y=(m.y-d)*VS}
  try{if(PET&&PET.k&&PET.root.visible){const P0=PET.root.position;if(Math.abs(P0.y-PET.y*VS)<.01){const d=slOff(PET.x,PET.z,PET.y);if(d)P0.y=(PET.y-d)*VS}}}catch(e){}}
{const _v=vmTick;vmTick=function(dt){try{slTick()}catch(e){}return _v.apply(this,arguments)}}
function slRemesh(){for(const c of chunks.values())if(c.mesh){try{meshChunk(c)}catch(e){}}}
function slSet(on){SLOPE=!!on;try{localStorage.setItem('sq3d_slope2',SLOPE?'1':'0')}catch(e){}slRemesh()}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='opts'){const b=$('#pbody');if(b&&!b.querySelector('[data-slope]'))b.insertAdjacentHTML('afterbegin','<button class="sb wide" data-slope="1" style="margin:0 0 8px">Ground: '+(SLOPE?'SLOPED (test)':'BLOCKY')+'</button>')}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-slope]');if(!b)return;e.stopPropagation();slSet(!SLOPE);sfx('pick');renderPanel()},true);
if(window.SQ3D_TEST)window.__sqslope={slSet,slOff,slCorner,get on(){return SLOPE}};

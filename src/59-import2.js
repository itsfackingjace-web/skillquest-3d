/* 59. Import fixes from the 2D chat's audit (8 Dec, skillquest-2d/3d-audit-2026-12-08.md):
   - island bosses beaten: the export's progress.islandBosses (2D `ibk`), or progress.books in files from before 8 Dec (the same list
     under a wrong name), so players on Legend of the Isles keep their progress;
   - settings {eatp, firep, dpin, ultp}: the pinned food (EAT FIRST), the pinned campfire log, the potion pinned for the dagger's
     ultimate, and the ultimate the ULT button uses;
   - the guild: membership (`guild`), and the guild cape and sail. The guilds file (Import > the guilds file) gives each guild's design
     {c, s, p, t, e, x} (2D 201: main colour, second colour, pattern, trim, emblem, emblem colour, numbers into 201's palette, patterns
     and emblems). Members who wore it (`cosmetics.gcw`) wear it in 3D, and `gsw` flies it on the sail (2D 234). */
const GPAL=['#d83a30','#e8862a','#e8c830','#48a848','#30a0a0','#3870d8','#8048c8','#d058a0','#e8e8e8','#404048','#7a1c24','#283878','#1e5a30','#7a5030','#909098','#e8b830','#101014','#f4d8a8'];
const GEM=[[],['.XX.','XXXX','XXXX','.XX.'],['.XX.','XXXX','.XX.','.XX.'],['X..X','XXXX','.XX.','....'],['XXXX','....','XXXX','....'],['X..X','XXXX','XXXX','....'],['.XX.','XXXX','XXXX','.XX.'],
 ['X..X','X..X','X..X','X..X'],['X.X.','.X.X','X.X.','.X.X'],['.XXX','XX..','XX..','.XXX'],['....','X..X','XXXX','.XX.'],
 ['..XXXX..','.XXXXXX.','XXXXXXXX','XXXXXXXX','.XXXXXX.','...XX...','...XX...','..XXXX..'],['........','..XXX..X','.X.XXXXX','XXXXXXX.','.XXXXXXX','..XXX..X','........','........'],
 ['.XXXXXX.','XXXXXXXX','X..XX..X','X..XX..X','XXX..XXX','.XXXXXX.','..X..X..','..XXXX..']];
const GUILDS=(()=>{try{return JSON.parse(localStorage.getItem('sq3d_guilds')||'null')||{}}catch(e){return{}}})();
function guildsLoad(list){let n=0;for(const g of list||[]){if(!g||!g.id)continue;GUILDS[g.id]={name:g.name||'',tag:g.tag||'',col:g.col|0,cape:g.cape&&typeof g.cape==='object'?g.cape:null};n++}
 try{localStorage.setItem('sq3d_guilds',JSON.stringify(GUILDS))}catch(e){}try{updateLook()}catch(e){}return n}
const gI=(v,n,d)=>Math.max(0,Math.min(n-1,(v==null?d:v)|0));
/* the design, as 2D 201's design(): an old guild without one uses its colour */
function guildDesign(){const g=S.guild&&GUILDS[S.guild.id];if(!g)return null;const d=g.cape||{};
 return{c:GPAL[gI(d.c!=null?d.c:g.col,GPAL.length,0)],s:GPAL[gI(d.s,GPAL.length,15)],p:gI(d.p,5,0),t:!!d.t,e:gI(d.e,GEM.length,0),x:GPAL[gI(d.x,GPAL.length,8)],name:g.name}}
{const _ir=importRecord;importRecord=function(r){const out=_ir.apply(this,arguments);try{
  const pr=r.progress||{},ib=Array.isArray(pr.islandBosses)?pr.islandBosses:Array.isArray(pr.books)?pr.books:[];S.ibk=[...new Set(ib.filter(k=>typeof k==='string'&&IB[k]))];
  const st=r.settings||{};if(typeof st.eatp==='string'&&st.eatp)S.eatp=st.eatp;if(typeof st.firep==='string'&&st.firep)S.firep=st.firep;
  if(typeof st.dpin==='string'&&st.dpin){S.dagu={pin:st.dpin};try{DAGU.pin=st.dpin}catch(e){}}if(typeof st.ultp==='string'&&st.ultp)S.ultp=st.ultp;
  const g=r.guild;S.guild=g&&g.id?{id:String(g.id),rank:g.rank||'m'}:null;const c=r.cosmetics||{};S.cos=S.cos||cos();S.cos.gcw=c.gcw?1:0;S.gsw=c.gsw?1:0;
  try{questCheck()}catch(e){}}catch(e){console.warn('import extras',e)}return out}}
/* the guild cape: 2D 201's patterns on 3D's cape rows (seen from behind: halves, centre stripe, bands, quarters), trim at the hem and
   sides in the second colour, the emblem on the back */
{const _cl=cosLook;cosLook=function(){const L=_cl.apply(this,arguments);try{const C=cos();if(C.gcw&&!(C.fcw&&C.fire)&&guildDesign())L.cape='guild'}catch(e){}return L}}
{const _bc=buildCape;buildCape=function(R,cape){if(cape!=='guild')return _bc.apply(this,arguments);R.cape.clear();FIRECAPE=null;const D=guildDesign();if(!D)return;R.cape.position.z=-.19;
  const rows=6,cols=8;for(let i=0;i<rows;i++){const w=.5+i*.03,y=-.06-i*.12,cw=(w-.08)/cols;
   for(let j=0;j<cols;j++){const u=(j+.5)/cols;let col=D.c;if(D.p===1)col=u<.5?D.c:D.s;else if(D.p===2)col=Math.abs(u-.5)<.13?D.s:D.c;else if(D.p===3)col=i%2?D.s:D.c;else if(D.p===4)col=(u<.5)!==(i>=3)?D.s:D.c;
    if(D.t&&i===rows-1)col=D.s;part(cw+.002,.125,.05,hexN(col),-w/2+.04+cw*(j+.5),y,0,R.cape)}
   const edge=D.t?hexN(D.s):hexN(shade2(D.c,.7));part(.04,.125,.05,edge,-w/2+.02,y,0,R.cape);part(.04,.125,.05,edge,w/2-.02,y,0,R.cape)}
  const P=GEM[D.e];if(P&&P.length){const n=P.length,px=n>4?.032:.064,x0=-(P[0].length*px)/2,y0=-.2;for(let j=0;j<n;j++)for(let k=0;k<P[j].length;k++)if(P[j][k]==='X')part(px,px,.012,hexN(D.x),x0+(P[0].length-1-k+.5)*px,y0-j*px,-.03,R.cape)}}}
const shade2=(h,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
/* the Style screen: the guild cape next to the others, and the sail switch */
{const _ch=cosHTML;cosHTML=function(){let h=_ch.apply(this,arguments);const D=guildDesign();if(!D)return h;const C=cos();
  const sw='<button class="sw'+(C.gcw&&!(C.fcw&&C.fire)?' on':'')+'" data-gcs="cape" aria-label="Guild cape" style="background:linear-gradient(90deg,'+D.c+' 50%,'+(D.p?D.s:D.c)+' 50%)"></button>';
  h=h.replace('</div>',sw+'</div>');return h+'<label class="lab">Boat sail</label><div class="sws"><button class="swt'+(S.gsw?'':' on')+'" data-gcs="sail0">Plain</button><button class="sw'+(S.gsw?' on':'')+'" data-gcs="sail1" aria-label="Guild sail" style="background:'+D.c+'"></button></div><p class="dim">Your guild\'s design: '+esc(D.name)+'.</p>'}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gcs]');if(!b)return;e.stopPropagation();const C=cos(),a=b.dataset.gcs;
 if(a==='cape'){C.gcw=1;C.fcw=0;C.cape=0}else if(a==='sail0')S.gsw=0;else if(a==='sail1')S.gsw=1;sailLook();updateLook();sfx('talk');if(pnOpen)renderPanel()},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cs]');if(!b)return;const f=b.dataset.cs.split('_')[0];if(f==='cape')cos().gcw=0},true);
/* the guild sail: the design painted on the sail, the pennant in the second colour */
let SAILK='',SAILDEF=null;
function sailLook(){const sail=boat.userData.sail;if(!sail)return;const band=boat.children.find(o=>o.isMesh&&o.material&&o.material.color&&o.position.y>2.1&&o!==sail);
 if(!SAILDEF)SAILDEF={m:sail.material,b:band&&band.material};const D=S.gsw?guildDesign():null,key=D?JSON.stringify(D):'';if(key===SAILK)return;SAILK=key;
 if(!D){sail.material=SAILDEF.m;if(band&&SAILDEF.b)band.material=SAILDEF.b;return}
 const c=document.createElement('canvas'),W=34,H=60;c.width=W;c.height=H;const X=c.getContext('2d');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W;let col=D.c;if(D.p===1)col=u<.5?D.c:D.s;else if(D.p===2)col=Math.abs(u-.5)<.12?D.s:D.c;else if(D.p===3)col=Math.floor(y/7.5)%2?D.s:D.c;else if(D.p===4)col=(u<.5)!==(y>=H/2)?D.s:D.c;
  if(D.t&&(x<2||x>=W-2||y>=H-2))col=D.s;X.fillStyle=col;X.fillRect(x,y,1,1)}
 const P=GEM[D.e];if(P&&P.length){const z=P.length>4?2:4,ex=Math.round(W/2-P[0].length*z/2),ey=Math.round(H*.42-P.length*z/2);X.fillStyle=D.x;P.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='X')X.fillRect(ex+i*z,ey+j*z,z,z)})}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;sail.material=new T.MeshLambertMaterial({map:t});if(band)band.material=new T.MeshLambertMaterial({color:hexN(D.s)})}
setInterval(()=>{try{if(started)sailLook()}catch(e){}},1000);
if(window.SQ3D_TEST)window.__sqimp2={GUILDS,guildsLoad,guildDesign,sailLook,imp:r=>{Object.assign(S,JSON.parse(JSON.stringify(FRESH)));const o=importRecord(r);updateLook();return o}};

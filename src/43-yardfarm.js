/* ===== 43 backyards and courtyards: farming, the trees and bushes, berry planters; chest names (2D sections 022, 150, 212) =====
   - Farming (150): with a hoe, HIT grass in your yard to till it (Farming 4 XP). A tilled plot then works like Bea's farm plots
     (PLANT, WATER, HARVEST with the same perks and yields); a crop grows only while watered (150 s a watering), wherever you are.
     HIT a plot twice within 2.5 s to fill it back in (a growing crop comes back as its seed). Packing up a home loses its crops.
   - Trees and bushes (150): the yard counts as an island when you HIT them, so the islands' own woodcutting and foraging run;
     what you take grows back after 4 minutes, and nothing can be planted or placed on its spot meanwhile.
   - Berry planters (022): HIT one to pick 3 + Farming/10 berries (15 Farming XP), once a day; new berries grow overnight.
   - Chests (212): a name (12 characters at most, shown on a plate across the front), TAKE ALL, and SORT (type, name, amount,
     value; remembered on this device). The name is the 3rd entry of the furniture row: [t, items, name]. */
const YREGROW=240,YWATER=150,CHNMAX=12;
const chClean=v=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,CHNMAX):'';
const inYard=()=>!!(HIN&&curRoom&&curRoom.yard&&S.home);
const yPlots=()=>(S.home.yp=S.home.yp||{});
function yFront(){const F=HIN.F,[fx,fz]=faceVec(),x=Math.floor((pl.x+fx*TV*.9-F.ox)/TV),y=Math.floor((pl.z+fz*TV*.9-F.oz)/TV);return[x,y]}
function yDoorTile(R,x,y){return y<=3&&Math.abs(x-(R.w>>1))<=1}
function yTreeAt(R,x,y){return(HIN.yt||[]).some(o=>o.x===x&&o.y===y)}
function yTillable(R,x,y){if(x<0||y<2||x>=R.w||y>=R.h||yDoorTile(R,x,y))return false;const i=y*R.w+x;return R.lay[i]==='g'&&!yTreeAt(R,x,y)&&!(S.home.yf||{})[i]&&!yPlots()[i]}
/* ---- plots: meshes and stations ---- */
function yPlotBuild(){if(!inYard())return;for(const p of HIN.yp||[]){scene.remove(p.mesh);const k=STATIONS.indexOf(p.st);if(k>=0)STATIONS.splice(k,1)}HIN.yp=[];
  const F=HIN.F,R=F.room,P=yPlots();
  for(const i in P){const x=i%R.w,y=(i/R.w)|0,cx=F.ox+(x+.5)*TV,cz=F.oz+(y+.5)*TV,g=new T.Group();part(1.35,.2,1.35,0x6a4428,0,.1,0,g);g.position.set(cx*VS,(FY+1)*VS,cz*VS);scene.add(g);
    const v=P[i],p={i:+i,crop:v[0],stage:v[1]|0,t:v[2]||0,wl:v[3]||0,w:v[3]>0?1:0,mesh:g,crops:new T.Group()};g.add(p.crops);plotVisual(p);
    p.st={kind:'yplot',ref:p,x:cx,z:cz,y:FY+1,h:0,r:0,label:''};STATIONS.push(p.st);HIN.yp.push(p)}}
function ySave(p){yPlots()[p.i]=[p.crop,p.stage,p.t,p.wl]}
let yFill=null;
function yPlotHit(p){const c=p.crop&&CROPS[p.crop],ripe=c&&p.stage>=c.max,hoe=S.eq.off==='eq_hoe'||cnt('eq_hoe');
  const canSeed=Object.keys(CROPS).some(k=>cnt(CROPS[k].seed)&&lv(FARM)>=CROPS[k].lv),fillable=hoe&&!ripe&&(c?p.wl>0:!canSeed);
  if(fillable){if(yFill&&yFill.i===p.i&&performance.now()-yFill.t<2500){yFill=null;swing(.4,'hoe');sfx('chop');
      if(c){give(c.seed);say('Dug up the '+c.n.toLowerCase()+' (got the seed back) and filled in the soil.')}else say('Filled in the soil.');delete yPlots()[p.i];yPlotBuild();try{save()}catch(e){}return}
    yFill={i:p.i,t:performance.now()};swing(.3,null);sfx('swish');
    say(c?c.n+' is growing (watered). Press HIT again to dig it up.':'This soil is ready: get seeds to plant here, or press HIT again to fill it in.');return}
  yFill=null;farmPlot(p);ySave(p);plotVisual(p);try{save()}catch(e){}}
/* growth: as Bea's plots (farmTick), for every yard plot, wherever you are */
function yGrow(dt){if(!S.home||!S.home.yp)return;const gs=gSpeed(FARM),hardy=P(FARM,'fm_roots');let vis=false;
  for(const i in S.home.yp){const v=S.home.yp[i];if(!v[0])continue;const c=CROPS[v[0]];if(!c||v[1]>=c.max)continue;
    if(v[3]>0){v[2]+=dt*(1+gs);v[3]-=dt*(P(FARM,'fm_soil')?.8:1);if(v[3]<=0){v[3]=0;vis=true}}else if(hardy)v[2]+=dt*.25*(1+gs);if(v[2]>=c.st){v[2]=0;v[1]++;vis=true}}
  if(vis&&inYard())for(const p of HIN.yp||[]){const v=S.home.yp[p.i];if(v){[p.crop,p.stage,p.t,p.wl]=v;p.w=v[3]>0?1:0;plotVisual(p)}}}
/* ---- the yard's trees and bushes ---- */
{const _yd=yardDecor;yardDecor=function(F,which){
  /* take the decor's stations for its trees and make them choppable */
  const n0=STATIONS.length;_yd.apply(this,arguments);const Y=F.room,inst=RMOBJ.slice(-5).filter(q=>q.isInstancedMesh);HIN.yt=[];HIN.yinst=inst;
  let j=0,n=0;for(const[x,y,t,ring]of Y.objs){const idx=n++;if(ring||x<0||y<0||x>=Y.w||y>=Y.h)continue;
    const s=STATIONS.slice(n0).filter(q=>q.kind==='rsolid')[j++];if(!s)continue;const k=NK[t]?t:'tree';
    s.kind='ytree';delete s.nohit;s.label=NK[k].n;const o={x,y,k,idx,st:s,node:{k,acc:0,hp:NK[k].hp||1,tx:x,ty:y}};s.ref=o;HIN.yt.push(o);
    const g=(S.ygone||{})[which+':'+x+'.'+y];if(g&&Date.now()<g)yHide(o,true)}}}
const YM4=new T.Matrix4(),YM5=new T.Matrix4();
function yHide(o,hide){o.gone=hide;o.st.h=hide?0:3;o.st.r=hide?0:(o.k==='bush'||o.k==='nutbush'?.8:1.2);
  for(const q of HIN.yinst||[]){if(hide){q.getMatrixAt(o.idx,YM4);o['m'+q.id]=YM4.clone();YM5.makeScale(0,0,0);q.setMatrixAt(o.idx,YM5)}else if(o['m'+q.id])q.setMatrixAt(o.idx,o['m'+q.id]);q.instanceMatrix.needsUpdate=true}}
function yTreeHit(o){if(o.gone){say(NK[o.k].n+' is growing back.');return swing(.3,null)}const n=o.node;gather(n);
  if(n.st){n.st=0;n.acc=0;n.hp=NK[o.k].hp||1;(S.ygone=S.ygone||{})[curRoom.id+':'+o.x+'.'+o.y]=Date.now()+YREGROW*1000;yHide(o,true);try{save()}catch(e){}}}
function yRegrow(){if(!inYard())return;const now=Date.now();for(const o of HIN.yt||[]){if(!o.gone)continue;const kk=curRoom.id+':'+o.x+'.'+o.y,g=(S.ygone||{})[kk];
  if(!g||now>=g){if(Math.hypot(pl.x-o.st.x,pl.z-o.st.z)<7.5)continue;delete S.ygone[kk];yHide(o,false)}}}
/* nothing placed on a tree that's growing back, a plot, or the trees */
{const _cp=hCanPlace;hCanPlace=function(p){if(inYard()){const R=HIN.F.room,x=p.x,y=p.y;if(yPlots()[y*R.w+x]||yTreeAt(R,x,y))return false}return _cp.apply(this,arguments)}}
/* ---- berry planters ---- */
function plKey(s){return HIN.map+':'+s.idx}
function planterReady(s){return(S.pland||{})[plKey(s)]!==S.day}
function planterLook(){if(!HIN)return;for(const s of HIN.objs||[])if(s.mesh&&s.planter){if(!s.berries){s.berries=new T.Group();for(const[x,z]of[[-.3,-.1],[0,.12],[.3,-.05],[-.15,.15],[.18,-.15]])part(.12,.12,.12,0xd83040,x,.86,z,s.berries);s.mesh.add(s.berries)}s.berries.visible=planterReady(s)}}
function usePlanter(s){if(!planterReady(s)){say('You picked it today. New berries grow overnight.');return swing(.3,null)}
  const n=3+Math.floor(lv(FARM)/10);(S.pland=S.pland||{})[plKey(s)]=S.day;give('berry',n);addXp(FARM,15);floatText('+'+n+' '+nm('berry'),'#fff');say('Picked '+n+' berries.');sfx('pick');swing(.5,'hand');planterLook();try{save()}catch(e){}}
/* ---- chests: a name plate on the front ---- */
function chPlate(s,name){if(s.plate){s.mesh.remove(s.plate);s.plate=null}if(!name)return;const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
  g.fillStyle='#e8d8a8';g.fillRect(0,0,256,64);g.strokeStyle='#5a3a1a';g.lineWidth=6;g.strokeRect(3,3,250,58);g.fillStyle='#3a2410';g.font='bold 34px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(name,128,34,232);
  const tx=new T.CanvasTexture(c);tx.magFilter=T.NearestFilter;const m=new T.Mesh(new T.PlaneGeometry(.78,.2),new T.MeshBasicMaterial({map:tx}));m.position.set(0,.3,.362);s.mesh.add(m);s.plate=m}
{const _hb=hFurnBuild;hFurnBuild=function(){const out=_hb.apply(this,arguments);const data=hRoomData();
  for(const s of(HIN&&HIN.objs)||[]){if(s.kind!=='hfurn'||!data||!data[s.idx])continue;const e=data[s.idx];if(e[0]==='chest'){s.label=e[2]?'Chest: '+e[2]:'Chest';chPlate(s,e[2])}if(e[0]==='planter'){s.planter=1;s.label='Berry planter'}}
  planterLook();if(inYard())yPlotBuild();return out}}
const CHSORT=[['type','TYPE'],['name','NAME'],['amount','AMOUNT'],['value','VALUE']];
function chSortMode(){try{return localStorage.getItem('sq_chsort')||'type'}catch(e){return'type'}}
function chSort(keys,amt){const m=chSortMode(),order=Object.keys(IT);const ix=k=>{const i=order.indexOf(k);return i<0?1e9:i};
  return keys.slice().sort((a,b)=>m==='name'?nm(a).localeCompare(nm(b)):m==='amount'?amt(b)-amt(a)||ix(a)-ix(b):m==='value'?((IT[b].v|0)*amt(b))-((IT[a].v|0)*amt(a))||ix(a)-ix(b):ix(a)-ix(b))}
{const _ch=chestHTML;chestHTML=function(i){const e=hRoomData()[i];if(!e)return _ch.apply(this,arguments);const C=e[1]=e[1]||{};
  let h=_ch.apply(this,arguments);
  /* sort both grids */
  const grid=(html,amt)=>html.replace(/<div class="grid">([\s\S]*?)<\/div>/,(all,inner)=>{const cells=inner.match(/<button class="slot"[\s\S]*?<\/button>/g)||[];const by={};for(const c of cells){const k=c.match(/data-hc="[oi]_([^"]+)"/)[1];by[k]=c}
    return'<div class="grid">'+chSort(Object.keys(by),amt).map(k=>by[k]).join('')+'</div>'});
  h=h.replace('<button class="sb wide" data-hc="take_">Take everything out</button>','');const cut=h.indexOf('<h4>Your bag</h4>');h=grid(h.slice(0,cut),k=>C[k]|0)+grid(h.slice(cut),k=>cnt(k));
  const md=chSortMode(),lab=(CHSORT.find(q=>q[0]===md)||CHSORT[0])[1];
  const head='<div class="row" style="gap:6px;align-items:center;margin-bottom:6px"><div class="grow"><b>'+(e[2]?esc(e[2]):'Chest')+'</b>'+
    (window._chRen===i?'<div style="display:flex;gap:4px;margin-top:4px"><input id="chname" maxlength="'+CHNMAX+'" value="'+esc(e[2]||'')+'" placeholder="Name this chest" style="flex:1;min-width:0;padding:6px;border-radius:6px;border:2px solid #5a3a1a;font:inherit"><button class="sb" data-hc="nameok_">SAVE</button></div>':'')+
    '</div><button class="sb" data-hc="ren_">'+(e[2]?'RENAME':'NAME')+'</button><button class="sb" data-hc="takeall_">TAKE ALL</button><button class="sb" data-hc="sort_">SORT: '+lab+'</button></div>';
  return head+h}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hc]');if(!b||!$('#pn').contains(b)||pnOpen!=='hchest')return;const a=b.dataset.hc;
  const e2=hRoomData()&&hRoomData()[pnArg];if(!e2)return;
  if(a==='ren_'){e.stopImmediatePropagation();window._chRen=pnArg;renderPanel();const q=$('#chname');if(q){q.focus();q.select()}return}
  if(a==='nameok_'){e.stopImmediatePropagation();const q=$('#chname');const v=chClean(q?q.value:'');if(v)e2[2]=v;else e2.length=Math.min(e2.length,2);window._chRen=null;hFurnBuild();sfx('pick');try{save()}catch(e3){}renderPanel();return}
  if(a==='takeall_'){e.stopImmediatePropagation();const C=e2[1]=e2[1]||{};let n=0;for(const q in C){if(C[q]>0){give(q,C[q]);n+=C[q]}delete C[q]}sfx(n?'pick':'swish');say(n?'Took everything out of the chest.':'The chest is empty.');try{save()}catch(e3){}renderPanel();return}
  if(a==='sort_'){e.stopImmediatePropagation();const i=CHSORT.findIndex(q=>q[0]===chSortMode());try{localStorage.setItem('sq_chsort',CHSORT[(i+1)%CHSORT.length][0])}catch(e3){}renderPanel();return}},true);
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='chname'){e.stopPropagation();if(e.key==='Enter'){const b=document.querySelector('[data-hc="nameok_"]');if(b)b.click()}}},true);
/* ---- HIT, labels ---- */
{const _us=useStation;useStation=function(s){if(s&&s.kind==='ytree')return yTreeHit(s.ref);if(s&&s.kind==='yplot')return yPlotHit(s.ref);
  if(s&&s.kind==='hfurn'&&s.planter){if(s.plPick&&performance.now()-s.plPick<3000){s.plPick=0;return pickFurn(s.idx)}s.plPick=performance.now();return usePlanter(s)}
  return _us.apply(this,arguments)}}
{const _dh=doHit;doHit=function(){if(inYard()&&!dead&&swingT<=0&&!HPLACE){const t=findTarget();
    if(!t||t.kind==='water'){const R=HIN.F.room,[x,y]=yFront();
      if(yTillable(R,x,y)){if(!(S.eq.off==='eq_hoe'||cnt('eq_hoe')))return _dh.apply(this,arguments);if(mobs.some(m=>!m.dead))return _dh.apply(this,arguments);
        yPlots()[y*R.w+x]=[null,0,0,0];addXp(FARM,4);sfx('chop');swing(.5,'hoe');say('You till the soil. HIT it again to plant.');yPlotBuild();try{save()}catch(e){}return}
      if(R.lay[y*R.w+x]&&R.lay[y*R.w+x]!=='g'&&R.lay[y*R.w+x]!=='w'&&cnt('eq_hoe')&&x>=0&&y>=2&&x<R.w&&y<R.h){say('You can only till grass.');return swing(.3,null)}}}
  return _dh.apply(this,arguments)}}
{const _hw=hitWord;hitWord=function(t){if(t&&t.kind==='station'){const s=t.ref;if(s.kind==='ytree')return s.ref.gone?'…':NK[s.ref.k].sk===WC?'CHOP':'PICK';
    if(s.kind==='yplot'){const p=s.ref;return!p.crop?'PLANT':p.stage>=CROPS[p.crop].max?'HARVEST':p.wl>0?'…':'WATER'}if(s.kind==='hfurn'&&s.planter)return planterReady(s)?'PICK':'…'}
  if(!t&&inYard()){const R=HIN.F.room,[x,y]=yFront();if(yTillable(R,x,y)&&cnt('eq_hoe'))return'TILL'}return _hw.apply(this,arguments)}}
{const _tl=targetLabel;targetLabel=function(t){if(t&&t.kind==='station'){const s=t.ref;if(s.kind==='ytree'){const k=NK[s.ref.k];return s.ref.gone?k.n+' · regrowing':k.n+' · '+SKN[k.sk]+' '+k.lv}
    if(s.kind==='yplot'){const p=s.ref;if(!p.crop)return'Tilled soil';const c=CROPS[p.crop];return c.n+(p.stage>=c.max?' · ready!':' · growing'+(p.wl>0?' (watered)':''))}
    if(s.kind==='hfurn'&&s.planter)return'Berry planter'+(planterReady(s)?' · ripe berries':' · picked today')}
  if(!t&&inYard()){const R=HIN.F.room,[x,y]=yFront();if(yTillable(R,x,y)&&cnt('eq_hoe'))return'Grass · till with your hoe'}return _tl.apply(this,arguments)}}
/* packing up a home loses its crops (2D 150); its trees grow back */
{const _ph=packHome;packHome=function(){if(S.home){delete S.home.yp}S.ygone={};S.pland={};return _ph.apply(this,arguments)}}
{const _ht=homeTick;homeTick=function(dt){const out=_ht.apply(this,arguments);yGrow(dt);if(inYard()){yRegrow();if(Math.random()<.02)planterLook()}return out}}
if(window.SQ3D_TEST)window.__sqyard={yFront,yTillable,yPlots,yPlotBuild,yTreeHit,usePlanter,chClean,get HIN(){return HIN}};

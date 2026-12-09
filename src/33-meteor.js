/* ===== 33 meteor strikes (2D section 223) =====
   SkillQuest's own schedule, worked out the same way 2D does it, so a strike falls at the same moment in both games: the clock is
   cut into 24 h windows; a hash of each window decides whether it has a strike (85%) and when (1 h + up to 18 h into it), a strike
   less than 12 h after the previous one is skipped, and each window's hash picks the place: Hollow (3 in 7), Ashfall, Briarwood,
   Ironcrest or the Shattered Expanse. A banner warns a minute before; the meteor streaks down and leaves a crater for 15 minutes:
     - seven meteorite veins (Mining 70, steel pickaxe or better): 40 hits each, the hit that breaks one gives 1-3 meteorite ore
       (30 Mining XP a hit, 400 for the break);
     - the glowing core (any level, any pickaxe): 20,000 health, 1 + pickaxe tier + Mining/10 damage a hit; when it breaks you're
       paid as 2D's top damage dealer: 750 of the best ore your Mining level can mine and 75 meteorite ore (2D ranks everyone who
       hit it; until the multiplayer move you're the only one);
     - fourteen stardust sparkles on the rim: HIT one for 1-2 stardust.
   The spot: 2D's games agree on a spot over the network; here a hashed walk over the island finds open land away from towns,
   roads, buildings and landmarks. Trees and rocks under the crater are flattened while it lasts. Save: S.mt (this strike's
   hits), S.mtp (strikes already paid). */
const MT={per:.85,win:24,hp:20000,vhp:40,vlv:70,rew:[[750,75],[500,50],[300,30],[100,10]],WARN:60000,HOT:15*60000,GAP:12*3600000,
  LOCS:['hollow','hollow','hollow','ashfall','briarwood','ironcrest','shattered'],
  VEINS:[[-44,-10],[38,-14],[-22,14],[46,10],[6,-24],[-52,6],[20,20]],RX:72,RY:38,SUM:null,cur:null,obj:null,fall:null};
const mth01=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
function mtRaw(k){const W=MT.win*3600000;if(mth01(k,9.1)>=MT.per)return null;return k*W+3600000+mth01(k,4.4)*(W-6*3600000)}
function mtReal(k,depth){const r=mtRaw(k);if(r==null)return null;if(depth>0){for(let j=k-1;j>=k-4;j--){const p=mtReal(j,depth-1);if(p!=null){if(r-p<MT.GAP)return null;break}}}return r}
function mtSched(t){const W=MT.win*3600000,w=Math.floor(t/W),out=[];for(const k of[w-1,w]){const a=mtReal(k,4);if(a==null)continue;if(MT.SUM&&Math.abs(a-MT.SUM.t)<6*3600000)continue;
  const loc=MT.LOCS[Math.floor(mth01(k,7.7)*MT.LOCS.length)];out.push({t:a,id:(loc==='hollow'?'s':'i')+k,seed:k,loc})}return out}
function mtCurrent(){const t=Date.now(),L=[];const S0=MT.SUM;if(S0&&t>=S0.t-MT.WARN&&t<S0.t+MT.HOT)L.push(S0);for(const s of mtSched(t))if(t>=s.t-MT.WARN&&t<s.t+MT.HOT)L.push(s);return L.sort((a,b)=>a.t-b.t)[0]||null}
const MTNAME={hollow:'Hollow Island',briarwood:'Briarwood Isle',ashfall:'the Ashfall Coast',ironcrest:'the Ironcrest Highlands',shattered:'the Shattered Expanse'};
/* where it lands: open land on that island, away from towns, roads, bridges, buildings, people and landmarks */
function mtMap(loc){return loc==='hollow'?WMAPS[0]:WMAPS.find(m=>m.id===loc)}
function mtOk(m,x,y){const W=m.W,H=m.H;if(x<10||y<8||x>=W-10||y>=H-8)return false;
  for(let b=y-5;b<=y+5;b++)for(let a=x-8;a<=x+8;a++){const i=b*W+a,t=m.tile[i];if(!LAND(t)||m.bridge.has(i))return false;
    if(Math.abs(b-y)<=3&&Math.abs(a-x)<=5&&(t===1||t===11||t===3||t===9||t===12))return false}
  const gx=m.otx+x;for(const z of ZONES)if(Math.hypot(z.x-gx,z.y-y)<z.r+8)return false;
  for(const b of MAP.B)if(Math.abs(b.tx+b.w/2-gx)<b.w/2+9&&Math.abs(b.ty+1-y)<9)return false;
  for(const n of MAP.NPC)if(Math.abs(n.x/TV-gx)<10&&Math.abs(n.y/TV-y)<8)return false;
  for(const L of(m.R&&m.R.lmi)||[])if(Math.abs(L.x+(L.w||1)/2-x)<(L.w||1)/2+7&&Math.abs(L.y+(L.h||1)/2-y)<(L.h||1)/2+6)return false;
  for(const s of STATIONS)if(Math.abs(s.x/TV-gx)<9&&Math.abs(s.z/TV-y)<7&&s.kind!=='met')return false;
  return true}
function mtPick(m,seed){for(let k=0;k<2500;k++){const x=10+Math.floor(mth01(seed,k*1.7)*(m.W-20)),y=8+Math.floor(mth01(seed+.37,k*2.3)*(m.H-16));if(mtOk(m,x,y))return[m.otx+x,y]}return null}
/* this strike's numbers (saved) */
const mtSt=id=>{let s=S.mt;if(!s||s.id!==id){s=S.mt={id,c:0,v:MT.VEINS.map(()=>0),st:[],br:[]}}return s};
const mtPaid=id=>(S.mtp||[]).includes(id);
const mtLeft=()=>Math.max(0,MT.hp-(S.mt?S.mt.c:0));
const mtVeinGone=i=>S.mt&&S.mt.v[i]>=MT.vhp;
function mtBestOre(){const L=lv(MIN);return L>=60?'adamore':L>=45?'mithore':L>=30?'goldore':'iron'}
function mtWhere(c){if(!c)return'';if(c.loc!=='hollow')return'on '+MTNAME[c.loc];const V=MAP.TOWNS.find(t=>t.id==='hollow_village')||{x:0,y:0},dx=c.tx-V.x,dy=c.ty-V.y;
  if(Math.hypot(dx,dy)<20)return'near Hollow village';const a=Math.atan2(dy,dx)*180/Math.PI,dirs=['east','south-east','south','south-west','west','north-west','north','north-east'];return dirs[((Math.round(a/45)%8)+8)%8]+' of Hollow village'}
/* ---- the models ---- */
const MTMAT=new T.MeshLambertMaterial({vertexColors:true});
const MTCOREMAT=new T.MeshLambertMaterial({vertexColors:true,emissive:0x000000});
function mtVeinGeo(v,gone){const s=v*23,W=gone?7:9,c=W/2,P=[[0xe070ff,0x70e8ff,0xff80d8,0xfff0ff],[0x70e8ff,0xff80d8,0xe070ff,0xffffff],[0xff80d8,0xe070ff,0x70e8ff,0xf0ffff]][v%3];
  return vmodel(W,gone?2:6,W,(x,y,z)=>{if(!ell(x,y,z,c,gone?0:.6,c,gone?2.8:3.9,gone?1.2:3,3.5,s))return null;
    const h=hash3(x+s,y*3,z);if(!gone&&h<.22)return hx(P[Math.floor(hash3(x,y+s,z)*4)]);if(gone&&h<.08)return hx(0xff80d8);
    return jit(lerp3(hx(0x3a3248),hx(0x2c2638),hash3(x,y+s,z)),x,y,z,.2)})}
function mtCoreGeo(){return vmodel(12,9,10,(x,y,z)=>{if(!ell(x,y,z,6,1,5,5.6,7,4.8,3))return null;const h=hash3(x,y,z);
  const crack=((x*3+z*5+y*7)%11===0)||h<.12;return crack?(h<.05?hx(0xfff0a0):hx(0xff7020)):jit(lerp3(hx(0x4a4058),hx(0x2c2638),h),x,y,z,.2)})}
function mtRubbleGeo(){return vmodel(12,3,10,(x,y,z)=>{if(!ell(x,y,z,6,0,5,5.2,2.2,4.4,9))return null;const h=hash3(x+3,y,z);return h<.06?hx(0xff80d8):jit(lerp3(hx(0x3a3248),hx(0x2c2638),h),x,y,z,.2)})}
const mtGeoC={};const mtGeo=(k,f)=>mtGeoC[k]||(mtGeoC[k]=f());
/* the crater floor: one flat quad per voxel column, coloured like 2D's crater (rim, slope, floor, a glowing pool round the core) */
function mtCraterMesh(c){const P=[],C=[],I=[],px=1/16*TV;// one 2D pixel in voxels
  const RX=MT.RX*px,RY=MT.RY*px,cx=(c.tx+.5)*TV,cz=(c.ty+.5)*TV;
  const col=(dx,dz)=>{const d=(dx/RX)**2+(dz/RY)**2,d2=(dx/(RX+14*px))**2+(dz/(RY+10*px))**2;
    if(d>1){if(d2>1||hash3(Math.floor(dx),5,Math.floor(dz))>(d2<.9?.6:.3))return null;return 0x5e4a2e}
    if(d>.86)return dz<0?0xa88458:0x8a6a44;if(d>.74)return dz<0?0x5a4430:0x7a5a3c;if(d>.6)return dz<0?0x3e3026:0x58422e;
    const p=(dx/(24*px))**2+(dz/(13*px))**2;if(p<=1)return -1;return hash3(Math.floor(dx),9,Math.floor(dz))<.3?0x2a2220:0x32281f};
  const R=Math.ceil(RX+15*px);
  const PP=[],PI=[];/* the hot pool round the core: unlit, so it glows */
  for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++){const vx=Math.floor(cx)+x,vz=Math.floor(cz)+z,h=col(vx+.5-cx,vz+.5-cz);if(h==null)continue;
    if(h===-1){const y=(groundV(vx,vz)+1)*VS+.03,b=PP.length/3;PP.push(vx*VS,y,vz*VS,(vx+1)*VS,y,vz*VS,(vx+1)*VS,y,(vz+1)*VS,vx*VS,y,(vz+1)*VS);PI.push(b,b+2,b+1,b,b+3,b+2);continue}
    const y=(groundV(vx,vz)+1)*VS+.025,b=P.length/3,k=new T.Color(h);
    P.push(vx*VS,y,vz*VS,(vx+1)*VS,y,vz*VS,(vx+1)*VS,y,(vz+1)*VS,vx*VS,y,(vz+1)*VS);for(let i=0;i<4;i++)C.push(k.r,k.g,k.b);I.push(b,b+2,b+1,b,b+3,b+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const N2=[];
  for(let i=0;i<C.length/3;i++)N2.push(0,1,0);g.setAttribute('normal',new T.Float32BufferAttribute(N2,3));
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(PP,3));pg.setIndex(PI);const pool=new T.Mesh(pg,new T.MeshBasicMaterial({color:0x7a3418}));m.add(pool);m.userData.pool=pool;return m}
/* ---- building and clearing the crater ---- */
function mtStar(i){const a=i/14*6.283+.2,rr=1.03+((i*5)%3)*.04;return[Math.cos(a)*MT.RX*rr/16,Math.sin(a)*MT.RY*rr/16]}
function mtBuild(c){mtClear();const O={g:new T.Group(),st:[],veins:[],stars:[],flat:[],c};scene.add(O.g);O.floor=mtCraterMesh(c);O.g.add(O.floor);
  const at=(fx,fz)=>{const vx=Math.floor(fx*TV),vz=Math.floor(fz*TV);return groundV(vx,vz)+1};
  const cx=c.tx+.5,cz=c.ty+.5;
  /* the core */
  {const y=at(cx,cz),m=new T.Mesh(mtGeo('core',mtCoreGeo),MTCOREMAT);m.scale.setScalar(VS*.55);m.position.set(cx*TV*VS,y*VS-.1,cz*TV*VS);m.castShadow=true;O.g.add(m);O.core=m;
   const r=new T.Mesh(mtGeo('rub',mtRubbleGeo),MTMAT);r.scale.setScalar(VS*.55);r.position.copy(m.position);r.visible=false;O.g.add(r);O.rub=r;
   const L=new T.PointLight(0xff7020,.6,7);L.position.set(m.position.x,m.position.y+1.4,m.position.z);O.g.add(L);O.light=L;
   const s={kind:'met',mt:'core',x:cx*TV,z:cz*TV,y,h:3,r:2.2,label:'Meteor core'};STATIONS.push(s);O.st.push(s)}
  MT.VEINS.forEach(([dx,dz],i)=>{const fx=cx+dx/16,fz=cz+dz/16,y=at(fx,fz);
    const m=new T.Mesh(mtGeo('v'+i%3,()=>mtVeinGeo(i%3)),MTMAT),r=new T.Mesh(mtGeo('vr',()=>mtVeinGeo(1,1)),MTMAT);
    for(const q of[m,r]){q.scale.setScalar(VS*.45);q.position.set(fx*TV*VS,y*VS-.05,fz*TV*VS);q.rotation.y=i*1.3;q.castShadow=true;O.g.add(q)}
    const s={kind:'met',mt:'vein',i,x:fx*TV,z:fz*TV,y,h:2,r:1,label:'Meteorite vein'};STATIONS.push(s);O.st.push(s);O.veins.push({m,r,s})});
  for(let i=0;i<14;i++){const[dx,dz]=mtStar(i),fx=cx+dx,fz=cz+dz,y=at(fx,fz);const g=new T.Group();
    const mk=(w,h,d,col)=>{const b=new T.Mesh(boxG(w,h,d),new T.MeshBasicMaterial({color:col,transparent:true}));g.add(b);return b};
    mk(.07,.24,.07,0xffffff);mk(.24,.07,.07,0xffffff);mk(.07,.07,.24,0xc8a8ff);g.position.set(fx*TV*VS,y*VS+.25,fz*TV*VS);O.g.add(g);
    const s={kind:'met',mt:'star',i,x:fx*TV,z:fz*TV,y,h:0,r:0,label:'Stardust'};STATIONS.push(s);O.st.push(s);O.stars.push({g,s,ph:i*.37})}
  /* flatten the trees, rocks and bushes under it */
  for(const n of NODES){if(n.gone)continue;const dx=n.tx-c.tx,dz=n.ty-c.ty;if((dx/6.5)**2+((dz-.5)/4.8)**2>1)continue;n.gone=true;n.mtf=1;O.flat.push(n)}
  if(O.flat.length)cellsDirty=true;MT.obj=O;mtSync()}
function mtClear(){const O=MT.obj;if(!O)return;scene.remove(O.g);for(const s of O.st){const j=STATIONS.indexOf(s);if(j>=0)STATIONS.splice(j,1)}
  for(const n of O.flat)if(n.mtf){n.gone=false;n.mtf=0}if(O.flat.length)cellsDirty=true;MT.obj=null}
/* what's broken, picked or still glowing */
function mtSync(){const O=MT.obj;if(!O||!S.mt)return;const hot=mtLeft()>0;
  O.core.visible=hot;O.rub.visible=!hot;O.light.visible=hot;const cs=O.st.find(s=>s.mt==='core');cs.nohit=!hot;cs.r=hot?2.2:1;
  O.veins.forEach((v,i)=>{const g=mtVeinGone(i);v.m.visible=!g;v.r.visible=g;v.s.nohit=g;v.s.r=g?0:1;v.s.h=g?0:2});
  O.stars.forEach((q,i)=>{const t=S.mt.st.includes(i);q.g.visible=!t;q.s.nohit=t})}
/* ---- HIT ---- */
function mtHit(s){const c=MT.cur;if(!c||c.phase==='warn')return;const st=mtSt(c.id);
  if(s.mt==='star'){if(st.st.includes(s.i))return;st.st.push(s.i);const n=1+(Math.random()<.5?1:0);give('stardust',n);sfx('pick');floatText('+'+n+' stardust','#c8a8ff');swing(.3,'hand');mtSync();save();return}
  const tier=toolTier('pick');if(tier<1){say('You need a pickaxe.');return swing(.3,null)}
  if(s.mt==='vein'){if(lv(MIN)<MT.vlv){say('You need Mining '+MT.vlv+' to mine meteorite veins.');return swing(.3,null)}if(tier<4){say('You need a steel pickaxe or better for meteorite.');return swing(.3,null)}
    if(mtVeinGone(s.i))return;swing(.33,'pick');sfx('mine');st.v[s.i]++;addXp(MIN,30);if(MT.obj){const v=MT.obj.veins[s.i];v.m.rotation.z=.08;setTimeout(()=>v.m.rotation.z=0,90)}
    if(mtVeinGone(s.i)){if(!st.br.includes(s.i)){st.br.push(s.i);const n=1+Math.floor(Math.random()*3);give('meteorore',n);addXp(MIN,400);floatText('+'+n+' meteorite ore','#ff80d8');say('The vein crumbles. +'+n+' meteorite ore!')}mtSync()}
    else{const left=Math.max(0,MT.vhp-st.v[s.i]);if(left%10===0)say('The vein is cracking... ('+left+' hits left)')}save();return}
  /* the core */
  if(mtLeft()<=0)return;swing(.33,'pick');sfx('mine');const d=1+tier+Math.floor(lv(MIN)/10);st.c=Math.min(190000,st.c+d);addXp(MIN,6+d);floatText('-'+d,'#ffb060');
  if(MT.obj){MT.obj.core.position.y+=.04;setTimeout(()=>{if(MT.obj)MT.obj.core.position.y-=.04},80)}
  if(mtLeft()<=0)mtPay();save()}
function mtPay(){const c=MT.cur;if(!c||mtPaid(c.id))return;const st=mtSt(c.id);if(!(st.c>0))return;
  S.mtp=(S.mtp||[]).concat(c.id).slice(-20);const r=MT.rew[0],ore=mtBestOre();give(ore,r[0]);give('meteorore',r[1]);addXp(MIN,Math.round(800+r[1]*20));
  sfx('lvl');SHAKE=Math.max(SHAKE,.35);toast('☄️ The meteor core shattered! +'+r[0].toLocaleString()+' '+nm(ore).toLowerCase()+' and +'+r[1]+' meteorite ore.','#ff80d8');mtSync();save()}
{const _us=useStation;useStation=function(s){if(s.kind==='met')return mtHit(s);return _us.apply(this,arguments)}}
{const _hw=hitWord;hitWord=function(t){if(t&&t.kind==='station'&&t.ref.kind==='met')return t.ref.mt==='star'?'PICK':'MINE';return _hw.apply(this,arguments)}}
/* ---- the banner ---- */
(()=>{const st=document.createElement('style');st.textContent=`#mtb{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9;display:none;width:min(340px,calc(100vw - 24px));box-sizing:border-box;padding:6px 10px 8px;font:700 13px var(--pf);pointer-events:none;text-align:center;background:#1c1430;color:#f0e8ff;border:3px solid #000;box-shadow:inset 0 0 0 2px #6a48b8}
#mtb .t{display:flex;justify-content:space-between;gap:8px}#mtb .t b{color:#ffb0f0}#mtb .bar{height:9px;margin-top:5px;background:#100818;border:2px solid #000;position:relative}#mtb .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffb060,#e04818)}#mtb small{display:block;font-weight:500;font-size:11px;opacity:.85;margin-top:3px}`;document.head.appendChild(st)})();
const mtbEl=document.createElement('div');mtbEl.id='mtb';document.body.appendChild(mtbEl);
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function mtBanner(){const c=MT.cur;let show=c&&started&&!dead&&!pnOpen&&!(typeof DCT!=='undefined'&&DCT.open());if(show&&c.phase==='cold'&&Date.now()-(c.coldAt||(c.coldAt=Date.now()))>20000)show=false;
  mtbEl.style.display=show?'block':'none';if(!show)return;mtbEl.style.top=wbbEl.style.display==='block'?(wbbEl.offsetTop+wbbEl.offsetHeight+6)+'px':'';
  const w=mtWhere(c);if(c.phase==='warn')mtbEl.innerHTML='<div class="t"><span>☄️ A METEOR IS FALLING</span><b>'+mmss(c.left)+'</b></div><small>Coming down '+esc(w)+'</small>';
  else if(c.phase==='hot'){const L=mtLeft();mtbEl.innerHTML='<div class="t"><span>☄️ METEOR STRIKE</span><b>'+mmss(c.left)+'</b></div><div class="bar"><i style="width:'+(L/MT.hp*100).toFixed(1)+'%"></i></div><small>Meteor core '+L.toLocaleString()+' / '+MT.hp.toLocaleString()+' · '+esc(w)+'</small>'}
  else mtbEl.innerHTML='<div class="t"><span>☄️ THE CORE IS BROKEN</span><b>'+mmss(c.left)+'</b></div><small>Veins and stardust are still there '+esc(w)+'</small>'}
/* ---- the fall: a fireball streaking down in the last seconds, then a flash, a ring and smoke ---- */
function mtFallFx(c,k){const cx=(c.tx+.5)*TV*VS,cz=(c.ty+.5)*TV*VS,gy=(groundV(Math.floor((c.tx+.5)*TV),Math.floor((c.ty+.5)*TV))+1)*VS;
  if(!MT.fall){const g=new T.Group(),cols=[0xfff8d0,0xffe060,0xffa020,0xf05818,0xc02810,0x702018,0x504048];
    const head=new T.Mesh(new T.SphereGeometry(.9,10,8),new T.MeshBasicMaterial({color:0xfff8d0}));g.add(head);
    for(let i=1;i<22;i++){const b=new T.Mesh(boxG(1.1-i*.035,1.1-i*.035,1.1-i*.035),new T.MeshBasicMaterial({color:cols[Math.min(cols.length-1,Math.floor(i/22*cols.length))],transparent:true,opacity:1-i/24}));b.position.set(-i*.9,i*1.3,-i*.35);g.add(b)}
    const L=new T.PointLight(0xffa040,3,60);g.add(L);scene.add(g);MT.fall=g}
  const f=MT.fall;f.position.set(cx-k*45,gy+k*65,cz-k*17);f.children.forEach((b,i)=>{if(i)b.rotation.set(k*9+i,k*7,i)})}
function mtImpact(c){if(MT.fall){scene.remove(MT.fall);MT.fall=null}const cx=(c.tx+.5)*TV*VS,cz=(c.ty+.5)*TV*VS,gy=(groundV(Math.floor((c.tx+.5)*TV),Math.floor((c.ty+.5)*TV))+1)*VS;
  const near=Math.hypot(pl.x/TV-c.tx,pl.z/TV-c.ty);if(near<60){SHAKE=Math.max(SHAKE,near<20?.9:.4);sfx('mine');setTimeout(()=>sfx('mine'),90);setTimeout(()=>sfx('mine'),200)}
  const ring=new T.Mesh(new T.RingGeometry(.4,1,40),new T.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.9,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(cx,gy+.3,cz);scene.add(ring);
  const fl=new T.PointLight(0xfff0c0,6,40);fl.position.set(cx,gy+3,cz);scene.add(fl);const puffs=[];
  for(let i=0;i<16;i++){const p=new T.Mesh(boxG(.8,.8,.8),new T.MeshLambertMaterial({color:i%2?0x504048:0x383038,transparent:true}));const a=i/16*6.283;p.position.set(cx+Math.cos(a)*1.5,gy+.6,cz+Math.sin(a)*1);scene.add(p);puffs.push({p,a,v:1.5+Math.random()*2})}
  const t0=performance.now();let t=0;const step=()=>{t=(performance.now()-t0)/1000;const k=t/1.6;ring.scale.setScalar(1+k*14);ring.material.opacity=Math.max(0,.9*(1-k));fl.intensity=Math.max(0,6*(1-t*2));
    for(const q of puffs){q.p.position.x+=Math.cos(q.a)*q.v/60;q.p.position.z+=Math.sin(q.a)*q.v/60;q.p.position.y+=.9/60;q.p.scale.setScalar(1+k*1.5);q.p.material.opacity=Math.max(0,1-k)}
    if(t<1.6)requestAnimationFrame(step);else{scene.remove(ring);scene.remove(fl);for(const q of puffs)scene.remove(q.p)}};step()}
/* ---- every frame ---- */
let mtTk=0,mtLastId='',mtTold={};
function meteorTick(dt){
  if(MT.obj){const tm=performance.now()/1000,hot=mtLeft()>0;if(hot){const p=.5+.5*Math.sin(tm*5),cool=MT.cur&&MT.cur.left<120000;MTCOREMAT.emissive.setRGB((cool?.15:.35)*p,(cool?.05:.12)*p,0);MT.obj.light.intensity=cool?.25+.15*p:.45+.35*p;MT.obj.floor.userData.pool.material.color.setHex(cool?0x5a3020:(p>.5?0x8a3c1a:0x6a2c16))}else MT.obj.floor.userData.pool.material.color.setHex(0x3a2a20);
    for(const q of MT.obj.stars){if(!q.g.visible)continue;const ph=(tm*2+q.ph)%1;q.g.scale.setScalar(ph<.55?(ph<.2?1.2:.8):.25);q.g.rotation.y=tm*2}}
  if((mtTk-=dt)>0&&!(MT.cur&&MT.cur.phase==='warn'))return;mtTk=.5;
  const s=mtCurrent(),n=Date.now();
  if(!s){if(MT.cur){mtClear();MT.cur=null;if(MT.fall){scene.remove(MT.fall);MT.fall=null}}mtBanner();return}
  if(!MT.cur||MT.cur.id!==s.id){mtClear();const m=mtMap(s.loc),sp=s.tx!=null?[s.tx,s.ty]:m&&mtPick(m,s.seed+.123);if(!sp){MT.cur=null;return}
    MT.cur={id:s.id,t:s.t,loc:s.loc,tx:sp[0],ty:sp[1],phase:'warn',left:0};mtTold={}}
  const c=MT.cur;c.phase=n<c.t?'warn':(mtLeft()<=0&&S.mt&&S.mt.id===c.id?'cold':'hot');c.left=n<c.t?c.t-n:c.t+MT.HOT-n;
  if(c.phase==='warn'){if(!mtTold.w){mtTold.w=1;toast('☄️ Something is burning across the sky... a meteor is coming down '+mtWhere(c)+'!','#ff80d8')}
    if(c.left<4000)mtFallFx(c,c.left/4000)}
  else{if(!MT.obj){mtSt(c.id);const fresh=n-c.t<6000;mtBuild(c);if(fresh)mtImpact(c);if(!mtTold.h&&n-c.t<60000){mtTold.h=1;toast('☄️ A meteor crashed down '+mtWhere(c)+'! Mine its core and veins before it cools.','#ff80d8')}}
    if(S.mt&&S.mt.id!==c.id)mtSt(c.id);if(c.phase==='cold'&&!mtPaid(c.id)&&S.mt.c>0)mtPay();mtSync()}
  mtBanner()}
/* the map shows where it is */
if(window.SQ3D_TEST)window.__sqmt={MT,mtSched,mtCurrent,mtPick,mtMap,
  summon(loc='hollow',sec=5,tx,ty){const m=mtMap(loc),sp=tx!=null?[tx,ty]:mtPick(m,Math.random()*1000);MT.SUM={t:Date.now()+sec*1000,id:'u'+Date.now(),loc,tx:sp[0],ty:sp[1]};MT.cur=null;mtTk=0;return MT.SUM},
  get cur(){return MT.cur},get obj(){return MT.obj}};

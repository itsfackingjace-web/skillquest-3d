/* ===== 34 A Woodcutter's Tale: the Elder Tree's quest, and chopping the Elder Tree while you're away (2D sections 300 and 301) =====
   The Elder Tree in Briarwood's Elder Grove is pale and sickly until you finish its quest, which opens once all of Elder Rowan's
   quests are done (save S.elt = 2D's `elt` {st 0/1/2, lg logs given, wr roots watered, br blighted roots beaten}, bit masks):
     - bring it one of each log: wood, oak, willow, maple, yew and void logs;
     - water its three sick roots (a watering can in hand or in the bag): by Briarwood's Abandoned Camp, Ashfall's Emberwatch and
       Ironcrest's Silverfall Valley;
     - cut out three blighted roots by the Silent Spires on the Shattered Expanse: rooted mini-bosses (800 health) that throw rings
       of thorns and burst out of the ground under you.
   Then HIT the tree to chop it: you keep chopping until you move or HIT again (EAT keeps you going), for the best log your level
   and axe allow, at a tenth of the XP an hour and a twentieth of the logs an hour you'd get chopping that tree yourself
   (2D's own sums, with 3D's swing time, toughness and Bigger Haul). Monsters keep away from the grove. You stop at 0 food. */
const ELQ='A Woodcutter\'s Tale',ELLOGS=['wood','oaklog','willowlog','maplelog','yewlog','voidlog'],ELXPF=.1,ELLOGF=.05,ELBHP=800;
const ELSICK=[{rg:'briarwood',lm:'camp0',dx:4,dy:3,n:'Briarwood'},{rg:'ashfall',lm:'emberwatch',dx:-7,dy:6,n:'the Ashfall Coast'},{rg:'ironcrest',lm:'silverfall',dx:4,dy:-4,n:'the Ironcrest Highlands'}];
const ELBLIGHT=[{rg:'shattered',lm:'spire0',dx:3,dy:4},{rg:'shattered',lm:'spire3',dx:-3,dy:4},{rg:'shattered',lm:'spire2',dx:4,dy:3}];
const elS=()=>S.elt||(S.elt={st:0,lg:0,wr:0,br:0});
const elBits=v=>{let n=0;for(;v;v>>=1)n+=v&1;return n};
const elMainDone=()=>S.q&&S.q.i>=QUESTS.length;
const elHealed=()=>elS().st===2;
const elLname=(k,n)=>{const s=nm(k).toLowerCase();return k==='wood'?'wood':n===1?s.replace(/logs$/,'log'):s};
const fmtN=v=>Math.round(v).toLocaleString('en-US');
/* ---- the best tree your level and axe allow, and the rates ---- */
function elBest(){const L=lv(WC),ax=toolTier('axe');if(!(ax>0))return null;
  for(const k of['void','yew','maple','willow','oak','tree']){const K=NK[k];if(L>=K.lv&&ax>=K.tl)return{k,log:K.item,t:K.tough,xp:K.xp}}return null}
function elRates(){const b=elBest();if(!b)return null;const G=gatherRules(WC),p=TPOWS[toolTier('axe')]||1,sec=b.t/p*G.time(),per=3+(1+Math.max(1,G.limit()))/2,tph=3600/sec;
  return Object.assign(b,{sec,per,hand:{xp:b.xp*tph,logs:per*tph},afk:{xp:b.xp*tph*ELXPF,logs:per*tph*ELLOGF}})}
/* ---- the places: next to a landmark of each island, the nearest open ground ---- */
function elLm(rg,id){const m=WMAPS.find(q=>q.id===rg);if(!m)return null;let L=(m.R.lms||[]).find(l=>l.id===id);
  if(!L&&id==='emberwatch'){const t=m.R.res.find(r=>r.kind==='town');if(t)L={x:t.x+10,y:t.y+6}}return L?{m,x:L.x,y:L.y}:null}
const ELSPOT={};
function elSpot(d){const key=d.rg+':'+d.lm;if(ELSPOT[key])return ELSPOT[key];const L=elLm(d.rg,d.lm);if(!L)return null;const m=L.m,x0=L.x+d.dx,y0=L.y+d.dy;
  const open=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const lx=x+a,ly=y+b;if(lx<2||ly<2||lx>=m.W-2||ly>=m.H-2)return false;const i=ly*m.W+lx,t=m.tile[i];
      if(!LAND(t)||m.bridge.has(i)||t===9)return false;const n=nodeAtTile(m.otx+lx,ly);if(n&&!n.gone)return false;
      for(const s of STATIONS)if(!s.el&&Math.abs(s.x/TV-(m.otx+lx+.5))<1.5&&Math.abs(s.z/TV-(ly+.5))<1.5)return false}return true};
  for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(open(x0+a,y0+b))return ELSPOT[key]={tx:m.otx+x0+a,ty:y0+b}}return null}
/* ---- the Elder Tree's model (2D 300: a flared trunk in bark plates, roots, an old bearded face, a crown of little leaf clusters;
   pale with bare twigs, tired eyes and sparse yellowing leaves until healed, then deep green with golden leaves and open eyes) ---- */
function elderGeo(well){const W=40,H=46,c=20,cz=20;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const bark=well?[hx(0x7a5434),hx(0x5e3e24),hx(0x8a6440),hx(0x46301c)]:[hx(0x9a8c78),hx(0x7e7262),hx(0xaa9e88),hx(0x625848)];
  const leaf=well?[hx(0x3f8a3a),hx(0x2e6a2c),hx(0x4c9e42),hx(0x2a5a28)]:[hx(0xa8b070),hx(0x8a9058),hx(0xb8b878),hx(0x9a8a50)],gold=hx(0xe8c048);
  const cl=[];for(let i=0;i<38;i++){const a=rnd()*6.283,u=rnd(),r=6+u*11,y=27+(1-u)*9+rnd()*5-2;if(!well&&rnd()<.45)continue;cl.push([c+Math.cos(a)*r,y,cz+Math.sin(a)*r,2.6+rnd()*1.6,i*13])}
  if(well)cl.push([c,38,cz,4.5,99],[c-5,35,cz+4,3.4,98],[c+5,35,cz-3,3.4,97]);
  const roots=[0,1.2,2.4,3.6,4.9].map(a=>a+.3);const limbs=[[0.4,1],[2.1,1.2],[3.7,.9],[5.2,1.1]];
  const twigs=[];if(!well)for(let i=0;i<10;i++){const a=i/10*6.283+.2;twigs.push([a,11+(i%3)*2])}
  return vmodel(W,H,W,(x,y,z)=>{const dx=x+.5-c,dz=z+.5-cz,d=Math.hypot(dx,dz),an=Math.atan2(dz,dx);
    /* trunk */
    const tr=y<22?5.2-y*.09+3.2*Math.exp(-y/2.6):0;
    if(y<22&&d<=tr){const front=dz>0&&Math.abs(dx)<4.5&&d>tr-1.3;
      if(front){/* the face: brows, eyes, nose, mouth and a mossy beard */
        if(y===14&&(Math.abs(dx+2)<1.6||Math.abs(dx-2)<1.6))return bark[3];
        if((y===12||(well&&y===13))&&(Math.abs(dx+2)<1.1||Math.abs(dx-2)<1.1))return well&&y===13&&Math.abs(Math.abs(dx)-2)<.6?hx(0xf0e8c0):hx(0x1a120a);
        if(y>=10&&y<=11&&Math.abs(dx)<.8)return bark[2];
        if(y===8&&Math.abs(dx)<2.2)return hx(0x1a120a);
        if(y>=3&&y<=7&&Math.abs(dx)<2.6-((7-y)*.35)&&(x+y)%2===0)return well?hx(0x6a9a48):hx(0xa8a888)}
      const plate=Math.floor((an+3.2)*3.2+Math.floor(y/3)*.5);return jit(bark[(plate%3+3)%3],x,y,z,.1)}
    /* roots along the ground */
    if(y<2)for(const a of roots){const ex=Math.cos(a),ez=Math.sin(a),t=dx*ex+dz*ez,s=Math.abs(-dx*ez+dz*ex);if(t>4&&t<13&&s<1.6-(t-4)*.1&&y<=(t<8?1:0))return jit(bark[1],x,y,z)}
    /* limbs up into the crown */
    for(const[a,k]of limbs){for(let s=0;s<12;s++){const px=c+Math.cos(a)*(3+s*.75*k),pz=cz+Math.sin(a)*(3+s*.75*k),py=20+s*.9;if(Math.abs(x+.5-px)<1.1&&Math.abs(z+.5-pz)<1.1&&Math.abs(y+.5-py)<1)return bark[1]}}
    /* bare twigs on the sick tree */
    for(const[a,r]of twigs){for(let s=0;s<6;s++){const px=c+Math.cos(a)*(r+s*.6),pz=cz+Math.sin(a)*(r+s*.6),py=30+s*1.1;if(Math.abs(x+.5-px)<.6&&Math.abs(z+.5-pz)<.6&&Math.abs(y+.5-py)<.6)return bark[3]}}
    /* the crown */
    for(const[px,py,pz,r,s]of cl){if(ell(x,y,z,px,py,pz,r,r*.8,r,s)){const h=hash3(x+s,y,z);if(well&&h<.08)return gold;return jit(leaf[Math.floor(h*4)],x,y,z,.14)}}
    return null})}
const ELGEO={};
function elderMesh(well){const k=well?1:0,g=ELGEO[k]||(ELGEO[k]=elderGeo(well));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.scale.setScalar(VS*.5);m.castShadow=true;m.receiveShadow=true;return m}
const ELST=STATIONS.find(s=>s.lk==='elder');
function elderLook(){if(!ELST)return;const well=elHealed();if(ELST.elWell===well&&ELST.mesh&&ELST.mesh.userData.el)return;ELST.elWell=well;if(ELST.mesh)scene.remove(ELST.mesh);
  const g=new T.Group();g.userData.el=1;g.add(elderMesh(well));g.position.set(ELST.x*VS,ELST.y*VS-.25,ELST.z*VS);scene.add(g);ELST.mesh=g;ELST.r=2.6;ELST.h=6;ELST.label='The Elder Tree'}
elderLook();
/* falling leaves round the sick tree, sparkles round the healed one */
const ELLEAF=[];
/* ---- sick roots ---- */
function rootGeo(well){return vmodel(19,9,5,(x,y,z)=>{const t=(x+.5)/19,mid=Math.sin(t*Math.PI)*5.6,w=1.6+Math.abs(t-.5)*1.6;
  if(y+.5>=mid-w/2&&y+.5<=mid+w/2+.4&&Math.abs(z-2)<=1&&x>0&&x<18){const B=well?[hx(0x4a2c16),hx(0x6a4220),hx(0x8a5a2e)]:[hx(0x4a443c),hx(0x6a6258),hx(0x8a8274)];
    if((x===5||x===13)&&y===Math.round(mid))return hx(0x1a1410);return jit(B[Math.min(2,Math.floor((y+.5-(mid-w/2))/w*3))],x,y,z)}
  if(well&&x===9&&z===2&&y===8)return hx(0x68b84a);
  if((x<=2||x>=16)&&y===0)return hx(0x3a2a1a);return null})}
const ELRG={};
function elRootMesh(well){const k=well?1:0,g=ELRG[k]||(ELRG[k]=rootGeo(well));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.scale.setScalar(VS*.5);m.castShadow=true;
  if(well){const sh=new T.Group();part(.06,.3,.06,0x3e8a3a,0,.15,0,sh);part(.18,.06,.06,0x68b84a,-.08,.32,0,sh);part(.18,.06,.06,0x94d468,.08,.36,0,sh);sh.position.set(0,4.4*.25,0);m.add(sh);sh.scale.setScalar(1/(VS*.5))}
  return m}
const ELROOTS=[];
function elRoots(){const s=elS();for(let i=0;i<ELSICK.length;i++){let R=ELROOTS[i];
    if(s.st===0){if(R){scene.remove(R.g);const j=STATIONS.indexOf(R.s);if(j>=0)STATIONS.splice(j,1);ELROOTS[i]=null}continue}
    const well=!!(s.wr&1<<i);if(R&&R.well===well)continue;const sp=R?R.sp:elSpot(ELSICK[i]);if(!sp)continue;
    if(R){scene.remove(R.g)}else{const gy=groundV(Math.floor((sp.tx+.5)*TV),Math.floor((sp.ty+.5)*TV))+1;R={sp,s:{kind:'eroot',el:1,i,x:(sp.tx+.5)*TV,z:(sp.ty+.5)*TV,y:gy,h:1.5,r:1.2,label:'A sick root'}};STATIONS.push(R.s);ELROOTS[i]=R}
    R.well=well;R.g=new T.Group();R.g.add(elRootMesh(well));R.g.position.set(R.s.x*VS,R.s.y*VS-.1,R.s.z*VS);R.g.rotation.y=i*.9;scene.add(R.g)}}
const hasCan=()=>S.eq.main==='eq_can'||Object.values(S.eq).includes('eq_can')||cnt('eq_can')>0;
function elWater(R){const s=elS(),i=R.i;swing(.3,null);
  if(s.st!==1)return say('A pale, sickly root pokes out of the ground.');
  if(s.wr&1<<i)return say('The root is drinking deep. It looks much better already.');
  if(!hasCan())return say('This root of the Elder Tree is parched and grey. Water it with a watering can (the general store sells them).');
  swing(.6,null);s.wr|=1<<i;const n=elBits(s.wr);sfx('splash');say('You water the sick root. It drinks deep, and a green shoot pushes up. ('+n+'/3 roots watered)'+(n>=3?' The Elder Tree will want to hear.':''));elRoots();save()}
/* ---- blighted roots: rooted mini-bosses on the Shattered Expanse ---- */
MOBDEF.broot={n:'Blighted root',hp:400,spd:0,dmg:1,drop:[],gold:[0,0]};
{const _mm=makeMonster;makeMonster=function(type){if(type!=='broot')return _mm.apply(this,arguments);const root=new T.Group(),R={root,type,h:2.4};
  const pud=new T.Mesh(new T.CircleGeometry(1.2,24),new T.MeshBasicMaterial({color:0x1e0a32,transparent:true,opacity:.85}));pud.rotation.x=-Math.PI/2;pud.position.y=.04;root.add(pud);
  const ring=new T.Mesh(new T.RingGeometry(1.12,1.25,28),new T.MeshBasicMaterial({color:0xbe8cff,transparent:true,opacity:.5,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;root.add(ring);R.ring=ring;
  const dark=new T.MeshLambertMaterial({color:0x3a2448,emissive:0}),lite=new T.MeshLambertMaterial({color:0x5a3a6a}),glow=new T.MeshBasicMaterial({color:0xc896ff});
  R.segs=[];let par=root;for(let i=0;i<10;i++){const s=new T.Group();s.position.y=i?.26:0;par.add(s);const w=Math.max(.24,.66-i*.045);
    const b=new T.Mesh(boxG(w,.28,w),dark);b.position.y=.14;s.add(b);const hl=new T.Mesh(boxG(w*.35,.22,w*.35),lite);hl.position.set(-w*.3,.14,w*.3);s.add(hl);
    if(i%3===1){const th=new T.Mesh(boxG(.16,.05,.05),new T.MeshLambertMaterial({color:0x120818}));th.position.set(w/2+.06,.12,0);s.add(th)}
    if(i%2===0&&i){const gl=new T.Mesh(boxG(.05,.05,.05),glow);gl.position.set(0,.12,w/2+.01);s.add(gl)}
    R.segs.push(s);par=s}
  const head=new T.Group();head.position.y=.22;par.add(head);const hb=new T.Mesh(boxG(.62,.52,.56),new T.MeshLambertMaterial({color:0x6a3a9a,emissive:0}));hb.position.y=.2;head.add(hb);
  const eye=new T.Mesh(boxG(.2,.2,.04),new T.MeshBasicMaterial({color:0xe8d0ff}));eye.position.set(0,.26,.29);head.add(eye);const pu=new T.Mesh(boxG(.07,.07,.03),new T.MeshBasicMaterial({color:0x1a0a28}));pu.position.set(0,.26,.32);head.add(pu);R.head=head;
  return R}}
const ELB={sh:[],tg:[]};
function elBlightSpawn(){const s=elS();if(s.st!==1)return;const m=curReg();if(!m||m.id!=='shattered'||dead)return;const{tx,ty}=tilePos();
  for(let i=0;i<ELBLIGHT.length;i++){if(s.br&1<<i)continue;if(mobs.some(q=>q.broot&&q.bi===i&&!q.dead))continue;const sp=elSpot(ELBLIGHT[i]);if(!sp)continue;
    if(Math.hypot(sp.tx+.5-tx,sp.ty+.5-ty)>14)continue;const x=(sp.tx+.5)*TV,z=(sp.ty+.5)*TV;
    const q=spawnMob('broot',x,z,groundV(Math.floor(x),Math.floor(z))+1,{hp:ELBHP,max:ELBHP,broot:1,bi:i,ax:x,az:z,bcd:2+Math.random(),reg:0});q.R.root.scale.setScalar(1.3)}}
function elBlightTick(m,dt){const D=MOBDEF.broot;if(m.dead){if(!m._bd)elBeaten(m);return}
  m.x=m.ax;m.z=m.az;m.kx=m.kz=0;const tm=performance.now()/1000,R=m.R;
  m.lash=Math.max(0,(m.lash||0)-dt);const rear=m.lash>0?Math.sin((.5-m.lash)/.5*Math.PI):0;
  R.segs.forEach((s,i)=>{s.rotation.z=Math.sin(tm*1.7+m.bi+i*.3)*.06-rear*.05;s.rotation.x=Math.sin(tm*1.3+i*.4)*.04+rear*.06});R.ring.material.opacity=.35+.2*Math.sin(tm*3);
  const dx=pl.x-m.x,dz=pl.z-m.z,d=Math.hypot(dx,dz);R.root.rotation.y=Math.atan2(dx,dz);
  R.root.position.set(m.x*VS,m.y*VS,m.z*VS);if(m.hitT>0){m.hitT-=dt}
  m.bcd-=dt;if(m.bcd>0||d>32||dead)return;m.bcd=2.6+Math.random()*1.2;m.lash=.5;
  if(Math.random()<.5){const o=Math.random()*6.28;for(let j=0;j<9;j++){const a=o+j/9*6.283;ELB.sh.push({x:m.x,z:m.z,y:m.y+2,vx:Math.cos(a)*17,vz:Math.sin(a)*17,t:2.2,d:1,m})}sfx('swish')}
  else{ELB.tg.push({x:pl.x,z:pl.z,y:pl.y,r:4.5,t:1.1,d:2});sfx('talk')}}
function elBeaten(m){m._bd=1;const s=elS(),i=m.bi;if(s.st!==1||s.br&1<<i)return;s.br|=1<<i;const c=elBits(s.br);
  setTimeout(()=>{say('The blighted root shrivels away into the ground. ('+c+'/3)'+(c>=3?' The blight is gone. Go back to the Elder Tree.':''));sfx('lvl')},250);save()}
const ELSHM=new T.MeshBasicMaterial({color:0x8a40d8}),ELSHG=new T.MeshBasicMaterial({color:0xc070ff,transparent:true,opacity:.35});
function elBlightFx(dt){for(let i=ELB.sh.length-1;i>=0;i--){const s=ELB.sh[i];s.x+=s.vx*dt;s.z+=s.vz*dt;s.t-=dt;
    if(!s.mesh){s.mesh=new T.Group();const a=new T.Mesh(boxG(.26,.26,.26),ELSHM),b=new T.Mesh(boxG(.5,.5,.5),ELSHG),c2=new T.Mesh(boxG(.1,.1,.1),new T.MeshBasicMaterial({color:0xf4e8ff}));s.mesh.add(a,b,c2);scene.add(s.mesh)}
    s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);s.mesh.rotation.y+=dt*9;
    const gone=s.t<=0||s.m.dead||blockAt(Math.floor(s.x),Math.floor(s.y),Math.floor(s.z));
    if(!gone&&Math.hypot(s.x-pl.x,s.z-pl.z)<1.6&&Math.abs(s.y-(pl.y+1.5))<2.5){hurtPlayer(s.d,s.m);scene.remove(s.mesh);ELB.sh.splice(i,1);continue}
    if(gone){scene.remove(s.mesh);ELB.sh.splice(i,1)}}
  for(let i=ELB.tg.length-1;i>=0;i--){const q=ELB.tg[i];q.t-=dt;const k=1-q.t/1.1;
    if(!q.mesh){q.mesh=new T.Group();const f=new T.Mesh(new T.CircleGeometry(q.r*VS,28),new T.MeshBasicMaterial({color:0x5a288c,transparent:true,opacity:.2,depthWrite:false}));f.rotation.x=-Math.PI/2;
      const r=new T.Mesh(new T.RingGeometry(q.r*VS-.08,q.r*VS,32),new T.MeshBasicMaterial({color:0xb070f0,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;q.mesh.add(f,r);q.f=f;q.r2=r;
      q.mesh.position.set(q.x*VS,(groundV(Math.floor(q.x),Math.floor(q.z))+1)*VS+.06,q.z*VS);scene.add(q.mesh)}
    q.f.material.opacity=.15+.3*k;q.r2.material.opacity=.4+.5*k;
    if(q.t<=0){if(Math.hypot(q.x-pl.x,q.z-pl.z)<q.r)hurtPlayer(q.d,{});scene.remove(q.mesh);ELB.tg.splice(i,1);
      /* a root bursts out */const sp=new T.Mesh(boxG(.3,1.6,.3),new T.MeshLambertMaterial({color:0x3a2448,transparent:true}));sp.position.set(q.x*VS,q.mesh.position.y+.8,q.z*VS);scene.add(sp);
      const t0=performance.now();const st=()=>{const t=(performance.now()-t0)/1000;sp.scale.y=Math.max(.01,1-t*2);sp.material.opacity=Math.max(0,1-t*2);if(t<.5)requestAnimationFrame(st);else scene.remove(sp)};st()}}
  if(dead||!mobs.some(m=>m.broot&&!m.dead)){for(const s of ELB.sh)scene.remove(s.mesh);for(const q of ELB.tg)if(q.mesh)scene.remove(q.mesh);ELB.sh.length=0;ELB.tg.length=0}}
/* ---- chopping the Elder Tree ---- */
let ELAFK=null;const ELPEND=[];
function elStop(why){if(!ELAFK)return;const A=ELAFK;ELAFK=null;const mins=Math.max(1,Math.round((performance.now()-A.t0)/60000));
  if(why!==false)say((why||'You stop chopping.')+(A.got?' ('+A.got+' '+elLname(A.log,A.got)+', '+fmtN(A.xp)+' Woodcutting XP in '+mins+' min)':''))}
function elStart(){const r=elRates();if(!r){say('You need an axe to chop the Elder Tree.');return swing(.3,null)}
  if(S.food<=0){say('You\'re too hungry to chop. Eat something first.');return swing(.3,null)}
  ELAFK={x:pl.x,z:pl.z,sw:0,la:0,xa:0,t0:performance.now(),hitAt:performance.now(),got:0,xp:0,log:r.log};
  say('You start chopping at the Elder Tree: '+elLname(r.log,2)+', about '+fmtN(r.afk.logs)+' an hour. Move or HIT again to stop (EAT keeps you chopping).')}
function elTreeHit(){if(ELAFK){const t=performance.now(),gap=t-ELAFK.hitAt;ELAFK.hitAt=t;if(gap<700)return swing(.2,null);elStop();return swing(.3,null)}
  if(!elMainDone()&&elS().st===0){sfx('talk');swing(.3,null);return say('The old tree stirs in its sleep. "Not my bark, little woodcutter. Come back when Elder Rowan has nothing left to teach you."')}
  if(!elHealed()){swing(.3,null);return openPanel('elder')}
  elStart()}
function elAfkTick(dt){for(let i=ELPEND.length-1;i>=0;i--){const p=ELPEND[i];p.t-=dt;if(p.t>0)continue;ELPEND.splice(i,1);give(p.k,1);floatText('+1 '+elLname(p.k,1),'#7cd060')}
  if(!ELAFK)return;const m=curReg();
  if(dead||!m||m.id!=='briarwood'||S.dun)return elStop(false);
  if(Math.hypot(pl.x-ELAFK.x,pl.z-ELAFK.z)>.6)return elStop();
  if(S.food<=0)return elStop('You\'re too hungry to keep chopping. Eat something!');
  const r=elRates();if(!r)return elStop('You need an axe to chop the Elder Tree.');ELAFK.log=r.log;
  ELAFK.la+=r.afk.logs*dt/3600;
  if(ELAFK.la>=1){ELAFK.la-=1;ELAFK.xa+=r.afk.xp/r.afk.logs;const x=Math.floor(ELAFK.xa+1e-6);ELAFK.xa=Math.max(0,ELAFK.xa-x);if(x>0){addXp(WC,x);ELAFK.xp+=x}ELPEND.push({t:.5,k:r.log});ELAFK.got++;wear('axe',1)}
  if((ELAFK.sw-=dt)<=0){ELAFK.sw=1.6;swing(.7,'axe');sfx('chop');if(ELST&&ELST.mesh){const g=ELST.mesh;g.rotation.z=.006;setTimeout(()=>g.rotation.z=0,120)}}
  /* face the tree while chopping */
  if(ELST){const a=Math.atan2(ELST.x-pl.x,ELST.z-pl.z);if(typeof faceTo==='function')faceTo(a)}}
/* the grove keeps monsters away */
function elGrove(dt){if(!ELST)return;for(const m of mobs){if(m.dead||m.dun||m.wb||m.ibb||m.broot)continue;const dx=m.x-ELST.x,dz=m.z-ELST.z,d=Math.hypot(dx,dz);if(d<20.6){const l=d||1;m.x+=dx/l*9.4*dt;m.z+=dz/l*9.4*dt}}}
/* ---- the quest panel ---- */
const ELREW='Chop the Elder Tree any time, even while you\'re away',ELDESC='The Elder Tree on Briarwood is sick: bring it one log of every wood, water its sick roots on three islands and cut out the blighted roots on the Shattered Expanse.';
const elMissing=()=>ELLOGS.filter((k,i)=>!(elS().lg&1<<i));
const elPartsDone=()=>{const s=elS();return elBits(s.lg)>=6&&elBits(s.wr)>=3&&elBits(s.br)>=3};
function elChecklist(){const s=elS(),li=(ok,t)=>'<div class="row"><span class="grow" style="'+(ok?'color:#2f8a3a':'')+'">'+(ok?'✓ ':'• ')+t+'</span></div>';
  return li(elBits(s.lg)>=6,'One log of every wood ('+elBits(s.lg)+'/6)'+(elBits(s.lg)<6?': '+elMissing().map(k=>elLname(k,1)).join(', '):''))+ELSICK.map((d,i)=>li(s.wr&1<<i,'Water the sick root on '+d.n)).join('')+li(elBits(s.br)>=3,'Cut out the blighted roots on the Shattered Expanse ('+elBits(s.br)+'/3)')}
function elRateHTML(){const r=elRates();if(!r)return'<p class="dim">Equip an axe to chop the Elder Tree.</p>';
  return'<div class="talk"><p><b>With your axe at Woodcutting '+lv(WC)+':</b> '+esc(nm(r.log))+'<br>About <b>'+fmtN(r.afk.logs)+'</b> logs and <b>'+fmtN(r.afk.xp)+'</b> XP an hour<br><small>Chopping '+(r.k==='tree'?'trees':r.k==='void'?'void trees':r.k+' trees')+' yourself: about '+fmtN(r.hand.logs)+' logs and '+fmtN(r.hand.xp)+' XP an hour (not counting walking).</small></p></div>'}
function elHTML(){const s=elS();
  if(!elMainDone()&&s.st===0)return'<div class="talk"><p>“Hmm? A little one, chattering at my roots. I am old, and tired, and my roots ache. Come back when Elder Rowan has nothing left to teach you.”</p></div><p class="dim">Finish all of Elder Rowan\'s quests first.</p>';
  if(s.st===0)return'<h4>! '+ELQ+'</h4><div class="talk"><p>“You have grown, woodcutter. Elder Rowan speaks of you; the wind carries his words to me. I am the Elder Tree, and my roots run under the sea to every isle. They are sick. Will you help an old tree?”</p></div><p class="dim">'+ELDESC+'</p><p>Reward: '+ELREW+'</p><button class="sb wide primary" data-elt="acc">Accept quest</button>';
  if(s.st===1){const all=elPartsDone();return'<h4>▶ '+ELQ+'</h4><div class="talk"><p>“'+(all?'I can feel it: the roots are drinking, and the blight is gone. Come, let me thank you.':'Bring me one log of every wood that grows, so I may remember the forests. Water my sick roots on Briarwood, the Ashfall Coast and the Ironcrest Highlands. And the void blight has crept along my roots to the Silent Spires on the Shattered Expanse: cut it out.')+'”</p></div>'+elChecklist()+
    (elBits(s.lg)<6?'<button class="sb wide" data-elt="logs">Give logs</button>':'')+(all?'<button class="sb wide primary" data-elt="done">Complete quest</button>':'')+'<p class="dim">Reward: '+ELREW+'</p>'}
  return'<h4>✓ '+ELQ+'</h4><div class="talk"><p>“Chop at my bark whenever you like, woodcutter. I will give you a little wood, and a little wisdom, for as long as you keep at it.”</p></div><p class="dim">HIT the Elder Tree to chop it. You keep chopping until you move or HIT again; EAT keeps you chopping. You stop when you get too hungry, and nothing is chopped while the game is closed.</p>'+elRateHTML()}
function elGiveLogs(){const s=elS();let n=0;ELLOGS.forEach((k,i)=>{if(s.lg&1<<i||cnt(k)<1)return;take(k,1);s.lg|=1<<i;n++});
  if(!n)return say('“I would remember the forests: one log of every wood. You still need '+elMissing().map(k=>elLname(k,1)).join(', ')+'.”');
  sfx('buy');say(elBits(s.lg)>=6?'“Wood, oak, willow, maple, yew... and void. I remember them all now. Thank you.”':'“Ah, '+n+' more. I still need '+elMissing().map(k=>elLname(k,1)).join(', ')+'.”');save()}
function elFinish(){const s=elS();if(s.st!==1||!elPartsDone())return;s.st=2;elStop(false);elderLook();sfx('lvl');
  if(ELST){const L=[];for(let k=0;k<40;k++){const p=new T.Mesh(boxG(.14,.14,.14),new T.MeshBasicMaterial({color:k%3?0xf8dc68:0x86c464,transparent:true}));p.position.set(ELST.x*VS+(Math.random()-.5)*8,ELST.y*VS+6+Math.random()*4,ELST.z*VS+(Math.random()-.5)*8);scene.add(p);L.push(p)}
    const t0=performance.now();const st=()=>{const t=(performance.now()-t0)/1000;for(const p of L){p.position.y-=.02;p.rotation.y+=.1;p.material.opacity=Math.max(0,1-t/2.5)}if(t<2.5)requestAnimationFrame(st);else for(const p of L)scene.remove(p)};st()}
  toast('Quest complete: '+ELQ+'! The Elder Tree is well again. You can chop it any time.','#f0c040');save()}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='elder'){$('#ptabs').innerHTML='';$('#ptitle').textContent='The Elder Tree';$('#pbody').innerHTML=elHTML();return}
  const r=_rp.apply(this,arguments);
  if(pnOpen==='quests'){const s=elS();if(s.st||elMainDone()){const b=$('#pbody'),p=b.querySelector('p.dim:last-child'),h='<h4>The Elder Tree</h4><div class="row q '+(s.st===1?'now':s.st===2?'done':'')+'"><div class="grow"><b>'+(s.st===2?'✓ ':'')+ELQ+'</b><small>'+(s.st===0?'Talk to the Elder Tree on Briarwood Isle.':s.st===1?(elPartsDone()?'Return to the Elder Tree.':ELDESC):ELREW+'.')+'</small></div></div>';
    if(p)p.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)}}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-elt]');if(!b||pnOpen!=='elder')return;const a=b.dataset.elt,s=elS();
  if(a==='acc'&&s.st===0&&elMainDone()){s.st=1;toast('Quest started: '+ELQ,'#c8a060');sfx('talk');elRoots();save()}
  else if(a==='logs'&&s.st===1)elGiveLogs();else if(a==='done')elFinish();renderPanel()});
/* ---- HIT ---- */
{const _us=useStation;useStation=function(s){if(s===ELST)return elTreeHit();if(s.kind==='eroot')return elWater(s);if(ELAFK&&s!==ELST)elStop();return _us.apply(this,arguments)}}
{const _hw=hitWord;hitWord=function(t){if(t&&t.kind==='station'){if(t.ref===ELST)return ELAFK?'STOP':elHealed()?'CHOP':'TALK';if(t.ref.kind==='eroot')return elS().st===1&&!(elS().wr&1<<t.ref.i)?'WATER':'LOOK'}return _hw.apply(this,arguments)}}
/* ---- every frame ---- */
let elT=0;
function elderTick(dt){elAfkTick(dt);elLeafFrame(dt);elGrove(dt);elBlightFx(dt);for(const m of mobs)if(m.broot&&m.dead&&!m._bd)elBeaten(m);
  if((elT-=dt)>0)return;elT=.5;elderLook();elRoots();elBlightSpawn();
  /* leaves drift off the sick tree */
  if(ELST&&!elHealed()&&Math.hypot(pl.x-ELST.x,pl.z-ELST.z)<80&&ELLEAF.length<8){const p=new T.Mesh(boxG(.12,.04,.12),new T.MeshLambertMaterial({color:Math.random()<.5?0xb8b070:0xa89a58}));
    p.position.set(ELST.x*VS+(Math.random()-.5)*7,ELST.y*VS+6+Math.random()*3,ELST.z*VS+(Math.random()-.5)*7);scene.add(p);ELLEAF.push({p,t:0})}
  for(let i=ELLEAF.length-1;i>=0;i--){const L=ELLEAF[i];L.t+=.5;if(L.t>6){scene.remove(L.p);ELLEAF.splice(i,1)}}}
function elLeafFrame(dt){for(const L of ELLEAF){L.p.position.y-=dt*.9;L.p.position.x+=Math.sin(performance.now()/400+L.t)*dt*.6;L.p.rotation.y+=dt*2;if(L.p.position.y<(ELST?ELST.y*VS:0))L.p.position.y=ELST.y*VS}}
if(window.SQ3D_TEST)window.__sqel={elS,elRates,elSpot,ELSICK,ELBLIGHT,ELST,get afk(){return ELAFK},elFinish,elBeaten,elRoots,elTreeHit};

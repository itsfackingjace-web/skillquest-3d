/* ===== 05 nodes: trees, rocks, ore veins, bushes, cacti and mushrooms from SkillQuest's map ===== */
function vmodel(sx,sy,sz,fill){
  const G=new Array(sx*sy*sz).fill(null),at=(x,y,z)=>x<0||y<0||z<0||x>=sx||y>=sy||z>=sz?null:G[(y*sz+z)*sx+x];
  for(let y=0;y<sy;y++)for(let z=0;z<sz;z++)for(let x=0;x<sx;x++)G[(y*sz+z)*sx+x]=fill(x,y,z);
  const P=[],N=[],C=[],I=[],ox=sx/2,oz=sz/2;
  for(let y=0;y<sy;y++)for(let z=0;z<sz;z++)for(let x=0;x<sx;x++){const col=at(x,y,z);if(!col)continue;
    for(const F of FACES){const n=F.n;if(at(x+n[0],y+n[1],z+n[2]))continue;const b=P.length/3,av=[];
      for(let i=0;i<4;i++){const c=F.cs[i],o=F.ao[i],nx=x+n[0],ny=y+n[1],nz=z+n[2];
        const s1=at(nx+o[0][0],ny+o[0][1],nz+o[0][2])?1:0,s2=at(nx+o[1][0],ny+o[1][1],nz+o[1][2])?1:0,s3=at(nx+o[2][0],ny+o[2][1],nz+o[2][2])?1:0;
        const a=(s1&&s2)?0:3-s1-s2-s3;av.push(a);const k=AOV[a]*F.sh*(col[3]||1);
        P.push(x+c[0]-ox,y+c[1],z+c[2]-oz);N.push(n[0],n[1],n[2]);C.push(col[0]*k,col[1]*k,col[2]*k)}
      if(av[0]+av[2]>=av[1]+av[3])I.push(b,b+1,b+2,b,b+2,b+3);else I.push(b+1,b+2,b+3,b+1,b+3,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();return g}
const jit=(c,x,y,z,a=.12)=>{const k=1-a/2+hash3(x,y,z)*a;return[c[0]*k,c[1]*k,c[2]*k]};
const ell=(x,y,z,cx,cy,cz,rx,ry,rz,s)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2+((z+.5-cz)/rz)**2<=1-.22*hash3(x+s,y,z);
const TRUNK=hx(0x7a5236),PTRUNK=hx(0x6a4a33),SNOWC=hx(0xf4f8fc);
const ORECOL={ore:hx(0xc07848),gold:hx(0xf8d048),mith:hx(0x5870e8),adam:hx(0x40b868),obi:hx(0xc07848),obg:hx(0xf8d048),obm:hx(0x5870e8),oba:hx(0x40b868)};
function roundTree(v,leaf,leaf2,big,opts={}){const s=v*37,W=big?13:11,Hh=big?16:13,c=W/2,th=big?7:6;
  return vmodel(W,Hh,W,(x,y,z)=>{const tr=big?(x>=c-1&&x<c+1&&z>=c-1&&z<c+1):(x===Math.floor(c)&&z===Math.floor(c));
    if(tr&&y<th+1)return jit(TRUNK,x,y,z);
    const R=big?4.6:3.6,cy=th+R*.75;
    if(opts.willow){if(ell(x,y,z,c,cy,c,R+.6,R*.6,R+.6,s))return jit(lerp3(leaf,leaf2,hash3(x,y+s,z)),x,y,z);
      const d=Math.hypot(x+.5-c,z+.5-c);if(d>R-.6&&d<R+.8&&y>2&&y<cy&&hash3(x,s,z)<.45)return jit(leaf2,x,y,z);return null}
    if(ell(x,y,z,c,cy,c,R,R*.82,R,s)||ell(x,y,z,c+R*.55,cy-1,c-R*.3,R*.62,R*.55,R*.62,s+5)||ell(x,y,z,c-R*.5,cy-1.2,c+R*.4,R*.6,R*.55,R*.6,s+9))
      return jit(opts.multi?opts.multi[Math.floor(hash3(x,y+s,z)*opts.multi.length)]:lerp3(leaf,leaf2,hash3(x+s,y,z)*.8),x,y,z);return null})}
function pineTree(v,snowy){const s=v*53,W=11,c=5.5;return vmodel(W,17,W,(x,y,z)=>{if(x===5&&z===5&&y<14)return jit(PTRUNK,x,y,z);
  for(let i=0;i<5;i++){const rr=4.4-i*.85,cy=4+i*2.4;if(ell(x,y,z,c,cy,c,rr,1.35,rr,s+i*7)){const top=!ell(x,y+1,z,c,cy,c,rr,1.35,rr,s+i*7);return snowy&&top?SNOWC:jit(hx(0x3c7c58),x,y,z)}}
  if(x===5&&z===5&&y>=14&&y<16)return snowy?SNOWC:hx(0x3c7c58);return null})}
function yewTree(v){const s=v*71,W=11,c=5.5;return vmodel(W,18,W,(x,y,z)=>{if(x===5&&z===5&&y<8)return jit(hx(0x5a3a20),x,y,z);
  if(ell(x,y,z,c,10,c,3.8,6.5,3.8,s))return jit(lerp3(hx(0x2c6a50),hx(0x1e4a3a),hash3(x,y,z)),x,y,z);return null})}
function cactus(v){const s=v*13;return vmodel(7,8,7,(x,y,z)=>{const g=jit(hx(0x5aa046),x,y,z,.16);
  if(x===3&&z===3&&y<7)return g;if(y>=2&&y<5&&((x===1&&z===3&&y>=3)||(x===2&&z===3&&y===3)))return g;if(y>=3&&y<6&&((x===5&&z===3&&y>=4)||(x===4&&z===3&&y===4)))return g;
  if(y===7&&x===3&&z===3&&hash3(v,1,2)<.6)return hx(0xf08aa0);return null})}
function bush(v,kind,picked){const s=v*17,W=9,c=4.5;/* model unit is half a voxel */
  return vmodel(W,8,W,(x,y,z)=>{if(!ell(x,y,z,c,3.2,c,4.2,3.6,4.2,s))return null;
    const out=!ell(x,y,z,c,3.2,c,3.4,2.9,3.4,s+1);
    if(!picked&&out&&hash3(x+s,y,z)<.16)return kind==='nutbush'?hx(0x9a6a38):hx(0xd83850);
    return jit(kind==='nutbush'?lerp3(hx(0x5f8a3a),hx(0x4a7030),hash3(x,y,z)):lerp3(hx(0x4f9e4a),hx(0x3a8040),hash3(x,y,z)),x,y,z)})}
function shrooms(v,picked){const pts=[[2,2,4],[6,4,3],[3,6,2]];return vmodel(9,6,9,(x,y,z)=>{
  for(const[px,pz,h]of pts){const hh=picked?1:h;if(x===px&&z===pz&&y<hh)return hx(0xf2ead8);
    if(!picked&&y===h&&Math.abs(x-px)<=1&&Math.abs(z-pz)<=1)return(x+z+v)%3===0?hx(0xfbf6ee):hx(0xd8423a);
    if(!picked&&y===h+1&&x===px&&z===pz)return hx(0xd8423a)}return null})}
function rock(v,kind,big,rubble){const s=v*29,W=big?11:9,c=W/2,ore=ORECOL[kind];
  return vmodel(W,big?7:6,W,(x,y,z)=>{const R=rubble?2.6:big?5:3.9,ry=rubble?1.2:big?3.8:3;
    if(!ell(x,y,z,c,rubble?0:.6,c,R,ry,R*.9,s))return null;
    if(ore&&!rubble&&hash3(x+s,y*3,z)<.2)return ore;
    return jit(lerp3(hx(0x9a948c),hx(0x7e7a74),hash3(x,y+s,z)),x,y,z,.18)})}
/* Ashfall's and No Man's Land's dead trees: a charred trunk with bare crooked limbs (2D 050's 'dead' sprite) */
function deadTree(v,big){const s=v*41,W=11,c=5;const ch=hx(0x3a302c),ch2=hx(0x2a2220),lim=[[1,0,6,5],[-1,0,8,4],[0,1,10,3],[0,-1,7,4],[1,1,11,2]];
  return vmodel(W,15,W,(x,y,z)=>{const tw=big?2:1;if(x>=c&&x<c+tw&&z>=c&&z<c+tw&&y<13)return jit(y<2?ch2:ch,x,y,z,.16);
    for(const[dx,dz,y0,n]of lim){if(hash3(dx+s,dz,y0)<.25)continue;for(let k=1;k<=n;k++){const px=c+dx*k,pz=c+dz*k,py=y0+Math.floor(k*.8);if(x===px&&z===pz&&y===py)return jit(ch,x,y,z,.2)}}
    return null})}
/* the Shattered Expanse's void trees: dark bark, a crown of purple-black leaves with violet glints (2D 050's 'dark' sprite) */
function voidTree(v){const s=v*59,W=11,Hh=14,c=5.5;const bark=hx(0x3c2a3c),l1=hx(0x3c2a58),l2=hx(0x22163a),gl=hx(0x9a6ae0);
  return vmodel(W,Hh,W,(x,y,z)=>{if(x===5&&z===5&&y<7)return jit(bark,x,y,z);
    if(ell(x,y,z,c,9.4,c,3.7,3,3.7,s)||ell(x,y,z,c-2.2,7.6,c+.6,2.2,1.8,2.2,s+3)||ell(x,y,z,c+2.2,7.6,c-.6,2.2,1.8,2.2,s+7)||ell(x,y,z,c,11.6,c,2.2,1.8,2.2,s+11)){
      const h=hash3(x+s,y,z);return h<.07?gl:jit(lerp3(l1,l2,h),x,y,z)}return null})}
function stump(v,big){return vmodel(big?2:1,2,big?2:1,(x,y,z)=>y===1?hx(0xb08860):hx(0x6e4a2e))}
/* template sets: [geometry, unit scale]; built once */
const TPL={};
function tpl(k,st,v){const key=k+st+v;if(TPL[key])return TPL[key];let g,u=1;
  const dep=st===1;
  if(k[0]==='D')g=dep?stump(v,k==='Doak'):deadTree(v,k==='Doak'||k==='Dyew');
  else if(k==='void')g=dep?stump(v):voidTree(v);
  else if(k==='tree')g=dep?stump(v):roundTree(v,hx(0x6abf4f),hx(0x3f9a4c));
  else if(k==='oak')g=dep?stump(v,1):roundTree(v,hx(0x4c9a3a),hx(0x2f7030),1);
  else if(k==='willow')g=dep?stump(v):roundTree(v,hx(0x9cd070),hx(0x6fae4a),0,{willow:1});
  else if(k==='maple')g=dep?stump(v):roundTree(v,0,0,0,{multi:[hx(0xd0582a),hx(0xf08a40),hx(0xa83a20),hx(0xe8a040)]});
  else if(k==='yew')g=dep?stump(v):yewTree(v);
  else if(k==='pine'||k==='pinesnow')g=dep?stump(v):pineTree(v,k==='pinesnow');
  else if(k==='cactus'){g=dep?stump(v):cactus(v);if(dep)u=.6}
  else if(k==='bush'||k==='nutbush'){g=bush(v,k,dep);u=.5}
  else if(k==='shroom'){g=shrooms(v,dep);u=.4}
  else{const big=k==='boulder'||k[0]==='o'&&k.length===3;g=rock(v,k==='rock'||k==='boulder'?null:k,big,dep);u=big?1:.85}
  return TPL[key]={g,u}}
const NODE_SOLID={tree:1,void:1,pine:1,oak:1,willow:1,maple:1,yew:1,cactus:1,rock:1,boulder:1,ore:1,gold:1,mith:1,adam:1,obi:1,obg:1,obm:1,oba:1,bush:1,nutbush:1};
const nodeSolid=n=>n.st===0&&NODE_SOLID[n.k];
const nodeBase=n=>{const vx=n.tx*TV+1,vz=n.ty*TV+1;return Math.min(groundV(vx,vz),groundV(vx+1,vz+1),groundV(vx,vz+1),groundV(vx+1,vz))+1};
for(const n of NODES){n.gy=nodeBase(n);n.hp=NK[n.k].hp;n.var=hash3(n.tx,1,n.ty)<.5?0:1;n.rot=Math.floor(hash3(n.tx,2,n.ty)*4);n.sc=.9+hash3(n.tx,3,n.ty)*.2;
  n.snow=n.k==='pine'&&(tAt(n.tx,n.ty)===4)}
/* one instanced mesh per model; only nodes near you are drawn, refreshed as you move */
const nodeMat=new T.MeshLambertMaterial({vertexColors:true});
const _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_up=new T.Vector3(0,1,0);
const IMS=new Map(),CAP={};
const tkey=n=>(n.snow?'pinesnow':n.dead?'D'+n.k:n.k);
for(const n of NODES){const k=tkey(n)+n.var;CAP[k]=(CAP[k]||0)+1}
function imFor(key,cap){let im=IMS.get(key);if(!im){const[k,st,v]=[key.slice(0,-2),+key.slice(-2,-1),+key.slice(-1)];const t=tpl(k,st,v);im=new T.InstancedMesh(t.g,nodeMat,cap);im.u=t.u;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.count=0;scene.add(im);IMS.set(key,im)}return im}
let cellsDirty=true,lastCX=-1e9,lastCZ=-1e9;
const cells={size:0,values:()=>[]};
function updateCells(px,pz,Rt){if(!cellsDirty&&Math.hypot(px-lastCX,pz-lastCZ)<3)return;cellsDirty=false;lastCX=px;lastCZ=pz;
  for(const im of IMS.values())im.count=0;let n2=0;
  for(const n of NODES){if(n.gone)continue;const dx=n.tx-px,dz=n.ty-pz;if(dx*dx+dz*dz>Rt*Rt)continue;
    const base=tkey(n),key=base+n.st+n.var,im=imFor(key,CAP[base+n.var]);
    _p.set((n.tx*TV+1.5)*VS,n.gy*VS-.05,(n.ty*TV+1.5)*VS);_q.setFromAxisAngle(_up,n.rot*Math.PI/2);const sc=VS*im.u*(n.st?1:n.sc)*(n.pop||1);_s.set(sc,sc,sc);_m.compose(_p,_q,_s);
    im.setMatrixAt(im.count++,_m);n2++}
  for(const im of IMS.values())im.instanceMatrix.needsUpdate=true;cells.size=n2}
function nodeChanged(n){cellsDirty=true}
function flushCells(){}

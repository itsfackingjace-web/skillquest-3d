/* ===== 03 world: Hollow Island heights from SkillQuest's tile map, towns, buildings, voxel chunks ===== */
const AIR=0,GRASS=1,SOIL=2,ROCK=3,SAND=4,PATH=5,SNOW=6,WATER=7,PLANK=8,WALL=9,ROOF=10,DOOR=11,GLASS=12,SIGN=13,COBBLE=14,TIMBER=15,DFLOOR=16,DWALL=17,DCEIL=18,TORCH=19,
  DGRASS=25,BSAND=26,ASHB=27,SPATH=28,ICEB=29,VOIDG=30,LAVA=31,
  TUFT=20,FL_R=21,FL_Y=22,FL_B=23,FL_W=24;
const DECO=new Uint8Array(32);for(let i=20;i<25;i++)DECO[i]=1;
const SOLID=new Uint8Array(32);for(let i=1;i<20;i++)if(i!==WATER)SOLID[i]=1;for(let i=25;i<32;i++)SOLID[i]=1;

/* --- height field (metres above sea, one value per SkillQuest tile), built for Hollow and every island --- */
const LAND=t=>t!==0&&t!==14;
function buildHeights(m,TZ){const W=m.W,H=m.H,T=m.tile,BR=m.bridge,N2=W*H,HT=new Float32Array(N2),DL=new Int16Array(N2),ox=m.otx*7;
  const loc=(x,y)=>x<0||y<0||x>=W||y>=H?0:T[y*W+x];
  const q=[],DW=new Int16Array(N2).fill(-1);
  for(let i=0;i<N2;i++){const w=!LAND(T[i])||BR.has(i);DL[i]=w?0:-1;if(w)q.push(i)}
  for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(DL[j]<0){DL[j]=DL[i]+1;q.push(j)}}}
  const q2=[];for(let i=0;i<N2;i++){if(DL[i]>0){DW[i]=0;q2.push(i)}}
  for(let h=0;h<q2.length;h++){const i=q2[h],x=i%W,y=(i/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(DW[j]<0){DW[j]=DW[i]+1;q2.push(j)}}}
  const DM=new Int16Array(N2).fill(0),q3=[];
  for(let i=0;i<N2;i++)if(T[i]===3){const x=i%W,y=(i/W)|0;if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>loc(x+dx,y+dy)!==3)){DM[i]=1;q3.push(i)}}
  for(let h=0;h<q3.length;h++){const i=q3[h],x=i%W,y=(i/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(T[j]===3&&!DM[j]){DM[j]=DM[i]+1;q3.push(j)}}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,t=T[i],X=x+ox;let h;
    if(!LAND(t)||BR.has(i))h=-.7-Math.min(DW[i]<0?12:DW[i],10)*.5;
    else{const d=DL[i],n=fbm(nA,X,y,3,1/22);
      h=.55+1.4*sstep(Math.min(d,6)/6)+Math.min(d,24)*.04+n*.7*sstep(Math.min(d,6)/6);
      if(t===4)h+=.5+fbm(nB,X,y,2,1/20)*.7;
      if(t===5||t===15)h+=Math.abs(fbm(nB,X+300,y,2,1/14))*1.1;
      if(t===3)h+=2.2+Math.min(DM[i],9)*1.35+fbm(nC,X,y,2,1/6)*1.2;
      if(t===9)h-=.5;if(t===12)h=Math.min(h,.5);
      if((t===1||t===11)&&d>2)h-=.15}
    HT[i]=h}
  for(const z of TZ){let s=0,n=0;for(let y=Math.floor(z.y-z.r);y<=z.y+z.r;y++)for(let x=Math.floor(z.x-z.r);x<=z.x+z.r;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(LAND(T[i])&&!BR.has(i)&&Math.hypot(x-z.x,y-z.y)<z.r){s+=HT[i];n++}}z.h=n?Math.max(.9,s/n):1}
  const H2=HT.slice();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!LAND(T[i])||BR.has(i))continue;
    for(const z of TZ){const d=Math.hypot(x-z.x,y-z.y);if(d<z.r+5){const k=d<z.r?1:1-sstep((d-z.r)/5);H2[i]=lerp(H2[i],z.h,k)}}}
  for(let pass=0;pass<2;pass++){const S2=H2.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){s+=S2[i+dy*W+dx];n++}
    const v=s/n,land=LAND(T[i])&&!BR.has(i);H2[i]=land?Math.max(.35,v):Math.min(-.35,v)}}
  m.ht=H2;m.dl=DL}
{const TZ=MAP.TOWNS.map(t=>({x:t.x,y:t.y,r:t.id==='hollow_village'?13:t.id==='saltmere'?12:11}));
  for(const b of MAP.B){if(b.tx>=RTX0-60)continue;const cx=b.tx+b.w/2,cy=b.ty+1;if(!TZ.some(z=>Math.hypot(z.x-cx,z.y-cy)<z.r+4))TZ.push({x:cx,y:cy,r:5})}
  buildHeights(WMAPS[0],TZ);
  for(const m of WMAPS.slice(1)){const tz=[];if(m.town)tz.push({x:m.town.x-m.otx,y:m.town.y,r:m.town.r});buildHeights(m,tz)}}
const HT=WMAPS[0].ht,DL=WMAPS[0].dl;
function heightAtTile(fx,fy){/* bilinear in tile space, metres */
  const x=fx-.5,y=fy-.5,x0=Math.floor(x),y0=Math.floor(y),u=x-x0,v=y-y0,m=mapAt(x0+1);
  const g=(a,b)=>{if(!m)return-6;const lx=a-m.otx;return lx<0||b<0||lx>=m.W||b>=m.H?-6:m.ht[b*m.W+lx]};
  return lerp(lerp(g(x0,y0),g(x0+1,y0),u),lerp(g(x0,y0+1),g(x0+1,y0+1),u),v)}
function groundV(vx,vz){const m=heightAtTile((vx+.5)/TV,(vz+.5)/TV);return m<0?Math.floor(m/VS)+SEA:Math.max(SEA+1,Math.floor(m/VS)+SEA+1)}
const SURF={2:GRASS,3:ROCK,4:SNOW,5:SAND,6:SOIL,7:DGRASS,8:BSAND,9:LAVA,10:ASHB,11:SPATH,12:ICEB,13:VOIDG,15:SAND};
function surfAt(vx,vz){/* which ground block, with wobbly edges */
  const j=(hash3(vx,7,vz)-.5)*1.4,tx=Math.floor((vx+j)/TV),ty=Math.floor((vz-j)/TV),t=tAt(tx,ty);
  if(t===1){const m=mapAt(tx),d=m?m.dl[ty*m.W+tx-m.otx]:0;return d<=2?SAND:PATH}
  return SURF[t]||SAND}
/* zones: towns by name (for the area banner and safe zones) */
const ZONES=MAP.TOWNS.map(t=>({n:t.name,x:t.x,y:t.y,r:t.id==='hollow_village'?16:13}));for(const m of WMAPS)if(m.town)ZONES.push({n:m.town.n,x:m.town.x,y:m.town.y,r:m.town.r+3});
function zoneAt(tx,ty){for(const z of ZONES)if(Math.hypot(z.x-tx,z.y-ty)<z.r)return z;return null}
function regionName(tx,ty){if(S.dun&&dunFloor)return dunFloor.room||(dunFloor.D.floors===1&&dunFloor.D.ib)?dunFloor.D.n:dunFloor.D.n+' · floor '+(dunFloor.f+1);
  for(const I of ISLES)if(Math.hypot(I.x-tx,I.y-ty)<8)return I.n;const z=zoneAt(tx,ty);if(z)return z.n;const t=tAt(Math.floor(tx),Math.floor(ty));
  {const m=mapAt(Math.floor(tx));if(m&&m.k>=0){const L=m.R.lms.find(l=>(S.lm||{})[l.id]&&Math.hypot(m.otx+l.x-tx,l.y-ty)<7);return L?L.name:m.n}}
  if(t===0)return'Open sea';if(ty<80&&(t===4||t===3))return'Frostfang';if(ty>140&&(t===5||t===3))return'Dusthaven desert';return tx>150?'Saltmere coast':tx<60?'Western woods':'Hollow Island'}

/* --- buildings (SkillQuest's footprints, made 3D) --- */
const BLDS=MAP.B.map(b=>{const x0=b.tx*TV,x1=(b.tx+b.w)*TV,z1=(b.ty+2)*TV,z0=z1-7;let gy=-99;for(let x=x0;x<x1;x+=2)for(let z=z0;z<z1;z+=2)gy=Math.max(gy,groundV(x,z));gy+=1;return{...b,x0,x1,z0,z1,gy,wallC:hs(b.wall),roofC:hs(b.roof),signC:b.sc?hs(b.sc):null}});
const BLDCOL=new Map();
function stampBuildings(cx,cz,put){
  const X0=cx*CS,Z0=cz*CS,X1=X0+CS,Z1=Z0+CS;
  for(const b of BLDS){if(b.x1+1<X0||b.x0-1>=X1||b.z1+1<Z0||b.z0-3>=Z1)continue;
    const W=b.x1-b.x0,mid=b.x0+(W>>1),gy=b.gy,wh=7;
    for(let x=b.x0-1;x<=b.x1;x++)for(let z=b.z0-1;z<=b.z1;z++){/* stone foundation and a level floor */
      for(let y=gy-7;y<gy;y++)put(x,y,z,COBBLE,1);for(let y=gy;y<gy+wh+8;y++)put(x,y,z,AIR,1)}
    for(let x=b.x0-3;x<=b.x1+2;x++)for(let z=b.z0-3;z<=b.z1+3;z++){if(x>=b.x0-1&&x<=b.x1&&z>=b.z0-1&&z<=b.z1)continue;for(let y=gy;y<gy+4;y++)put(x,y,z,AIR,1)}
    for(let x=b.x0;x<b.x1;x++)for(let z=b.z0;z<b.z1;z++){
      const edgeX=x===b.x0||x===b.x1-1,edgeZ=z===b.z0||z===b.z1-1;
      for(let y=gy;y<gy+wh;y++){if(!(edgeX||edgeZ))continue;
        let id=(edgeX&&edgeZ)||y===gy+wh-1?TIMBER:WALL;
        if(z===b.z1-1&&Math.abs(x-mid)<=1&&y<gy+4)id=DOOR;
        else if((z===b.z1-1||z===b.z0)&&y>=gy+2&&y<=gy+4&&!edgeX&&(Math.abs(x-(b.x0+3))<=1||Math.abs(x-(b.x1-4))<=1))id=GLASS;
        else if(edgeX&&!edgeZ&&y>=gy+2&&y<=gy+4&&Math.abs(z-((b.z0+b.z1)>>1))<=1)id=GLASS;
        put(x,y,z,id,1)}
      if(!(edgeX||edgeZ))for(let y=gy;y<gy+wh;y++)put(x,y,z,WALL,1)}
    const D=b.z1-b.z0,cz2=(b.z0+b.z1-1)/2;
    for(let x=b.x0-1;x<=b.x1;x++)for(let z=b.z0-1;z<=b.z1;z++){const up=Math.floor((D/2+1)-Math.abs(z-cz2));
      const inside=x>=b.x0&&x<b.x1&&z>=b.z0&&z<b.z1;
      for(let k=0;k<=up;k++){const y=gy+wh+k;if(k===up||k===up-1&&!inside)put(x,y,z,ROOF,1);else if(inside)put(x,y,z,WALL,1)}}
    if(b.signC)for(let x=mid-2;x<=mid+2;x++)for(let y=gy+4;y<=gy+5;y++)put(x,y,b.z1,SIGN,1);
    if(b.smoke||b.k==='smith'||b.k==='dh_forge'||b.k==='fh_work'){const cxh=b.x1-3;for(let y=gy+wh;y<gy+wh+8;y++){put(cxh,y,b.z0+2,COBBLE,1);put(cxh+1,y,b.z0+2,COBBLE,1)}}
  }}
const BRT=WMAPS.flatMap(m=>[...m.bridge].map(i=>({tx:m.otx+i%m.W,ty:(i/m.W)|0})));
function stampBridges(cx,cz,put){const X0=cx*CS,Z0=cz*CS,dk=SEA+2;
  for(const b of BRT){const bx=b.tx*TV,bz=b.ty*TV;if(bx+TV+3<X0||bx-3>=X0+CS||bz+TV+3<Z0||bz-3>=Z0+CS)continue;
    const ns=isBridge(b.tx,b.ty-1)||isBridge(b.tx,b.ty+1)||(tAt(b.tx,b.ty-1)&&tAt(b.tx,b.ty+1)&&!(tAt(b.tx-1,b.ty)&&tAt(b.tx+1,b.ty)));
    for(let i=0;i<TV;i++)for(let w=-2;w<=TV+1;w++){const x=ns?bx+w:bx+i,z=ns?bz+i:bz+w,edge=w===-2||w===TV+1;
      put(x,dk,z,PLANK,1);for(let y=dk+1;y<dk+5;y++)put(x,y,z,AIR,1);if(edge){if((x+z)%3===0)put(x,dk+1,z,TIMBER,1);put(x,dk+2,z,TIMBER,1)}
      for(let y=dk-1;y>SEA-4&&(x+z)%6===0&&edge;y--)put(x,y,z,TIMBER,1)}}}
function bldAtV(vx,vz){for(const b of BLDS)if(vx>=b.x0-1&&vx<=b.x1&&vz>=b.z0-1&&vz<=b.z1)return b;return null}

/* --- chunk generation --- */
const chunks=new Map();
const ckey=(cx,cz)=>(cx+5000)*10000+(cz+5000);
function genChunk(cx,cz){if(cx*CS>=DOX-CS&&cx*CS<RTX0*TV-200)return genDunChunk(cx,cz);
  const d=new Uint8Array(CS*CS*H),tint=new Float32Array(CS*CS),x0=cx*CS,z0=cz*CS;let lo=H,hi=SEA+1;
  const hts=new Int16Array((CS+2)*(CS+2));
  for(let j=0;j<CS+2;j++)for(let i=0;i<CS+2;i++){const h=groundV(x0+i-1,z0+j-1);hts[j*(CS+2)+i]=h;if(h<lo)lo=h}
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const vx=x0+x,vz=z0+z,h=hts[(z+1)*(CS+2)+x+1];const wet=h<=SEA;
    let top=wet?(h<SEA-5?SAND:SAND):surfAt(vx,vz);
    const tx=Math.floor(vx/TV),ty=Math.floor(vz/TV),t=tAt(tx,ty);
    const slope=Math.max(...[-1,1].flatMap(o=>[Math.abs(h-hts[(z+1)*(CS+2)+x+1+o]),Math.abs(h-hts[(z+1+o)*(CS+2)+x+1])]));
    if(!wet&&slope>2&&top!==PATH)top=ROCK;
    const under=top===GRASS||top===PATH?SOIL:top===SNOW?(t===3?ROCK:SOIL):top===SAND?SAND:ROCK;
    for(let y=0;y<=h&&y<H;y++)d[(y*CS+z)*CS+x]=y===h?top:y>h-3?under:ROCK;
    if(wet)for(let y=h+1;y<=SEA;y++)d[(y*CS+z)*CS+x]=WATER;
    if(h+2>hi)hi=h+2;
    tint[z*CS+x]=clamp(.5+fbm(nB,vx*.02,vz*.02,2,1)*1.3,0,1);
    if((top===GRASS||top===DGRASS)&&!NODEAT.has(nkey(tx,ty))&&!zoneAt(tx,ty)){const r=hash3(vx,3,vz);
      if(r<.04)d[((h+1)*CS+z)*CS+x]=[FL_R,FL_Y,FL_B,FL_W][Math.floor(hash3(vx,9,vz)*4)];else if(r<.2)d[((h+1)*CS+z)*CS+x]=TUFT}

  }
  const put=(vx,y,vz,id,force)=>{const x=vx-x0,z=vz-z0;if(x<0||x>=CS||z<0||z>=CS||y<0||y>=H)return;const i=(y*CS+z)*CS+x;if(force||d[i]===AIR||DECO[d[i]]){d[i]=id;if(id&&y+1>hi)hi=y+1;if(y<lo)lo=y}};
  stampBuildings(cx,cz,put);stampBridges(cx,cz,put);
  return{cx,cz,data:d,tint,lo:Math.max(0,lo-1),hi:Math.min(H-1,hi+1),mesh:null,water:null};
}
function ensureData(cx,cz){const k=ckey(cx,cz);let c=chunks.get(k);if(!c){c=genChunk(cx,cz);chunks.set(k,c)}return c}

/* --- meshing --- */
const FACES=[[1,0,0,.84],[-1,0,0,.84],[0,1,0,1],[0,-1,0,.6],[0,0,1,.93],[0,0,-1,.93]].map(a=>{
  const n=a.slice(0,3),ax=n.findIndex(v=>v!==0),[u,v]=[0,1,2].filter(q=>q!==ax);
  let cs=[[0,0],[1,0],[1,1],[0,1]].map(([p,q])=>{const c=[0,0,0];c[ax]=n[ax]>0?1:0;c[u]=p;c[v]=q;return c});
  const e1=cs[1].map((x,i)=>x-cs[0][i]),e2=cs[2].map((x,i)=>x-cs[0][i]);
  const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0)cs=[cs[0],cs[3],cs[2],cs[1]];
  const ao=cs.map(c=>{const o1=[0,0,0],o2=[0,0,0];o1[u]=c[u]?1:-1;o2[v]=c[v]?1:-1;return[o1,o2,[o1[0]+o2[0],o1[1]+o2[1],o1[2]+o2[2]]]});
  return{n,cs,ao,sh:a[3]}});
const AOV=[.55,.72,.86,1];
const PAL={[SOIL]:hx(0x9c6a48),[ROCK]:hx(0x9a948c),[SAND]:hx(0xe8d09a),[PATH]:hx(0xcdb07c),[SNOW]:hx(0xe6edf4),[PLANK]:hx(0xb08050),[COBBLE]:hx(0x8e8a86),[TIMBER]:hx(0x6e4a2e),[DOOR]:hx(0x7a4a22),[GLASS]:hx(0xa8d8f8)};
Object.assign(PAL,{[BSAND]:hx(0x4e464a),[ASHB]:hx(0x6e625a),[SPATH]:hx(0xa8a294),[ICEB]:hx(0xcfe6f4),[VOIDG]:hx(0x4e4666)});
const G_DRY=hx(0x9cbc4e),G_LUSH=hx(0x4ea446),STEM=hx(0x4e9a40),DECOC={[FL_R]:hx(0xec5e5e),[FL_Y]:hx(0xf8d148),[FL_B]:hx(0x7b98f6),[FL_W]:hx(0xfbf6ee)};
function makeMesher(){
  /* shared by terrain chunks and small voxel models: get(x,y,z) returns a block id */
  const P=[],N=[],C=[],I=[];
  const emit=(F,lx,ly,lz,ox,oz,ct,cb,jt,get)=>{
    const b=P.length/3,n=F.n,nx=lx+n[0],ny=ly+n[1],nz=lz+n[2],av=[0,0,0,0];
    for(let i=0;i<4;i++){const c=F.cs[i],o=F.ao[i];P.push(ox+c[0],ly+c[1],oz+c[2]);N.push(n[0],n[1],n[2]);
      const s1=SOLID[get(nx+o[0][0],ny+o[0][1],nz+o[0][2])],s2=SOLID[get(nx+o[1][0],ny+o[1][1],nz+o[1][2])],s3=SOLID[get(nx+o[2][0],ny+o[2][1],nz+o[2][2])];
      const a=(s1&&s2)?0:3-s1-s2-s3;av[i]=a;const col=c[1]?ct:cb,k=AOV[a]*F.sh*jt;C.push(col[0]*k,col[1]*k,col[2]*k)}
    if(av[0]+av[2]>=av[1]+av[3])I.push(b,b+1,b+2,b,b+2,b+3);else I.push(b+1,b+2,b+3,b+1,b+3,b)};
  const box=(x1,y1,z1,x2,y2,z2,col)=>{for(const F of FACES){const b=P.length/3;for(const c of F.cs){P.push(c[0]?x2:x1,c[1]?y2:y1,c[2]?z2:z1);N.push(F.n[0],F.n[1],F.n[2]);C.push(col[0]*F.sh,col[1]*F.sh,col[2]*F.sh)}I.push(b,b+1,b+2,b,b+2,b+3)}};
  const geo=()=>{if(!I.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g};
  return{emit,box,geo,P,I}}
function colorsFor(id,y,wx,wz,k,b){
  if(id===DGRASS){const t=lerp3(hx(0x4a8a3a),hx(0x2f6a34),k);return[t,mul(t,.92),mul(t,.78),PAL[SOIL]]}
  if(id===LAVA){const c=hash3(wx,1,wz)<.3?[2.6,1.5,.4]:[2.3,.9,.25];return[c,c,c,c]}
  if(id===VOIDG){const c=mul(PAL[VOIDG],.95+hash3(wx,2,wz)*.15);return[c,mul(c,.9),mul(c,.8),c]}
  if(id>=DFLOOR&&id<=TORCH){const D=b||DUNS[0];if(id===DFLOOR){const c=((Math.floor(wx/TV)+Math.floor(wz/TV))&1)?D.floor:D.floor2;return[c,c,c,c]}
    if(id===TORCH){const c=[2.2,1.5,.6];return[c,c,c,c]}if(id===DCEIL){const c=mul(D.trim,.8);return[c,c,c,c]}const c=y>=CEIL-2?D.trim:mul(D.wall,y<FY+2?.85:1);return[c,c,c,c]}
  if(id===GRASS){const t=lerp3(G_DRY,G_LUSH,k);return[t,mul(t,.94),mul(t,.8),PAL[SOIL]]}
  if(id===WALL){const c=b?b.wallC:hx(0xe0d0b0);return[c,c,mul(c,.92),c]}
  if(id===ROOF){const c=b?b.roofC:hx(0xa04030),s=(y%2?1:.9);return[mul(c,s),mul(c,.85),mul(c,.85),mul(c,.7)]}
  if(id===SIGN){const c=b&&b.signC?b.signC:hx(0xe8c060);return[c,c,c,c]}
  if(id===ROCK){const q=[0x9c968e,0xa8a29a,0x8e8880][((y/3|0)%3+3)%3];const c=hx(q);return[mul(c,1.06),c,c,c]}
  if(id===SNOW)return[PAL[SNOW],mul(PAL[SNOW],.94),mul(PAL[SNOW],.9),PAL[SOIL]];
  const c=PAL[id]||PAL[ROCK];return[c,c,c,c]}
function meshChunk(c){
  const{cx,cz,data:d,tint}=c,x0=cx*CS,z0=cz*CS;
  const nb=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const n=chunks.get(ckey(cx+i,cz+j));nb.push(n?n.data:null)}
  const get=(x,y,z)=>{if(y<0)return ROCK;if(y>=H)return AIR;let i=1,j=1;if(x<0){i=0;x+=CS}else if(x>=CS){i=2;x-=CS}if(z<0){j=0;z+=CS}else if(z>=CS){j=2;z-=CS}const a=nb[i*3+j];return a?a[(y*CS+z)*CS+x]:ROCK};
  const M=makeMesher(),WP=[],WD=[],WI=[];let lastB=null;
  for(let y=c.lo;y<=c.hi;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const id=d[(y*CS+z)*CS+x];if(!id)continue;const wx=x0+x,wz=z0+z;
    if(id===WATER){if(get(x,y+1,z)!==WATER&&!SOLID[get(x,y+1,z)]||get(x,y+1,z)===PLANK){let dp=1;while(y-dp>=0&&d[((y-dp)*CS+z)*CS+x]===WATER)dp++;
      const b=WP.length/3,yy=y+.82;WP.push(wx,yy,wz,wx+1,yy,wz,wx+1,yy,wz+1,wx,yy,wz+1);WD.push(dp,dp,dp,dp);WI.push(b,b+2,b+1,b,b+3,b+2)}continue}
    const k=tint[z*CS+x];
    if(DECO[id]){const g=lerp3(G_DRY,G_LUSH,k);
      if(id===TUFT){for(let i=0;i<3;i++){const ox=.15+hash3(wx,i,wz)*.6,oz=.15+hash3(wz,i,wx)*.6,hh=.35+hash3(wx+i,y,wz)*.6;M.box(wx+ox,y,wz+oz,wx+ox+.13,y+hh,wz+oz+.13,mul(g,1.05))}}
      else{const ox=.3+hash3(wx,y,wz)*.3,oz=.3+hash3(wz,y,wx)*.3;M.box(wx+ox,y,wz+oz,wx+ox+.12,y+.6,wz+oz+.12,STEM);M.box(wx+ox-.13,y+.52,wz+oz-.13,wx+ox+.25,y+.86,wz+oz+.25,DECOC[id])}
      continue}
    let b=null;if(id>=DFLOOR&&id<=TORCH){const c=dunCol(wx,wz);b=c&&c.F?c.F.D:DUNS[clamp(Math.floor((wx-DOX)/DSTEP),0,DUNS.length-1)]}else if(id>=WALL&&id<=TIMBER||id===COBBLE){b=lastB&&wx>=lastB.x0-1&&wx<=lastB.x1&&wz>=lastB.z0-1&&wz<=lastB.z1?lastB:bldAtV(wx,wz);lastB=b}
    const[top,st,sb,bot]=colorsFor(id,y,wx,wz,k,b),jt=.93+hash3(wx,y,wz)*.11;
    for(let f=0;f<6;f++){const F=FACES[f],ni=get(x+F.n[0],y+F.n[1],z+F.n[2]);if(SOLID[ni]&&!(ni===GLASS&&id!==GLASS))continue;
      if(f===2)M.emit(F,x,y,z,wx,wz,top,top,jt,get);else if(f===3)M.emit(F,x,y,z,wx,wz,bot,bot,jt,get);else M.emit(F,x,y,z,wx,wz,st,sb,jt,get)}
  }
  disposeMeshes(c);
  const g=M.geo();if(g){c.mesh=new T.Mesh(g,landMat);c.mesh.castShadow=c.mesh.receiveShadow=true;world.add(c.mesh)}else c.mesh=new T.Object3D();
  if(WI.length){const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(WP,3));g2.setAttribute('aDepth',new T.Float32BufferAttribute(WD,1));g2.setIndex(WI);c.water=new T.Mesh(g2,waterMat);c.water.renderOrder=2;world.add(c.water)}
}
function disposeMeshes(c){for(const k of['mesh','water'])if(c[k]){world.remove(c[k]);if(c[k].geometry)c[k].geometry.dispose();c[k]=null}}
function blockAt(x,y,z){x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);if(y<0)return ROCK;if(y>=H)return AIR;
  const cx=Math.floor(x/CS),cz=Math.floor(z/CS),c=chunks.get(ckey(cx,cz));if(!c)return -1;return c.data[(y*CS+(z-cz*CS))*CS+(x-cx*CS)]}
const blockAtW=(x,y,z)=>blockAt(x/VS,y/VS,z/VS);
const v2w=v=>v*VS,tileW=t=>t*TM;// voxel→metres, tile→metres

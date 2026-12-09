/* ===== 01 core: constants, helpers, storage, map unpacking ===== */
const T=THREE;
const touch=matchMedia('(pointer: coarse)').matches;
const store={get(k,d){try{const v=localStorage.getItem('sq3d_'+k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem('sq3d_'+k,JSON.stringify(v))}catch(_){}}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sstep=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const hx=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const hs=s=>hx(parseInt(s.slice(1),16));
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
function hash3(x,y,z){let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(rand){
  const perm=[];for(let i=0;i<256;i++)perm[i]=i;
  for(let i=255;i>0;i--){const j=Math.floor(rand()*(i+1));const t=perm[i];perm[i]=perm[j];perm[j]=t}
  const p=new Uint8Array(512);for(let i=0;i<512;i++)p[i]=perm[i&255];
  const gx=[1,-1,1,-1,1,-1,0,0],gy=[1,1,-1,-1,0,0,1,-1],F2=.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6;
  return(x,y)=>{const s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),t=(i+j)*G2,x0=x-(i-t),y0=y-(j-t),i1=x0>y0?1:0,j1=1-i1,
    x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;let n=0,q;
    let t0=.5-x0*x0-y0*y0;if(t0>0){q=p[ii+p[jj]]&7;t0*=t0;n+=t0*t0*(gx[q]*x0+gy[q]*y0)}
    let t1=.5-x1*x1-y1*y1;if(t1>0){q=p[ii+i1+p[jj+j1]]&7;t1*=t1;n+=t1*t1*(gx[q]*x1+gy[q]*y1)}
    let t2=.5-x2*x2-y2*y2;if(t2>0){q=p[ii+1+p[jj+1]]&7;t2*=t2;n+=t2*t2*(gx[q]*x2+gy[q]*y2)}
    return 70*n}}
const rnd=mulberry(4217);const nA=makeNoise(rnd),nB=makeNoise(rnd),nC=makeNoise(rnd);
function fbm(n,x,z,oct,sc){let a=1,f=sc,s=0,t=0;for(let i=0;i<oct;i++){s+=a*n(x*f,z*f);t+=a;a*=.5;f*=2}return s/t}

/* scale: 1 voxel = VS metres; 1 SkillQuest tile = TV voxels */
const VS=.5,TV=3,CS=16,H=72,SEA=16;
const MN=MAP.N,TM=TV*VS;// tile size in metres (1.5)
/* tiles: 0 water, 1 sand/path, 2 grass, 3 mountain rock, 4 snow, 5 desert */
const TILE=new Uint8Array(MN*MN);
(()=>{let i=0;const s=MAP.T;let k=0;while(k<s.length){const v=s.charCodeAt(k)-48;k++;let n=0;while(k<s.length&&s.charCodeAt(k)>=97){n=n*26+(s.charCodeAt(k)-97);k++}for(let j=0;j<=n;j++)TILE[i++]=v}})();
const BRIDGE=new Set(MAP.BR);
/* the Dev Suite's Hollow edit (live.islands.ed_hollow): 16 water tiles off the north shore made snow, as 2D applies them */
for(const[x,y]of[[77,27],[78,27],[79,27],[80,27],[81,27],[82,27],[83,27],[84,27],[79,28],[80,28],[81,28],[82,28],[83,28],[81,29],[80,30],[81,30]])TILE[y*MN+x]=4;
(()=>{const MOVE={dh_market:[-2,-3],dh_forge:[0,-3],dh_rest:[2,-3],dh_hall:[-2,0],dh1:[2,0],dh2:[-2,0],dh3:[0,0],dh4:[2,0]};
  for(const b of MAP.B){const m=MOVE[b.k];if(!m)continue;b.tx+=m[0];b.ty+=m[1];for(const n of MAP.NPC)if(n.sc===b.k){n.x+=m[0];n.y+=m[1]}}})();
const NODECODE={t:'tree',p:'pine',o:'oak',w:'willow',m:'maple',y:'yew',r:'rock',i:'ore',g:'gold',s:'mith',a:'adam',b:'boulder',u:'bush',n:'nutbush',c:'cactus',h:'shroom',I:'obi',G:'obg',S:'obm',A:'oba'};
/* the outer islands: SkillQuest's own generated maps, placed far east of Hollow in the same voxel world */
const RTX0=2000,RTSTEP=340;
function rleDecode(s,n){const t=new Uint8Array(n);let i=0,k=0;while(k<s.length&&i<n){const v=s.charCodeAt(k)-48;k++;let c=0;while(k<s.length&&s.charCodeAt(k)>=97){c=c*26+(s.charCodeAt(k)-97);k++}for(let j=0;j<=c&&i<n;j++)t[i++]=v}return t}
const WMAPS=[{id:'hollow',k:-1,n:'Hollow Island',W:MN,H:MN,otx:0,tile:TILE,bridge:BRIDGE}];
REGDATA.forEach((R,k)=>{const W=R.W,H=R.H,tile=rleDecode(R.T,W*H),br=new Set(R.br);for(let i=0;i<W*H;i++)if(tile[i]===14)br.add(i);WMAPS.push({id:R.id,k,n:R.n,W,H,otx:RTX0+k*RTSTEP,tile,bridge:br,R})});
const REG=Object.fromEntries(WMAPS.slice(1).map(m=>[m.id,m]));
const mapAt=tx=>{if(tx<RTX0-60)return WMAPS[0];return WMAPS[1+Math.floor((tx-RTX0+60)/RTSTEP)]||null};
function tAt(tx,ty){const m=mapAt(tx);if(!m)return 0;const x=tx-m.otx;return x<0||ty<0||x>=m.W||ty>=m.H?0:m.tile[ty*m.W+x]}
function isBridge(tx,ty){const m=mapAt(tx);if(!m)return false;const x=tx-m.otx;return x>=0&&ty>=0&&x<m.W&&ty<m.H&&m.bridge.has(ty*m.W+x)}
const nkey=(tx,ty)=>ty*100000+tx;
const NODES=MAP.O.split(';').map(e=>{const[a,b,c]=e.split('.');return{tx:+a,ty:+b,k:NODECODE[c]}});
for(const m of WMAPS.slice(1))for(const e of m.R.O.split(';')){if(!e)continue;const[a,b,c]=e.split('.');NODES.push({tx:m.otx+(+a),ty:+b,k:NODECODE[c],reg:m.id})}
/* 2D's tree looks: Ashfall's and No Man's Land's dead trees (o.v 'dead', same wood) and the Shattered Expanse's void trees (o.v 'dark', void logs) */
{const VAR=new Map();for(const m of WMAPS.slice(1))for(const e of(m.R.V||'').split(';')){if(!e)continue;const[a,b,c]=e.split('.');VAR.set((m.otx+(+a))+','+b,c)}
 for(const n of NODES){const v=VAR.get(n.tx+','+n.ty);if(v==='d')n.dead=1;else if(v==='v'){n.vk=n.k;n.k='void'}}}
NODES.forEach((n,id)=>Object.assign(n,{id,st:0,hp:0,acc:0,re:0}));
const NODEAT=new Map();for(const n of NODES)NODEAT.set(nkey(n.tx,n.ty),n);
/* island towns: a few houses in the town ground SkillQuest reserves, a shop and the island's people */
const RTOWN={briarwood:{n:'Thornbrook',wall:'#c8b088',roof:'#4a7a3a',shop:'Thornbrook trader',who:'Fern',people:['Hazel','Wren','Old Moss'],shopkeeper:'Hazel'},
  ashfall:{n:'Emberwatch',wall:'#6a5a52',roof:'#a8482a',shop:'Emberwatch forge',who:'Brann the Younger',people:['Brann','Kesh','Old Pell','Vessa'],shopkeeper:'Brann'},
  ironcrest:{n:'Ironcrest Camp',wall:'#a89a88',roof:'#4a5a7a',shop:'Highland Outfitters',who:'Greta',people:[]},
  shattered:{n:'Lastlight',wall:'#8a84a0',roof:'#4a3a6a',shop:'Lastlight Curios',who:'Ves',people:[]},
  nomans:{n:'Dustwater',wall:'#c8a070',roof:'#7a5030',shop:'The Last Chance Saloon',who:'Barkeep',people:[]}};
for(const m of WMAPS.slice(1)){const T=RTOWN[m.id],town=m.R.res.find(r=>r.kind==='town');m.town=null;
  if(town){const x=m.otx+town.x,y=town.y;m.town={n:T.n,x:x+town.w/2,y:y+town.h/2,r:Math.max(town.w,town.h)/2+2};
    const spots=[[1,1],[7,1],[13,1],[1,8],[13,8]];spots.forEach(([dx,dy],i)=>MAP.B.push({k:'rg_'+m.id+i,tx:x+dx,ty:y+dy,w:5,wall:T.wall,roof:T.roof,sc:i===0?'#e8c060':undefined,n:i===0?T.shop:undefined}));
    T.people.forEach((p,i)=>MAP.NPC.push({k:'folk',id:p,n:p,sc:p===T.shopkeeper?'rgshop_'+m.id:p==='Vessa'?'vessa':undefined,x:x+6+i*3,y:y+7,ch:{sk:i%5,hc:(i+2)%7,sh:(i+5)%8,pn:i%5,ht:i===2?2:0}}))}}

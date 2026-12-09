/* ===== 19 style: capes and dyes (2D sections 066/085, 209, 218 and 220) =====
   Marlo sells six capes and ten outfit dyes; they're yours to keep and you choose them on the Style screen. Dyes recolour your top (shirt
   or body armour), your legs, and your hat or helmet. Patrons who earned the fire cape can wear it. "Hide helmet" (2D 071's hh) shows your
   hair and hat instead of the helmet you wear. Saved as S.cos, in the 2D save's own `cos` shape plus `fire`. */
const CAPES=[{n:'Red',c:'#c83040',v:2000},{n:'Blue',c:'#3858c8',v:2000},{n:'Green',c:'#3a8a3a',v:2000},{n:'Purple',c:'#7848c0',v:4000},{n:'Black',c:'#303038',v:4000},{n:'Gold',c:'#e8b830',v:15000}];
const DYES=[{n:'Crimson',c:'#c83040'},{n:'Orange',c:'#e07030'},{n:'Gold',c:'#e8b830'},{n:'Forest',c:'#3a8a3a'},{n:'Teal',c:'#2aa098'},{n:'Royal',c:'#3858c8'},{n:'Violet',c:'#7848c0'},{n:'Pink',c:'#e070a8'},{n:'Black',c:'#303038'},{n:'White',c:'#e8e8f0'}],DYEV=800;
const hexN=h=>parseInt(String(h).slice(1),16);
const cosNew=()=>({capes:[],dyes:[],cape:0,db:0,dl:0,dh:0,hh:0,fire:0,fcw:0});
function cos(){if(!S.cos)S.cos=cosNew();return S.cos}
/* the shop items: buying one unlocks it for good (it never goes in the bag) */
CAPES.forEach((c,i)=>IT['cos_cape'+(i+1)]={n:c.n+' cape',v:0,d:'A '+c.n.toLowerCase()+' cape, yours to keep. Wear it from START > Style.'});
DYES.forEach((c,i)=>IT['cos_dye'+(i+1)]={n:c.n+' dye',v:0,d:c.n+' outfit dye, yours to keep. Colour your top, legs or hat with it from START > Style.'});
SHOPS.emporium.sell.push(...CAPES.map((c,i)=>['cos_cape'+(i+1),c.v]),...DYES.map((c,i)=>['cos_dye'+(i+1),DYEV]));
const cosOwned=k=>{const m=/^cos_(cape|dye)(\d+)$/.exec(k);if(!m)return false;const C=cos();return(m[1]==='cape'?C.capes:C.dyes).includes(+m[2])};
{const _g=give;give=function(k,n){const m=/^cos_(cape|dye)(\d+)$/.exec(k);if(m){const C=cos(),L=m[1]==='cape'?C.capes:C.dyes;if(!L.includes(+m[2]))L.push(+m[2]);
  if(m[1]==='cape'){C.cape=+m[2];C.fcw=0;updateLook()}toast(nm(k)+' is yours! Choose it any time from START > Style.','#f0c040');return}return _g.apply(this,arguments)}}
{const _i=icon;icon=function(k){const m=/^cos_(cape|dye)(\d+)$/.exec(k);if(!m||ICON[k])return _i(k);const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(m[1]==='cape'){const C=CAPES[m[2]-1].c;r(10,4,12,3,'#181018');for(let y=7;y<28;y++){const w=6+Math.floor((y-7)/4);r(16-w-1,y,w*2+2,1,'#181018');r(16-w,y,w*2,1,C)}r(15,9,2,16,'#fff3')}
  else{const C=DYES[m[2]-1].c;r(13,4,6,5,'#c8b090');r(9,9,14,18,'#181018');r(10,10,12,16,C);r(11,11,3,7,'#fff6')}return ICON[k]=c.toDataURL()}}

/* ---- the look ---- */
function cosLook(){const C=cos(),d=i=>DYES[(i|0)-1];return{cape:C.fcw&&C.fire?'fire':CAPES[(C.cape|0)-1]?hexN(CAPES[C.cape-1].c):null,
  b:d(C.db)?hexN(d(C.db).c):null,l:d(C.dl)?hexN(d(C.dl).c):null,h:d(C.dh)?hexN(d(C.dh).c):null,hh:!!C.hh}}
/* the cape: cloth that widens towards the bottom, darker at the edges, a light fold down the middle (2D 209's shape) */
let FIRECAPE=null;
function buildCape(R,cape){R.cape.clear();FIRECAPE=null;if(cape==null)return;R.cape.position.z=-.19;
  if(cape==='fire')return buildFireCape(R);
  const rows=6;for(let i=0;i<rows;i++){const w=.5+i*.03,y=-.06-i*.12,base=cape,edge=shade(base,.7),fold=shade(base,1.2);
    const mk=(w2,x,c)=>part(w2,.125,.05,c,x,y,0,R.cape);mk(w-.08,0,base);mk(.04,-w/2+.02,edge);mk(.04,w/2-.02,edge);if(i>1)mk(.05,0,fold)}}
/* the Patron fire cape (2D 209/218): dark embers at the collar brightening to yellow-white flames at the hem, bands of flame rippling
   through it eight times a second with 2D's own colour formula, tongues of fire licking below the hem, a darker lining, a flickering
   glow and embers drifting up. */
const FIREPAL=['#3a0a06','#7a160a','#b8280e','#e04a16','#f87a24','#f8b038','#f8e078','#fff8c8'].map(c=>new T.Color(c));
const FC_COLS=12,FC_ROWS=12,FC_TONG=4,FC_H=.0625;
function fireCol(X,Y,dep,top,lin,tk){const t=tk*1.05;let v=.12+.66*dep+.26*Math.sin(X*.62+1.5*Math.sin(Y*.27+t*1.6))+.1*Math.sin(Y*.95+t*3.3+X*.25);if(top)v-=.15;if(lin)v-=.28;
  return FIREPAL[Math.max(0,Math.min(FIREPAL.length-1,Math.round(v*(FIREPAL.length-1))))]}
const fcTongue=(u,tk)=>1.3*Math.pow(Math.max(0,Math.sin(u*Math.PI*6.5+tk*1.9)),2)+.5*Math.max(0,Math.sin(u*Math.PI*11-tk*2.6));
function buildFireCape(R){const rows=FC_ROWS+FC_TONG,n=FC_COLS*rows;
  const mkSide=(lining)=>{const P=new Float32Array(n*12),C=new Float32Array(n*12),I=[];for(let k=0;k<n;k++){const b=k*4;I.push(...(lining?[b,b+2,b+1,b,b+3,b+2]:[b,b+1,b+2,b,b+2,b+3]))}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(I);
    const m=new T.Mesh(g,lining?new T.MeshLambertMaterial({vertexColors:true,side:T.FrontSide}):new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide}));m.frustumCulled=false;R.cape.add(m);return m};
  const out=mkSide(false),lin=mkSide(true);
  /* the edges: the cloth's thickness down both sides */
  const en=rows*2,EP=new Float32Array(en*12),EC=new Float32Array(en*12),EI=[];for(let k=0;k<en;k++){const b=k*4;EI.push(b,b+1,b+2,b,b+2,b+3)}
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(EP,3));eg.setAttribute('color',new T.BufferAttribute(EC,3));eg.setIndex(EI);
  const edge=new T.Mesh(eg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));edge.frustumCulled=false;R.cape.add(edge);
  const light=new T.PointLight(0xff7a24,.7,3.2);light.position.set(0,-.35,-.25);R.cape.add(light);
  const embers=[];for(let k=0;k<8;k++){const e=new T.Mesh(boxG(.035,.035,.035),new T.MeshBasicMaterial({color:0xffc040,transparent:true}));e.visible=false;R.cape.add(e);embers.push({m:e,t:Math.random()*2})}
  FIRECAPE={R,out,lin,edge,light,embers,tk:-1,bend:0};fireCapeFrame(0,0)}
/* one frame of the cape: its shape (widening, curved round the back, bent back by speed) and its colours */
function fireCapeFrame(tk,bend){const F=FIRECAPE;if(!F)return;const rows=FC_ROWS+FC_TONG;
  for(const[mesh,lining]of[[F.out,0],[F.lin,1]]){const P=mesh.geometry.attributes.position.array,C=mesh.geometry.attributes.color.array;let k=0;
    for(let r=0;r<rows;r++)for(let c=0;c<FC_COLS;c++,k++){const o=k*12,u=(c+.5)/FC_COLS,w=.5+Math.min(r,FC_ROWS)*.016,x0=-w/2+c*w/FC_COLS,x1=x0+w/FC_COLS;
      let y0=-.02-r*FC_H,y1=y0-FC_H,show=true;
      if(r>=FC_ROWS){const t=fcTongue(u,tk)*1.6;if(r-FC_ROWS+1>t)show=false;else if(r-FC_ROWS+1>t-1){y1=y0-FC_H*Math.max(.2,t-(r-FC_ROWS))}}
      const zv=(uu,d)=>Math.pow(Math.abs(uu-.5)*2,2)*.05-(d*d)*bend*.35+(lining?.022:-.022),u0=c/FC_COLS,u1=(c+1)/FC_COLS;
      if(!show){for(let q=0;q<12;q++)P[o+q]=0;continue}
      const d0=r/FC_ROWS,d1=(r+1)/FC_ROWS;
      P.set([x0,y0,zv(u0,d0),x1,y0,zv(u1,d0),x1,y1,zv(u1,d1),x0,y1,zv(u0,d1)],o);
      const col=r>=FC_ROWS?fireCol(c,r,1+(r-FC_ROWS)*.12,0,lining,tk):fireCol(c,r*.8,r/FC_ROWS,r<2,lining,tk);
      const L=lining?.75:1;for(let q=0;q<4;q++){C[o+q*3]=col.r*L;C[o+q*3+1]=col.g*L;C[o+q*3+2]=col.b*L}}
    mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.color.needsUpdate=true;mesh.geometry.computeBoundingSphere()}
  /* the edges follow the outer cloth's first and last columns */
  const OP=F.out.geometry.attributes.position.array,OC=F.out.geometry.attributes.color.array,EP=F.edge.geometry.attributes.position.array,EC=F.edge.geometry.attributes.color.array;let e=0;
  for(let r=0;r<rows;r++)for(const c of[0,FC_COLS-1]){const k=r*FC_COLS+c,o=k*12,q=e*12;e++;const xi=c?3:0;/* left edge uses x0 (vertex 0 and 3), right uses x1 (vertex 1 and 2) */
    const a=c?1:0,b=c?2:3,ya=OP[o+a*3+1],yb=OP[o+b*3+1],x=OP[o+a*3],za=OP[o+a*3+2],zb2=OP[o+b*3+2];
    if(ya===0&&yb===0&&x===0){for(let z=0;z<12;z++)EP[q+z]=0;continue}
    EP.set([x,ya,za,x,ya,za+.044,x,yb,zb2+.044,x,yb,zb2],q);for(let v=0;v<4;v++){EC[q+v*3]=OC[o]*.8;EC[q+v*3+1]=OC[o+1]*.8;EC[q+v*3+2]=OC[o+2]*.8}}
  F.edge.geometry.attributes.position.needsUpdate=true;F.edge.geometry.attributes.color.needsUpdate=true;F.edge.geometry.computeBoundingSphere()}
function capeTick(tm){const F=FIRECAPE;if(!F)return;const tk=Math.floor(tm*1000/110)%8,bend=Math.max(0,Math.min(1,(F.R.cape.rotation.x||0)/.9));
  if(tk!==F.tk||Math.abs(bend-F.bend)>.04){F.tk=tk;F.bend=bend;fireCapeFrame(tk,bend)}
  F.light.intensity=.55+.25*Math.sin(tm*11)+.12*Math.sin(tm*23);
  /* embers drifting up off the hem */
  const dt=1/60;for(const e of F.embers){e.t-=dt;if(e.t<=0){e.t=.8+Math.random()*1.2;e.life=e.t;e.m.position.set((Math.random()-.5)*.5,-.02-FC_ROWS*FC_H-.05,-.02);e.m.visible=true}
    const k=1-e.t/(e.life||1);e.m.position.y+=dt*.55;e.m.position.x+=Math.sin(tm*5+e.life*7)*dt*.12;e.m.position.z-=dt*.1;e.m.material.opacity=Math.max(0,1-k);e.m.material.color.setHex(k<.4?0xfff0a0:k<.7?0xffa030:0xc83010)}}
/* updateLook builds the hero with dyes, the hidden helmet and the cape */
updateLook=function(){if(!S.look||S.look.sk==null)S.look=lookFromOld(S.look);const L=cosLook(),G=gearLook();if(L.hh)delete G.helm;
  if(L.b){if(G.body)G.body.col=L.b}if(L.l){if(G.legs)G.legs.col=L.l}if(L.h&&G.helm)G.helm.col=L.h;
  buildPerson(hero,{ch:S.look,gear:G,shirt:L.b&&!G.body?L.b:null,pants:L.l&&!G.legs?L.l:null,hatc:L.h&&!G.helm?L.h:null});buildCape(hero,L.cape);heldKey='';heldLKey=''};

/* ---- the Style screen's cape and dye pickers ---- */
function cosHTML(){const C=cos(),btn=(a,on,inner,lab)=>'<button class="sw'+(on?' on':'')+'" data-cs="'+a+'" aria-label="'+lab+'" style="'+inner+'"></button>',none=(a,on)=>'<button class="swt'+(on?' on':'')+'" data-cs="'+a+'">None</button>';
  let h='<label class="lab">Cape</label><div class="sws">'+none('cape_0',!C.cape&&!(C.fcw&&C.fire))+C.capes.slice().sort((a,b)=>a-b).map(i=>btn('cape_'+i,C.cape===i&&!(C.fcw&&C.fire),'background:'+CAPES[i-1].c,CAPES[i-1].n+' cape')).join('')+
    (C.fire?btn('cape_fire',C.fcw,'background:linear-gradient(#f8d040,#e04818)','Fire cape'):'')+'</div>';
  if(!C.capes.length&&!C.fire)h+='<p class="dim">Marlo sells capes at his Emporium in Hollow Village.</p>';
  const dyes=C.dyes.slice().sort((a,b)=>a-b);
  for(const[f,lab]of[['db','Top dye'],['dl','Legs dye'],['dh','Hat or helmet dye']])h+='<label class="lab">'+lab+'</label><div class="sws">'+none(f+'_0',!C[f])+dyes.map(i=>btn(f+'_'+i,C[f]===i,'background:'+DYES[i-1].c,DYES[i-1].n)).join('')+'</div>';
  if(!dyes.length)h+='<p class="dim">Marlo sells outfit dyes (800 gold each). A dye colours your top, legs, or hat or helmet.</p>';
  h+='<label class="lab">Helmet</label><div class="sws">'+'<button class="swt'+(C.hh?'':' on')+'" data-cs="hh_0">Show</button><button class="swt'+(C.hh?' on':'')+'" data-cs="hh_1">Hide</button></div>';
  return h}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b)return;const[f,v]=b.dataset.cs.split('_'),C=cos();
  if(f==='cape'){if(v==='fire'){C.fcw=1;C.cape=0}else{C.cape=+v;C.fcw=0}}else C[f]=+v;updateLook();sfx('talk');if(pnOpen)renderPanel()});
function cosFrom(c,badges){const o=cosNew();if(c&&typeof c==='object'){const arr=a=>Array.isArray(a)?a.map(Number):[];o.capes=arr(c.capes).filter(i=>i>=1&&i<=CAPES.length);o.dyes=arr(c.dyes).filter(i=>i>=1&&i<=DYES.length);
    o.cape=o.capes.includes(+c.cape)?+c.cape:0;for(const k of['db','dl','dh'])o[k]=o.dyes.includes(+c[k])?+c[k]:0;o.hh=c.hh?1:0}
  o.fire=badges&&badges.patron&&badges.patron.c?1:0;o.fcw=o.fire&&c&&c.fcw?1:0;return o}
if(window.SQ3D_TEST)window.__sqs={cos,cosFrom,cosLook,cosHTML};

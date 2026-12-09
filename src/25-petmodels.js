/* ===== 25 pets as real 3D models =====
   Jace (4 Dec): the pets (and the crown's flame wisp) looked weird as thickened 2D sprites. Each pet is now built from voxel boxes
   like the townsfolk and monsters, in the 2D sprite's own colours and features: legs, ears, tails, wings and faces that move.
   A model faces +z. R = {root, legs[], tail, head, wings[], arms[], tips[], hover, squash}; petAnimate() moves them. */
const PM={};
function pmBox(w,h,d,c,x,y,z,p,o){const mat=o&&o.basic?new T.MeshBasicMaterial({color:c,transparent:!!o.op,opacity:o.op||1}):o&&o.op?new T.MeshLambertMaterial({color:c,transparent:true,opacity:o.op}):o&&o.em?new T.MeshLambertMaterial({color:c,emissive:o.em}):M(c);
  const m=new T.Mesh(boxG(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m}
const pmG=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const pmEyes=(p,x,y,z,c=0x181018,s=.06,hl=0xffffff)=>{for(const sg of[-1,1]){pmBox(s,s*1.2,.02,c,sg*x,y,z,p);if(hl!=null)pmBox(s*.4,s*.4,.01,hl,sg*x+s*.18,y+s*.25,z+.012,p)}};
/* four-legged animals: cats, dogs, foxes, the wolves, the squirrel and Pupper */
function pmQuad(o){const R={root:new T.Group(),legs:[]},g=R.root,c=o.c,d=o.d||c,b=o.b;const L=o.leg||.2,bw=o.w||.26,bh=o.h||.24,bl=o.l||.46;
  const body=pmG(g,0,L+bh/2,0);R.body=body;pmBox(bw,bh,bl,c,0,0,0,body,o.mat);if(b)pmBox(bw*.8,.04,bl*.7,b,0,-bh/2-.005,.02,body);if(o.back)pmBox(bw*.7,.05,bl*.75,o.back,0,bh/2+.02,-.02,body);
  if(o.stripes)for(const z of[-.12,0,.12])pmBox(bw+.01,.05,.05,o.stripes,0,bh*.3,z*bl/.46,body);
  const hs=o.hs||.24,hd=pmG(g,0,L+bh+hs*.25,bl/2+hs*.2);R.head=hd;pmBox(hs,hs*.9,hs*.85,c,0,0,0,hd,o.mat);
  if(o.sn){pmBox(hs*.55,hs*.4,o.sn,o.snc||c,0,-hs*.18,hs*.42+o.sn/2,hd,o.mat);pmBox(.05,.04,.03,0x181018,0,-hs*.08,hs*.42+o.sn+.01,hd)}
  if(o.mask)pmBox(hs*.6,hs*.35,.02,o.mask,0,-hs*.15,hs*.43+(o.sn||0)*0,hd);
  pmEyes(hd,hs*.22,hs*.08,hs*.43,o.eye||0x181018,.05);
  const ear=o.ear||'point';for(const sg of[-1,1]){if(ear==='point'){pmBox(hs*.28,hs*.4,hs*.14,c,sg*hs*.3,hs*.6,-hs*.05,hd,o.mat);if(o.inner)pmBox(hs*.14,hs*.22,.02,o.inner,sg*hs*.3,hs*.58,hs*.03,hd)}
    else if(ear==='flop'){pmBox(hs*.16,hs*.55,hs*.3,o.earc||d,sg*hs*.56,hs*.05,-hs*.05,hd)}else if(ear==='round'){pmBox(hs*.3,hs*.3,hs*.12,c,sg*hs*.36,hs*.5,0,hd)}}
  if(o.collar){pmBox(hs*.9,.05,hs*.8,o.collar,0,-hs*.48,-.02,hd);if(o.tag)pmBox(.05,.06,.02,o.tag,0,-hs*.56,hs*.4,hd)}
  for(const[x,z]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const lg=pmG(g,x*bw*.32,L,z*bl*.34);pmBox(.08,L,.08,d,0,-L/2,0,lg);if(o.paw)pmBox(.09,.04,.1,o.paw,0,-L+.02,.01,lg);R.legs.push(lg)}
  const tl=pmG(g,0,L+bh*.75,-bl/2);R.tail=tl;
  if(o.tail==='bushy'){const t=pmBox(.12,.12,.3,c,0,.06,-.13,tl,o.mat);t.rotation.x=.6;if(o.tip)pmBox(.13,.13,.08,o.tip,0,.17,-.25,tl).rotation.x=.6}
  else if(o.tail==='squirrel'){pmBox(.16,.14,.14,c,0,.04,-.06,tl);pmBox(.18,.2,.16,c,0,.2,-.12,tl);pmBox(.16,.1,.14,o.tip||c,0,.32,-.06,tl)}
  else pmBox(.05,.05,.22,c,0,.05,-.1,tl).rotation.x=.7;
  R.h=L+bh+hs;return R}
/* treelings: a little trunk with a face, twig arms, stubby feet and their tree's crown */
function pmTree(o){const R={root:new T.Group(),legs:[],arms:[]},g=R.root;const tc=o.tc,td=o.td||tc;
  const body=pmG(g,0,.16,0);R.body=body;pmBox(.3,.34,.26,tc,0,.17,0,body);pmBox(.3,.04,.26,td,0,.02,0,body);for(const x of[-.1,.08])pmBox(.03,.2,.01,td,x,.2,.131,body);
  pmBox(.2,.1,.01,0xffffff,0,.24,.131,body).material=new T.MeshLambertMaterial({color:tc,emissive:tc,emissiveIntensity:.15});pmEyes(body,.06,.24,.134,o.eye||0x181018,.055,o.eye?null:0xffffff);pmBox(.07,.03,.01,0x3a1a0a,0,.13,.132,body);
  for(const sg of[-1,1]){const a=pmG(body,sg*.15,.2,0);pmBox(.18,.04,.04,td,sg*.09,0,0,a).rotation.z=sg*.5;pmBox(.06,.06,.06,o.lc||0x58a848,sg*.17,.07,0,a);R.arms.push(a)}
  for(const sg of[-1,1]){const lg=pmG(g,sg*.08,.16,0);pmBox(.09,.16,.1,td,0,-.08,.01,lg);R.legs.push(lg)}
  const top=pmG(body,0,.42,0);R.head=top;const l=o.lc,ld=o.ld||l,ll=o.ll||l;
  if(o.kind==='pine'){pmBox(.46,.14,.46,ld,0,.04,0,top);pmBox(.36,.14,.36,l,0,.16,0,top);pmBox(.24,.14,.24,l,0,.28,0,top);pmBox(.1,.12,.1,ll,0,.38,0,top)}
  else if(o.kind==='dead'){for(const[x,y,w,h,r]of[[0,.12,.06,.26,0],[-.1,.2,.16,.04,0],[.1,.24,.16,.04,0],[-.17,.27,.04,.12,0],[.17,.31,.04,.12,0],[0,.27,.14,.04,0]])pmBox(w,h,.06,td,x,y,0,top);pmEyes(body,.07,.24,.133,0xf8a040,.05,null)}
  else if(o.kind==='willow'){pmBox(.5,.2,.46,l,0,.1,0,top);pmBox(.4,.1,.36,ll,0,.24,0,top);for(const[x,z]of[[-.22,.12],[.22,.12],[-.22,-.12],[.22,-.12],[0,.21],[0,-.21]])pmBox(.07,.22,.07,ld,x,-.08,z,top)}
  else{pmBox(.44,.22,.4,l,0,.1,0,top);pmBox(.34,.1,.32,ll,0,.26,0,top);pmBox(.42,.05,.38,ld,0,-.02,0,top);if(o.spot)for(const[x,y,z]of[[-.15,.14,.235],[.12,.06,.235],[.2,.2,.1],[-.24,.08,-.1]])pmBox(.06,.05,.02,o.spot,x,y,z,top)}
  if(o.glow)top.children.forEach(m=>{m.material=new T.MeshLambertMaterial({color:m.material.color,emissive:o.glow,emissiveIntensity:.35})});
  R.h=.9;return R}
/* golems: a round boulder body, heavy arms and glowing ore eyes */
function pmGolem(o){const R={root:new T.Group(),legs:[],arms:[]},g=R.root,c=o.c,d=o.d,l=o.l;
  const body=pmG(g,0,.14,0);R.body=body;pmBox(.46,.42,.36,c,0,.24,0,body);pmBox(.52,.28,.3,c,0,.24,0,body);pmBox(.36,.5,.3,c,0,.24,0,body);pmBox(.34,.06,.26,l,0,.5,0,body);pmBox(.5,.06,.4,d,0,.05,0,body);pmBox(.3,.32,.02,c,0,.26,.205,body);
  for(const sg of[-1,1]){pmBox(.09,.07,.02,0xffffff,sg*.1,.32,.212,body);pmBox(.04,.04,.01,0x181018,sg*.09,.31,.222,body)}
  for(const[x,y]of[[-.15,.14],[.14,.4],[.18,.12]])pmBox(.07,.06,.02,o.ore,x,y,.208,body);pmBox(.06,.06,.06,o.ore,-.2,.38,.1,body);
  for(const sg of[-1,1]){const a=pmG(body,sg*.3,.36,0);pmBox(.14,.3,.16,d,0,-.12,0,a);pmBox(.16,.1,.18,c,0,-.3,0,a);R.arms.push(a)}
  for(const sg of[-1,1]){const lg=pmG(g,sg*.13,.14,0);pmBox(.14,.14,.16,d,0,-.07,0,lg);R.legs.push(lg)}R.h=.7;return R}
/* mushlings: a cap with spots on a little stem with a face */
function pmMush(o){const R={root:new T.Group(),legs:[]},g=R.root;const body=pmG(g,0,.08,0);R.body=body;
  pmBox(.24,.28,.22,0xf0e4c8,0,.15,0,body);pmBox(.24,.04,.22,0xd8c8a8,0,.02,0,body);pmEyes(body,.05,.19,.112,0x181018,.045);pmBox(.03,.02,.01,0xc87060,0,.11,.112,body);
  pmBox(.05,.03,.01,0xf0a0a0,-.09,.12,.112,body);pmBox(.05,.03,.01,0xf0a0a0,.09,.12,.112,body);
  const cap=pmG(body,0,.36,0);R.head=cap;const em=o.glow?{em:o.glow}:null;pmBox(.44,.11,.4,o.c,0,0,0,cap,em);pmBox(.36,.1,.34,o.c,0,.1,0,cap,em);pmBox(.24,.06,.22,o.c,0,.18,0,cap,em);pmBox(.46,.04,.42,o.d,0,-.06,0,cap);
  for(const[x,y,z,w]of[[-.12,.15,.1,.07],[.1,.13,-.09,.07],[.02,.21,0,.06],[.17,.03,.13,.05],[-.19,.04,-.1,.05],[-.05,.03,.205,.06],[.21,.06,.04,.05]])pmBox(w,.03,w,o.s,x,y+.015,z,cap,o.glow?{em:0x6080a0}:null);
  for(const sg of[-1,1]){const lg=pmG(g,sg*.06,.08,0);pmBox(.08,.08,.1,0xe0d0b0,0,-.04,.01,lg);R.legs.push(lg)}R.h=.66;return R}
const PMODEL={
 cat:()=>pmQuad({c:0xe89048,d:0xb86020,b:0xf8c890,stripes:0xb86020,ear:'point',inner:0xf0a0a0,hs:.24,leg:.14,w:.2,h:.18,l:.34,tail:'thin',sn:.04,snc:0xf8c890}),
 dog:()=>pmQuad({c:0xb07848,d:0x7c4e2c,b:0xd8a878,ear:'flop',earc:0x7c4e2c,sn:.12,snc:0xd8a878,collar:0x3870d8,tag:0xf8d048,hs:.26,leg:.18,tail:'thin'}),
 fox:()=>pmQuad({c:0xf07028,d:0x281818,b:0xf8f8f0,ear:'point',inner:0x281818,sn:.1,snc:0xf8f8f0,hs:.24,leg:.15,w:.22,h:.2,l:.38,tail:'bushy',tip:0xf8f8f0,paw:0x181018}),
 pwolf:()=>pmQuad({c:0xa2abbd,d:0x7a8496,b:0xc8d0dc,back:0x7a8496,ear:'point',inner:0x4a5060,sn:.14,snc:0xc8d0dc,collar:0xd82828,hs:.3,leg:.26,w:.3,h:.28,l:.6,tail:'bushy',tip:0xc8d0dc}),
 pbriar:()=>{const R=pmQuad({c:0x4a8a3a,d:0x2f6a34,b:0xc8e070,back:0x2f6a34,ear:'point',inner:0x2f6a34,sn:.14,snc:0xc8e070,collar:0xd82828,hs:.3,leg:.26,w:.3,h:.28,l:.6,tail:'bushy',tip:0xc8e070});
   for(const[x,z]of[[-.08,.18],[.06,0],[-.04,-.18],[.08,-.24]])pmBox(.05,.1,.05,0xc8e070,x,.2,z,R.body);return R},
 psnow:()=>pmQuad({c:0xeaf0f6,d:0xb4c0d4,b:0xffffff,back:0xd4dce8,ear:'point',inner:0x8a98b0,sn:.14,snc:0xffffff,collar:0xd82828,tag:0xf8d048,hs:.3,leg:.26,w:.3,h:.28,l:.6,tail:'bushy',tip:0xffffff,eye:0x202838}),
 pvoid:()=>pmQuad({c:0x454552,d:0x2e2e38,b:0x545460,back:0x2f1e3e,ear:'point',inner:0x2f1e3e,sn:.14,snc:0x545460,collar:0xd82828,hs:.3,leg:.26,w:.3,h:.28,l:.6,tail:'bushy',tip:0x2f1e3e,eye:0xc070ff,mat:new T.MeshLambertMaterial({color:0x454552,transparent:true,opacity:.85})}),
 psquir:()=>{const R=pmQuad({c:0xb8682a,d:0x6a3a14,b:0xf0d0a0,ear:'point',inner:0xe0904a,sn:.05,snc:0xe0904a,hs:.2,leg:.1,w:.18,h:.18,l:.26,tail:'squirrel',tip:0xe0904a});R.body.rotation.x=-.35;R.head.position.y+=.05;return R},
 np_pupper:()=>pmQuad({c:0x8a4420,d:0x5e2b10,b:0xa86030,ear:'flop',earc:0x4a2008,sn:.12,hs:.22,leg:.1,w:.18,h:.16,l:.5,tail:'thin'}),
 ptree:()=>pmTree({tc:0x9a6434,td:0x7a4c24,lc:0x4ca83a,ld:0x2c6e24,ll:0x6cc850}),
 ptoak:()=>pmTree({tc:0x7a4a24,td:0x5a3418,lc:0x3c8a34,ld:0x1c4a1c,ll:0x58a848,spot:0xa67b01}),
 ptwil:()=>pmTree({tc:0xa89058,td:0x7a6838,lc:0xb4d058,ld:0x6a8a28,ll:0xd8ec88,kind:'willow'}),
 ptmap:()=>pmTree({tc:0x8a4a28,td:0x643018,lc:0xd0582a,ld:0x78281a,ll:0xf08a40,spot:0xf8c060}),
 ptyew:()=>pmTree({tc:0x5a3a20,td:0x3e2614,lc:0x2c6a50,ld:0x12302a,ll:0x3e8a68}),
 ptpine:()=>pmTree({tc:0x7a5030,td:0x5a3418,lc:0x24603e,ld:0x123a24,ll:0x3a8456,kind:'pine'}),
 ptvoid:()=>pmTree({tc:0x4e3e5a,td:0x342a40,lc:0x7a50b0,ld:0x3a2460,ll:0xb080f0,spot:0xe8c8ff,eye:0xe0b0ff,glow:0x5a2a9a}),
 ptdead:()=>pmTree({tc:0x6a5a50,td:0x3a302c,kind:'dead'}),
 pgiron:()=>pmGolem({c:0x8a7e74,d:0x6a5e56,l:0xb0a498,ore:0xd8945a}),
 pggold:()=>pmGolem({c:0x8a8478,d:0x686258,l:0xb0a898,ore:0xf8d048}),
 pgmith:()=>pmGolem({c:0x7c8090,d:0x5c6070,l:0xa4a8b8,ore:0x6880f0}),
 pgadam:()=>pmGolem({c:0x7c8a80,d:0x5c6a60,l:0xa4b0a6,ore:0x48c070}),
 pmush:()=>pmMush({c:0xc91818,d:0x9f0f0f,s:0xf8f0e0}),
 pglow:()=>pmMush({c:0x4878d8,d:0x2c4ca0,s:0xc8f8ff,glow:0x203868}),
 slime:()=>{const R={root:new T.Group(),legs:[]},g=R.root;const mat=new T.MeshLambertMaterial({color:0x58b8f8,transparent:true,opacity:.85});
   const b=pmG(g,0,0,0);R.squash=b;pmBox(.4,.3,.4,0x58b8f8,0,.15,0,b,{op:.85}).material=mat;pmBox(.3,.06,.3,0x58b8f8,0,.32,0,b).material=mat;pmBox(.1,.06,.02,0xd0f0ff,-.1,.24,.205,b);
   pmEyes(b,.08,.17,.205,0x181018,.06);pmBox(.42,.03,.42,0x2878c8,0,.015,0,b,{op:.85});R.h=.4;return R},
 imp:()=>{const R={root:new T.Group(),legs:[],arms:[],wings:[]},g=R.root;const c=0xb8302a,d=0x7a1a1a,l=0xe8604a;
   const body=pmG(g,0,.22,0);R.body=body;pmBox(.26,.3,.2,c,0,.15,0,body);pmBox(.18,.18,.02,l,0,.13,.105,body);
   const hd=pmG(body,0,.42,.02);R.head=hd;pmBox(.3,.26,.26,c,0,0,0,hd);pmBox(.2,.08,.04,d,0,-.06,.14,hd);for(const sg of[-1,1]){pmBox(.06,.06,.02,0xf8e040,sg*.07,.03,.132,hd);pmBox(.03,.04,.01,0x1a0610,sg*.07,.03,.143,hd);pmBox(.05,.14,.05,0xf0e0c0,sg*.1,.18,-.02,hd).rotation.z=-sg*.3;pmBox(.12,.05,.04,c,sg*.18,.02,0,hd)}
   for(const sg of[-1,1]){const w=pmG(body,sg*.1,.24,-.1);pmBox(.3,.22,.02,0x5a1a60,sg*.17,.04,0,w);pmBox(.3,.03,.03,0x3a1040,sg*.17,.15,0,w);R.wings.push(w)}
   for(const sg of[-1,1]){const a=pmG(body,sg*.16,.26,0);pmBox(.07,.2,.07,c,0,-.1,0,a);R.arms.push(a)}
   const tri=pmG(R.arms[1],0,-.2,.04);pmBox(.03,.5,.03,0x4a2a10,0,.05,0,tri);pmBox(.14,.03,.03,0x58d060,0,.3,0,tri);for(const x of[-.06,0,.06])pmBox(.025,.1,.025,0x58d060,x,.36,0,tri);
   for(const sg of[-1,1]){const lg=pmG(g,sg*.07,.22,0);pmBox(.08,.22,.08,d,0,-.11,0,lg);pmBox(.09,.04,.12,0x2a0610,0,-.2,.02,lg);R.legs.push(lg)}
   const tl=pmG(body,0,.06,-.1);R.tail=tl;pmBox(.04,.04,.24,d,0,0,-.12,tl).rotation.x=-.4;pmBox(.08,.08,.06,d,0,.06,-.24,tl);R.h=1;return R},
 pweb:()=>{const R={root:new T.Group(),legs:[]},g=R.root;const body=pmG(g,0,.22,0);R.body=body;
   pmBox(.36,.26,.4,0x404048,0,.06,-.14,body);pmBox(.22,.06,.24,0x909098,0,.2,-.14,body);pmBox(.2,.06,.04,0xdedede,0,.12,-.345,body);
   const hd=pmG(body,0,0,.14);R.head=hd;pmBox(.24,.18,.18,0x262626,0,0,0,hd);for(const[x,y,s]of[[-.05,.03,.05],[.05,.03,.05],[-.09,.06,.03],[.09,.06,.03]])pmBox(s,s,.02,0xff004d,x,y,.095,hd);
   for(const sg of[-1,1])pmBox(.03,.06,.04,0xf5f5f5,sg*.04,-.1,.08,hd);
   for(let i=0;i<4;i++)for(const sg of[-1,1]){const lg=pmG(g,sg*.12,.24,.12-i*.08);const up=pmBox(.2,.04,.04,0x000000,sg*.1,.06,0,lg);up.rotation.z=sg*.5;pmBox(.04,.24,.04,0x000000,sg*.2,-.08,0,lg);lg.rotation.y=sg*(i-1.5)*.25;R.legs.push(lg)}R.h=.5;return R},
 pvoidl:()=>{const R={root:new T.Group(),legs:[],hover:.35},g=R.root;const b=pmG(g,0,.25,0);R.body=b;R.head=b;
   pmBox(.34,.34,.34,0xfad3fd,0,0,0,b);pmBox(.42,.26,.26,0xfad3fd,0,0,0,b);pmBox(.26,.42,.26,0xfad3fd,0,0,0,b);pmBox(.26,.26,.42,0xfad3fd,0,0,0,b);
   for(const[x,y,z,w,h]of[[-.18,.08,.1,.02,.1],[.18,-.06,.08,.02,.12],[-.1,.18,.06,.1,.02],[.06,-.18,.1,.12,.02],[-.18,-.06,-.1,.02,.1],[.1,.18,-.08,.1,.02]])pmBox(w,h,.1,0xe1a3a3,x,y,z,b);
   pmBox(.2,.2,.02,0x5b789f,0,0,.215,b);pmBox(.12,.12,.02,0x243351,0,0,.225,b);pmBox(.06,.06,.01,0x0a0612,0,0,.236,b);pmBox(.03,.03,.01,0xffffff,.04,.04,.24,b);R.h=.6;return R},
 np_newpet:()=>{const R={root:new T.Group(),legs:[],arms:[],hover:.25},g=R.root;const gm={op:.75};const b=pmG(g,0,.12,0);R.body=b;
   pmBox(.14,.14,.12,0x94ead9,0,0,0,b,gm);pmBox(.22,.14,.18,0xb4f6ea,0,.12,0,b,gm);pmBox(.28,.22,.22,0x1f2d3a,0,.3,0,b);pmBox(.06,.2,.02,0xf2c14e,0,.3,.112,b);
   const hd=pmG(b,0,.52,0);R.head=hd;pmBox(.28,.24,.24,0xd2fff4,0,0,0,hd,{op:.9});pmEyes(hd,.06,.02,.122,0x0c2f38,.05,null);pmBox(.08,.02,.01,0x0c2f38,0,-.06,.122,hd);
   pmBox(.46,.04,.34,0x0c2f38,0,.13,0,hd);pmBox(.3,.12,.26,0x0c2f38,0,.2,0,hd);pmBox(.31,.03,.27,0xf2c14e,0,.15,0,hd);pmBox(.07,.07,.01,0xeefcf6,0,.21,.132,hd);for(const sg of[-1,1])pmBox(.12,.05,.3,0x0c2f38,sg*.22,.17,0,hd).rotation.z=-sg*.4;
   for(const sg of[-1,1]){const a=pmG(b,sg*.17,.38,0);pmBox(.07,.18,.07,0x22405e,0,-.08,0,a);pmBox(.07,.05,.07,0xd2fff4,0,-.19,0,a,{op:.85});R.arms.push(a)}R.h=1;return R},
 np_turtlepet:()=>{const R={root:new T.Group(),legs:[]},g=R.root;const body=pmG(g,0,.1,0);R.body=body;
   pmBox(.36,.12,.42,0x4e7a27,0,.05,0,body);pmBox(.3,.08,.36,0x76bb40,0,.14,0,body);pmBox(.2,.06,.24,0x96d35f,0,.2,0,body);for(const[x,z]of[[-.08,-.08],[.08,.08],[.08,-.1],[-.08,.1],[0,0]])pmBox(.06,.02,.06,0xc3d117,x,.235,z,body);
   const hd=pmG(body,0,.06,.24);R.head=hd;pmBox(.14,.12,.14,0x96d35f,0,0,.04,hd);pmEyes(hd,.04,.02,.112,0x181018,.035);
   for(const[x,z]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const lg=pmG(g,x*.15,.1,z*.15);pmBox(.08,.1,.08,0x669d34,0,-.05,0,lg);R.legs.push(lg)}
   const tl=pmG(body,0,.04,-.22);R.tail=tl;pmBox(.05,.04,.08,0x669d34,0,0,-.03,tl);R.h=.35;return R}};
function petModel3D(k){if(PM[k])return PM[k];const f=PMODEL[k];if(!f)return null;const R=f();R.root.traverse(o=>{if(o.isMesh)o.castShadow=true});return PM[k]=R}
/* moving: legs walk, arms swing, tails wag, wings flap, fire flickers, ghosts float, slimes squash */
function petAnimate(R,t,mv,ph){if(!R)return;const sw=mv?Math.sin(ph)*.7:0;
  R.legs&&R.legs.forEach((l,i)=>{const n=R.legs.length;const alt=n===8?(i%2?1:-1)*((i>>1)%2?1:-1):n===4?(i===0||i===3?1:-1):(i%2?1:-1);l.rotation.x=sw*alt});
  R.arms&&R.arms.forEach((a,i)=>{a.rotation.x=mv?-sw*(i?1:-1)*.8:Math.sin(t*2+i)*.08});
  if(R.tail)R.tail.rotation.y=Math.sin(t*(mv?12:5))*.45;
  if(R.wings)R.wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.3+Math.sin(t*10)*.5));
  if(R.head&&R.head!==R.body)R.head.rotation.z=mv?0:Math.sin(t*1.3)*.06;
  if(R.tips)R.tips.forEach((p,i)=>{p.scale.y=.75+Math.abs(Math.sin(t*9+i*1.7))*.5;p.rotation.z=(p.userData.rz||0)+Math.sin(t*6+i)*.12});
  if(R.squash){const s=mv?Math.abs(Math.sin(ph*.6)):(.5+Math.sin(t*3)*.5)*.3;R.squash.scale.set(1+s*.12,1-s*.18,1+s*.12)}
  if(R.hover!=null)R.root.position.y=R.hover+Math.sin(t*2.2)*.06}
if(window.SQ3D_TEST)window.__sqpm={PMODEL,petModel3D,petAnimate};

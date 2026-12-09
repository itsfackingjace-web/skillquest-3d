/* ===== 06 actors: the player, townsfolk, monsters, held tools ===== */
const mats={};const M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const BOXG={};const boxG=(w,h,d)=>{const k=w+'_'+h+'_'+d;return BOXG[k]||(BOXG[k]=new T.BoxGeometry(w,h,d))};
function part(w,h,d,c,x,y,z,parent,mat){const m=new T.Mesh(boxG(w,h,d),mat||M(c));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
/* SkillQuest's own character options (2D section 003 OPT): the same lists and order as the 2D save's `ch` {sk,hs,hc,sh,pn,ht,hcol,so} */
const OPT2={skin:[[0xf8d0a8,0xd8a880],[0xf0b890,0xd09068],[0xc88858,0xa06838],[0x8c5a34,0x6a4020],[0x5c3a22,0x442814]],
  hair:[0x2a1a10,0x6a3a18,0xc88830,0xe8d060,0xd83020,0x4060d8,0xf0f0f0,0xe060a0],shirt:[0xd83830,0x3868d8,0x38a838,0xf0d030,0xf08830,0x8040c0,0xf0f0f0,0x303040],
  pants:[0x3050a0,0x303040,0x785028,0x38783a,0xa03030,0xe8e8e8],hatc:[0xf0f0f0,0xd83830,0x3868d8,0x38a838,0x303040,0xf0d030],shoe:[0xe8e8e8,0xd83830,0x303040,0x785028,0x3868d8]};
/* 2D appends the armour colours to shirt, pants and hat colours (sections 006 and 028), so saves can hold those indexes too */
{const sh2=(c,f)=>new T.Color(c).multiplyScalar(f).getHex(),EX=[0x9a6438,0xb8c0c8,0x6c84b0,0x4a8a3a,0x6848b8];OPT2.shirt.push(...EX);OPT2.hatc.push(...EX);OPT2.pants.push(...EX.map(c=>sh2(c,.85)))}
const LIM2={sk:5,hs:4,hc:8,sh:8,pn:6,ht:3,hcol:6,so:5},LIMX={sk:5,hs:4,hc:8,sh:13,pn:11,ht:3,hcol:11,so:5},HNAME=['Short','Spiky','Long','Ponytail'],HATN=['None','Cap','Beanie'];
const SKIN=OPT2.skin.map(s=>s[0]),HAIR=OPT2.hair,SHIRT=OPT2.shirt,PANTS=OPT2.pants;
const fixCh=c=>{const o={};for(const k in LIMX){const v=c&&c[k]|0;o[k]=v>=0&&v<LIMX[k]?v:0}return o};/* out-of-range values become 0, as in 2D */
const shade=(c,f)=>new T.Color(c).multiplyScalar(f).getHex();
/* a person: o = {ch, gear:{helm:{kind,col}, body:{kind,col}, legs:{col}}, cape, hair/shirt overrides} */
function chibi(o){const root=new T.Group();const R={root};buildPerson(R,o);return R}
function buildPerson(R,o){const root=R.root;for(const c of[...root.children])root.remove(c);
  const ch=fixCh(o.ch),G=o.gear||{},body=new T.Group();root.add(body);
  const pivot=(x,y,z=0)=>{const g=new T.Group();g.position.set(x,y,z);body.add(g);return g};
  Object.assign(R,{body,legL:pivot(-.12,.42),legR:pivot(.12,.42),armL:pivot(-.3,.86),armR:pivot(.3,.86),head:pivot(0,.94),mats:{}});
  const skin=OPT2.skin[ch.sk][0],hair=o.hair!=null?o.hair:OPT2.hair[ch.hc],shirt=o.shirt!=null?o.shirt:OPT2.shirt[ch.sh],pants=o.pants!=null?o.pants:OPT2.pants[ch.pn],shoe=OPT2.shoe[ch.so],hatc=o.hatc!=null?o.hatc:OPT2.hatc[ch.hcol];
  const bodyC=G.body?G.body.col:shirt,legC=G.legs?G.legs.col:pants,metalB=G.body&&G.body.kind==='metal',robe=G.body&&G.body.kind==='wizard';
  R.mats.skin=M(skin);
  for(const L of[R.legL,R.legR]){part(.18,.3,.2,legC,0,-.15,0,L);part(.2,.13,.25,shoe,0,-.36,.02,L);if(G.legs&&G.legs.kind==='metal')part(.2,.1,.04,shade(legC,.75),0,-.16,.11,L);if(G.legs&&G.legs.st==='mush'){part(.19,.06,.21,0xf0e0c0,0,-.08,0,L);part(.19,.06,.21,0xf0e0c0,0,-.22,0,L)}}
  for(const A of[R.armL,R.armR]){part(.15,.32,.16,bodyC,0,-.14,0,A);part(.15,.11,.15,skin,0,-.35,0,A);if(metalB)part(.21,.1,.22,shade(bodyC,1.12),0,.02,0,A)}
  /* a body piece with a Dev Suite worn look is hand-built (06a) */
  const wbk=G.body&&G.body.key&&typeof WBODY!=='undefined'&&WBODY[G.body.key]?G.body.key:null;
  part(.46,.5,.3,bodyC,0,.66,0,body);if(!wbk)part(.48,.07,.32,G.body?shade(bodyC,.6):0x7a4a2c,0,.48,0,body);
  if(wbk)WBODY[wbk](body,[R.armL,R.armR]);
  if(!wbk&&metalB){part(.5,.3,.34,shade(bodyC,1.1),0,.74,0,body);part(.3,.06,.34,shade(bodyC,.75),0,.9,0,body)}
  if(!wbk&&G.body&&G.body.kind==='ranger')part(.5,.36,.34,shade(bodyC,.85),0,.7,0,body);
  if(!wbk&&robe){part(.5,.34,.34,bodyC,0,.3,0,body);part(.52,.06,.36,G.body.st==='mush'?0xf0e0c0:0xe8c040,0,.5,0,body)}
  if(!wbk&&G.body&&G.body.st==='mush')for(const[x,y]of[[-.13,.8],[.12,.62],[-.05,.36],[.16,.26],[.02,.72]])part(.08,.08,.02,0xf8f0e0,x,y,.18,body);
  if(!wbk&&G.body&&G.body.st==='spider'){part(.16,.14,.02,0xc02028,0,.72,.18,body);for(const s of[-1,1])for(let i=0;i<3;i++){const l=part(.14,.03,.02,0xc02028,s*.13,.66+i*.06,.18,body);l.rotation.z=s*(.5-i*.4)}}
  const h=R.head;part(.66,.6,.6,skin,0,.32,0,h);
  /* face */
  part(.1,.15,.02,0x2a2233,-.14,.3,.305,h);part(.1,.15,.02,0x2a2233,.14,.3,.305,h);part(.04,.05,.02,0xffffff,-.12,.34,.316,h);part(.04,.05,.02,0xffffff,.16,.34,.316,h);
  part(.11,.06,.02,0xf29a8a,-.22,.18,.305,h);part(.11,.06,.02,0xf29a8a,.22,.18,.305,h);part(.08,.03,.02,0x9c4a3a,0,.16,.305,h);
  /* a helmet with a Dev Suite worn look is hand-built (06a) */
  const wk=G.helm&&G.helm.key&&typeof WHEAD!=='undefined'&&WHEAD[G.helm.key]?G.helm.key:null;
  if(wk){/* built a little snug round the head: 90% about the head's centre */const hg=new T.Group();hg.position.set(0,.32*.1,0);hg.scale.setScalar(.9);h.add(hg);WHEAD[wk](hg,hair)}
  const hst=G.helm&&G.helm.st,hk=wk||hst==='crown'||hst==='ohat'?null:G.helm&&G.helm.kind;const noHat=hst==='crown'||hst==='ohat';
  if(wk){}
  else if(hk==='metal'){const c=G.helm.col,d=shade(c,.72);/* an open-faced coif helmet, as on the 2D sprite: top, sides and back of the head, brow band and nose guard */
    part(.74,.2,.7,c,0,.7,-.01,h);part(.1,.5,.62,c,-.37,.42,-.03,h);part(.1,.5,.62,c,.37,.42,-.03,h);part(.74,.52,.1,c,0,.42,-.33,h);
    part(.76,.08,.08,d,0,.6,.32,h);part(.07,.2,.05,d,0,.44,.33,h);part(.08,.05,.72,shade(c,1.15),0,.81,-.01,h);
    /* the Dev Suite's worn looks (2D library `worn`): the Ancient helmet closed with a grilled visor and grey horns curling up from its
       sides; the Meteorite helmet with an orange band and emblem and short horns tipped in orange */
    if(hst==='ancient'){const g=0x909098,gd=0x404048;part(.62,.3,.04,0x265442,0,.42,.335,h);for(const x of[-.22,-.11,0,.11,.22])part(.04,.28,.03,gd,x,.42,.355,h);part(.62,.04,.03,gd,0,.5,.355,h);
      for(const s of[-1,1]){part(.16,.1,.12,g,s*.45,.66,0,h);part(.1,.18,.1,g,s*.55,.78,0,h);part(.09,.1,.09,g,s*.5,.92,.02,h);part(.07,.07,.07,gd,s*.42,.98,.03,h)}}
    else if(hst==='meteor'){const o=0xe07020,oy=0xf0a030;part(.78,.07,.74,o,0,.58,-.01,h);part(.1,.1,.03,oy,0,.72,.35,h);part(.04,.16,.03,o,0,.72,.355,h);part(.16,.04,.03,o,0,.72,.355,h);
      for(const s of[-1,1]){part(.16,.1,.14,c,s*.32,.84,.02,h);part(.1,.08,.1,o,s*.4,.92,.02,h)}}}
  else if(hk==='ranger'){const c=G.helm.col;if(hst==='spider'){part(.12,.08,.02,0xe02030,-.13,.36,.32,h);part(.12,.08,.02,0xe02030,.13,.36,.32,h)}part(.74,.2,.68,c,0,.66,-.01,h);part(.74,.52,.18,c,0,.38,-.26,h);part(.1,.46,.62,c,-.34,.36,-.02,h);part(.1,.46,.62,c,.34,.36,-.02,h);part(.24,.18,.24,c,0,.8,-.14,h)}
  else if(hk==='wizard'){const c=G.helm.col;part(.92,.05,.92,c,0,.64,0,h);[.6,.46,.32,.18].forEach((w,i)=>part(w,.18,w,c,0,.74+i*.17,-.04-i*.05,h));part(.62,.06,.62,hst==='mush'?0xf0e0c0:0xe8c040,0,.68,0,h);
    if(hst==='mush')for(const[x,y,z]of[[-.25,.78,.2],[.22,.8,.18],[.0,.95,.15],[-.12,1.1,.06],[.14,1.0,-.2],[-.3,.76,-.2]])part(.09,.09,.09,0xf8f0e0,x,y,z,h);
    part(.7,.12,.64,hair,0,.6,-.02,h)}
  else{/* hair styles: Short, Spiky, Long, Ponytail; hats: Cap, Beanie */
    part(.7,.14,.64,hair,0,.67,-.01,h);part(.7,.42,.14,hair,0,.44,-.26,h);part(.72,.1,.08,hair,0,.58,.29,h);
    if(ch.hs===2){part(.74,.72,.14,hair,0,.3,-.3,h);part(.1,.56,.56,hair,-.36,.36,-.04,h);part(.1,.56,.56,hair,.36,.36,-.04,h)}
    else{part(.08,.24,.46,hair,-.35,.5,-.06,h);part(.08,.24,.46,hair,.35,.5,-.06,h)}
    if(ch.hs===3){part(.18,.18,.16,hair,0,.5,-.38,h);part(.14,.36,.14,hair,0,.24,-.42,h)}
    if(ch.hs===1&&(!ch.ht||noHat)&&!noHat)for(const[x,z]of[[-.2,.1],[0,.14],[.2,.1],[-.1,-.12],[.12,-.12]]){const sp=part(.16,.2,.16,hair,x,.8,z,h);sp.rotation.set(z*1.5,0,-x*1.5)}
    if(ch.ht===1&&!noHat){part(.72,.18,.66,hatc,0,.76,-.01,h);part(.5,.05,.3,shade(hatc,.78),0,.68,.42,h)}
    if(ch.ht===2&&!noHat){part(.74,.28,.68,hatc,0,.76,-.01,h);part(.76,.08,.7,shade(hatc,.78),0,.63,-.01,h);part(.16,.12,.16,hatc,0,.94,-.01,h)}}
  /* the Flame crown: a gold band with flame-shaped points and red gems (2D icon); the Outlaw's hat: a black cowboy hat with a silver band */
  if(hst==='crown'){const g=0xf8c830,dk=0xc08818;part(.74,.14,.68,g,0,.76,-.01,h);part(.76,.03,.7,dk,0,.7,-.01,h);
    for(const[x,z]of[[-.3,.3],[0,.32],[.3,.3],[-.35,0],[.35,0],[-.3,-.32],[0,-.34],[.3,-.32]]){part(.12,.16,.06,g,x,.9,z,h);const f=part(.07,.1,.05,0xf87020,x,1.0,z,h);f.userData.flame=1}
    for(const x of[-.22,0,.22])part(.08,.07,.03,0xd02030,x,.77,.34,h)}
  else if(hst==='ohat'){const k=0x26222a;part(1.06,.05,.98,k,0,.7,-.01,h);part(.68,.3,.62,k,0,.88,-.01,h);part(.6,.08,.54,shade(k,1.3),0,1.04,-.01,h);part(.7,.07,.64,0xc8ccd4,0,.76,-.01,h);
    part(.12,.06,1.0,k,-.5,.74,-.01,h);part(.12,.06,1.0,k,.5,.74,-.01,h)}
  if(o.cape!=null){R.cape=pivot(0,.9,-.15);R.mats.cape=M(o.cape);part(.44,.62,.05,o.cape,0,-.31,0,R.cape)}else R.cape=pivot(0,.9,-.15);
  R.hand=new T.Group();R.hand.position.set(0,-.38,.02);R.armR.add(R.hand);R.handL=new T.Group();R.handL.position.set(0,-.38,.02);R.armL.add(R.handL);
  root.traverse(m=>{if(m.isMesh)m.castShadow=true});return R}
/* held tools: grip at the origin, the tool reaching along +y; the hand turns it to point forward */
const HELD={};
function heldModel(kind,col){const k=kind+col;if(HELD[k])return cloneHeld(HELD[k]);const g=new T.Group(),wood=0x8a5a2a,dw=0x6a4420,c=col||0xb8c0c8;
  if(kind==='axe'){part(.06,.82,.06,wood,0,.24,0,g);part(.07,.06,.07,dw,0,-.16,0,g);part(.06,.24,.12,c,0,.56,.1,g);part(.05,.3,.06,shade(c,1.2),0,.56,.18,g);part(.06,.1,.08,c,0,.56,-.06,g)}
  else if(kind==='pick'){part(.06,.82,.06,wood,0,.24,0,g);part(.07,.06,.07,dw,0,-.16,0,g);part(.07,.08,.52,c,0,.6,0,g);part(.05,.06,.1,shade(c,1.2),0,.57,.3,g);part(.05,.06,.1,shade(c,1.2),0,.57,-.3,g)}
  else if(kind==='sword'){part(.06,.18,.06,dw,0,0,0,g);part(.08,.07,.08,0xe8c040,0,-.11,0,g);part(.07,.06,.26,0x8a7040,0,.11,0,g);part(.04,.66,.12,c,0,.47,0,g);part(.03,.66,.04,shade(c,1.25),0,.47,.03,g);part(.04,.08,.07,c,0,.83,0,g)}
  else if(kind==='sledge'){/* the Stone sledgehammer (2D icon): a long wooden haft and a grey stone block head with a mossy fleck */
    part(.07,1.0,.07,wood,0,.3,0,g);part(.08,.07,.08,dw,0,-.18,0,g);part(.36,.26,.24,0x9a9284,0,.86,0,g);part(.38,.05,.26,0xc8c0b0,0,1.0,0,g);part(.38,.05,.26,0x6a645c,0,.73,0,g);part(.06,.06,.02,0x5a8a3a,.06,.87,.125,g)}
  else if(kind==='dagger'){part(.05,.13,.05,dw,0,0,0,g);part(.06,.05,.18,0x8a7040,0,.08,0,g);part(.035,.32,.08,c,0,.26,0,g);part(.025,.32,.03,shade(c,1.25),0,.26,.02,g)}
  else if(kind==='rod'){part(.04,.5,.04,dw,0,.15,0,g);part(.03,.7,.03,wood,0,.74,0,g);part(.02,.4,.02,0xc8a070,0,1.28,0,g);part(.07,.07,.07,0x9a9aa8,.04,.2,0,g);g.userData.tip=new T.Object3D();g.userData.tip.position.set(0,1.48,0);g.add(g.userData.tip)}
  else if(kind==='bow'){for(let i=-3;i<=3;i++)part(.04,.13,.04,col||wood,0,.15+i*.11,Math.abs(i)*.025,g);part(.01,.72,.01,0xeeeeee,0,.15,.1,g)}
  else if(kind==='wand'){part(.04,.42,.04,0x6a4a2a,0,.18,0,g);part(.1,.1,.1,c,0,.42,0,g)}
  else if(kind==='hoe'){part(.05,.78,.05,wood,0,.24,0,g);part(.05,.06,.22,0x888888,0,.6,.1,g)}
  else if(kind==='can'){part(.22,.18,.16,0x5a8ad0,0,.05,0,g);part(.04,.04,.18,0x5a8ad0,0,.1,.15,g)}
  HELD[k]=g;return cloneHeld(g)}
function cloneHeld(g){const tip=g.userData.tip;g.userData={};const out=g.clone();g.userData.tip=tip;if(tip)out.userData.tip=out.children[g.children.indexOf(tip)];return out}
const TIERCOL={1:0xb07838,2:0xa8a8b0,3:0xd8e0e8,4:0x88a8d8,6:0x6880e0,7:0x48b860};
const ARMCOL={1:0x9a6438,2:0xb8c0c8,3:0x6c84b0,4:0x6880e0,5:0x48b860,r:0x4a7a3a,m:0x6a48b0};
/* monsters */
/* island monsters reuse a base model with their own colours */
const MSKIN={briarwolf:['wolf',0x6a8a4a],mslime:['slime',0x7a9a3a],cinderbeetle:['beetle',0xd85a2a],eskel:['skel',0xe88a4a],rskel:['skel',0xa8d0f0],vwolf:['wolf',0x6a4aa0],bandit:['guard',0x9a6a3a],cacti:['beetle',0x4a9a4a],gscorp:['matri',0x8a6a3a],thornheart:['bonelord',0x3a7a2a],emberlord:['slimeking',0xe8501a]};
function makeMonster(type){if(MSKIN[type]){const[b,c]=MSKIN[type],R=makeMonsterBase(b),tc=new T.Color(c);R.type=type;
    R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(tc,.6)}});if(R.mat)R.mat=R.root.children[0]&&R.root.children[0].material||R.mat;return R}
  return makeMonsterBase(type)}
function makeMonsterBase(type){const g=new T.Group(),R={root:g,type};
  if(type==='slime'||type==='fslime'||type==='slimeking'||type==='tslime'){const mat=new T.MeshLambertMaterial({color:type==='fslime'?0x88c8f0:type==='tslime'?0x40b8b0:0x58c860,transparent:true,opacity:.88});R.mat=mat;
    R.body=part(.8,.62,.8,0,0,.31,0,g,mat);part(.6,.12,.6,0,0,.36,0,R.body,mat);
    for(const x of[-.16,.16]){part(.1,.14,.02,0x182818,x,.42,.41,g)}R.h=.8;
    if(type==='slimeking'){const gold=0xf0c838;part(.5,.08,.5,gold,0,.7,0,g);for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2],[0,0]])part(.08,.16,.08,gold,x,.82,z,g);part(.06,.06,.02,0xe03040,0,.74,.26,g)}}
  else if(type==='wolf'||type==='alpha'){const c=type==='alpha'?0xf4f6fa:0xd8dce4,d=type==='alpha'?0x6a7a90:0xa8b0bc;R.body=part(.42,.42,.9,c,0,.62,0,g);const hd=new T.Group();hd.position.set(0,.82,.5);g.add(hd);
    part(.36,.34,.36,c,0,0,.05,hd);part(.2,.16,.24,d,0,-.06,.3,hd);part(.08,.14,.06,c,-.12,.22,0,hd);part(.08,.14,.06,c,.12,.22,0,hd);part(.05,.05,.02,0x101418,-.09,.06,.24,hd);part(.05,.05,.02,0x101418,.09,.06,.24,hd);
    R.legs=[[-.13,.3],[.13,.3],[-.13,-.3],[.13,-.3]].map(([x,z])=>{const p=new T.Group();p.position.set(x,.44,z);g.add(p);part(.12,.44,.12,d,0,-.22,0,p);return p});
    const tl=new T.Group();tl.position.set(0,.74,-.45);g.add(tl);part(.1,.1,.36,c,0,0,-.16,tl).rotation.x=.5;R.tail=tl;R.h=1}
  else if(type==='skel'||type==='dskel'||type==='bonelord'||type==='guard'){const c=type==='dskel'?0xd8c098:type==='guard'?0x9ac8c0:0xeeeae0,d=type==='dskel'?0xb89c70:type==='guard'?0x6a9890:0xc8c2b4;R.body=part(.34,.46,.2,c,0,.86,0,g);const hd=new T.Group();hd.position.set(0,1.16,0);g.add(hd);part(.44,.4,.4,c,0,.14,0,hd);
    part(.1,.1,.02,0x201a18,-.1,.16,.21,hd);part(.1,.1,.02,0x201a18,.1,.16,.21,hd);part(.16,.04,.02,0x201a18,0,.02,.21,hd);
    R.legs=[-.1,.1].map(x=>{const p=new T.Group();p.position.set(x,.62,0);g.add(p);part(.09,.6,.09,d,0,-.3,0,p);return p});
    R.arms=[-.24,.24].map(x=>{const p=new T.Group();p.position.set(x,1.06,0);g.add(p);part(.08,.5,.08,d,0,-.24,0,p);return p});R.h=1.4;
    if(type==='guard'){part(.5,.2,.46,0x3a6a8a,0,1.42,0,g);part(.4,.5,.24,0x3a6a8a,0,.86,0,g)}
    if(type==='bonelord'){part(.5,.6,.3,0x4a2a6a,0,.82,-.06,g);for(const x of[-.16,0,.16])part(.08,.16,.08,0xf0c838,x,1.62,0,g);part(.48,.06,.44,0xf0c838,0,1.54,0,g)}}
  else if(type==='bat'||type==='ibat'){const c=type==='ibat'?0x9ac8e8:0x4a3a5a;R.body=part(.26,.24,.3,c,0,0,0,g);part(.05,.05,.02,0xffe040,-.06,.04,.16,g);part(.05,.05,.02,0xffe040,.06,.04,.16,g);
    R.wings=[-1,1].map(sg=>{const p=new T.Group();p.position.set(sg*.12,0,0);g.add(p);part(.4,.04,.26,c,sg*.2,0,0,p);return p});R.h=.4}
  else if(type==='crab'||type==='tidek'){const c=type==='tidek'?0x3a9aa0:0xd8583a,d=type==='tidek'?0x2a6a70:0xa83a28;R.body=part(.7,.3,.5,c,0,.3,0,g);part(.04,.1,.04,0x101010,-.12,.5,.2,g);part(.04,.1,.04,0x101010,.12,.5,.2,g);
    for(const sg of[-1,1]){part(.12,.12,.26,d,sg*.36,.3,.34,g);part(.22,.18,.2,d,sg*.4,.3,.52,g)}
    R.legs=[-.12,.08].flatMap(z=>[-1,1].map(sg=>{const p=new T.Group();p.position.set(sg*.34,.24,z);g.add(p);part(.26,.06,.06,d,sg*.12,-.08,0,p);return p}));
    if(type==='tidek')for(const[x,z,c2]of[[-.2,0,0xf08aa0],[0,.05,0xf0d060],[.2,-.05,0xf08aa0]])part(.1,.3,.1,c2,x,.6,z,g);R.h=.6}
  else if(type==='scorp'||type==='matri'){const c=type==='matri'?0xa8583a:0xd8a860,d=type==='matri'?0x7a3a22:0xb08040;R.body=part(.5,.22,.7,c,0,.25,0,g);part(.36,.18,.24,c,0,.28,.42,g);
    for(const sg of[-1,1]){part(.12,.12,.3,d,sg*.28,.25,.62,g);part(.18,.12,.14,d,sg*.3,.25,.8,g)}
    const tl=new T.Group();tl.position.set(0,.3,-.36);g.add(tl);part(.12,.12,.3,c,0,.06,-.1,tl);part(.12,.3,.12,c,0,.26,-.24,tl);part(.1,.12,.2,d,0,.44,-.1,tl);part(.05,.1,.05,0x202020,0,.42,0,tl);R.tail=tl;
    R.legs=[-.3,0,.3].flatMap(z=>[-1,1].map(sg=>{const p=new T.Group();p.position.set(sg*.26,.24,z);g.add(p);part(.24,.06,.06,d,sg*.12,-.08,0,p);return p}));R.h=.6}
  else if(type==='beetle'){R.body=part(.6,.34,.74,0x3a3048,0,.3,0,g);part(.56,.06,.7,0x5a4a78,0,.48,0,g);part(.3,.2,.2,0x2a2232,0,.24,.44,g);part(.04,.04,.02,0xe04040,-.08,.28,.55,g);part(.04,.04,.02,0xe04040,.08,.28,.55,g);
    R.legs=[-.22,0,.22].flatMap(z=>[-1,1].map(sg=>{const p=new T.Group();p.position.set(sg*.3,.2,z);g.add(p);part(.22,.06,.06,0x2a2232,sg*.1,-.06,0,p);return p}));R.h=.6}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true});return R}

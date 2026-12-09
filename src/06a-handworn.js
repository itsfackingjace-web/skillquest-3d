/* ===== 06a the Dev Suite's worn looks, hand-built in 3D (2D library `live/worn`) =====
   Each piece is modelled in the game's own blocky style from its 2D front, side and back drawings and their exact colours.
   Head pieces go on the head group (head .66 wide, .6 deep, from y .02 to .62, face at z +.3); body pieces on the body group
   (torso .46 x .5 x .3 centred at y .66, arms at x ±.3 from y .86) and on each arm. They replace the default helmet, hair or torso. */
const WHEAD={},WBODY={};
/* small helpers: a box, and a box turned about z */
const wp=(g,w,h,d,c,x,y,z)=>part(w,h,d,c,x,y,z,g);
const wpr=(g,w,h,d,c,x,y,z,rz,ry)=>{const m=part(w,h,d,c,x,y,z,g);m.rotation.set(0,ry||0,rz||0);return m};
/* the open-faced dome helmet of the steel and adamant sets: a rounded dome, a brow band with rivets, cheek guards that curve
   forward round the face, and a back that comes down over the neck */
function domeHelm(h,c,dk,riv){
  wp(h,.78,.18,.74,c,0,.66,-.02);wp(h,.66,.1,.62,c,0,.78,-.02);wp(h,.46,.06,.42,c,0,.86,-.02);
  for(const s of[-1,1]){wp(h,.08,.58,.74,c,s*.39,.32,-.02);wp(h,.14,.3,.1,c,s*.33,.32,.33);wp(h,.1,.1,.1,c,s*.27,.15,.34)}
  wp(h,.78,.58,.08,c,0,.32,-.38);wp(h,.8,.05,.78,dk,0,.57,-.02);
  for(const x of[-.24,-.12,0,.12,.24])wp(h,.05,.05,.03,riv,x,.68,.37);for(const s of[-1,1])wp(h,.03,.05,.05,riv,s*.435,.5,-.1)}
WHEAD.eq_helm3=h=>domeHelm(h,0xc2c3c7,0x909098,0x909098);
WHEAD.eq_helm5=h=>domeHelm(h,0x337056,0x265442,0x1c3a2e);
/* the Ancient helmet: a closed great-helm in adamant green, a grille over the whole face, a ridge and spike on top, and big grey
   ram's horns curling up and inward from the sides */
WHEAD.eq_cu_ancient_helmet=h=>{const c=0x337056,dk=0x265442,g=0x909098,gd=0x404048;
  wp(h,.82,.6,.8,c,0,.34,-.02);wp(h,.76,.14,.72,c,0,.69,-.02);wp(h,.62,.08,.58,c,0,.8,-.02);wp(h,.42,.05,.4,c,0,.86,-.02);for(const s of[-1,1])wp(h,.03,.5,.6,dk,s*.42,.36,-.04);
  /* the face plate and its grille */
  wp(h,.7,.5,.06,c,0,.36,.36);wp(h,.6,.34,.02,0x10261e,0,.32,.395);for(const x of[-.22,-.11,0,.11,.22])wp(h,.05,.34,.04,c,x,.32,.4);wp(h,.66,.05,.04,dk,0,.5,.4);wp(h,.66,.05,.04,dk,0,.14,.4);/* the ridge and spike */wp(h,.08,.06,.62,dk,0,.88,-.04);wp(h,.08,.14,.08,gd,0,.96,.02);wp(h,.05,.08,.05,g,0,1.06,.02);
  for(const s of[-1,1]){/* a ram's horn: out, up, curling in, the tip turning down */
    wp(h,.14,.14,.16,g,s*.45,.52,0);wp(h,.14,.14,.14,g,s*.53,.62,0);wp(h,.13,.14,.13,g,s*.57,.75,.01);wp(h,.12,.12,.12,g,s*.52,.87,.02);wp(h,.1,.09,.1,gd,s*.44,.92,.03);
    wp(h,.04,.04,.15,gd,s*.575,.68,0)}};
/* the Meteorite helmet: a wide purple helm with flared wings ending in horns tipped orange, an orange band, a gold-and-orange
   sunburst on the front, and a frame round the face down to a chin guard */
WHEAD.eq_mhelm9=h=>{const c=0x3a2f6a,m=0x2b1858,dk=0x230c3b,o=0xc65306,gld=0xd1901f;
  /* one closed shell round the head: the dome, solid sides and back down to the jaw, and a frame round the face */
  wp(h,.92,.26,.86,c,0,.7,-.02);wp(h,.76,.1,.7,c,0,.87,-.04);wp(h,.48,.06,.44,m,0,.95,-.06);wp(h,.96,.07,.9,o,0,.57,-.02);
  for(const s of[-1,1]){wp(h,.1,.54,.86,c,s*.43,.29,-.02);wp(h,.15,.48,.1,c,s*.335,.29,.39);wp(h,.03,.42,.03,m,s*.26,.3,.43)}
  wp(h,.86,.54,.1,c,0,.29,-.42);wp(h,.66,.08,.1,m,0,.51,.39);wp(h,.58,.1,.1,c,0,.06,.37);wp(h,.32,.05,.05,dk,0,.03,.42);
  /* the flared wings, ending in horns tipped orange */
  for(const s of[-1,1]){wp(h,.16,.14,.5,c,s*.53,.66,-.04);wp(h,.1,.1,.32,m,s*.62,.72,-.04);wp(h,.1,.12,.1,c,s*.66,.8,-.04);wp(h,.08,.1,.08,o,s*.68,.9,-.04)}
  /* the sunburst */wp(h,.14,.14,.03,gld,0,.73,.42);wp(h,.08,.08,.04,o,0,.73,.435);for(const[x,y]of[[0,.84],[0,.62],[-.11,.73],[.11,.73]])wp(h,.04,.04,.03,o,x,y,.42)};
/* the Spider hood: a dark, scaly hood over the whole head, a grey mask with four red eyes, and fangs */
WHEAD.eq_cu_spider_hood=h=>{const c=0x5f574f,dk=0x404048,g=0xa8a8b0,gm=0x787878,r=0xff004d,rd=0xc83040;
  wp(h,.78,.22,.74,c,0,.62,-.02);wp(h,.68,.1,.66,c,0,.77,-.03);wp(h,.5,.06,.5,c,0,.84,-.04);wp(h,.08,.66,.72,c,-.38,.32,-.02);wp(h,.08,.66,.72,c,.38,.32,-.02);wp(h,.74,.66,.08,c,0,.3,-.36);
  for(const[x,y,z]of[[-.2,.8,.1],[.14,.8,-.12],[-.1,.81,-.25],[.26,.74,.2],[-.3,.72,-.2],[.05,.86,.0],[.22,.78,.05],[-.05,.8,-.08]])wp(h,.12,.05,.12,dk,x,y,z);for(const[y,z]of[[.6,-.4],[.4,-.4],[.2,-.4]])for(const x of[-.2,0,.2])wp(h,.12,.06,.03,dk,x+(y*10%2?.06:0),y,z);
  wp(h,.7,.12,.08,dk,0,.56,.33);/* the mask */wp(h,.6,.42,.06,g,0,.3,.34);wp(h,.5,.08,.04,gm,0,.48,.37);
  for(const s of[-1,1]){wp(h,.14,.12,.03,r,s*.13,.34,.375);wp(h,.06,.05,.03,0xffffff,s*.1,.36,.39);wp(h,.08,.07,.03,rd,s*.25,.44,.375)}
  for(const s of[-1,1]){const f=wp(h,.06,.16,.06,gm,s*.08,.06,.37);f.rotation.z=s*.25}wp(h,.08,.06,.12,0x5f574f,0,.1,.42)};
/* the Dark Wizard's hat: a broad red brim and a tall cone that leans back a little, gold dots */
WHEAD.eq_cu_dark_wizard_s_hat=(h,hair)=>{const c=0xa00303,l=0xb01111,dk=0x7a0606,gd=0xf7d392;
  wp(h,.72,.08,.66,hair,0,.62,-.02);wp(h,.72,.42,.08,hair,0,.4,-.34);for(const s of[-1,1])wp(h,.06,.3,.6,hair,s*.36,.46,-.04);
  wp(h,1.0,.06,.96,dk,0,.64,-.02);wp(h,.96,.04,.92,c,0,.68,-.02);
  [[.66,.18],[.52,.18],[.4,.18],[.28,.18],[.18,.16],[.1,.14]].reduce((y,[w,t],i)=>{wp(h,w,t,w,i%2?l:c,0,y+t/2,-.02-i*.035);return y+t},.7);
  for(const[x,y,z]of[[-.25,.78,.3],[.2,.82,.29],[0,.98,.22],[-.14,1.12,.15],[.12,1.2,.12],[.31,.8,-.1],[-.31,.86,0],[.1,.96,-.25],[-.2,.9,-.28],[0,1.3,.07]])wp(h,.05,.05,.05,gd,x,y,z)};
/* body pieces: (body, arms, colour of the sleeves) */
/* the three chestplates (2D drawings: wide pauldrons sweeping up into dark points, a forged breastplate, a belt): a bevelled breastplate
   with a raised chest and a centre ridge, a narrower stomach plate, a belt with a buckle, short tassets below it, shoulder-blade
   plates behind, layered pauldrons that flare out and up into two dark points, and armoured sleeves with an elbow band and a bracer.
   Metal sets get a soft shine. */
const PLMAT={};const plMat=(c,shine)=>{const k=c+'|'+(shine?1:0);return PLMAT[k]||(PLMAT[k]=shine?new T.MeshPhongMaterial({color:c,shininess:38,specular:0x3a3a3a}):M(c))};
function plateBody(B,A,P){const{c,dk,lt,belt,shine}=P,mp=(w,h,d,col,x,y,z,g)=>part(w,h,d,col,x,y,z,g,plMat(col,shine&&col!==belt));
  /* the breastplate */
  mp(.52,.5,.36,c,0,.68,0,B);mp(.5,.04,.38,dk,0,.93,0,B);for(const s of[-1,1])mp(.03,.44,.37,dk,s*.255,.68,0,B);
  mp(.42,.2,.04,lt,0,.8,.19,B);mp(.38,.04,.045,c,0,.69,.19,B);mp(.05,.38,.06,lt,0,.72,.2,B);
  mp(.34,.12,.035,c,0,.57,.19,B);mp(.36,.02,.04,dk,0,.635,.195,B);
  /* belt, buckle and tassets */
  mp(.55,.07,.39,belt,0,.46,0,B);mp(.09,.08,.03,lt,0,.46,.205,B);mp(.05,.04,.035,dk,0,.46,.215,B);
  for(const s of[-1,1])for(const z of[.17,-.17]){mp(.16,.14,.04,c,s*.14,.36,z,B);mp(.16,.03,.045,dk,s*.14,.29,z,B)}
  /* behind: shoulder-blade plates and a ridge */
  for(const s of[-1,1])mp(.18,.18,.03,lt,s*.11,.8,-.195,B);mp(.04,.3,.035,dk,0,.7,-.2,B);
  /* pauldrons and sleeves (A[0] is the left arm: out is -x) */
  A.forEach((a,i)=>{const s=i?1:-1;
    mp(.17,.28,.18,c,0,-.12,0,a);mp(.19,.04,.2,dk,0,-.19,0,a);mp(.18,.08,.19,lt,0,-.29,0,a);
    mp(.3,.11,.3,c,s*.02,.05,0,a);mp(.26,.07,.27,lt,s*.02,.13,0,a);mp(.1,.12,.29,c,s*.15,-.01,0,a);mp(.03,.12,.29,dk,s*.205,-.01,0,a);
    for(const z of[-.08,.08]){mp(.07,.08,.07,dk,s*.14,.18,z,a);mp(.05,.05,.05,dk,s*.17,.23,z,a)}})}
WBODY.eq_body5=(B,A)=>{plateBody(B,A,{c:0x3a8a50,dk:0x1c422d,lt:0x59bd68,belt:0x1c422d,shine:1});
  /* the pale mint streaks of the 2D drawing */for(const[x,y]of[[-.13,.86],[-.08,.81],[.1,.78]])part(.07,.05,.02,0xd6f3d9,x,y,.215,B);for(const a of A)part(.08,.03,.08,0x4ac87d,0,.17,0,a)};
WBODY.eq_mbody9=(B,A)=>{plateBody(B,A,{c:0x2b1858,dk:0x230c3b,lt:0x3a2f6a,belt:0xc65306,shine:1});
  /* gold flecks and little crosses, front and back, and a violet glint on the sides */
  const gx=(x,y,z,g)=>{part(.07,.02,.02,0xd1901f,x,y,z,g).rotation.z=.8;part(.07,.02,.02,0xd1901f,x,y,z,g).rotation.z=-.8};
  for(const[x,y]of[[-.15,.84],[.13,.6],[-.04,.56]])part(.04,.04,.02,0xd1901f,x,y,.215,B);gx(.14,.84,.215,B);gx(-.12,.66,.215,B);
  for(const[x,y]of[[-.1,.62],[.12,.74]])gx(x,y,-.215,B);part(.04,.04,.02,0xd1901f,0,.86,-.215,B);
  for(const s of[-1,1])part(.02,.3,.12,0x8a60e0,s*.27,.7,.06,B);for(const a of A)part(.05,.05,.05,0xd1901f,0,.14,.1,a)};
WBODY.eq_tbody=(B,A)=>{plateBody(B,A,{c:0x2c7a62,dk:0x112f2b,lt:0x3fb885,belt:0xc5bd2d,shine:0});
  /* a shell: raised scutes with dark seams on the chest and the back */
  for(const z of[.215,-.215]){for(const[x,y,w,h]of[[0,.78,.14,.14],[-.15,.8,.12,.12],[.15,.8,.12,.12],[-.08,.64,.13,.11],[.08,.64,.13,.11]])part(w,h,.03,0x3fb885,x,y,z,B);
    part(.42,.02,.035,0x112f2b,0,.715,z,B);part(.02,.3,.035,0x112f2b,-.075,.72,z,B);part(.02,.3,.035,0x112f2b,.075,.72,z,B)}};
WBODY.eq_cu_mushroom_robe=(B,A)=>{const c=0xa00303,l=0xb01111,dk=0x7a0606,cr=0xf7d392,y=0xc2b810;
  wp(B,.5,.5,.34,c,0,.66,0);wp(B,.56,.3,.38,l,0,.3,0);wp(B,.58,.05,.4,dk,0,.16,0);
  wp(B,.08,.64,.03,cr,0,.5,.19);wp(B,.03,.64,.035,y,.05,.5,.195);wp(B,.54,.06,.38,dk,0,.47,0);
  for(const[x,yy]of[[-.16,.82],[.15,.72],[-.18,.6],[.18,.36],[-.16,.3]])wp(B,.06,.06,.03,cr,x,yy,.19);
  for(let i=0;i<7;i++)wp(B,.04,.04,.03,cr,-.24+i*.08,.18,.2);for(const a of A){part(.17,.08,.18,dk,0,-.26,0,a)}};
WBODY.eq_cu_spider_weaver_robe=(B,A)=>{const c=0x3c3b45,dk=0x222028,g=0x57575b,lg=0x787878,r=0xc83040,rd=0x6a1a1a;
  wp(B,.5,.5,.34,c,0,.66,0);wp(B,.56,.3,.38,g,0,.3,0);wp(B,.6,.14,.42,c,0,.1,0);for(const x of[-.18,0,.18])wp(B,.08,.36,.03,dk,x,.24,.2);
  /* the red hourglass and threads */wp(B,.16,.08,.03,r,0,.8,.19);wp(B,.08,.06,.03,r,0,.74,.19);wp(B,.16,.08,.03,r,0,.68,.19);
  for(const s of[-1,1]){wpr(B,.03,.3,.03,rd,s*.12,.42,.2,s*.2);wpr(B,.03,.22,.03,g,s*.2,.26,.2,-s*.15)}
  /* eight legs from the back, spreading out and down */
  for(const s of[-1,1])for(let i=0;i<4;i++){const y=.86-i*.1,a=.5+i*.28,L=new T.Group();L.position.set(s*.18,y,-.17);L.rotation.set(0,0,s*a);B.add(L);
    part(.3,.07,.07,g,s*.15,0,0,L);part(.08,.08,.08,r,s*.31,0,0,L);const L2=new T.Group();L2.position.set(s*.31,0,0);L2.rotation.z=-s*1.2;L.add(L2);part(.26,.06,.06,lg,s*.13,0,0,L2);part(.05,.05,.05,rd,s*.27,0,0,L2)}
  for(const a of A)part(.17,.08,.18,dk,0,-.26,0,a)};

/* ===== 29 the island bosses as 3D models (from 2D section 099's drawings) =====
   R.anim(t, moving, windUp 0..1, action, casting) moves them. */
const IBM={};
IBM.briarwood=()=>{const R={root:new T.Group(),legs:[]},g=R.root,B=0x527a36,Bd=0x36502a,Bl=0x6e9a48,TH=0xc8d878;
  const b=wbGrp(g,0,0,0);R.body=b;
  /* abdomen with thorns and pale markings, head with red eyes and a crown */
  const ab=wbBall(1.25,.95,1.35,B,0,1.45,-.85,b,0,6);for(const[x,y,z]of[[-.4,1.95,-.6],[.35,1.6,-.1],[-.1,1.3,-.2]])wbB(.25,.12,.25,0xa8c060,x,y+.32,z,b);
  for(const[x,y,z,r]of[[-.7,2.15,-.9,.4],[-.15,2.35,-.8,0],[.45,2.3,-1.0,-.3],[.85,2.0,-.6,-.6],[-.95,1.9,-.4,.6],[0,2.0,-1.6,0],[.3,1.7,-1.9,-.2]]){const t=wbB(.12,.42,.12,TH,x,y+.15,z,b);t.rotation.z=r;wbB(.06,.12,.06,0xf0f0c0,x-r*.15,y+.4,z,b)}
  const hd=wbGrp(b,0,1.05,.65);R.head=hd;wbBall(.75,.6,.6,Bd,0,0,0,hd,0,5);for(const[x,y]of[[-.22,.12],[.22,.12],[-.12,-.06],[.12,-.06]])wbB(.13,.13,.05,0xf04040,x,y,.58,hd,1);
  for(const s of[-1,1]){const f=wbB(.1,.35,.1,0x1a1a10,s*.16,-.42,.45,hd);f.rotation.x=.3}
  const cr=wbGrp(hd,0,.6,-.05);wbB(.6,.22,.5,0xc83a50,0,0,0,cr);for(const x of[-.22,0,.22])wbB(.1,.2,.1,0xf070a0,x,.2,.15,cr);wbB(.12,.12,.06,0xf8d048,0,.05,.27,cr,1);
  /* eight legs: each rises in a knee and comes down to the ground */
  for(let k=0;k<4;k++)for(const s of[-1,1]){const lg=wbGrp(b,s*.55,1.25,.5-k*.42);const up=wbGrp(lg,0,0,0);const a=wbB(1.2,.16,.16,0x2e4020,s*.55,.35,0,up);a.rotation.z=s*.55;
    const kn=wbGrp(up,s*1.05,.68,0);const c=wbB(.14,1.45,.14,0x2e4020,s*.22,-.62,0,kn);c.rotation.z=s*.28;lg.rotation.y=s*(k-1.5)*.32;lg.userData={k,s};R.legs.push(lg)}
  R.h=2.6;R.lift=0;
  R.anim=(t,mv,w,A)=>{R.legs.forEach(l=>{const{k,s}=l.userData,ph=Math.sin(t*(mv?12:3)+k*1.3+(s>0?Math.PI:0));l.children[0].rotation.x=ph*(mv?.25:.05);l.children[0].position.y=Math.max(0,ph)*(mv?.12:.02)});
    b.position.y=(A&&A.k==='leap'?0:Math.sin(t*3)*.03);hd.rotation.x=-w*.3;ab.rotation.x=Math.sin(t*2)*.05};return R};
IBM.ashfall=()=>{const R={root:new T.Group(),legs:[],arms:[]},g=R.root,A0=0x5a5a68,Ad=0x3a3a46,Al=0x8a8a98,F=0xf86020;
  for(const s of[-1,1]){const lg=wbGrp(g,s*.35,1.2,0);wbB(.42,1.2,.48,Ad,0,-.6,0,lg);wbB(.48,.2,.65,0x2a2a32,0,-1.12,.08,lg);wbB(.46,.22,.52,Al,0,-.35,.02,lg);R.legs.push(lg)}
  const b=wbGrp(g,0,1.2,0);R.body=b;wbB(1.3,1.45,.8,A0,0,.75,0,b);wbB(1.3,.2,.82,Al,0,1.42,0,b);wbB(.3,1.0,.06,Ad,0,.75,.42,b);for(const[x,y]of[[-.4,1.05],[.4,1.05],[-.4,.55],[.4,.55]])wbB(.18,.09,.05,F,x,y,.43,b,1);
  wbB(1.36,.2,.86,0x2a2a32,0,.05,0,b);
  for(const s of[-1,1]){wbBall(.5,.4,.5,Al,s*.82,1.45,0,b,0,4)}
  const hd=wbGrp(b,0,1.75,0);R.head=hd;wbB(.75,.7,.7,A0,0,.3,0,hd);wbB(.75,.12,.72,Al,0,.6,0,hd);wbB(.5,.08,.05,0x100808,0,.3,.36,hd);wbB(.4,.04,.03,F,0,.3,.385,hd,1);
  R.plume=[];for(let k=0;k<3;k++){const f=wbFlame(hd,-.12+k*.12,.66,-.05,.5+k%2*.15,k%2?0xf8b030:0xf05020,0xfff0a0);R.plume.push(f)}
  for(const s of[-1,1]){const a=wbGrp(b,s*.8,1.3,0);wbB(.36,.75,.36,Ad,0,-.38,0,a);wbB(.38,.5,.38,A0,0,-.95,0,a);wbB(.34,.25,.34,Al,0,-1.25,.05,a);R.arms.push(a)}
  /* the greatsword in the right hand */
  const sw=wbGrp(R.arms[1],0,-1.3,.12);R.sword=sw;wbB(.12,.45,.12,0x5a3418,0,0,0,sw);wbB(.62,.1,.14,0xe0b030,0,.26,0,sw);wbB(.22,2.6,.06,0xd8d8e0,0,1.6,0,sw);wbB(.06,2.6,.065,0xffffff,-.06,1.6,0,sw);wbB(.14,.25,.06,0xd8d8e0,0,3.0,0,sw).rotation.z=.78;
  R.arms[1].rotation.x=-.5;
  R.h=3.6;R.lift=0;
  R.anim=(t,mv,w,A,cast)=>{const ph=Math.sin(t*(mv?9:2));R.legs.forEach((l,i)=>l.rotation.x=mv?ph*.45*(i?1:-1):0);R.plume.forEach((f,i)=>f.scale.y=.7+Math.abs(Math.sin(t*10+i*2))*.6);
    let ax=-.5,az=0,by=0;if(A&&A.k==='sweep'){const p=Math.min(1,A.t/A.d);if(!A.done){ax=-1.6;az=-1.2*p}else{ax=-1.6;az=1.4;by=.2}}else if(A&&A.k==='charge'){ax=-1.4;by=A.t>A.d?.3:0}else if(w>0){ax=-.5-w*1.5}
    R.arms[1].rotation.x=ax;R.arms[1].rotation.z=az;b.rotation.y=A&&A.k==='sweep'&&A.done?.6:0;b.rotation.x=by;R.arms[0].rotation.x=mv?-ph*.4:Math.sin(t*2)*.05};return R};
IBM.ironcrest=()=>{const R={root:new T.Group(),coils:[]},g=R.root,S1=0xa8d8f0,Sd=0x5888b8,Sl=0xe0f4ff;
  /* coils, then a neck rising to a horned head */
  for(let k=0;k<22;k++){const q=k*.42,rr=1.6-k*.045,s=Math.max(.32,.62-k*.012);const seg=wbBall(s,s*.82,s,k%3?S1:Sl,Math.cos(q)*rr,s*.8+k*.04,Math.sin(q)*rr,g,0,4);seg.userData={q,rr,k};R.coils.push(seg);
    if(k%2===0)wbB(.18,.22,.18,0xffffff,Math.cos(q)*rr,s*1.6+k*.04,Math.sin(q)*rr,g)}
  const nk=wbGrp(g,0,1.4,.4);R.neck=nk;for(let k=0;k<6;k++)wbBall(.42,.36,.42,k%2?S1:Sl,0,k*.42,k*.06,nk,0,4);
  const hd=wbGrp(nk,0,2.65,.35);R.head=hd;wbBall(.85,.55,.8,S1,0,0,0,hd,0,5);wbB(.7,.3,.65,Sl,0,-.08,.55,hd);wbB(.6,.12,.6,Sd,0,-.28,.5,hd);
  for(const s of[-1,1]){wbB(.14,.14,.05,0x40d0ff,s*.3,.12,.62,hd,1);for(const x of[.15,.4])wbB(.08,.4,.08,0xffffff,s*x,.48,-.1,hd).rotation.z=-s*.25}
  for(let k=0;k<5;k++)wbB(.05,.1,.04,0xffffff,-.24+k*.12,-.36,.82,hd);
  R.breath=[];for(let k=0;k<4;k++){const p=wbB(.08,.08,.08,0xe6f8ff,0,0,0,hd,1);R.breath.push(p)}
  R.h=4.2;R.lift=0;
  R.anim=(t,mv,w)=>{R.coils.forEach(c=>{const{q,rr,k}=c.userData,qq=q+t*.5;c.position.x=Math.cos(qq)*rr;c.position.z=Math.sin(qq)*rr});nk.rotation.x=-w*.4+Math.sin(t*2)*.05;nk.rotation.z=Math.sin(t*2)*.1;hd.rotation.x=w*.3;
    R.breath.forEach((p,k)=>{const ph=(t*.8+k*.25)%1;p.position.set(-.3+k*.2,-.4-ph*.6,.85+ph*.3);p.scale.setScalar(1-ph)})};return R};
IBM.shattered=()=>{const R={root:new T.Group(),hands:[],motes:[]},g=R.root,R0=0x3a2a5a,Rd=0x221838,Rl=0x5a4a8a;
  const b=wbGrp(g,0,0,0);R.body=b;
  /* the robe: wider towards the bottom, its hem rippling; the hood; the eye */
  for(let j=0;j<10;j++){const w=.55+j*.11,y=2.6-j*.24;const s=wbB(w*2,.26,w*1.5,j===0?Rl:j%4===3?Rd:R0,0,y,0,b);s.userData={j}}
  R.hem=[];for(let k=0;k<8;k++){const a=k/8*6.283,h=wbB(.4,.35,.4,R0,Math.cos(a)*1.25,.25,Math.sin(a)*.95,b);R.hem.push(h)}
  const hd=wbGrp(b,0,3.0,0);R.head=hd;wbBall(.85,.75,.8,Rd,0,0,0,hd,0,5);wbB(.62,.5,.1,0x0a0612,0,-.08,.76,hd);wbB(.7,.08,.12,Rl,0,.2,.76,hd);const eye=wbB(.26,.16,.05,0xd8a0ff,0,-.06,.83,hd,1);R.eye=eye;wbB(.1,.06,.03,0xffffff,0,-.06,.86,hd,1);
  for(const s of[-1,1]){const h=wbGrp(g,s*1.4,2.1,.3);wbB(.4,.4,.4,0x9060e0,0,0,0,h);wbB(.18,.18,.18,0xe0c8ff,.06,.06,.15,h,1);R.hands.push(h)}
  for(let k=0;k<5;k++){const m=wbB(.1,.1,.1,0xc8a0ff,0,0,0,g,1);R.motes.push(m)}
  const aura=new T.Mesh(new T.SphereGeometry(2.2,12,10),new T.MeshBasicMaterial({color:0x9664f0,transparent:true,opacity:.1,depthWrite:false}));aura.position.y=1.8;g.add(aura);R.aura=aura;
  R.h=3.6;R.lift=.4;
  R.anim=(t,mv,w)=>{b.position.y=Math.sin(t*2)*.12;R.hem.forEach((h,k)=>h.position.y=.25+Math.sin(t*5+k)*.08);R.hands.forEach((h,i)=>{h.position.y=2.1+Math.sin(t*3+i)*.12+w*.5;h.position.x=(i?1:-1)*(1.4-w*.3)});
    R.motes.forEach((m,k)=>{const q=t*1.5+k/5*6.283;m.position.set(Math.cos(q)*2,1.8+Math.sin(q*1.3)*.3,Math.sin(q)*1.4)});R.eye.material.color.setHex(Math.floor(t*2)%7?0xd8a0ff:0xffffff);R.aura.material.opacity=.08+.05*Math.sin(t*3)};return R};
IBM.nomans=()=>{const R=chibi({ch:{sk:1,hs:0,hc:0,sh:7,pn:1,ht:0,hcol:4,so:2},gear:{helm:{st:'ohat'}}});const g=new T.Group();g.add(R.root);R.root.scale.setScalar(1.6);
  const out={root:g,inner:R,h:2.6,lift:0};
  /* revolvers in both hands, a bandolier */
  const gun=p=>{if(!p)return;const q=new T.Group();wbB(.08,.16,.08,0x4a2a14,0,-.06,0,q);wbB(.07,.08,.28,0x303038,0,.04,.1,q);wbB(.09,.09,.1,0x8a8a98,0,.04,0,q);q.position.set(0,-.05,.06);p.add(q)};
  gun(R.hand);gun(R.handL);
  out.anim=(t,mv,w,A,cast)=>{const ph=Math.sin(t*(mv?10:2));if(R.legL)R.legL.rotation.x=mv?ph*.6:0;if(R.legR)R.legR.rotation.x=mv?-ph*.6:0;const aim=w>0||cast?-1.5:mv?ph*.5:0;if(R.armR)R.armR.rotation.x=aim;if(R.armL)R.armL.rotation.x=w>0||cast?-1.5:mv?-ph*.5:0};
  return out};
{const _mm=makeMonster;makeMonster=function(type){if(/^ib_/.test(type)){const R=IBM[type.slice(3)]();R.type=type;R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive&&!o.material.isMeshBasicMaterial)o.material=o.material.clone()});return R}
  if(type==='spiderling'){const R=petModel3D('pweb'),c={root:new T.Group()};const q=R.root.clone();q.scale.setScalar(1.2);c.root.add(q);return c}return _mm.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqibm=IBM;

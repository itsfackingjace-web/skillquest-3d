/* 51. First person and a cleaner HUD (Jace, 7 Dec):
   - a crosshair in the middle of the screen in first person;
   - your arm and what you're holding at the bottom right in first person, swinging with each action
     (axe across, pickaxe and hoe overhead, sword slash, punch with an empty hand), bobbing as you walk.
     It's drawn in its own pass, so it never pokes into walls or trees;
   - VIEW, OPTIONS and BUG are gone from the screen: Camera, Options and "Report a bug" are in the menu;
   - the day/time box is gone. */
{const st=document.createElement('style');st.textContent='#day,#chiprow{display:none!important}'+
 '#xhair{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;z-index:6;display:none}'+
 '#xhair:before,#xhair:after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1px rgba(30,20,10,.75)}'+
 '#xhair:before{left:8px;top:1px;width:2px;height:16px}#xhair:after{top:8px;left:1px;width:16px;height:2px}';document.head.appendChild(st)
 const x=document.createElement('div');x.id='xhair';(document.getElementById('game')||document.body).appendChild(x)}
const VMS=new T.Scene(),VMC=new T.PerspectiveCamera(70,1,.01,10);
/* lit by the world's own sky and sun each frame, so the arm is dark at night and warm at dusk like everything else */
const VMH=new T.HemisphereLight(0xffffff,0x887766,.85),VMD=new T.DirectionalLight(0xffffff,.55);VMD.position.set(.5,1,.6);VMS.add(VMH);VMS.add(VMD);
const VM={root:new T.Group(),arm:new T.Group(),hold:new T.Group(),key:null,look:null,bob:0,lx:0,lz:0,spd:0,dk:''};
VMS.add(VM.root);VM.root.add(VM.arm);VM.rootL=new T.Group();VM.armL=new T.Group();VM.rootL.add(VM.armL);VMS.add(VM.rootL);VM.rootL.position.set(-.36,-.36,-.38);VM.rootL.scale.setScalar(.78);VM.root.position.set(.36,-.34,-.36);VM.root.scale.setScalar(.78);
function vmBuildArm(){VM.arm.clear();let sk=0xf0c8a0,sh=0x48a048;try{sk=OPT2.skin[S.look.sk][0];sh=OPT2.shirt[S.look.sh]}catch(e){}
 const g=new T.Group();part(.13,.13,.44,sh,0,0,-.2,g);part(.12,.12,.12,sk,0,0,-.47,g);VM.arm.add(g);VM.hold=new T.Group();VM.hold.position.set(0,.02,-.47);VM.arm.add(VM.hold);VM.key=null}
function vmSync(){const lk=JSON.stringify(S.look||{});if(lk!==VM.look){VM.look=lk;vmBuildArm()}
 const k=heldObj?heldKey:'';if(k!==VM.key){VM.key=k;VM.hold.clear();if(heldObj){const c=heldObj.clone(),tip=heldObj.userData.tip;c.rotation.set(0,0,0);c.visible=true;c.scale.setScalar(.62);c.userData={tip:tip?c.children[heldObj.children.indexOf(tip)]:null};VM.hold.add(c);VM.item=c}else VM.item=null}
 /* an off-hand dagger: a left arm holding it */
 const dk=S.eq.off&&IT[S.eq.off]&&IT[S.eq.off].eq&&IT[S.eq.off].eq.kind==='dagger'?S.eq.off:'';if(dk!==VM.dk){VM.dk=dk;VM.armL.clear();if(dk){let sk=0xf0c8a0,sh=0x48a048;try{sk=OPT2.skin[S.look.sk][0];sh=OPT2.shirt[S.look.sh]}catch(e){}
   const g=new T.Group();part(.13,.13,.44,sh,0,0,-.2,g);part(.12,.12,.12,sk,0,0,-.47,g);VM.armL.add(g);const hd=new T.Group();hd.position.set(0,.02,-.47);hd.rotation.set(-.55,0,.25);const d=heldModel('dagger',colOf(dk));d.scale.setScalar(.62);hd.add(d);VM.armL.add(hd)}}}
const VMK={/* [p, arm rot x, rot y, rot z, item tilt x, item tilt z] */
 /* the axe: a diagonal chop. Up and back over the right shoulder, then forward and down through the crosshair with the handle
    pointing into the tree and the blade leading, finishing low on the left; the hand travels too (p, arm x/y/z, item x/y/z, arm move x/y/z) */
 axe:[[0,.12,.18,0,-.35,0,0,0,0,0],[.38,.99,.29,-.31,.59,-.96,.18,.24,.1,.23],[.5,.51,-.34,.77,-.41,-2.03,.57,-.18,.1,.23],[.58,.2,-.11,1.0,-.44,-1.9,.49,-.28,.07,.18],[.74,-.46,.1,1.0,-.59,-2.01,.33,-.28,.21,.16],[1,.12,.18,0,-.35,0,0,0,0,0]],
 pick:[[0,.12,.18,0,-.35,0],[.4,.95,.05,-.1,.35,0],[.62,-.55,.2,0,-1.35,0],[1,.12,.18,0,-.35,0]],
 sword:[[0,.12,.18,0,-.6,0],[.25,.5,-.7,-.5,-.6,-.4],[.6,-.15,.8,.45,-1.0,.9],[1,.12,.18,0,-.6,0]]};
VMK.hoe=VMK.sledge=VMK.pick;
function vmTick(dt){const md=camModeId(),on=md==='fp'&&started&&!dead;const xh=$('#xhair');if(xh)xh.style.display=on&&!pnOpen&&!smOpen?'block':'none';VM.on=on;if(!on)return;
 vmSync();VMH.color.copy(hemi.color);VMH.groundColor.copy(hemi.groundColor);VMH.intensity=hemi.intensity*1.15;VMD.color.copy(sun.color);VMD.intensity=sun.intensity*.85;const sp=Math.hypot(pl.x-VM.lx,pl.z-VM.lz)/Math.max(dt,1e-3);VM.lx=pl.x;VM.lz=pl.z;VM.spd+=(Math.min(12,sp)-VM.spd)*Math.min(1,dt*8);
 VM.bob+=dt*VM.spd*1.1;const w=Math.min(1,VM.spd/6),by=-Math.abs(Math.sin(VM.bob))*.035*w,bx=Math.cos(VM.bob)*.025*w;
 const k=heldObj&&heldObj.userData.kind,K=VMK[k];let tx=0,ty=0,tz=0,rx=.12,ry=.18,rz=0,ix=-.35,iy=0,iz=0,pz=0,py=0;if(k==='rod'){ix=-.75}if(k==='bow'){ix=0;iz=-.3}if(k==='wand'){ix=-.7}
 if(swingT>0&&swingD>0){const p=Math.min(1,1-swingT/swingD);
  if(K){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const A=K[i],B=K[i+1],q=ease(Math.min(1,Math.max(0,(p-A[0])/(B[0]-A[0]))));
   rx=lerp(A[1],B[1],q);ry=lerp(A[2],B[2],q);rz=lerp(A[3],B[3],q);ix=lerp(A[4],B[4],q);if(A.length>6){iy=lerp(A[5],B[5],q);iz=lerp(A[6],B[6],q)}else iz=lerp(A[5],B[5],q);if(A.length>9){tx=lerp(A[7],B[7],q);ty=lerp(A[8],B[8],q);tz=lerp(A[9],B[9],q)}}
  else{/* a punch or a jab: forward and back */const q=Math.sin(p*Math.PI);pz=-.2*q;py=.04*q;rx=.12+.25*q;ry=.18-.25*q}}

 /* fishing: cast (back over the shoulder, then whip forward), a dip on a bite, the rod raised and shaking while reeling in */
 if(k==='rod'&&fishing){const F=fishing;if(AN.castT>0){const q=1-AN.castT/.62;rx=q<.45?lerp(.12,1.15,ease(q/.45)):lerp(1.15,-.1,ease((q-.45)/.55));ix=-.75}
  else if(F.reel!=null){rx=.45+Math.sin(performance.now()/45)*.03;ix=-.45;ry=.05}else if(F.bite>0){rx=-.12;ix=-.95}else{rx=.02;ix=-.8}}
 /* the bow: held upright, kicking back as the arrow goes; the wand: a quick flick */
 if(k==='bow'){ix=0;iz=-.15;ry=.05;if(swingT>0&&swingD>0){const q=1-Math.min(1,1-swingT/swingD);pz=.06*q;rx=.12+.08*q}}
 if(k==='wand'&&swingT>0&&swingD>0){const q=Math.min(1,1-swingT/swingD),f=q<.3?q/.3:1-(q-.3)/.7;rx=.12+.45*f;ix=-.7-.6*f;pz=-.08*f;ry=.18}
 VM.arm.rotation.set(rx,ry,rz);VM.arm.position.set(bx+tx,by+py+ty,pz+tz);VM.hold.rotation.set(ix,iy,iz);
 if(VM.dk){const sw=swingT>0&&swingD>0?Math.sin(Math.min(1,1-swingT/swingD)*Math.PI):0;VM.armL.rotation.set(.12+.2*sw,-.18-.35*sw,0);VM.armL.position.set(-bx,by-.08*sw,-.12*sw)}
 const W=renderer.domElement.clientWidth||innerWidth,H=renderer.domElement.clientHeight||innerHeight;VMC.aspect=W/H;VMC.updateProjectionMatrix();
 /* keep it at the screen's bottom right on narrow (phone) screens */VM.root.position.x=.33*Math.min(1.25,Math.max(.6,VMC.aspect/1.6));VM.rootL.position.x=-VM.root.position.x;VM.rootL.visible=!!VM.dk;try{vmLine()}catch(e){}}
/* the fishing line starts at the first-person rod's tip: its place on screen, carried into the world a little in front of the camera */
const VMT=new T.Vector3();
function vmLine(){if(!VM.on||!fishing||!VM.item||!VM.item.userData.tip){return}VMS.updateMatrixWorld();VM.item.userData.tip.getWorldPosition(VMT);VMT.project(VMC);
 VMT.z=.9;VMT.unproject(camera);const p=fishLine.geometry.attributes.position;p.setXYZ(0,VMT.x,VMT.y,VMT.z);p.setXYZ(1,bob.position.x,bob.position.y+.12,bob.position.z);p.needsUpdate=true;fishLine.visible=true}
function vmRender(){if(!VM.on)return;const ac=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(VMS,VMC);renderer.autoClear=ac}
if(window.SQ3D_TEST)window.__sqvm={VM,VMK};

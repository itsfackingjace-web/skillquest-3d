/* 49. Emotes (2D 141): START > Emotes, or J on a keyboard (G is the boat in 3D). Your character acts out
   2D's eleven emotes with their lengths, and 2D's little effects (hearts, notes, confetti, Z's, "HA", the
   thinking bubble, a tick or a cross) rise around you. Walking, rolling, swinging, fishing or starting a job
   ends it, as in 2D. Other players will see them once there's multiplayer (2D sends em = "<kind>:<n>"). */
const EM3={wave:{n:'Wave',ic:'👋',d:3},bow:{n:'Bow',ic:'🙇',d:2.6},dance:{n:'Dance',ic:'💃',d:5},cheer:{n:'Cheer',ic:'🎉',d:3},laugh:{n:'Laugh',ic:'😂',d:3},
 love:{n:'Love',ic:'❤️',d:3},yes:{n:'Yes',ic:'👍',d:2.2},no:{n:'No',ic:'👎',d:2.2},think:{n:'Hmm',ic:'🤔',d:4},sit:{n:'Sit',ic:'🪑',d:30},sleep:{n:'Sleep',ic:'💤',d:30}};
let EMO=null,EMSEQ=0;const EMFX=[];
/* 2D's pixel glyphs ('#' fill), drawn with a dark outline into small textures */
const EMGL={heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],sheart:['##.##','#####','.###.','..#..'],check:['.....#','....##','#..##.','####..','.##...'],
 cross:['##..##','.####.','..##..','.####.','##..##'],q:['.###.','##.##','...##','..##.','.....','..##.'],star:['.#.','###','.#.'],spark:['#.#','.#.','#.#'],
 note:['.###','.#.#','.#..','##..','##..'],z:['####','..#.','.#..','####']};
const EMTEX={};
function emTex(k,col,ol){const key=k+col+ol;if(EMTEX[key])return EMTEX[key];const c=document.createElement('canvas'),X=c.getContext('2d'),s=8;
 if(k==='HA'){c.width=c.height=64;X.font='900 30px ui-monospace,Menlo,monospace';X.textAlign='center';X.textBaseline='middle';X.lineWidth=7;X.lineJoin='round';X.strokeStyle=ol;X.strokeText('HA',32,32);X.fillStyle=col;X.fillText('HA',32,32)}
 else if(k==='bubble'){c.width=c.height=13*s;X.fillStyle='#282030';X.fillRect(0,s,13*s,11*s);X.fillRect(s,0,11*s,13*s);X.fillStyle='#f8f8f8';X.fillRect(s,2*s,11*s,9*s);X.fillRect(2*s,s,9*s,11*s);
  const G=EMGL.q;X.fillStyle='#5048c0';for(let j=0;j<G.length;j++)for(let i=0;i<G[0].length;i++)if(G[j][i]==='#')X.fillRect((4+i)*s,(3+j)*s,s,s)}
 else if(k==='dot'){c.width=c.height=5*s;X.fillStyle='#282030';X.fillRect(0,0,5*s,5*s);X.fillStyle='#f8f8f8';X.fillRect(s,s,3*s,3*s)}
 else{const G=EMGL[k],h=G.length,w=G[0].length;c.width=(w+2)*s;c.height=(h+2)*s;
  if(ol){X.fillStyle=ol;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(G[j][i]==='#')X.fillRect(i*s,j*s,3*s,3*s)}
  X.fillStyle=col;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(G[j][i]==='#')X.fillRect((i+1)*s,(j+1)*s,s,s)}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;return EMTEX[key]=t}
/* an effect: a sprite (or a confetti chip) living `life` seconds; f(o,u,dt) moves it, u from 0 to 1 */
function emFx(tex,size,pos,life,f,aspect){const m=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false});const o=new T.Sprite(m);o.scale.set(size*(aspect||1),size,1);o.position.copy(pos);o.renderOrder=5;scene.add(o);
 const e={o,t:0,life,f,p0:pos.clone()};EMFX.push(e);return e}
function emChip(pos,col,v){const o=new T.Mesh(boxG(.05,.05,.02),new T.MeshBasicMaterial({color:col,transparent:true}));o.position.copy(pos);scene.add(o);
 EMFX.push({o,t:0,life:1.2,chip:v,f(o,u,dt){v.y-=dt*4;o.position.addScaledVector(v,dt);o.rotation.x+=dt*9;o.rotation.z+=dt*7;o.material.opacity=1-u*u}})}
function emClear(){for(const e of EMFX){scene.remove(e.o);e.o.material.dispose()}EMFX.length=0}
function emReset(){const H=hero;if(!H)return;H.head.rotation.set(0,0,0);H.body.position.x=0;H.body.position.z=0;H.body.rotation.set(0,0,0)}
function emote(k){if(!EM3[k]||!started||dead||sailing)return false;if(EMO)emStop();if(fishing)fishing=null;EMO={k,t:0,x:pl.x,z:pl.z,em:0,sw:swingT,ph:-1};EMSEQ++;emReset();emMeasure();try{sfx('talk')}catch(e){}return true}
function emStop(){EMO=null;emClear();emReset();if(heldObj)heldObj.visible=true}
const EMV=new T.Vector3(),EMV2=new T.Vector3();
/* just above the top of the head (hair, hat or helmet), measured when the emote starts */
let EMHT=.6;function emMeasure(){try{hero.head.getWorldPosition(EMV);const bx=new T.Box3().setFromObject(hero.head);if(isFinite(bx.max.y))EMHT=bx.max.y-EMV.y}catch(e){}}
function emTop(){hero.head.getWorldPosition(EMV);return EMV.clone().add(new T.Vector3(0,EMHT+.12,0))}
function emTick(dt,tm){
 for(let i=EMFX.length-1;i>=0;i--){const e=EMFX[i];e.t+=dt;const u=Math.min(1,e.t/e.life);e.f(e.o,u,dt);if(EMO&&!e.chip&&e.o.material){const E=EM3[EMO.k],fade=Math.max(0,Math.min(1,(E.d-EMO.t)/.4));if(fade<1)e.o.material.opacity=Math.min(e.o.material.opacity,fade)}
  if(e.t>=e.life){scene.remove(e.o);e.o.material.dispose();EMFX.splice(i,1)}}
 if(!EMO)return;const E=EM3[EMO.k];
 if(EMO.t>=E.d||dead||sailing||Math.hypot(pl.x-EMO.x,pl.z-EMO.z)>.5||ROLLT>0||(AN&&AN.job)||fishing||swingT>EMO.sw+.01){emStop();return}
 EMO.sw=Math.min(EMO.sw,swingT);
 const H=hero,t=EMO.t,k=EMO.k;EMO.t+=dt;if(heldObj)heldObj.visible=false;
 const ez=x=>x<0?0:x>1?1:x*x*(3-2*x);const top=emTop(),fwd=new T.Vector3(Math.sin(facing),0,Math.cos(facing)),side=new T.Vector3(Math.cos(facing),0,-Math.sin(facing));
 const every=(p)=>{const n=Math.floor(t/p);if(n!==EMO.ph){EMO.ph=n;return true}return false};
 const arm=(A,s,z,x)=>A.rotation.set(x||0,0,s*z);
 H.head.rotation.set(0,0,0);H.body.position.x=0;
 if(k==='wave'){H.body.position.y=t<.3?Math.sin(t/.3*Math.PI)*.08:0;arm(H.armR,1,2.55+Math.sin(t*14)*.35);arm(H.armL,-1,.12);
  if(Math.floor(t*10)%2&&EMFX.length<2){H.hand.getWorldPosition(EMV2);emFx(emTex('spark','#ffffff',''),.12,EMV2.clone().addScaledVector(side,.12),.1,()=>{})}}
 else if(k==='bow'){const dn=t<.35?ez(t/.35):t<1.6?1:1-ez((t-1.6)/.35);H.body.rotation.set(dn*.5,0,0);H.legL.rotation.x=H.legR.rotation.x=-dn*.5;H.head.rotation.x=dn*.35;arm(H.armR,1,.05,-dn*.35);arm(H.armL,-1,.05,-dn*.35);
  if(t>1.9&&EMO.em===0){EMO.em=1;emFx(emTex('star','#f8e070','#282030'),.2,top.clone().addScaledVector(side,-.25),.7,(o,u)=>{o.position.y=top.y+u*.4})}}
 else if(k==='dance'){const ph=Math.floor(t*4)%4;H.body.position.y=Math.abs(Math.sin(t*Math.PI*4))*.12;hero.root.rotation.y=facing+[0,.7,0,-.7][ph];
  arm(H.armR,1,ph%2?2.6:.35);arm(H.armL,-1,ph%2?.35:2.6);H.legL.rotation.x=ph===1?-.5:0;H.legR.rotation.x=ph===3?-.5:0;H.head.rotation.z=[0,.18,0,-.18][ph];
  if(every(.25)){const c=['#3858d8','#d84898','#28a868'][EMO.ph%3],p=top.clone().addScaledVector(side,(EMO.ph%4-1.5)*.18);emFx(emTex('note',c,'#ffffff'),.2,p,1.4,(o,u)=>{o.position.y=p.y+u*.7;o.position.addScaledVector(side,Math.sin(u*9+p.x)*.004);o.material.opacity=1-u})}}
 else if(k==='cheer'){const u=(t*1.6)%1,air=u<.7;H.body.position.y=air?Math.sin(u/.7*Math.PI)*.38:u<.85?-.06:0;const fl=Math.floor(t*8)%2;arm(H.armR,1,2.7+fl*.25);arm(H.armL,-1,2.7+(1-fl)*.25);H.legL.rotation.x=H.legR.rotation.x=air?-.3:0;
  if(every(1/1.6)){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;emChip(top.clone(),['#f8d048','#48c8f8','#f86878','#78e070','#c878f8'][i%5],new T.Vector3(Math.cos(a)*1.3,2+Math.random()*1.5,Math.sin(a)*1.3))}}
  if(Math.floor(t*6)!==EMO.em){EMO.em=Math.floor(t*6);const s=EMO.em%2?1:-1;emFx(emTex('star','#f8e070','#282030'),.18,top.clone().addScaledVector(side,s*.4).add(new T.Vector3(0,-.1,0)),.16,()=>{})}}
 else if(k==='laugh'){H.body.rotation.set(-.12,0,0);H.body.position.x=(Math.floor(t*14)%2?1:-1)*.025;H.body.position.y=(Math.floor(t*7)%2)*.04;H.head.rotation.x=-.3;arm(H.armR,1,.25,-.6);arm(H.armL,-1,.25,-.6);
  if(every(1/3)){const s=EMO.ph%2?1:-1,p=top.clone().addScaledVector(side,s*.38);emFx(emTex('HA','#f8e070','#282030'),.3,p,1,(o,u)=>{o.position.y=p.y+u*.45;o.position.addScaledVector(side,s*dt*.15);o.material.opacity=Math.min(1,(1-u)*2)})}}
 else if(k==='love'){H.body.rotation.set(0,0,Math.sin(t*3)*.1);H.body.position.y=Math.abs(Math.sin(t*3))*.04;arm(H.armR,1,-.55,-1.25);arm(H.armL,-1,-.55,-1.25);H.head.rotation.z=Math.sin(t*3)*.12;
  if(EMO.em===0){EMO.em=1;emFx(emTex('heart','#f04870','#282030'),.32,top,E.d,(o,u)=>{const tt=u*E.d;o.position.copy(emTop()).add(new T.Vector3(0,.12+(Math.floor(tt*4)%2)*.04,0));const s=.32*(1+Math.sin(tt*8)*.06);o.scale.set(s*9/8,s,1)},9/8)}
  if(every(.4)){const p=top.clone().addScaledVector(side,Math.sin(EMO.ph*2.3)*.45);emFx(emTex('sheart','#f87898',''),.15,p,1.5,(o,u)=>{o.position.y=p.y-.1+u*.7;o.material.opacity=1-u},7/6)}}
 else if(k==='yes'){H.head.rotation.x=[0,.15,.38,.15][Math.floor(t*8)%4];if(EMO.em===0&&t>.05){EMO.em=1;emFx(emTex('check','#58d870','#282030'),.28,top,E.d,(o,u)=>{const p=Math.min(1,(u*E.d)/.12);o.position.copy(emTop()).add(new T.Vector3(0,.12-(1-p)*.1,0))},8/7)}}
 else if(k==='no'){H.head.rotation.y=[0,-.45,0,.45][Math.floor(t*9)%4];if(EMO.em===0&&t>.05){EMO.em=1;emFx(emTex('cross','#f05050','#282030'),.28,top,E.d,(o,u)=>{const p=Math.min(1,(u*E.d)/.12);hero.root.getWorldPosition(EMV2);o.position.set(EMV2.x,top.y+.12-(1-p)*.1,EMV2.z)},8/7)}}
 else if(k==='think'){arm(H.armR,1,-.75,-2.05);H.hand.rotation.set(0,0,0);arm(H.armL,-1,.1);H.head.rotation.set(-.12,t>.4?.2:0,t>.4?.14:0);
  const n=Math.min(3,1+Math.floor(t*2.2));while(EMO.em<n){const i=EMO.em++;const off=[[.22,.0,.07],[.32,.14,.1],[.5,.38,.5]][i],p=top.clone().addScaledVector(side,-off[0]).add(new T.Vector3(0,off[1]-.05,0));
   emFx(emTex(i<2?'dot':'bubble','',''),off[2],p,E.d,(o,u)=>{const q=emTop().addScaledVector(side,-off[0]).add(new T.Vector3(0,off[1]-.05,0));o.position.copy(q)})}}
 else if(k==='sit'){const br=Math.floor(t*.8)%2;H.body.position.y=-.4+br*.012;H.legL.rotation.x=H.legR.rotation.x=-1.5;arm(H.armR,1,.15,-.35);arm(H.armL,-1,.15,-.35);
  if(EMO.em===0){EMO.em=1;if(typeof aiPuff==='function')aiPuff(pl.x,(typeof rY==='number'?rY:pl.y),pl.z,0xd8d0c0,5,.4)}}
 else if(k==='sleep'){const br=Math.sin(t*2.4)*.012;H.body.rotation.set(-Math.PI/2,0,0);H.body.position.y=.14+br;H.legL.rotation.x=H.legR.rotation.x=0;arm(H.armR,1,.08);arm(H.armL,-1,.08);H.head.rotation.set(0,0,0);
  if(every(1)){hero.head.getWorldPosition(EMV2);const p=EMV2.clone().add(new T.Vector3(0,.25,0));emFx(emTex('z',EMO.ph%2?'#8890f0':'#6070e0','#ffffff'),.18,p,2.6,(o,u)=>{o.position.set(p.x+Math.sin(u*6)*.08+u*.25*side.x,p.y+u*.8,p.z+u*.25*side.z);o.material.opacity=1-u})}}
}
/* run after the other animations each frame */
{const _at=animTick;animTick=function(dt,tm){_at.apply(this,arguments);try{emTick(dt,tm)}catch(e){if(!animTick.e3){animTick.e3=1;console.warn('emote',e)}}}}
/* START > Emotes (2D's panel and its buttons) */
{const st=document.createElement('style');st.textContent='#pbody .emg{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin-top:8px}#pbody .emg button{font:inherit;font-weight:700;padding:8px 4px;border:3px solid #485870;background:#f8f8f8;color:#404040;cursor:pointer}#pbody .emg button span{display:block;font-size:22px;margin-bottom:2px}';document.head.appendChild(st)}
function emotesHTML(){let h='<div class="emg">';for(const k in EM3)h+='<button data-em="'+k+'"><span>'+EM3[k].ic+'</span>'+EM3[k].n+'</button>';
 return h+'</div><p class="dim" style="margin-top:10px">Walk, roll or swing to stop. Other players will see your emotes once SkillQuest 3D has multiplayer. On a keyboard, J opens this list.</p>'}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='emotes'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Emotes';$('#pbody').innerHTML=emotesHTML();return}return _rp.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-em]');if(!b)return;closePanel();emote(b.dataset.em)});
addEventListener('keydown',e=>{if(e.code!=='KeyJ'||e.repeat||!started)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if(pnOpen==='emotes'){closePanel();return}if(pnOpen||dead)return;openPanel('emotes')});
{const h=$('#hint');if(h)h.innerHTML=h.innerHTML.replace('Z: dodge roll','Z: dodge roll · J: emotes')}
if(window.SQ3D_TEST)window.__sqem={emote,get EMO(){return EMO},EMFX,setFace(a){facing=a}};

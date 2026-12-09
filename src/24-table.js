/* ===== 24 the Drop Card table (2D section 270, Jace's approved mock-up of Nov 20) =====
   A full-screen table of wood and felt: the heroes' portraits (you in your gear, Ace in his), each side's Grove of tree sprites (a stump
   when chopped), mana gems, Ace's hand as card backs, your hand fanned, a round END TURN, Ace's speech bubble and the last moves.
   Tapping ANY card (hand, board, tree, pet) opens a close-up: the big card with its cost, ATK/HP, power, status, owner and where it
   drops, plus PLAY / PLANT / SUMMON / ATTACK / CHOP IT when you can. ATTACK and targeted spells light up the targets. While a card is
   open, the trees it would chop glow. Movement: attack lunges, damage numbers, a puff where a monster falls, new cards sliding in,
   chopped trees shaking and a turn banner (all off with the system's "reduce motion"). Leaving a match counts as a loss.
   As in 2D (Nov 21), while the table is open your HP can't go down and hunger stays where it was.
   The 2D rules engine (DCE) and Ace (DCAI) are the same ones the old panel used; the rewards are 3D's dcFinish (2D's numbers). */
(()=>{const st=document.createElement('style');st.textContent=DCMCSS;document.head.appendChild(st)})();
const DCT=(()=>{
 const E=DCE;let M=null;
 const el=document.createElement('div');el.id='sqdcm';el.style.display='none';el.setAttribute('role','dialog');el.setAttribute('aria-label','Drop Card match');document.body.appendChild(el);
 const fxl=document.createElement('div');fxl.className='dcm-fxl';fxl.setAttribute('aria-hidden','true');
 const sf=k=>{try{sfx({hit:'swing',swish:'swing',pickup:'pick',quest:'lvl'}[k]||k)}catch(e){}};
 const pic=k=>{try{return icon(k)}catch(e){return''}};
 /* portraits: the 3D character drawn head and shoulders into a picture (2D draws its sprite the same way) */
 const PICS={};let RT=null;
 function bust(o){const key=JSON.stringify(o);if(PICS[key])return PICS[key];try{
   const R=chibi(o),sc=new T.Scene();sc.add(new T.AmbientLight(0xffffff,.72));const dl=new T.DirectionalLight(0xffffff,.62);dl.position.set(1.5,2.5,3);sc.add(dl);sc.add(R.root);
   R.root.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(R.root),top=bb.max.y,h=top-bb.min.y;
   const cam=new T.PerspectiveCamera(26,1,.05,50),cy=top-h*.3;cam.position.set(.18,cy+h*.04,h*1.55);cam.lookAt(0,cy,0);
   const W=160;if(!RT)RT=new T.WebGLRenderTarget(W,W);const oc=renderer.getClearColor(new T.Color()),oa=renderer.getClearAlpha();
   renderer.setRenderTarget(RT);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,cam);
   const px=new Uint8Array(W*W*4);renderer.readRenderTargetPixels(RT,0,0,W,W,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);
   const c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),id=x.createImageData(W,W);
   for(let j=0;j<W;j++)id.data.set(px.subarray((W-1-j)*W*4,(W-j)*W*4),j*W*4);x.putImageData(id,0,0);
   R.root.traverse(m=>{if(m.geometry&&!m.geometry.__shared)try{m.geometry.dispose()}catch(e){}});
   return PICS[key]=c.toDataURL()}catch(e){console.warn('bust',e);return''}}
 const myLook=()=>({ch:S.look,gear:gearLook()});
 const aceLook=()=>{const n=MAP.NPC.find(n=>n.k==='cardsharp');return n?LOOKFOR(n):{ch:{}}};
 const treePic=id=>DCTREEPIC[id]||DCTREEPIC.tree;
 let STUMP=null;function stumpPic(){if(STUMP)return STUMP;const c=document.createElement('canvas');c.width=16;c.height=12;const x=c.getContext('2d'),r=(a,b,w,h,cl)=>{x.fillStyle=cl;x.fillRect(a,b,w,h)};
  r(3,3,10,9,'#3a2410');r(4,4,8,7,'#8a5a30');r(3,1,10,4,'#3a2410');r(4,2,8,2,'#d8b078');r(7,2,1,1,'#a07040');r(9,3,1,1,'#a07040');r(1,10,14,2,'#3a2410');r(12,0,1,1,'#78c850');r(13,1,1,1,'#58a838');return STUMP=c.toDataURL()}
 const KIND={pet:'PET',reg:'MONSTER',tree:'TREE',world:'WORLD BOSS',dungeon:'DUNGEON BOSS',island:'ISLAND BOSS',guild:'GUILD BOSS',potion:'POTION SPELL',forage:'FORAGE SPELL'};
 const KCOL={pet:'#289890',reg:'#7e4210',tree:'#3a7a2a',world:'#b83020',dungeon:'#7840b0',island:'#2878c8',guild:'#309058',potion:'#a83088',forage:'#8a7430'};
 const an=n=>(/^[aeiou]/.test(n)?'an ':'a ')+n,FROM={pet:n=>'Found by releasing '+an(n)+' (pet)',reg:n=>'Found by defeating '+an(n),tree:n=>'Found by chopping '+an(n),world:n=>'Found by defeating the '+n+' (world boss)',dungeon:n=>'Found by defeating the '+n+' (dungeon boss)',island:n=>'Found by defeating the '+n+' (island boss)',guild:n=>'Found by defeating the '+n+' (guild boss)',potion:n=>'Found by brewing '+an(n),forage:n=>'Found by picking '+an(n)};
 const FOE=()=>'Ace',FOES=()=>'Ace\'s';
 const ACE_LINES=['Hah! Didn\'t see that coming?','Not bad, not bad...','My trees are bigger than yours.','You\'ll need more than that!','Careful now...','Is that your best card?'];
 /* ---- drawing ---- */
 function cardBtn(k,data,cls,label,extra){return'<button class="dcm-card '+(cls||'')+'" data-dcm="'+data+'" aria-label="'+esc(label)+'"><img src="'+pic(k)+'" alt="">'+(extra||'')+'</button>'}
 function petsHTML(side){const L=M.s.p[side].board.filter(m=>m.pet);return'<div class="dcm-pets '+(side?'foe':'me')+'" aria-label="'+(side?esc(FOES())+' pets':'Your pets')+'">'+L.map(m=>monHTML(m,side)).join('')+'</div>'}
 function monHTML(m,side){const s=M.s,me=side===0,ready=me&&s.cur===0&&!s.over&&E.targets(s,0,m.uid).length>0,aim=M.aim&&M.aim.includes(m.uid),grd=E.guards(s,side).includes(m);
  const tags=[];if(grd)tags.push('GUARD');if(m.sleep&&me)tags.push('ZZZ');if(m.frozen>0)tags.push('FROZEN');if(m.poison)tags.push('POISON');if(m.mute)tags.push('SILENCED');
  const a=E.atkOf(s,side,m),pw=!m.mute&&E.POW[m.id2];
  return'<div class="dcm-slot" data-uid="'+m.uid+'">'+(m.key?cardBtn(m.key,'m:'+m.uid,(ready?'rdy ':'')+(aim?'aim ':'')+(grd?'grd ':'')+(M.att===m.uid?'att ':''),m.n+', '+a+' attack, '+m.hp+' health'+(pw?', '+pw:'')):'<button class="dcm-card dcm-spider'+(aim?' aim':'')+'" data-dcm="m:'+m.uid+'" aria-label="'+esc(m.n)+'">🕷</button>')+
   '<span class="dcm-atk">'+a+'</span><span class="dcm-hp'+(m.hp<m.max?' hurt':'')+'">'+m.hp+'</span>'+(tags.length?'<span class="dcm-tag">'+tags.join(' · ')+'</span>':'')+'</div>'}
 function groveHTML(side,plan){const P=M.s.p[side],me=side===0;if(!P.grove.length)return'<span class="dcm-empty">'+(me?'Plant a tree from your hand':'No trees yet')+'</span>';
  return P.grove.map((g,j)=>'<button class="dcm-tree'+(g.stump?' stump':'')+(plan&&plan.includes(j)?' plan':'')+'" data-dcm="'+(me?'g:'+j:'gx:'+j)+'" aria-label="'+esc(g.n+', '+g.mana+' Mana'+(g.stump?', chopped':me?', tap to chop':''))+'">'+
   '<img src="'+(g.stump?stumpPic():treePic(E.card(g.key).id))+'" alt=""><span class="dcm-tm'+(g.stump?' used':'')+'">'+g.mana+'</span></button>').join('')}
 function heroHTML(i){const s=M.s,P=s.p[i],aim=M.aim&&M.aim.includes('h'+i),me=i===0;const img=me?bust(myLook()):bust(aceLook());
  return'<button class="dcm-hero'+(aim?' aim':'')+'" data-dcm="h:h'+i+'" aria-label="'+esc((me?'You':P.n)+', '+P.hp+' health')+'"><span class="dcm-face"><img src="'+img+'" alt=""></span>'+
   '<span class="dcm-hn"><b>'+esc(me?'You':P.n)+'</b><span class="dcm-heart">♥ '+P.hp+'</span></span></button>'}
 function render(){if(!M)return;const s=M.s,P=s.p[0],A=s.p[1],my=s.cur===0&&!s.over;
  const sel=M.zoom&&M.zoom.t==='hand'?P.hand[M.zoom.v]:M.sel&&M.sel.t==='hand'?P.hand[M.sel.v]:null,sc=sel&&sel!=='_sapling'?E.card(sel):null;
  const plan=sc&&sc.kind!=='tree'?E.chopPlan(s,0,E.costOf(s,0,sc)):null;
  const upM=P.grove.filter(g=>!g.stump).reduce((a,g)=>a+g.mana,0);
  let h='<div class="dcm-wood"><div class="dcm-felt">';
  h+='<div class="dcm-r1">'+heroHTML(1)+petsHTML(1)+(M.say?'<div class="dcm-say">'+esc(M.say)+'</div>':'')+
   '<div class="dcm-ahand">'+A.hand.map((k,i)=>'<span class="dcm-back" style="--i:'+(i-(A.hand.length-1)/2)+'"></span>').join('')+'</div>'+
   '<div class="dcm-grove foe"><span class="dcm-gl">'+esc(FOES())+' Grove · '+E.groveMana(A)+'</span><div class="dcm-gt">'+groveHTML(1)+'</div></div>'+
   '<div class="dcm-log"><b>Last moves</b>'+s.log.slice(-4).map(l=>'<div>'+esc(l)+'</div>').join('')+'</div></div>';
  h+='<div class="dcm-board foe">'+(A.board.filter(m=>!m.pet).map(m=>monHTML(m,1)).join('')||'<span class="dcm-empty">'+esc(FOE())+' has no monsters out</span>')+'</div>';
  h+='<div class="dcm-mid"><span class="dcm-ribbon'+(s.over?' over':my?'':' ace')+'">'+(s.over?(s.win===0?'YOU WIN!':esc(FOE()).toUpperCase()+' WINS'):my?'YOUR TURN':esc(FOES()).toUpperCase()+' TURN')+'</span><span class="dcm-msg" role="status">'+esc(M.msg||'')+'</span>'+
   '<span class="dcm-lvn">'+esc(DCAI.LV[M.lv].n)+' · tap any card for a close-up</span></div>';
  h+='<div class="dcm-board me">'+(P.board.filter(m=>!m.pet).map(m=>monHTML(m,0)).join('')||'<span class="dcm-empty">Your monsters go here</span>')+'</div>';
  h+='<div class="dcm-r5"><div class="dcm-me">'+heroHTML(0)+petsHTML(0)+'</div>'+
   '<div class="dcm-grove me"><div class="dcm-gems">'+Array.from({length:Math.min(10,P.pool+upM)},(_,i)=>'<i class="'+(i<P.pool?'on':'')+'"></i>').join('')+'<span>'+P.pool+' Mana'+(upM?' · '+upM+' in trees':'')+'</span></div><div class="dcm-gt">'+groveHTML(0,plan)+'</div></div>'+
   '<div class="dcm-hand">'+P.hand.map((k,i)=>{const n=P.hand.length,rot=(i-(n-1)/2);
    if(k==='_sapling')return'<button class="dcm-card dcm-sap'+(my?' ok':'')+'" data-dcm="c:'+i+'" style="--r:'+rot+'" aria-label="Sapling: 1 Mana this turn">🌱<span class="dcm-cost">0</span></button>';
    const c=E.card(k),cost=E.costOf(s,0,c),ok=my&&(c.kind==='tree'?!P.planted:cost<=P.pool+upM&&(c.kind!=='pet'||E.petsOut(P).length<E.MAXP));
    return'<button class="dcm-card'+(ok?' ok':' no')+(M.newCards&&M.newCards.includes(i)?' drawn':'')+'" data-dcm="c:'+i+'" style="--r:'+rot+'" aria-label="'+esc(c.n+(c.kind==='tree'?', '+c.mana+' Mana tree':', costs '+cost))+'"><img src="'+pic(k)+'" alt=""><span class="dcm-cost'+(c.kind==='tree'?' tree':'')+'">'+(c.kind==='tree'?'+'+c.mana:cost)+'</span></button>'}).join('')+'</div>'+
   '<div class="dcm-btns">'+(s.over?'<button class="dcm-end" data-dcm="again">PLAY<br>AGAIN</button>':'<button class="dcm-end" data-dcm="end"'+(my&&!M.aim?'':' disabled')+'>END<br>TURN</button>')+
   (M.aim?'<button class="dcm-b" data-dcm="cancel">CANCEL</button>':'')+'<button class="dcm-b small" data-dcm="leave">'+(s.over?'LEAVE':M.leaveArm?'LEAVE = LOSS?':'LEAVE')+'</button></div></div>';
  h+='</div></div>';
  if(M.zoom)h+=zoomHTML();
  el.innerHTML=h;el.appendChild(fxl)}
 function zoomHTML(){const s=M.s,z=M.zoom,P=s.p[0];let key=null,c=null,m=null,side=-1,owner='',acts='',tags=[];
  if(z.t==='hand'){key=P.hand[z.v];if(key==='_sapling'){return'<div class="dcm-zoom" data-dcm="unzoom"><div class="dcm-zc"><div class="dcm-zbig dcm-sapbig">🌱</div><div class="dcm-zi"><div class="dcm-zn">Sapling</div><div class="dcm-zt">Gives 1 Mana this turn. Ace gives it to whoever goes second.</div><div class="dcm-zacts"><button class="dcm-b pri" data-dcm="play">USE IT</button><button class="dcm-b" data-dcm="unzoom">BACK</button></div></div></div><div class="dcm-zhint">Tap anywhere to go back to the table</div></div>'}
   c=E.card(key);owner='In your hand';const my=s.cur===0&&!s.over,up=P.pool+P.grove.filter(g=>!g.stump).reduce((a,g)=>a+g.mana,0);
   if(my){if(c.kind==='tree')acts=P.planted?'<span class="dcm-zw">You\'ve planted a tree this turn.</span>':'<button class="dcm-b pri" data-dcm="play">PLANT</button>';
    else if(c.kind==='pet'&&E.petsOut(P).length>=E.MAXP)acts='<span class="dcm-zw">You already have '+E.MAXP+' pets out.</span>';
    else acts=E.costOf(s,0,c)<=up?'<button class="dcm-b pri" data-dcm="play">'+(c.kind==='pet'?'SUMMON':'PLAY')+'</button>':'<span class="dcm-zw">Not enough Mana yet.</span>'}}
  else if(z.t==='mon'){[side,m]=E.findM(s,z.v);if(!m){M.zoom=null;return''}key=m.key;c=m.key?E.card(m.key):{n:m.n,kind:'mon',hp:m.max,atk:m.atk,id:m.id2,cost:0};owner=side===0?(m.pet?'Your pet':'Your monster'):FOES()+(m.pet?' pet':' monster');
   if(E.guards(s,side).includes(m))tags.push('Guard: must be attacked first');if(m.sleep&&side===0)tags.push('Just played: attacks next turn');if(m.frozen>0)tags.push('Frozen: can\'t attack this turn');if(m.poison)tags.push('Poisoned: 1 damage each turn');if(m.mute)tags.push('Silenced: no power');
   if(side===0&&s.cur===0&&!s.over){acts=E.targets(s,0,m.uid).length?'<button class="dcm-b pri" data-dcm="attack">ATTACK</button>':''}}
  else if(z.t==='tree'){const g=s.p[z.side].grove[z.v];key=g.key;c=E.card(key);owner=(z.side===0?'Your':FOES())+' Grove'+(g.stump?' · chopped (grows back next turn)':'');if(z.side===0&&!g.stump&&s.cur===0&&!s.over)acts='<button class="dcm-b pri" data-dcm="chop:'+z.v+'">CHOP IT</button>'}
  const C=key&&DCITEM[key],g=C?C.g:c.kind==='pet'?'pet':'reg';
  const gem=n=>'<span class="dcm-zcost"><i>'+n+'</i></span><small>Cost</small>';
  const stats=c.kind==='mon'||c.kind==='pet'?'<div class="dcm-zs">'+(m?'':gem(E.costOf(s,0,c)))+'<span class="dcm-atk big">'+(m?E.atkOf(s,side,m):c.atk)+'</span><small>ATK</small><span class="dcm-zhp">♥ '+(m?m.hp+'<small> / '+m.max+'</small>':c.hp)+'</span><small>HP</small></div>':
   c.kind==='tree'?'<div class="dcm-zs"><span class="dcm-zcost"><i>'+c.mana+'</i></span><small>Mana every time you chop it</small></div>':
   c.kind==='spell'?'<div class="dcm-zs">'+gem(E.costOf(s,0,c))+'</div>':'';
  const pw=c.kind==='mon'&&E.POW[c.id]&&!(m&&m.mute)?'<div class="dcm-zp"><b>Power</b><br>'+esc(E.POW[c.id])+'</div>':c.kind==='spell'&&E.SPELL[c.id]?'<div class="dcm-zp"><b>Spell</b><br>'+esc(E.SPELL[c.id].txt)+'</div>':c.kind==='pet'?'<div class="dcm-zp"><b>Pet power</b><br>'+esc(E.PTXT[c.comp]||'')+(m&&m.mute?' (silenced)':m&&m.cf&&m.cf.used&&/once|arrives/i.test(E.PTXT[c.comp]||'')?' (used)':'')+'</div>':'';
  return'<div class="dcm-zoom" data-dcm="unzoom"><div class="dcm-zc"><div class="dcm-zbig"><img src="'+pic(key)+'" alt="'+esc(c.n)+'"></div>'+
   '<div class="dcm-zi"><div class="dcm-zn">'+esc(c.n)+'</div><span class="dcm-zk" style="background:'+(KCOL[g]||'#289890')+'">'+(KIND[g]||'COMPANION')+'</span>'+stats+pw+
   (tags.length?'<div class="dcm-zt">'+tags.map(esc).join('<br>')+'</div>':'')+'<div class="dcm-zt dim">'+esc(owner)+(FROM[g]?'<br>'+esc(FROM[g](String(c.n).toLowerCase())):'')+'</div>'+'<div class="dcm-zacts">'+acts+'<button class="dcm-b" data-dcm="unzoom">BACK</button></div>'+'</div></div>'+
   '<div class="dcm-zhint">Tap anywhere to go back to the table</div></div>'}
 /* ---- movement: lunges, damage numbers, puffs, new cards ---- */
 const rectOf=sel=>{const e=el.querySelector(sel);return e?e.getBoundingClientRect():null};
 function snapshot(){const r={};el.querySelectorAll('[data-uid]').forEach(e=>{r[e.dataset.uid]=e.getBoundingClientRect()});const h0=rectOf('[data-dcm="h:h0"]'),h1=rectOf('[data-dcm="h:h1"]');if(h0)r.h0=h0;if(h1)r.h1=h1;return r}
 function pop(x,y,txt,cls){const d=document.createElement('span');d.className='dcm-pop '+(cls||'');d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';fxl.appendChild(d);setTimeout(()=>d.remove(),1100)}
 function playFx(fx,before){if(!fx||!fx.length)return;const now=snapshot();
  for(const f of fx){
   if(f.t==='atk'){const e=el.querySelector('[data-uid="'+f.a+'"]');if(e){const side=M.s.p[0].board.some(m=>m.uid===f.a)?0:1;e.classList.add(side?'lunge-dn':'lunge-up');setTimeout(()=>e.classList.remove('lunge-up','lunge-dn'),420)}}
   else if(f.t==='dmg'){const r=now[f.to]||before[f.to];if(r)pop(r.left+r.width/2,r.top+r.height*.35,'-'+f.n,'dmg');const e=el.querySelector('[data-uid="'+f.to+'"]')||el.querySelector('[data-dcm="h:'+f.to+'"]');if(e){e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),350)}}
   else if(f.t==='chop'){const e=el.querySelectorAll('.dcm-grove'+(f.side?'.foe':'.me')+' .dcm-tree')[f.g];if(e){e.classList.add('chopped');setTimeout(()=>e.classList.remove('chopped'),420)}}
   else if(f.t==='play'){const e=el.querySelector('[data-uid="'+f.uid+'"]');if(e){e.classList.add('arrive');setTimeout(()=>e.classList.remove('arrive'),500)}}}
  for(const uid in before){if(uid[0]!=='m')continue;if(!now[uid]){const r=before[uid];pop(r.left+r.width/2,r.top+r.height/2,'','puff')}}}
 let lastTurn=-1;function banner(){if(!M)return;const s=M.s;if(s.cur===lastTurn||s.over)return;lastTurn=s.cur;const b=document.createElement('span');b.className='dcm-banner'+(s.cur?' ace':'');b.textContent=s.cur?FOES().toUpperCase()+' TURN':'YOUR TURN';fxl.appendChild(b);setTimeout(()=>b.remove(),1300)}
 function redraw(fx){const before=snapshot();render();playFx(fx,before);banner()}
 /* ---- input ---- */
 function act(mv){const r=E.apply(M.s,0,mv);M.msg=r||'';if(!r){M.sel=null;M.aim=null;M.zoom=null;M.att=null}
  sf(r?'swish':mv.t==='atk'?'hit':mv.t==='chop'?'chop':'pickup');after(r?[]:M.s.fx.slice());return!r}
 function after(fx){redraw(fx);const s=M.s;if(s.over){finish();return}if(s.cur===1&&!M.busy)aceRun()}
 function aceRun(){M.busy=true;const step=()=>{if(!M||M.s.over||M.s.cur!==1){if(M)M.busy=false;if(M)after([]);return}const n0=M.s.p[0].hand.length;const mv=DCAI.aceMove(M.s,1,M.lv);const r=E.apply(M.s,1,mv);const fx=M.s.fx.slice();if(r){E.apply(M.s,1,{t:'end'})}
   M.msg='';
   if(mv.t==='end'||r){if(Math.random()<.3)M.say=ACE_LINES[Math.floor(Math.random()*ACE_LINES.length)];else M.say=''}
   if(M.s.cur===0){const n=M.s.p[0].hand.length;M.newCards=n>n0?[n-1]:null}
   sf(mv.t==='atk'?'hit':mv.t==='chop'?'chop':'pickup');redraw(fx);M.newCards=null;if(M.s.over){M.busy=false;finish();return}if(M.s.cur!==1){M.busy=false;redraw([]);return}setTimeout(step,window.SQDCMFAST?0:700)};setTimeout(step,window.SQDCMFAST?0:700)}
 function finish(){const s=M.s;if(M.done)return;M.zoom=null;M.aim=null;
  /* the gold and the once-a-day full reward: 3D's dcFinish (2D's numbers) */
  DCM=M;dcFinish();M.done=true;
  if(s.win===0)M.say='Well played! Come back any time.';else{M.msg='Ace wins this one. Tweak your deck in the Card Binder and try again!';M.say='Better luck next time!';sf('swish')}
  try{save()}catch(e){}render()}
 function zoomTo(z){M.zoom=z;M.msg='';render();sf('talk')}
 function unzoom(){M.zoom=null;render()}
 el.addEventListener('click',e=>{if(!M)return;const b=e.target.closest('[data-dcm]');if(!b)return;e.stopPropagation();const a=b.dataset.dcm,s=M.s;const[x,y]=[a.split(':')[0],a.slice(a.indexOf(':')+1)];
  if(M.zoom){if(a==='play'){playSel(M.zoom.v);return}if(a==='attack'){const uid=M.zoom.v;M.zoom=null;M.sel={t:'mon',v:uid};M.att=uid;M.aim=E.targets(s,0,uid);M.msg='Pick what to attack.';render();return}
   if(x==='chop'){M.zoom=null;act({t:'chop',g:+y});return}unzoom();return}
  if(a!=='leave')M.leaveArm=false;
  if(a==='leave'){if(!s.over&&!M.leaveArm){M.leaveArm=true;M.msg='Tap LEAVE again to give up (it counts as a loss).';render();return}close();return}
  if(a==='again'){start(M.lv);return}if(a==='cancel'){M.sel=null;M.aim=null;M.att=null;M.msg='';render();return}
  if(M.aim&&(x==='m'||x==='h')){if(M.aim.includes(y)){if(M.sel.t==='hand')act({t:'play',h:M.sel.v,tg:y});else act({t:'atk',a:M.sel.v,tg:y});return}M.msg='That isn\'t a target. Pick a glowing one, or CANCEL.';render();return}
  if(a==='end'){if(!s.over&&s.cur===0&&!M.busy)act({t:'end'});return}
  if(x==='c'){zoomTo({t:'hand',v:+y});return}
  if(x==='m'){zoomTo({t:'mon',v:y});return}
  if(x==='g'||x==='gx'){zoomTo({t:'tree',v:+y,side:x==='g'?0:1});return}});
 function playSel(i){const s=M.s,P=s.p[0];if(s.over||s.cur!==0||M.busy)return;const k=P.hand[i];M.zoom=null;if(k==='_sapling'){act({t:'play',h:i});return}const c=E.card(k);
  if(c.kind==='tree'){act({t:'plant',h:i});return}if(c.kind==='spell'){const ts=E.spellTargets(s,0,c);if(ts){if(!ts.length){M.msg='There\'s nothing to use it on.';render();return}M.sel={t:'hand',v:i};M.aim=ts;M.msg='Pick a target for '+c.n+'.';render();return}}act({t:'play',h:i})}
 /* Esc goes back: close-up first, then a target pick */
 const back=()=>{if(!M)return false;if(M.zoom){unzoom();return true}if(M.aim){M.sel=null;M.aim=null;M.att=null;M.msg='';render();return true}return false};
 addEventListener('keydown',e=>{if(!M||el.style.display==='none')return;if(e.key==='Escape'){back();e.preventDefault()}e.stopPropagation()},true);
 /* ---- starting ---- */
 function start(lv){const d=dcS(),D0=d.dcd.d[d.dcd.a],pr=D0?deckProblems(D0):['No deck.'];if(pr.length){say('Your deck isn\'t ready: '+pr[0]+' (Card Binder > Decks)');sf('swish');return false}
  const mine=[];for(const k in D0.c)for(let i=0;i<D0.c[k];i++)mine.push(k);
  const ace=[];for(const[k,n]of DCAI.LV[lv].deck){const C=DCBY[k],key=C?C.key:/^pc_/.test(k)&&E.card(k)?k:null;if(key)for(let i=0;i<n;i++)ace.push(key)}
  const s=E.create({seed:(Math.random()*2147483647)|0,decks:[mine,ace],pets:[null,null],names:[S.name||'You','Ace']});
  lastTurn=0;M={s,lv,sel:null,aim:null,zoom:null,att:null,say:'Let\'s see what you\'ve got!',msg:'Plant a tree, chop it for Mana, play your cards. Good luck!',busy:false,done:false,leaveArm:false};DCM=M;
  closePanel();if(document.pointerLockElement)document.exitPointerLock();el.style.display='flex';HOLD={hp:S.hp,food:S.food};render();sf('talk');return true}
 function close(){if(M&&!M.s.over&&!M.done){M.s.over=true;M.s.win=1;M.done=true}M=null;DCM=null;HOLD=null;el.style.display='none'}
 /* safe at the table (2D, Nov 21): HP can't go down, hunger stays where it was */
 let HOLD=null;function tick(){if(!HOLD)return;if(el.style.display==='none'){HOLD=null;return}if(S.hp<HOLD.hp)S.hp=HOLD.hp;else HOLD.hp=S.hp;if(S.food<HOLD.food)S.food=HOLD.food;else HOLD.food=S.food}
 return{start,close,tick,el,get m(){return M},render,act,open:()=>el.style.display!=='none'}})();
/* the table replaces the old panel match */
dcStart=lv=>DCT.start(lv);
if(window.SQ3D_TEST)window.__sqt=DCT;

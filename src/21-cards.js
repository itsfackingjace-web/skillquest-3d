/* ===== 21 Drop Card: drops, the Card Binder and decks, and matches against Ace (2D sections 261, 262, 264, 266, 269 and 270) =====
   Rules and Ace's play are the 2D game's own code (02d). Saves: S.dc = {dcp (bad-luck count), dcs (Starter Deck {g, c}), dcd (decks {a, d}),
   dcw (Ace wins by level and day)}, the 2D save's own fields. */
const DCRATE=.01,DCSHINY=50,DCPITY=200,DMIN=20,DMAX=60;
const dcS=()=>{if(!S.dc)S.dc={};const d=S.dc;if(!d.dcs)d.dcs={g:0,c:{}};if(!d.dcd||!Array.isArray(d.dcd.d))d.dcd={a:0,d:[0,1,2].map(i=>({n:'Deck '+(i+1),c:{},pet:null}))};if(!d.dcw)d.dcw={};d.dcp=d.dcp|0;return d};
IT.dc_binder={n:'Card Binder',v:1,eq:null,d:'Holds your Drop Cards and decks. Open it from the Bag (CARDS).'};
IT.dc_guide={n:'Drop Card for Dummies',v:1,eq:null,d:'A guide on all things Drop Card. The first copy brings you a Starter Deck. READ it from the Bag.'};
SHOPS.gen.sell.push(['dc_guide',1]);
/* pet cards: releasing a pet gives its card (2D 262) */
for(const k in PETDATA){const key='pc_pet_'+k;IT[key]={n:'Pet Card: '+PETDATA[k].n,v:5,eq:null,d:DCE.petText('pet_'+k)||'A pet card.',card:1}}
const isCardKey=k=>!!(DCITEM[k]||/^pc_pet_/.test(k));
/* ---- finding cards ---- */
function dcRoll(){const d=dcS();if(Math.random()<DCRATE){d.dcp=0;return true}if(++d.dcp>=DCPITY){d.dcp=0;return true}return false}
function dcGive(ck,why){const C=DCBY[ck];if(!C)return false;const shiny=Math.random()<1/DCSHINY,K=shiny?C.sh:C.key;give(K);if(!cnt('dc_binder'))give('dc_binder');
  toast('A '+(shiny?'SHINY ':'')+'Drop Card! '+C.n.replace(/^Drop Card: /,'')+(C.d?' ('+C.d+')':''),shiny||DCBOSS.has(C.g)?'#f0a0f0':'#f0c040');sfx('lvl');return true}
const DCMOB={slime:'slime',skel:'skel',bat:'bat',ibat:'bat',fslime:'slime:frost',dskel:'skel:dust',scorp:'scorp',slimeking:'boss',bonelord:'bonelord',alpha:'alpha',tslime:'slime:tide',crab:'crab',guard:'guard',
  tidek:'tidek',matri:'matri',briarwolf:'wolf:briar',mslime:'slime:moss',cinderbeetle:'beetle:cinder',eskel:'skel:ember',rskel:'skel:rime',vwolf:'wolf:void',bandit:'bandit',cacti:'cacti',gscorp:'gscorp',thornheart:'thorn',emberlord:'emberl'};
function cardOnKill(m){let k=DCMOB[m.type];if(m.type==='wolf'){const r=curReg&&curReg();k=m.dun||(r&&r.id==='ironcrest')||tAt(Math.floor(m.x/TV),Math.floor(m.z/TV))===4?'wolf:snow':'wolf'}if(k&&DCBY[k]&&dcRoll())dcGive(k,'kill')}
const DCTREE={tree:'tree',pine:'pine',oak:'oak',willow:'willow',maple:'maple',yew:'yew',dead:'deadtree',void:'voidtree'};
function cardGather(nodeK,sk,item,got){if(!(got>0))return;if(sk===WC&&DCTREE[nodeK]&&dcRoll())return dcGive(DCTREE[nodeK],'chop');
  if(sk===FOR&&['berry','shroom','nuts','cfruit'].includes(item)&&dcRoll())dcGive(item,'forage')}
function cardBrewed(k){if(DCBY[k]&&dcRoll())dcGive(k,'brew')}
function releasePet(q){if(!cnt(q)||!/^pet_/.test(q))return;take(q);const k='pc_'+q;give(k);if(!cnt('dc_binder'))give('dc_binder');toast('You release your '+nm(q).replace(/ \(pet\)$/,'').toLowerCase()+'. It leaves you its Pet Card: '+nm(k).replace(/^Pet Card: /,'')+'.','#f0c040')}
function readGuide(){const d=dcS();if(!d.dcs.g){d.dcs.g=1;d.dcs.c={};const SD=[['tree',6],['oak',2],['slime',2],['slime:moss',2],['wolf',2],['skel',2],['bat',2],['pot_heal',2]];
    for(const[ck,n]of SD){const C=DCBY[ck];if(C)d.dcs.c[C.key]=(d.dcs.c[C.key]|0)+n}if(!Object.keys(d.dcd.d[0].c).length){d.dcd.d[0].c=Object.assign({},d.dcs.c);d.dcd.d[0].n='Starter Deck'}
    if(!cnt('dc_binder'))give('dc_binder');toast('You got the Starter Deck! It\'s in your Card Binder.','#f0c040')}openPanel('cards','guide')}
/* ---- the binder ---- */
const DCORDER=()=>[...DCROWS.map(r=>dcKeyOf(r[0])),...Object.keys(PETDATA).map(k=>'pc_pet_'+k)];
const dcShOf=k=>{const C=DCITEM[k];return C&&C.key===k?C.sh:null};
const dcOwned=k=>cnt(k)+(dcShOf(k)?cnt(dcShOf(k)):0)+((dcS().dcs.c||{})[k]|0);
const dcInfo=k=>{const C=DCITEM[k];if(C)return{n:C.n,d:C.d,g:C.g};if(/^pc_pet_/.test(k)&&IT[k])return{n:IT[k].n,d:IT[k].d,g:'pet'};return null};
const deckN=d=>Object.values(d.c).reduce((a,b)=>a+b,0);
const dcMaxOf=k=>{const i=dcInfo(k);return!i?2:DCBOSS.has(i.g)?1:i.g==='tree'?DMAX:2};
function deckProblems(d){const out=[],n=deckN(d);if(n<DMIN||n>DMAX)out.push(n<DMIN?'Add '+(DMIN-n)+' more card'+(DMIN-n>1?'s':'')+' (a deck is '+DMIN+' to '+DMAX+').':'Take out '+(n-DMAX)+' card'+(n-DMAX>1?'s':'')+' (a deck is '+DMIN+' to '+DMAX+').');
  let trees=0;for(const k in d.c){const i=dcInfo(k);if(!i)continue;if(i.g==='tree')trees+=d.c[k];if(d.c[k]>dcMaxOf(k))out.push('Only '+dcMaxOf(k)+' '+i.n.replace(/^(Drop|Pet) Card: /,'')+' allowed.');if(d.c[k]>dcOwned(k))out.push('You only have '+dcOwned(k)+' '+i.n.replace(/^(Drop|Pet) Card: /,'')+'.')}
  if(trees<4)out.push('Add at least '+(4-trees)+' more tree card'+(4-trees>1?'s':'')+' (at least 4).');return out}
const GCOL={reg:'#c8a040',tree:'#c8a040',world:'#c83030',dungeon:'#8048c8',island:'#3870d8',guild:'#3a9a48',potion:'#e070a8',forage:'#b09060',pet:'#289890'};
function cardTile(k,extra,act){const i=dcInfo(k)||{n:k,g:'reg'},o=dcOwned(k);return'<button class="dct'+(o?'':' dim0')+'" '+(act?'data-dc="'+act+'"':'')+' title="'+esc(i.n+(i.d?' · '+i.d:''))+'" style="border-color:'+(GCOL[i.g]||'#888')+'">'+
  '<img src="'+icon(k)+'"><b>'+esc(i.n.replace(/^(Drop|Pet) Card: /,''))+'</b><small>'+esc(i.d&&i.g!=='pet'?i.d:i.g)+'</small>'+(extra||'')+'</button>'}
let DCTAB='collection',DCDECK=0,DCF='all';
function binderHTML(tab){DCTAB=tab||DCTAB;const d=dcS(),tabs=[['collection','Collection'],['decks','Decks'],['guide','How to play']];
  let h='<div class="sws">'+tabs.map(([t,n])=>'<button class="swt'+(DCTAB===t?' on':'')+'" data-dc="tab_'+t+'">'+n+'</button>').join('')+'</div>';
  if(DCTAB==='collection'){const all=DCORDER(),fl=[['all','All'],['mine','Mine'],['reg','Monsters'],['boss','Bosses'],['tree','Trees'],['spell','Spells'],['pet','Pets']];
    const ok=k=>{const i=dcInfo(k);if(!i)return false;if(DCF==='mine')return dcOwned(k)>0;if(DCF==='boss')return DCBOSS.has(i.g);if(DCF==='spell')return i.g==='potion'||i.g==='forage';return DCF==='all'||i.g===DCF};
    const L=all.filter(ok),own=all.filter(k=>dcOwned(k)>0).length;
    h+='<p class="dim">'+own+' of '+all.length+' cards collected. Shiny cards count with their card.</p><div class="sws">'+fl.map(([f,n])=>'<button class="swt'+(DCF===f?' on':'')+'" data-dc="f_'+f+'">'+n+'</button>').join('')+'</div>'+
      '<div class="dcg">'+L.map(k=>cardTile(k,'<i>×'+dcOwned(k)+(dcShOf(k)&&cnt(dcShOf(k))?' ('+cnt(dcShOf(k))+' shiny)':'')+'</i>')).join('')+'</div>'}
  else if(DCTAB==='decks'){const D0=d.dcd.d[DCDECK],pr=deckProblems(D0);
    h+='<div class="sws">'+d.dcd.d.map((x,i)=>'<button class="swt'+(DCDECK===i?' on':'')+'" data-dc="dk_'+i+'">'+esc(x.n)+(d.dcd.a===i?' ★':'')+'</button>').join('')+'</div>'+
      '<p><b>'+esc(D0.n)+'</b> · '+deckN(D0)+' cards'+(d.dcd.a===DCDECK?' · the deck you play with':' <button class="sb" data-dc="act_'+DCDECK+'">Play with this deck</button>')+'</p>'+
      (pr.length?'<p class="dim" style="color:#a03020">'+pr.map(esc).join('<br>')+'</p>':'<p class="dim">Ready to play.</p>')+
      '<h4>In the deck</h4><div class="dcg">'+Object.keys(D0.c).filter(k=>D0.c[k]>0).map(k=>cardTile(k,'<i>×'+D0.c[k]+'</i>','rm_'+k)).join('')+'</div><p class="dim">Tap a card to take one out. Tap a card below to add one.</p>'+
      '<h4>Your cards</h4><div class="dcg">'+DCORDER().filter(k=>dcOwned(k)>0).map(k=>cardTile(k,'<i>'+((D0.c[k]|0))+'/'+Math.min(dcOwned(k),dcMaxOf(k))+'</i>','add_'+k)).join('')+'</div>'}
  else h+=GUIDEHTML;return h}
const GUIDEHTML='<div class="talk"><p><b>Drop Card</b> is the card game every monster, tree and boss drops cards for (1 in 100, and one card in 50 is shiny). Play it against Ace the Card Sharp in Hollow Village.</p>'+
  '<p><b>Decks</b> are 20 to 60 cards: at most 2 of a card, 1 of each boss, as many trees as you like, and at least 4 trees. Pet cards (from releasing a pet) go in your deck too.</p>'+
  '<p><b>Your turn:</b> draw a card, plant one tree in your Grove (up to 6), chop trees for Mana (they grow back next turn), play monsters, spells and pets with that Mana, then attack once with each monster. New monsters wait a turn. Monsters with Guard must be attacked first.</p>'+
  '<p><b>Costs:</b> a monster costs half its HP + ATK (rounded up), bosses 1 more; spells show their cost. Heroes have 30 HP. Your hand holds 10, the board 6 monsters and 3 pets. Run out of cards and you take 1, 2, 3… damage a draw.</p>'+
  '<p><b>Bosses</b> have powers, <b>potions and forage</b> are spells, and <b>pets</b> sit beside you with their own powers while they\'re out.</p></div>';
/* ---- a match against Ace ---- */
let DCM=null;
function dcStart(lv){const d=dcS(),D0=d.dcd.d[d.dcd.a],pr=D0?deckProblems(D0):['No deck.'];if(pr.length){say('Your deck isn\'t ready: '+pr[0]+' (Card Binder > Decks)');return false}
  const mine=[];for(const k in D0.c)for(let i=0;i<D0.c[k];i++)mine.push(k);
  const ace=[];for(const[k,n]of DCAI.LV[lv].deck){const C=DCBY[k],key=C?C.key:/^pc_/.test(k)&&DCE.card(k)?k:null;if(key)for(let i=0;i<n;i++)ace.push(key)}
  const s=DCE.create({seed:(Math.random()*2147483647)|0,decks:[mine,ace],pets:[null,null],names:[S.name||'You','Ace']});
  DCM={s,lv,sel:null,aim:null,msg:'Plant a tree, chop it for Mana, play your cards. Good luck!',busy:false,done:false};openPanel('dcm');return true}
function dcMove(mv){if(!DCM||DCM.done)return;const why=DCE.apply(DCM.s,0,mv);DCM.sel=null;DCM.aim=null;if(why)DCM.msg=why;else DCM.msg='';if(DCM.s.over)dcFinish();else if(DCM.s.cur===1)dcAce();renderPanel()}
function dcAce(){if(!DCM||DCM.busy)return;DCM.busy=true;const step=()=>{if(!DCM||DCM.done||pnOpen!=='dcm'){if(DCM)DCM.busy=false;return}const s=DCM.s;
  if(s.over||s.cur!==1){DCM.busy=false;if(s.over)dcFinish();renderPanel();return}
  const mv=DCAI.aceMove(s,1,DCM.lv);let why=DCE.apply(s,1,mv);if(why)DCE.apply(s,1,{t:'end'});renderPanel();setTimeout(step,window.SQDCMFAST?0:700)};setTimeout(step,window.SQDCMFAST?0:700)}
function dcFinish(){if(!DCM||DCM.done)return;DCM.done=true;const s=DCM.s,d=dcS(),day=Math.floor(Date.now()/864e5);
  if(s.win===0){const L=DCAI.LV[DCM.lv],first=d.dcw[DCM.lv]!==day,g=first?L.g:Math.round(L.g/10);S.gold+=g;d.dcw[DCM.lv]=day;DCM.msg='You beat Ace on '+L.n+'! +'+g+' gold'+(first?'':' (full reward once a day)')+'.';sfx('lvl')}
  else DCM.msg='Ace wins this one. Come back any time!'}
function dcLeave(){if(DCM&&!DCM.done&&!DCM.s.over){DCM.s.over=true;DCM.s.win=1;DCM.done=true}DCM=null;closePanel()}
function dcCardHTML(m,side,cls,act){const c=DCE.card(m.key)||{};const tags=[];if(DCE.guards(DCM.s,side).includes(m))tags.push('Guard');if(m.poison)tags.push('Poisoned');if(m.frozen>0)tags.push('Frozen');if(m.sleep)tags.push('Zzz');if(m.done)tags.push('Done');if(m.mute)tags.push('Silenced');if(m.pet)tags.push('Pet');
  const pw=m.pet?DCE.PTXT[m.comp]:DCE.POW[m.id2]||'';
  return'<button class="dcc '+(cls||'')+'" '+(act?'data-dc="'+act+'"':'')+' title="'+esc(m.n+(pw?' · '+pw:''))+'"><img src="'+(m.key?icon(m.key):icon('dc_slime'))+'"><b>'+esc(m.n)+'</b><span class="st">⚔'+DCE.atkOf(DCM.s,side,m)+' ♥'+m.hp+'</span>'+(tags.length?'<small>'+tags.join(' · ')+'</small>':'')+(pw?'<small class="pw">'+esc(pw)+'</small>':'')+'</button>'}
function dcmHTML(){const s=DCM.s,me=s.p[0],ace=s.p[1],aim=new Set(DCM.aim||[]),my=s.cur===0&&!s.over;
  const grove=(P,side)=>'<div class="dcrow">'+P.grove.map((g,j)=>'<button class="dctree'+(g.stump?' stump':'')+'" '+(side===0&&my&&!g.stump?'data-dc="chop_'+j+'"':'')+' title="'+esc(g.n+' · '+g.mana+' Mana')+'"><img src="'+icon(g.key)+'"><b>'+g.mana+'</b></button>').join('')+(P.grove.length?'':'<span class="dim">No trees yet.</span>')+'</div>';
  const board=(P,side)=>'<div class="dcrow">'+P.board.map(m=>dcCardHTML(m,side,(aim.has(m.uid)?'aim':'')+(DCM.sel&&DCM.sel.t==='mon'&&DCM.sel.v===m.uid?' sel':''),aim.has(m.uid)?'tg_'+m.uid:side===0&&my?'mon_'+m.uid:null)).join('')+(P.board.length?'':'<span class="dim">No monsters.</span>')+'</div>';
  const hero=(P,i)=>'<button class="dchero'+(aim.has('h'+i)?' aim':'')+'" '+(aim.has('h'+i)?'data-dc="tg_h'+i+'"':'')+'><b>'+esc(P.n)+'</b> ♥ '+P.hp+' · Deck '+P.deck.length+' · Hand '+P.hand.length+(i===0?' · Mana '+P.pool:'')+'</button>';
  let h='<div class="dcm"><p class="dim">'+esc(DCAI.LV[DCM.lv].n)+' · '+(s.over?(s.win===0?'You won!':'Ace won.'):s.cur===0?'Your turn':'Ace is thinking…')+'</p>'+
    hero(ace,1)+grove(ace,1)+board(ace,1)+'<hr>'+board(me,0)+grove(me,0)+hero(me,0)+
    '<h4>Your hand</h4><div class="dcrow">'+me.hand.map((k,i)=>{if(k==='_sapling')return'<button class="dcc" data-dc="h_'+i+'"><b>Sapling</b><small>+1 Mana this turn</small></button>';const c=DCE.card(k)||{};
      const cost=c.kind==='tree'?'Plant · '+c.mana+' Mana':'Cost '+DCE.costOf(s,0,c)+(c.kind==='mon'||c.kind==='pet'?' · ⚔'+c.atk+' ♥'+c.hp:'');
      return'<button class="dcc'+(DCM.sel&&DCM.sel.t==='hand'&&DCM.sel.v===i?' sel':'')+'" '+(my?'data-dc="h_'+i+'"':'')+' title="'+esc(c.n+' · '+(c.kind==='spell'?(DCE.SPELL[c.id]||{}).txt||'':c.kind==='pet'?DCE.PTXT[c.comp]:DCE.POW[c.id]||''))+'"><img src="'+icon(k)+'"><b>'+esc(c.n||k)+'</b><small>'+cost+'</small></button>'}).join('')+'</div>'+
    '<p class="dcmsg">'+esc(DCM.msg||'')+'</p><div class="sws">'+(my?'<button class="sb primary" data-dc="end">End turn</button>':'')+(DCM.sel?'<button class="sb" data-dc="cancel">Cancel</button>':'')+'<button class="sb" data-dc="leave">'+(s.over?'Done':'Leave (counts as a loss)')+'</button></div>'+
    '<details><summary>Match log</summary><p class="dim">'+s.log.slice(-12).map(esc).join('<br>')+'</p></details></div>';return h}
function dcHandTap(i){const s=DCM.s,k=s.p[0].hand[i];if(k==='_sapling')return dcMove({t:'play',h:i});const c=DCE.card(k);if(!c)return;
  if(c.kind==='tree')return dcMove({t:'plant',h:i});
  if(c.kind==='spell'){const ts=DCE.spellTargets(s,0,c);if(ts){if(!ts.length){DCM.msg='There\'s nothing to use it on.';return renderPanel()}DCM.sel={t:'hand',v:i};DCM.aim=ts;DCM.msg='Pick a target for '+c.n+'.';return renderPanel()}}
  dcMove({t:'play',h:i})}
function dcMonTap(uid){const s=DCM.s,ts=DCE.targets(s,0,uid);if(!ts.length){const[,m]=DCE.findM(s,uid);DCM.msg=m?(m.sleep?m.n+' was just played: it can attack next turn.':m.done?m.n+' has already attacked.':m.frozen>0?m.n+' is frozen.':m.n+' can\'t attack.'):'';return renderPanel()}
  DCM.sel={t:'mon',v:uid};DCM.aim=ts;DCM.msg='Pick what to attack.';renderPanel()}
function dcTarget(tg){const sel=DCM.sel;if(!sel)return;if(sel.t==='hand')dcMove({t:'play',h:sel.v,tg});else dcMove({t:'atk',a:sel.v,tg})}
function aceHTML(){const d=dcS(),D0=d.dcd.d[d.dcd.a],pr=D0?deckProblems(D0):['No deck'];
  return'<div class="talk"><p>"Pull up a crate! Every monster, tree and boss out there drops a card, if you\'re lucky."</p></div>'+
    (d.dcs.g?'':'<p class="dim">New to Drop Card? Read Drop Card for Dummies (1 gold here or at the General Store): the first copy brings a Starter Deck.</p><button class="sb wide" data-dc="buyguide">Buy Drop Card for Dummies · 1 gold</button>')+
    '<button class="sb wide" data-dc="binder">Open my Card Binder</button><h4>Play a match</h4><p class="dim">Your deck: '+(D0?esc(D0.n)+' ('+deckN(D0)+' cards)':'none')+(pr.length?' · '+esc(pr[0]):' · ready')+'</p>'+
    Object.entries(DCAI.LV).map(([k,L])=>{const day=Math.floor(Date.now()/864e5),full=d.dcw[k]!==day;return'<button class="sb wide" data-dc="play_'+k+'" '+(pr.length?'disabled':'')+'>'+L.n+' · win '+(full?L.g:Math.round(L.g/10))+' gold'+(full?'':' (full reward tomorrow)')+'</button>'}).join('')}
/* panels: 'cards' (the binder), 'dcm' (a match), 'ace' (talking to Ace) */
{const _rp=renderPanel;renderPanel=function(){const k=pnOpen;if(k!=='cards'&&k!=='dcm'&&k!=='ace')return _rp.apply(this,arguments);
  $('#ptabs').innerHTML='';let t='',h='';if(k==='cards'){t='Card Binder';h=binderHTML(pnArg)}else if(k==='dcm'){t='Drop Card vs Ace';h=DCM?dcmHTML():''}else{t='Ace the Card Sharp';h=aceHTML()}
  $('#ptitle').textContent=t;const P=$('#pbody'),sc=P.scrollTop;P.innerHTML=h;if(k==='dcm')P.scrollTop=sc}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dc]');if(!b||!$('#pn').contains(b))return;const a=b.dataset.dc,d=dcS();
  if(a.startsWith('tab_')){DCTAB=a.slice(4);pnArg=DCTAB}else if(a.startsWith('f_'))DCF=a.slice(2);else if(a.startsWith('dk_'))DCDECK=+a.slice(3);else if(a.startsWith('act_'))d.dcd.a=+a.slice(4);
  else if(a.startsWith('add_')){const k=a.slice(4),D0=d.dcd.d[DCDECK];if((D0.c[k]|0)<Math.min(dcOwned(k),dcMaxOf(k)))D0.c[k]=(D0.c[k]|0)+1}
  else if(a.startsWith('rm_')){const k=a.slice(3),D0=d.dcd.d[DCDECK];if(D0.c[k]>0){D0.c[k]--;if(!D0.c[k])delete D0.c[k]}}
  else if(a==='binder')return openPanel('cards','collection');else if(a==='buyguide'){if(S.gold<1)return say('Not enough gold.');S.gold--;give('dc_guide');readGuide();return}
  else if(a.startsWith('play_'))return dcStart(a.slice(5));else if(a==='end')return dcMove({t:'end'});else if(a==='leave')return dcLeave();else if(a==='cancel'){DCM.sel=null;DCM.aim=null;DCM.msg=''}
  else if(a.startsWith('h_'))return dcHandTap(+a.slice(2));else if(a.startsWith('mon_'))return dcMonTap(a.slice(4));else if(a.startsWith('tg_'))return dcTarget(a.slice(3));else if(a.startsWith('chop_'))return dcMove({t:'chop',g:+a.slice(5)});
  else if(a==='read')return readGuide();else if(a.startsWith('rel_'))return releasePet(a.slice(4)),openPanel('bag');else return;renderPanel()});
/* the bag: cards live in the binder, not the bag grid */
function cardCount(){return DCORDER().filter(k=>dcOwned(k)>0).length}
if(window.SQ3D_TEST)window.__sqd={dcS,dcGive,dcStart,dcMove,DCE,DCAI,get DCM(){return DCM},readGuide,deckProblems,releasePet,cardOnKill,dcRoll};
/* the 2D save's card fields: dcp, dcs, dcd (a deck's old Companion moves into its cards, as 2D does on load), dcw. Card frames (dcf) wait for houses. */
function dcFrom(c){c=c||{};const o={dcp:Math.max(0,Math.min(DCPITY-1,c.dcp|0)),dcs:c.dcs&&typeof c.dcs==='object'?{g:c.dcs.g?1:0,c:Object.assign({},c.dcs.c||{})}:{g:0,c:{}},dcw:c.dcw&&typeof c.dcw==='object'?Object.assign({},c.dcw):{}};
  const v=c.dcd;o.dcd={a:0,d:[0,1,2].map(i=>({n:'Deck '+(i+1),c:{},pet:null}))};
  if(v&&Array.isArray(v.d)){v.d.slice(0,3).forEach((d,i)=>{if(!d)return;const cc={};for(const k in d.c||{}){const n=Math.min(DMAX,d.c[k]|0);if(n>0)cc[k]=n}if(d.pet&&IT[d.pet])cc[d.pet]=(cc[d.pet]|0)+1;o.dcd.d[i]={n:String(d.n||'Deck '+(i+1)).slice(0,20),c:cc,pet:null}});o.dcd.a=Math.max(0,Math.min(2,v.a|0))}return o}
/* the card screens' look, in the HUD's parchment style */
{const st=document.createElement('style');st.textContent=`.dcg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin:6px 0}
.dct,.dcc{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 4px;background:var(--bot,#CBA882);border:2px solid #7A5A3A;border-radius:6px;font:inherit;color:inherit;cursor:pointer;text-align:center;min-width:84px}
.dct img,.dcc img{width:36px;height:36px;image-rendering:pixelated}.dct b,.dcc b{font-size:12px;line-height:1.1}.dct small,.dcc small{font-size:10px;opacity:.8;line-height:1.1}.dct i{font-style:normal;font-size:11px}
.dct.dim0{opacity:.4}.dcc .st{font-size:12px;font-weight:700}.dcc .pw{font-style:italic}.dcc.sel,.dct.sel{outline:3px solid #f0c040}.dcc.aim,.dchero.aim{outline:3px solid #e04030;animation:dcp 1s infinite}
@keyframes dcp{50%{outline-color:#f8a080}}.dcrow{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;align-items:center}.dctree{display:flex;flex-direction:column;align-items:center;padding:3px;border:2px solid #4a7a3a;border-radius:6px;background:#d8e8c0;font:inherit;cursor:pointer}
.dctree img{width:30px;height:30px;image-rendering:pixelated}.dctree.stump{opacity:.35;filter:grayscale(1)}.dchero{display:block;width:100%;padding:6px;border:2px solid #7A5A3A;border-radius:6px;background:var(--top,#E6CDAE);font:inherit;text-align:left}
.dcm hr{border:0;border-top:2px dashed #7A5A3A;margin:8px 0}.dcmsg{min-height:1.2em;font-weight:700;color:#7a2a10}`;document.head.appendChild(st)}

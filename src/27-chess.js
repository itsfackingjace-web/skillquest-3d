/* ===== 27 chess with Grandmaster Orla (2D sections 008, 009 and 037) =====
   Orla plays at her table in the village square. Four levels (Novice, Club player, Expert, Master) with 2D's Tactics requirements,
   search depth, blunder rate, XP and gold; a draw pays half; a loss teaches 15% (none for resigning early or twice running). Wins count
   for the Opening Moves quest. The Tactics perks work as in 2D: Insight (the best move shown, more often with Opening Book, Grandmaster's
   Eye, Deep Calculation and Clairvoyance; always with Grand Strategy), one Take back, Prize money, Tournament (double on Master),
   Patience (a draw pays like a win) and Study Hall (full XP when you lose). The engine is 2D's, copied as it is.
   The board is 2D's screen: the same pixel pieces, colours and highlights. While it's open your HP can't drop and hunger stays put. */
const CE=(()=>{
 const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
 const PST={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
 const isW=c=>c>='A'&&c<='Z',col=c=>c==='.'?null:isW(c)?'w':'b',low=c=>c.toLowerCase();
 const RC=i=>[i>>3,i&7],ON=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
 const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DI=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]];
 function start(){return{b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split(''),turn:'w',cs:'KQkq',ep:-1,half:0,ply:0}}
 function attacked(b,sq,by){const[r,c]=RC(sq);
  const pr=by==='w'?r+1:r-1,P=by==='w'?'P':'p';for(const dc of[-1,1])if(ON(pr,c+dc)&&b[pr*8+c+dc]===P)return true;
  const Nn=by==='w'?'N':'n';for(const[a,d]of KN)if(ON(r+a,c+d)&&b[(r+a)*8+c+d]===Nn)return true;
  const Kk=by==='w'?'K':'k';for(const[a,d]of KG)if(ON(r+a,c+d)&&b[(r+a)*8+c+d]===Kk)return true;
  const B=by==='w'?'B':'b',Rr=by==='w'?'R':'r',Q=by==='w'?'Q':'q';
  for(const[a,d]of DI){let y=r+a,x=c+d;while(ON(y,x)){const p=b[y*8+x];if(p!=='.'){if(p===B||p===Q)return true;break}y+=a;x+=d}}
  for(const[a,d]of OR){let y=r+a,x=c+d;while(ON(y,x)){const p=b[y*8+x];if(p!=='.'){if(p===Rr||p===Q)return true;break}y+=a;x+=d}}
  return false}
 const kingSq=(b,s)=>b.indexOf(s==='w'?'K':'k');
 const inCheck=(st,s)=>attacked(st.b,kingSq(st.b,s),s==='w'?'b':'w');
 function pseudo(st){const b=st.b,s=st.turn,out=[],them=s==='w'?'b':'w';
  for(let i=0;i<64;i++){const p=b[i];if(p==='.'||col(p)!==s)continue;const t=low(p),[r,c]=RC(i);
   const add=(to,extra)=>out.push(Object.assign({f:i,t:to,p,cap:b[to]},extra||{}));
   if(t==='p'){const dir=s==='w'?-1:1,sr=s==='w'?6:1,lr=s==='w'?0:7,one=(r+dir)*8+c;
    if(ON(r+dir,c)&&b[one]==='.'){add(one,r+dir===lr?{pr:s==='w'?'Q':'q'}:0);if(r===sr&&b[one+dir*8]==='.')add(one+dir*8,{dbl:1})}
    for(const dc of[-1,1]){const y=r+dir,x=c+dc;if(!ON(y,x))continue;const to=y*8+x;
     if(b[to]!=='.'&&col(b[to])===them)add(to,y===lr?{pr:s==='w'?'Q':'q'}:0);else if(to===st.ep)add(to,{epc:(r)*8+x,cap:s==='w'?'p':'P'})}}
   else if(t==='n'||t==='k'){for(const[a,d]of(t==='n'?KN:KG)){const y=r+a,x=c+d;if(!ON(y,x))continue;const to=y*8+x;if(b[to]==='.'||col(b[to])===them)add(to)}
    if(t==='k'){const home=s==='w'?60:4,K=s==='w'?'K':'k',Qs=s==='w'?'Q':'q';
     if(i===home&&!attacked(b,home,them)){
      if(st.cs.includes(K)&&b[home+1]==='.'&&b[home+2]==='.'&&b[home+3]===(s==='w'?'R':'r')&&!attacked(b,home+1,them)&&!attacked(b,home+2,them))add(home+2,{cas:1});
      if(st.cs.includes(Qs)&&b[home-1]==='.'&&b[home-2]==='.'&&b[home-3]==='.'&&b[home-4]===(s==='w'?'R':'r')&&!attacked(b,home-1,them)&&!attacked(b,home-2,them))add(home-2,{cas:-1})}}}
   else{const dirs=t==='b'?DI:t==='r'?OR:DI.concat(OR);for(const[a,d]of dirs){let y=r+a,x=c+d;while(ON(y,x)){const to=y*8+x;if(b[to]==='.')add(to);else{if(col(b[to])===them)add(to);break}y+=a;x+=d}}}}
  return out}
 function make(st,m){const b=st.b.slice();let cs=st.cs;b[m.t]=m.pr||m.p;b[m.f]='.';
  if(m.epc!==undefined)b[m.epc]='.';
  if(m.cas){if(m.cas>0){b[m.t-1]=b[m.t+1];b[m.t+1]='.'}else{b[m.t+1]=b[m.t-2];b[m.t-2]='.'}}
  if(m.p==='K')cs=cs.replace('K','').replace('Q','');if(m.p==='k')cs=cs.replace('k','').replace('q','');
  for(const[sq,ch]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===sq||m.t===sq)cs=cs.replace(ch,'');
  return{b,turn:st.turn==='w'?'b':'w',cs,ep:m.dbl?(m.f+m.t)/2:-1,half:(low(m.p)==='p'||m.cap!=='.')?0:st.half+1,ply:st.ply+1}}
 function legal(st){const s=st.turn;return pseudo(st).filter(m=>{const n=make(st,m);return!attacked(n.b,kingSq(n.b,s),s==='w'?'b':'w')})}
 function status(st){const L=legal(st);if(!L.length)return inCheck(st,st.turn)?'mate':'stalemate';
  if(st.half>=100)return'draw50';
  const pcs=st.b.filter(p=>p!=='.'&&low(p)!=='k');if(!pcs.length||(pcs.length===1&&'nbNB'.includes(pcs[0])))return'material';return null}
 function evalW(b){let v=0;for(let i=0;i<64;i++){const p=b[i];if(p==='.')continue;const t=low(p);if(isW(p))v+=VAL[t]+PST[t][i];else v-=VAL[t]+PST[t][(7-(i>>3))*8+(i&7)]}return v}
 const order=ms=>ms.sort((a,b)=>(b.cap!=='.'?10*VAL[low(b.cap)]-VAL[low(b.p)]:0)+(b.pr?800:0)-((a.cap!=='.'?10*VAL[low(a.cap)]-VAL[low(a.p)]:0)+(a.pr?800:0)));
 let nodes=0;
 function search(st,d,al,be){nodes++;const sg=st.turn==='w'?1:-1;
  if(d===0)return quies(st,al,be,4);
  const L=order(legal(st));if(!L.length)return inCheck(st,st.turn)?-100000-d:0;
  for(const m of L){const v=-search(make(st,m),d-1,-be,-al);if(v>=be)return v;if(v>al)al=v}return al}
 function quies(st,al,be,qd){nodes++;const sg=st.turn==='w'?1:-1,sp=sg*evalW(st.b);if(sp>=be||qd===0)return sp;if(sp>al)al=sp;
  for(const m of order(legal(st).filter(m=>m.cap!=='.'||m.pr))){const v=-quies(make(st,m),-be,-al,qd-1);if(v>=be)return v;if(v>al)al=v}return al}
 // level: {depth, noise}
 function best(st,lv){nodes=0;const L=order(legal(st));if(!L.length)return null;let res=[];
  let al=-1e9;for(const m of L){const v=-search(make(st,m),lv.depth-1,-1e9,lv.noise?1e9:-al)+(Math.random()*2-1)*lv.noise;if(v>al)al=v;res.push([v,m])}
  res.sort((a,b)=>b[0]-a[0]);return res[0][1]}
 return{start,legal,make,status,inCheck,best,low,isW,get nodes(){return nodes}}
})();

const CLV=[{n:'Novice',req:1,depth:1,noise:320,rand:.45,xp:80,g:10},{n:'Club player',req:5,depth:1,noise:160,rand:.2,xp:200,g:30},{n:'Expert',req:15,depth:2,noise:60,rand:.06,xp:450,g:80},{n:'Master',req:30,depth:3,noise:15,xp:900,g:200}];
const chS=()=>{if(!S.chess)S.chess={w:0,l:0,d:0,rz:0,om:0};return S.chess};
let CG=null,chessOpen=false,CHOLD=null;
const csf=k=>{try{sfx({hit:'swing',quest:'lvl',coin:'pick',death:'hurt',block:'block'}[k]||k)}catch(e){}};
function chessLobby(){const T=lv(TAC),C=chS();let h='<div class="talk"><p>"Care for a game? Beat me and I will pay you. Win or lose, you will sharpen your Tactics."</p></div><p class="dim">Your record: '+C.w+' wins · '+C.d+' draws · '+C.l+' losses · Tactics '+T+'</p>';
  CLV.forEach((L,i)=>{const ok=T>=L.req;h+='<button class="sb wide" data-chl="'+i+'"'+(ok?'':' disabled')+'>'+L.n+(ok?'':' (Tactics '+L.req+')')+'<br><small>Win: '+L.xp+' Tactics XP + '+L.g+' gold · draw: half</small></button>'});
  return h+'<p class="dim">You play white. Tap a piece, then tap where it should go.</p>'}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen!=='chess')return _rp.apply(this,arguments);$('#ptabs').innerHTML='';$('#ptitle').textContent='Grandmaster Orla';$('#pbody').innerHTML=chessLobby()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-chl]');if(!b||!$('#pn').contains(b))return;startChess(+b.dataset.chl)});
/* the board: 2D's overlay */
(()=>{const st=document.createElement('style');st.textContent='#chs{position:fixed;inset:0;z-index:60;display:none;background:rgba(10,14,28,.97);color:#f4f0d8;font-family:var(--pf);overflow:auto;touch-action:manipulation;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 20px)}#chs .cw{max-width:480px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:10px}#chs .ct2{font-weight:700;color:#f8d848;letter-spacing:1px}#chb{position:static;flex:none;width:min(92vw,62vh,480px);height:min(92vw,62vh,480px);image-rendering:pixelated;border:3px solid #f4f0d8;border-radius:4px;touch-action:none;cursor:pointer}#chst{min-height:2.8em;text-align:center;font-size:14px;line-height:1.4}#chs .bt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#chs .bt button{padding:10px 18px;border-radius:8px;border:2px solid #f4f0d8;background:#223;color:#f4f0d8;font:700 14px var(--pf);cursor:pointer}#chs .bt button.pri{background:#38a828}';document.head.appendChild(st)})();
const chs=document.createElement('div');chs.id='chs';chs.innerHTML='<div class="cw"><div class="ct2" id="cht"></div><canvas id="chb" width="128" height="128"></canvas><div id="chst"></div><div class="bt"><button id="chu" style="display:none">Take back</button><button id="chr">Resign</button><button id="chp" class="pri">Play again</button><button id="chl">Leave</button></div></div>';document.body.appendChild(chs);
const chb=chs.querySelector('#chb'),cx9=chb.getContext('2d'),chst=chs.querySelector('#chst');
const PMX={p:['..........','....##....','...####...','...####...','....##....','...####...','....##....','....##....','...####...','..######..','.########.'],
 r:['.##.##.##.','.########.','..######..','...####...','...####...','...####...','...####...','...####...','..######..','.########.','.########.'],
 n:['....#.#...','...#####..','..##.####.','.#########','.####.###.','....####..','...#####..','...#####..','..######..','.########.','.########.'],
 b:['....##....','...#.##...','...##.#...','...####...','....##....','...####...','....##....','....##....','...####...','..######..','.########.'],
 q:['.#..##..#.','.#.####.#.','..######..','..######..','...####...','...####...','....##....','....##....','...####...','..######..','.########.'],
 k:['....##....','...####...','....##....','..######..','.########.','.########.','..######..','...####...','...####...','..######..','.########.']};
const PSP={};for(const t in PMX)for(const w of[1,0]){const m=PMX[t],c=document.createElement('canvas');c.width=12;c.height=13;const x=c.getContext('2d'),on=(i,j)=>j>=0&&j<m.length&&i>=0&&i<10&&m[j][i]==='#';
 for(let j=-1;j<=m.length;j++)for(let i=-1;i<=10;i++){if(on(i,j)){x.fillStyle=w?(j<3||i<4?'#ffffff':'#e8e0d0'):(j<3||i<4?'#706880':'#484058');x.fillRect(i+1,j+1,1,1)}else if(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)){x.fillStyle=w?'#181018':'#f0e8d8';x.fillRect(i+1,j+1,1,1)}}
 PSP[w?t.toUpperCase():t]=c}
const chBox=(sq,c)=>{const g2=cx9,x=(sq&7)*16,y=(sq>>3)*16;g2.fillStyle=c;g2.fillRect(x,y,16,2);g2.fillRect(x,y+14,16,2);g2.fillRect(x,y,2,16);g2.fillRect(x+14,y,2,16)};
function drawBoard(){const g2=cx9,G=CG;g2.imageSmoothingEnabled=false;
 for(let i=0;i<64;i++){const r=i>>3,c=i&7;g2.fillStyle=(r+c)%2?'#a87850':'#f0dcb0';g2.fillRect(c*16,r*16,16,16)}
 if(G.last)for(const sq of[G.last.f,G.last.t]){g2.fillStyle='rgba(248,216,72,.35)';g2.fillRect((sq&7)*16,(sq>>3)*16,16,16)}
 if(G.sel>=0){g2.fillStyle='rgba(120,200,255,.5)';g2.fillRect((G.sel&7)*16,(G.sel>>3)*16,16,16)}
 if(!G.over&&CE.inCheck(G.st,G.st.turn)){const k=G.st.b.indexOf(G.st.turn==='w'?'K':'k');g2.fillStyle='rgba(232,48,48,.6)';g2.fillRect((k&7)*16,(k>>3)*16,16,16)}
 for(let i=0;i<64;i++){const p=G.st.b[i];if(p!=='.')g2.drawImage(PSP[p],(i&7)*16+2,(i>>3)*16+2)}
 for(const m of G.moves){const x=(m.t&7)*16,y=(m.t>>3)*16;g2.fillStyle='rgba(40,40,60,.55)';if(m.cap!=='.'){g2.fillRect(x,y,16,2);g2.fillRect(x,y+14,16,2);g2.fillRect(x,y,2,16);g2.fillRect(x+14,y,2,16)}else g2.fillRect(x+6,y+6,4,4)}
 /* Tactics Insight (2D 037): the best move in green, and with Clairvoyance Orla's reply in red */
 chessInsight();if(G.over||G.st.turn!=='w')return;
 if(G.hint&&G.hintPly===G.st.ply){chBox(G.hint.f,'rgba(60,220,90,.95)');chBox(G.hint.t,'rgba(60,220,90,.95)');const x=(G.hint.t&7)*16,y=(G.hint.t>>3)*16;g2.fillStyle='rgba(60,220,90,.35)';g2.fillRect(x+2,y+2,12,12)}
 if(G.reply&&G.hintPly===G.st.ply){chBox(G.reply.f,'rgba(230,60,60,.8)');chBox(G.reply.t,'rgba(230,60,60,.8)')}}
function hintCh(){if(P(TAC,'grandstrat'))return 1;return Math.min(1,lv(TAC)/100+(P(TAC,'openingbook')?.15:0)+(P(TAC,'gmeye')?.2:0)+(P(TAC,'deepcalc')?.1:0)+(P(TAC,'clairvoyance')?.3:0))}
function chessInsight(){const G=CG;if(!G||G.over||G.busy||G.st.turn!=='w'||G.hintPly===G.st.ply)return;G.hintPly=G.st.ply;G.hint=null;G.reply=null;
 if(Math.random()>=hintCh())return;const ply=G.st.ply;setTimeout(()=>{if(!CG||CG!==G||G.over||G.st.ply!==ply)return;const m=CE.best(G.st,{depth:P(TAC,'deepcalc')?3:2,noise:0});if(!m)return;G.hint=m;
  if(P(TAC,'clairvoyance'))G.reply=CE.best(CE.make(G.st,m),{depth:2,noise:0});chst.textContent='Insight! Your Tactics reveal the best move.'+(G.reply?' Orla\'s reply is marked in red.':'');csf('coin');drawBoard()},40)}
function chUI(){const G=CG;chs.querySelector('#chr').style.display=G.over?'none':'';chs.querySelector('#chp').style.display=G.over?'':'none';chs.querySelector('#chl').style.display=G.over?'':'none';
 chs.querySelector('#chu').style.display=!G.over&&P(TAC,'takeback')&&G.hist&&G.hist.length&&!(G.undos>=1)?'':'none';drawBoard()}
function startChess(li){const L=CLV[li];if(!L)return;if(lv(TAC)<L.req){say('Need Tactics '+L.req);return}
 CG={li,st:CE.start(),sel:-1,moves:[],last:null,over:false,busy:false,hist:[],undos:0};chessOpen=true;closePanel();if(document.pointerLockElement)document.exitPointerLock();chs.style.display='block';CHOLD={hp:S.hp,food:S.food};
 chs.querySelector('#cht').textContent='Grandmaster Orla · '+L.n;chst.textContent='Your move. You play white.';csf('talk');chUI()}
function endChess(res,why){const L=CLV[CG.li],li=CG.li,C=chS();CG.over=true;CG.moves=[];CG.sel=-1;let t,extra='';
 if(res==='w'){C.w++;S.gold+=L.g;addXp(TAC,L.xp);questEvent('chess',1);t='You win '+why+'! +'+L.xp+' Tactics XP, +'+L.g+' gold';csf('quest');
   if(P(TAC,'prize')){const g=Math.round(L.g*.5);S.gold+=g;extra+=' +'+g+' prize gold.'}if(P(TAC,'tournament')&&li===3){S.gold+=L.g;addXp(TAC,L.xp);extra+=' Tournament: double rewards!'}}
 else if(res==='d'){C.d++;const x=Math.round(L.xp/2),g=Math.round(L.g/2);S.gold+=g;addXp(TAC,x);t='Draw ('+why+'). +'+x+' Tactics XP, +'+g+' gold';csf('coin');
   if(P(TAC,'patience')){S.gold+=L.g-g;addXp(TAC,L.xp-x);extra+=' Patience: a draw pays like a win.'}}
 else{C.l++;const rs=why==='by resignation',none=rs&&(CG.st.ply<20||(C.rz|0)>=1);CG.noXp=none;const x=none?0:Math.round(L.xp*.15);if(x)addXp(TAC,x);t='Orla wins '+why+'. '+(none?((C.rz|0)>=1?'No Tactics XP for resigning again: finish a game first.':'No Tactics XP for resigning this early.'):'+'+x+' Tactics XP for the lesson');csf('death');
   if(P(TAC,'studyhall')&&!none){addXp(TAC,L.xp-x);extra+=' Study Hall: full XP.'}}
 C.rz=why==='by resignation'?(C.rz|0)+1:0;
 chst.textContent=t+extra;try{save()}catch(e){}chUI()}
function checkEnd(){const s=CE.status(CG.st);if(!s&&CG.st.ply<300)return false;const mover=CG.st.turn;
 if(s==='mate'){endChess(mover==='b'?'w':'l','by checkmate');return true}
 endChess('d',s==='stalemate'?'stalemate':s==='material'?'not enough pieces to mate':s==='draw50'?'50-move rule':'move limit');return true}
function doMove(m){if(CG.st.turn==='w')CG.hist.push(CG.st);const cap=m.cap!=='.';CG.st=CE.make(CG.st,m);CG.last=m;CG.sel=-1;CG.moves=[];csf(cap?'hit':'talk')}
function aiMove(){if(!CG||CG.over)return;CG.busy=true;chst.textContent='Orla is thinking...';chUI();
 setTimeout(()=>{if(!CG||CG.over||!chessOpen){if(CG)CG.busy=false;return}const L=CLV[CG.li];let m=null;if(L.rand&&Math.random()<L.rand){const A=CE.legal(CG.st);m=A[Math.floor(Math.random()*A.length)]||null}if(!m)m=CE.best(CG.st,L);if(m)doMove(m);CG.busy=false;
  if(!checkEnd()){chst.textContent=CE.inCheck(CG.st,'w')?'Check! Your move.':'Your move.';if(CE.inCheck(CG.st,'w'))csf('block')}chUI()},60)}
chb.addEventListener('pointerdown',e=>{e.preventDefault();if(!CG||CG.over||CG.busy||CG.st.turn!=='w')return;const r=chb.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*8),rw=Math.floor((e.clientY-r.top)/r.height*8);
 if(c<0||c>7||rw<0||rw>7)return;const sq=rw*8+c,mv=CG.moves.find(m=>m.t===sq);
 if(mv){doMove(mv);chUI();if(!checkEnd())aiMove();return}
 const p=CG.st.b[sq];if(p!=='.'&&CE.isW(p)){CG.sel=sq;CG.moves=CE.legal(CG.st).filter(m=>m.f===sq);csf('talk')}else{CG.sel=-1;CG.moves=[]}chUI()});
chs.querySelector('#chu').onclick=()=>{const G=CG;if(!G||G.over||G.busy||G.st.turn!=='w'||!G.hist.length||G.undos>=1)return;G.st=G.hist.pop();G.undos++;G.last=null;G.sel=-1;G.moves=[];G.hint=null;G.hintPly=-1;chst.textContent='Move taken back. Your move.';csf('talk');chUI()};
chs.querySelector('#chr').onclick=()=>{if(CG&&!CG.over)endChess('l','by resignation')};
chs.querySelector('#chp').onclick=()=>{if(CG)startChess(CG.li)};
chs.querySelector('#chl').onclick=()=>{chessOpen=false;CG=null;CHOLD=null;chs.style.display='none';openPanel('chess')};
document.addEventListener('keydown',e=>{if(chessOpen){e.stopPropagation();if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault()}},true);
/* safe at the board (as 2D): HP can't drop, hunger stays put */
function chessTick(){if(!chessOpen||!CHOLD)return;if(S.hp<CHOLD.hp)S.hp=CHOLD.hp;else CHOLD.hp=S.hp;if(S.food<CHOLD.food)S.food=CHOLD.food;else CHOLD.food=S.food}
/* Orla's table in the village square (2D: two tiles east of her), a little board with pieces on it */
(()=>{const n=MAP.NPC.find(n=>n.k==='chess');if(!n)return;const tx=n.x+2,ty=n.y,x=tx*TV,z=ty*TV,gy=groundV(Math.floor(x),Math.floor(z))+1,g=new T.Group();g.position.set(x*VS,gy*VS,z*VS);
  const B=(w,h,d,c,px,py,pz)=>{const m=new T.Mesh(boxG(w,h,d),M(c));m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m};
  B(1.1,.08,1.1,0xa87850,0,.62,0);for(const[a,b]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])B(.08,.6,.08,0x7a4a20,a,.3,b);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)B(.12,.01,.12,0x6a4424,-.42+i*.12,.665,-.42+j*.12);else B(.12,.01,.12,0xf0dcb0,-.42+i*.12,.665,-.42+j*.12);
  for(let i=0;i<8;i++)for(const[j,c]of[[0,0x484058],[1,0x484058],[6,0xf4f0e8],[7,0xf4f0e8]])B(.06,j===0||j===7?.12:.08,.06,c,-.42+i*.12,.7+(j===0||j===7?.02:0),-.42+j*.12);
  scene.add(g);addStation('chess',tx,ty,'Chess table · Grandmaster Orla')})();
if(window.SQ3D_TEST)window.__sqch={CE,CLV,startChess,endChess,get CG(){return CG},chS,doMove,aiMove,checkEnd};

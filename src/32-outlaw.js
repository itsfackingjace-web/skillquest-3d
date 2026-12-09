/* ===== 32 Outlaw Country: Mira's quest line through No Man's Land (2D section 251) =====
   A village quest line (key `nomans`) handed out by Mira at Dusthaven's Oasis Rest. Progress types, as in 2D:
     nmlm       reach a No Man's Land landmark not yet reached for this quest (S.side.nomans.seen; Coyote Springs doesn't count)
     kill       bandits beaten on No Man's Land
     nmmine     Mining XP gained on No Man's Land (each paying swing counts one)
     nmdeliver  reach Dustwater with Mira's satchel (given when you accept; falling loses it; Mira gives another)
     nmpvp      players beaten on No Man's Land: there are no other players until the multiplayer move, so Mira lets you
                set this one aside (no reward) and go on to the next
     islandboss Black Jack, the Outlaw King (28's ibReward) */
VTOWN.nomans='Outlaw Country';
VSIDE.nomans=[
 {n:'Scout the Badlands',d:'Reach three places in No Man\'s Land: Deadman\'s Gulch, Boot Hill, Dustwater, Rattlesnake Mesa or the Old Silver Mine.',type:'nmlm',item:'any',amt:3,r:{g:400,xp:[0,900]},giver:'mira',
  start:'There\'s a desert across the sea with no law at all. Everyone fights everyone out there. Go have a look around, if you\'ve got the nerve.',finish:'You came back! Most don\'t, the first time.',note:'PvP is always on in No Man\'s Land: other players can attack you there.'},
 {n:'Bandit Bounty',d:'Defeat 12 bandits in No Man\'s Land.',type:'kill',item:'bandit',amt:12,r:{g:700,xp:[0,1400]},giver:'mira',
  start:'The bandits out there rob every caravan that leaves Dustwater. Twelve of them. That\'s the bounty.',finish:'Twelve! The caravans will be singing your name.'},
 {n:'Dead Man\'s Delivery',d:'Carry Mira\'s satchel to Dustwater, the ghost town in No Man\'s Land, then come back to her. If you fall, you lose it.',type:'nmdeliver',item:'sat',amt:1,r:{g:1000,xp:[DEF,1600]},giver:'mira',
  start:'This satchel has to reach the old saloon in Dustwater. Don\'t open it, and don\'t let anyone take it off your body.',finish:'Delivered and back in one piece. I knew I could count on you.'},
 {n:'Silver Fever',d:'Mine 30 rocks or ores in No Man\'s Land.',type:'nmmine',item:'any',amt:30,r:{g:1100,xp:[MIN,2600]},giver:'mira',req:[MIN,25],
  start:'Folk say the hills out there are still full of silver. Prove it: dig, and watch your back while you do.',finish:'Your hands are raw, but your pockets are full. Fair trade.'},
 {n:'Blood on the Sand',d:'Defeat 2 players in No Man\'s Land.',type:'nmpvp',item:'any',amt:2,r:{g:2500,xp:[0,3500]},giver:'mira',req:[0,30],
  start:'Out there, the only law is who\'s still standing. Show them it\'s you. Twice.',finish:'Remind me never to get on your bad side.',note:'Any fight against another player on No Man\'s Land counts, duels too.'},
 {n:'The Outlaw King',d:'Defeat Black Jack, the Outlaw King, in the Old Silver Mine.',type:'islandboss',item:'nomans',amt:1,r:{g:3500,xp:[0,4500]},giver:'mira',
  start:'Black Jack runs every bandit on that island from the Old Silver Mine. End him, and the desert is ours.',finish:'The Outlaw King is gone. Dusthaven will never forget you.',note:'Attack 40 recommended. Bring friends, and watch out for other players.'}];
SIDEKEYS.push('nomans');
/* the satchel */
IT.nmsatchel={n:'Mira\'s satchel',d:'A heavy leather satchel for the old saloon in Dustwater (No Man\'s Land). Don\'t open it.',v:0};
{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a*2,b*2,w*2,h*2)};
 R(3,5,10,9,'#181018');R(4,6,8,7,'#8a5a30');R(4,6,8,2,'#a8743c');R(5,3,6,3,'#181018');R(6,4,4,1,'#6a4224');R(7,8,2,2,'#e0b030');ICON.nmsatchel=c.toDataURL()}
const NMT='nomans',inNML=()=>{const m=curReg();return!!(m&&m.id===NMT&&!dead)};
const nmCur=()=>{const s=vState(NMT);return s.on?vQuest(NMT):null};
function nmBump(type){const q=nmCur(),s=vState(NMT);if(!q||q.type!==type)return;s.prog=Math.min(q.amt,s.prog+1);
  if(s.prog>=q.amt){toast(q.n+': done! Go back to Mira in Dusthaven.','#f0c040');sfx('lvl')}else floatText(q.n+' '+s.prog+'/'+q.amt,'#f0c040');save()}
/* sideEvent: the nomans line only counts bandits beaten on No Man's Land, and its island boss */
{const _se=sideEvent;sideEvent=function(type,what){const s=vState(NMT),keep=s.on;if(type==='kill'&&!inNML())s.on=false;const r=_se.apply(this,arguments);s.on=keep;
  if(type==='islandboss'&&what===NMT)nmBump('islandboss');return r}}
/* accepting hands over the satchel; handing in takes it back */
{const _a=vAccept;vAccept=function(t){const r=_a.apply(this,arguments);if(t===NMT&&vState(t).on){const s=vState(t);s.seen=[];if(vQuest(t).type==='nmdeliver'&&!cnt('nmsatchel')){give('nmsatchel');say('Mira hands you a heavy leather satchel.')}}return r}}
{const _t=vTurnIn;vTurnIn=function(t){const i=vState(t).i,r=_t.apply(this,arguments);if(t===NMT&&vState(t).i>i){const q=VSIDE[t][i];delete vState(t).seen;if(cnt('nmsatchel'))take('nmsatchel',cnt('nmsatchel'));if(q&&q.finish)say('Mira: "'+q.finish+'"')}return r}}
/* a lost satchel: Mira gives you another when you talk to her; the PvP quest can be set aside while there's nobody to fight */
{const _f=folkHTML;folkHTML=function(n){const id=n.id||n.k;if(id==='mira'){const q=nmCur(),s=vState(NMT);
    if(q&&q.type==='nmdeliver'&&s.prog<1&&!cnt('nmsatchel')){give('nmsatchel');n.line='You lost it? Here, take another. Be more careful this time.'}}
  let h=_f.apply(this,arguments);
  if(id==='mira'){const q=vQuest(NMT);if(q&&q.type==='nmpvp')h+='<div class="row"><span class="grow dim">There are no other players in this world yet, so nobody to fight. Mira will let you skip this one (no reward) and give you the next.</span><button class="sb" data-a="nmskip">Skip</button></div>'}
  return h}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="nmskip"]');if(!b||pnOpen!=='folk')return;const s=vState(NMT),q=vQuest(NMT);if(!q||q.type!=='nmpvp')return;
  s.i++;s.on=false;s.prog=0;delete s.seen;toast('Mira: "Another time, then."','#c8a060');save();renderPanel()});
/* Mining XP gained on No Man's Land */
{const _x=addXp;addXp=function(i,x){const r=_x.apply(this,arguments);if(i===MIN&&x>0&&inNML())nmBump('nmmine');return r}}
/* landmarks reached, and the delivery */
let nmT=0;
function outlawTick(dt){if((nmT-=dt)>0)return;nmT=.5;const q=nmCur();if(!q||!inNML())return;const m=curReg(),{tx,ty}=tilePos(),s=vState(NMT);
  for(const l of m.R.lms||[]){if(Math.hypot(tx-(m.otx+l.x+.5),ty-(l.y+.5))>3.5)continue;
    if(q.type==='nmlm'&&l.id!=='oasis'){s.seen=s.seen||[];if(!s.seen.includes(l.id)){s.seen.push(l.id);toast('Reached '+l.name,'#e0b070');nmBump('nmlm')}}
    if(q.type==='nmdeliver'&&l.id==='dustwater'&&cnt('nmsatchel')&&s.prog<1){take('nmsatchel',cnt('nmsatchel'));say('You leave the satchel on the saloon\'s bar. Back to Mira!');nmBump('nmdeliver')}}}
/* falling loses the satchel */
{const _r=respawn;respawn=function(){const had=cnt('nmsatchel');const r=_r.apply(this,arguments);if(had){take('nmsatchel',had);toast('You lost Mira\'s satchel. She\'ll give you another.','#e08060')}return r}}
/* Black Jack */
{const _ib=ibReward;ibReward=function(){const id=IBS.b&&IBS.b.ib;const r=_ib.apply(this,arguments);if(id)sideEvent('islandboss',id);return r}}

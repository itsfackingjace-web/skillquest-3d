/* 69. The world map's markers (2D's big map; the 3D audit, 8 Dec): your home (a little house, "Your house" or "Your castle"), and while a
   world boss is out, its lair (a red ring) and the boss itself (its icon where it's roaming round the lair). Other players come with multiplayer. */
function mmHouse(g,x,y,castle){g.save();g.translate(Math.round(x),Math.round(y));g.fillStyle='#000a';g.fillRect(-7,-6,15,14);
  if(castle){g.fillStyle='#c8c0b0';g.fillRect(-7,-4,14,11);for(const cx of[-7,-2,3])g.fillRect(cx,-7,4,3);g.fillStyle='#5a4030';g.fillRect(-2,2,4,5)}
  else{g.fillStyle='#e8d8b0';g.fillRect(-6,-1,12,8);g.fillStyle='#b8402a';g.beginPath();g.moveTo(-8,0);g.lineTo(0,-8);g.lineTo(8,0);g.closePath();g.fill();g.fillStyle='#5a4030';g.fillRect(-2,2,4,5)}
  g.restore()}
{const _bm=drawBigMap;drawBigMap=function(){_bm.apply(this,arguments);try{const c=$('#bigmap');if(!c)return;const g=c.getContext('2d'),{tx}=tilePos(),m=mapAt(Math.floor(tx))||WMAPS[0],s=440/Math.max(m.W,m.H);
  g.font='bold 12px "Pixelify Sans",monospace';g.textAlign='center';const lab=(t,x,y,col)=>{g.fillStyle='#0008';g.fillText(t,x+1,y+1);g.fillStyle=col||'#fff';g.fillText(t,x,y)};
  const h=S.home;if(h&&mapAt(Math.floor(h.tx))===m){const x=(h.tx-m.otx+.5)*s,y=(h.tz+.5)*s;mmHouse(g,x,y,h.castle);lab(h.castle?'Your castle':'Your house',x,y-11,'#fff4c0')}
  const B=WB.b;if(B&&wbHp(B)>0&&wbMap(B)===m){const L=wbLair(B);if(L){const lx=L.x/16*s,ly=L.y/16*s,t=performance.now()/1000;
    g.strokeStyle='#ff3030';g.lineWidth=2;g.beginPath();g.arc(lx,ly,10+Math.sin(t*4)*2,0,7);g.stroke();g.lineWidth=1;
    const p=wbPos(B,L,wbNow()),bx=p.x/16*s,by=p.y/16*s;g.fillStyle='#000a';g.beginPath();g.arc(bx,by,8,0,7);g.fill();g.font='13px sans-serif';g.fillText(B.T.ic||'💀',bx,by+5);
    g.font='bold 12px "Pixelify Sans",monospace';lab(B.T.n,lx,ly-15,'#ffb0a0');lab('Lair',lx,ly+24,'#ffb0a0')}}}catch(e){if(!drawBigMap.e){drawBigMap.e=1;console.warn('map marks',e)}}}}

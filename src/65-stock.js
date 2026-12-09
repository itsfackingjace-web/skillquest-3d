/* 65. Shops keep a daily stock (2D 106; the 3D audit, 8 Dec). It's one of 2D's economy rules: nobody can buy their way up a skill.
   Every shop item has a limited stock each game day, shared across every shop (it's yours, not the shop's): raw materials (ores, bars,
   logs, raw fish, gems, hides...) 8 a day, tools and gear 2, bait 200, everything else 20. It all restocks each morning. Each item shows
   what's left. A pack bigger than what's left (10 bait, 3 seeds) sells what's left, for that share of the price.
   Saved as S.stk = {d: game day, n: {item: bought today}}. */
const STK_RAW=new Set(['wood','stone','iron','gold','mith','adam','coal','meat','pelt','bone','hide','flax','clay','ruby','sapphire','emerald','diamond','heartwood',
 'shrimp','trout','salmon','swordfish','rainbow','pike','gcarp','eeel','lsnap','icod','gchar','vray','cangl','moonfin','abyssal','koi','ember','eeel']);
const stkMax=k=>k==='bait'?200:STK_RAW.has(k)||/bar$|log$|ore$/.test(k)?8:(IT[k]&&IT[k].eq)||/^(eq_)?(axe|pick|rod|hoe|can|bow|sword|wand)/.test(k)?2:20;
const stkDay=()=>Math.floor(S.time/DAYLEN);
function stkCur(){if(!S.stk||S.stk.d!==stkDay())S.stk={d:stkDay(),n:{}};return S.stk}
const stkLeft=k=>Math.max(0,stkMax(k)-(stkCur().n[k]|0));
/* a shop purchase: q, the price for the pack, the pack size. Returns false if nothing could be bought. */
function stkBuy(q,price,pack){const L=stkLeft(q);if(L<=0){say('Sold out of '+nm(q).toLowerCase()+' today. More arrive in the morning.');sfx('swing');return false}
 let n=pack,p=price;if(pack>L){n=L;p=Math.max(1,Math.ceil(price*L/pack))}if(S.gold<p){say('Not enough gold.');return false}
 S.gold-=p;give(q,n);stkCur().n[q]=(stkCur().n[q]|0)+n;sfx('buy');say(n<pack?'Only '+n+' '+nm(q).toLowerCase()+' were left today: you got them for '+p+' gold. More arrive in the morning.':'Bought '+nm(q)+(n>1?' ×'+n:'')+'.');return true}
/* what's left, on each shop row */
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='shop'&&pnArg&&SHOPS[pnArg.k]){const L=SHOPS[pnArg.k].sell;for(const b of document.querySelectorAll('#pbody [data-a^="by"]')){const it=L[+b.dataset.a.slice(2)];if(!it)continue;const q=it[0];
   if(typeof cosOwned==='function'&&cosOwned(q))continue;const l=stkLeft(q),m=stkMax(q),row=b.closest('.row'),g=row&&row.querySelector('.grow');if(!g)continue;const s=document.createElement('small');
   s.textContent=l?l+' / '+m+' left today':'Sold out · restocks in the morning';s.style.cssText='font-weight:700;color:'+(l?l<=m/4?'#c06010':'#3a7a3a':'#c03030');g.appendChild(s);if(!l){b.disabled=true;row.style.opacity=.6}}}}catch(e){}return r}}
if(window.SQ3D_TEST)window.__sqstk={stkLeft,stkMax,stkCur,stkBuy,SHOPS};

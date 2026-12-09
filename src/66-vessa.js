/* 66. Vessa buys your brewed potions (2D 096): 1.5 times the potion's usual value, always under her own price. */
const potBuy=k=>{const it=POTAF.find(q=>q[0]===k),v=(IT[k]&&IT[k].v)|0;return Math.max(1,Math.min(Math.floor(v*1.5),it?it[1]-1:1e9))};
SHOPS.vessa.sell=SHOPS.vessa.sell.filter(r=>IT[r[0]]);
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);try{if(pnOpen==='shop'&&pnArg&&pnArg.k==='vessa'){let h='<h4 style="margin-top:12px">Sell your potions</h4><p class="dim">Vessa pays 1.5 times the usual price for potions.</p>';let any=0;
   for(const[k]of POTAF){const c=cnt(k);if(!c)continue;any=1;h+='<div class="row"><img class="ic" src="'+icon(k)+'"><div class="grow"><b>'+esc(nm(k))+' ×'+c+'</b><small>'+potBuy(k)+' gold each</small></div><button class="sb" data-vessa1="'+k+'">Sell 1</button><button class="sb" data-vessa="'+k+'">All · +'+(c*potBuy(k)).toLocaleString()+'g</button></div>'}
   if(!any)h+='<p class="dim">No potions to sell. Brew some at a cauldron (Brewing).</p>';$('#pbody').insertAdjacentHTML('beforeend',h)}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vessa],[data-vessa1]');if(!b)return;e.stopPropagation();const k=b.dataset.vessa||b.dataset.vessa1,c=b.dataset.vessa1?Math.min(1,cnt(k)):cnt(k);if(!c)return;const v=c*potBuy(k);take(k,c);S.gold+=v;say('Sold for '+v.toLocaleString()+' gold.');sfx('buy');try{save()}catch(e2){}renderPanel()},true);
if(window.SQ3D_TEST)window.__sqvessa={potBuy};

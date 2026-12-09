/* 72. Accounts and cloud saves (2D section 061's rules, in 3D's own area of the same Firebase project, skillquest-913e2).
   Only on the hosted copy (GitHub Pages, later skillquestmmo.com), never inside the Claude artifact, which keeps its save on the device.
   - Sign in with Google on the start screen (a popup; a redirect where popups are blocked, as 2D). Play offline is still there.
   - One save per account: s3/saves/<uid> {json, savedAt, sid}. The account's save is THE save; this device keeps a copy (sq3d_save).
     First sign-in with no account save brings this device's character to the account (unless it belongs to another account).
     A device's copy that's newer than the account's (played offline on this account) wins, as in 2D (newest save wins).
   - One device at a time (2D's strict mode): the newest session claims s3/sess/<uid> {id, t}; one that loses it stops saving and
     shows PLAY HERE. The database refuses saves whose sid isn't the current session's.
   - Backups: s3/bak/<uid>/<time_tag> {json, at, tag}: once a day, and before any save is replaced; the newest 8 are kept.
     Menu > Account lists them with Restore.
   - Saves go up every 30 s while you play (when something changed), and at once when the page is hidden or closed.
   2D's paths (saves/, sess/, bak/...) are never read or written here. */
const CL={on:/^https?:$/.test(location.protocol)&&!(window.claude&&window.claude.use),FB:null,user:null,ready:false,sid:Math.random().toString(36).slice(2,10)+Date.now().toString(36),
  lost:false,dirty:false,lastUp:0,err:'',busy:false,known:false};
const CLFBV='10.12.2',CLFBC={apiKey:"AIzaSyDqKBIszPeg7y-cto-YRDzgPUfENSVXPjk",authDomain:"skillquest-913e2.firebaseapp.com",databaseURL:"https://skillquest-913e2-default-rtdb.firebaseio.com",
  projectId:"skillquest-913e2",storageBucket:"skillquest-913e2.firebasestorage.app",messagingSenderId:"711983472658",appId:"1:711983472658:web:43c695d15a29386c1ef8cb"};
const clP=(k,uid)=>'s3/'+k+'/'+uid;
const clHas=s=>!!(s&&s.name&&Array.isArray(s.xp));
const clXp=s=>clHas(s)?s.xp.reduce((a,b)=>a+(+b||0),0):0;
function clErr(e){CL.known=true;console.warn('[cloud]',e);const c=String((e&&(e.code||e.message))||e||'');CL.err=/permission/i.test(c)?'The server refused that: the database rules for 3D (s3) aren\'t in place yet.':'Online: '+c.replace(/^auth\//,'').slice(0,80);
  try{say(CL.err)}catch(x){}clStatus()}
/* ---------- the start screen ---------- */
function clStatus(){const el=$('#clBox');if(!el)return;let h='';
  if(!CL.FB&&!CL.err)h='<span class="dim">Connecting…</span>';
  else if(CL.user)h='Signed in as <b>'+esc(CL.user.displayName||CL.user.email||'you')+'</b>'+(CL.ready?'':' · loading your save…')+' <button class="btn" data-cl="out" style="padding:2px 8px;font-size:12px">Sign out</button>';
  else h='<button class="btn primary" data-cl="in" style="width:100%;min-height:48px;font-size:17px">Sign in with Google</button><p style="font-size:12px;margin:4px 0 0">Saves your character to your account, on every device.</p>';
  if(CL.err)h+='<p style="font-size:12px;color:#a02020;margin:4px 0 0">'+esc(CL.err)+'</p>';el.innerHTML=h;
  const gate=!CL.err&&(!CL.known||(CL.user&&!CL.ready));for(const id of['#cont','#go'])try{$(id).disabled=!!gate}catch(e){}
  const note=$('#start .card > p:last-of-type');if(note)note.textContent=CL.user?'Your progress saves to your Google account.':'Signed out: progress saves on this device only.'}
if(CL.on){const st=$('#status');if(st){const d=document.createElement('div');d.id='clBox';d.style.cssText='margin:10px 0 6px';$('#start .card').insertBefore(d,$('#cont'))}clStatus()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cl]');if(!b)return;e.stopPropagation();const a=b.dataset.cl;
  if(a==='in')clSignIn();else if(a==='out')clSignOut();else if(a==='here')clPlayHere();else if(a.startsWith('rs_'))clRestore(a.slice(3))},true);
/* ---------- Firebase ---------- */
async function clLoad(){const b='https://www.gstatic.com/firebasejs/'+CLFBV+'/';
  const[app,auth,db]=window.__SQFB_FAKE?window.__SQFB_FAKE:await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-database.js')]);
  const a=app.initializeApp(CLFBC);CL.FB={auth,db,A:auth.getAuth(a),D:db.getDatabase(a)};clStatus();
  try{await auth.getRedirectResult(CL.FB.A)}catch(e){clErr(e)}
  auth.onAuthStateChanged(CL.FB.A,u=>{CL.known=true;CL.user=u||null;CL.ready=false;clStatus();if(u)clStart(u).catch(clErr)})}
function clSignIn(){if(!CL.FB){say('Still connecting to the server... try again in a moment.');return}const A=CL.FB.auth,p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  A.signInWithPopup(CL.FB.A,p).catch(e=>{const c=e&&e.code||'';if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment')A.signInWithRedirect(CL.FB.A,p).catch(clErr);else if(c!=='auth/popup-closed-by-user'&&c!=='auth/cancelled-popup-request')clErr(e)})}
async function clSignOut(){try{if(CL.user&&!CL.lost&&started)await clUpload(true)}catch(e){}try{await CL.FB.auth.signOut(CL.FB.A)}catch(e){clErr(e)}CL.user=null;CL.ready=false;clStatus();try{closePanel()}catch(e){}}
const clRef=k=>CL.FB.db.ref(CL.FB.D,k);
async function clBackup(tag,s){if(!CL.user||!clHas(s))return;const d=CL.FB.db,base=clP('bak',CL.user.uid),t=String(tag).slice(0,12);
  try{await d.set(clRef(base+'/'+Date.now()+'_'+t),{json:JSON.stringify(s),at:Date.now(),tag:t});const q=await d.get(clRef(base));if(q.exists()){const ks=Object.keys(q.val()).sort();while(ks.length>8)await d.remove(clRef(base+'/'+ks.shift()))}}catch(e){clErr(e)}}
/* after sign-in: claim the account for this session, then pick the save */
async function clStart(u){const d=CL.FB.db,uid=u.uid;
  await d.set(clRef(clP('sess',uid)),{id:CL.sid,t:Date.now()});CL.lost=false;
  d.onValue(clRef(clP('sess',uid)),s=>{const v=s.val();if(v&&v.id&&v.id!==CL.sid&&CL.user&&CL.user.uid===uid&&!CL.lost)clLost()});
  const snap=await d.get(clRef(clP('saves',uid)));let A=null;if(snap.exists()){try{A=JSON.parse(snap.val().json)}catch(e){A=null}}
  const L=store.get('save',null),Lacct=store.get('acct',null),Lmine=clHas(L)&&(!Lacct||Lacct===uid);
  let pick='account';
  if(!clHas(A))pick=Lmine?'device':'none';
  else if(clHas(L)&&Lacct===uid&&(+L.savedAt||0)>(+A.savedAt||0))pick='device';
  /* a character on this device that no account owns yet is backed up before the account's save replaces it (never another account's) */
  if(pick==='account'&&clHas(L)&&!Lacct&&L.savedAt!==A.savedAt)await clBackup('device',L);
  if(pick==='device'&&clHas(A))await clBackup('replaced',A);
  store.set('acct',uid);
  if(pick==='device'){CL.ready=true;CL.dirty=true;clStatus();await clUpload(true);if(!clHas(A))toast('This device\'s character ('+(L.name||'your hero')+') is now saved to your account.','#5DA84A');return}
  if(pick==='none'){if(clHas(L)&&Lacct&&Lacct!==uid){store.set('save',null);location.reload();return}/* another account's character stays theirs: start fresh */
    CL.ready=true;clStatus();return}
  /* the account's save: if it isn't the one loaded, put it on the device and reload */
  if(S.savedAt!==A.savedAt){store.set('save',A);location.reload();return}
  CL.ready=true;clStatus()}
/* uploading */
async function clUpload(force){if(!CL.user||!CL.ready||CL.lost||CL.busy)return;if(!force&&!CL.dirty)return;if(!clHas(S))return;CL.busy=true;
  try{const s=JSON.parse(JSON.stringify(S)),day=new Date().toISOString().slice(0,10);
    await CL.FB.db.set(clRef(clP('saves',CL.user.uid)),{json:JSON.stringify(s),savedAt:+s.savedAt||Date.now(),sid:CL.sid});CL.dirty=false;CL.lastUp=Date.now();CL.err='';
    const bk='bakday_'+CL.user.uid;if(store.get(bk,'')!==day){store.set(bk,day);await clBackup('daily',s)}}
  catch(e){const c=String(e&&(e.code||e.message)||'');if(/permission/i.test(c)){try{const q=await CL.FB.db.get(clRef(clP('sess',CL.user.uid)));const v=q.val();if(v&&v.id!==CL.sid){clLost();return}}catch(x){}}clErr(e)}
  finally{CL.busy=false}}
{const _sv=save;save=function(){S.savedAt=Date.now();const r=_sv.apply(this,arguments);CL.dirty=true;if(CL.user&&CL.ready&&!CL.lost&&Date.now()-CL.lastUp>30000)clUpload();return r}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&started){try{save()}catch(e){}clUpload(true)}});
window.addEventListener('pagehide',()=>{if(started){try{save()}catch(e){}clUpload(true)}});
/* another device took over */
function clLost(){CL.lost=true;let o=$('#clLost');if(!o){o=document.createElement('div');o.id='clLost';o.className='overlay';o.style.zIndex=80;document.body.appendChild(o)}
  o.innerHTML='<div class="card parch" style="max-width:380px;text-align:center"><h2>Playing somewhere else</h2><p>Your account was opened on another device or tab, so this one has stopped saving. Your progress up to that moment is safe.</p><button class="btn primary" data-cl="here" style="width:100%;min-height:48px">PLAY HERE</button></div>';o.classList.remove('hidden');o.style.display='flex'}
async function clPlayHere(){if(!CL.user)return;try{await CL.FB.db.set(clRef(clP('sess',CL.user.uid)),{id:CL.sid,t:Date.now()})}catch(e){clErr(e);return}const q=await CL.FB.db.get(clRef(clP('saves',CL.user.uid)));if(q.exists())store.set('save',JSON.parse(q.val().json));location.reload()}
/* ---------- Menu > Account ---------- */
async function clAccountHTML(){if(!CL.on)return'<p>This copy of the game saves on this device. Accounts and cloud saves are on the hosted game.</p>';
  if(!CL.user)return'<p>You\'re not signed in, so your progress saves on this device only.</p><button class="btn primary" data-cl="in" style="width:100%">Sign in with Google</button>';
  let h='<p>Signed in as <b>'+esc(CL.user.displayName||'')+'</b> ('+esc(CL.user.email||'')+').</p><p class="dim">'+(CL.lost?'Playing on another device.':CL.lastUp?'Last saved to your account '+Math.max(0,Math.round((Date.now()-CL.lastUp)/1000))+' s ago.':'Saving to your account.')+'</p>';
  try{const q=await CL.FB.db.get(clRef(clP('bak',CL.user.uid)));const v=q.exists()?q.val():{},ks=Object.keys(v).sort().reverse();
    h+='<h4>Backups</h4>'+(ks.length?ks.map(k=>{let s=null;try{s=JSON.parse(v[k].json)}catch(e){}const T=v[k].tag==='daily'?'Daily':v[k].tag==='device'?'This device, before signing in':v[k].tag==='replaced'?'Before being replaced':v[k].tag==='restore'?'Before a restore':v[k].tag;
      return'<div class="row"><div class="grow"><b>'+esc(T)+'</b><small>'+esc(s?s.name:'?')+' · '+new Date(+v[k].at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+(s?' · '+clXp(s).toLocaleString()+' XP':'')+'</small></div><button class="sb" data-cl="rs_'+esc(k)+'">Restore</button></div>'}).join(''):'<p class="dim">None yet. One is made each day, and before a save is replaced.</p>')}catch(e){h+='<p class="dim">Backups couldn\'t be loaded.</p>'}
  return h+'<button class="btn" data-cl="out" style="width:100%;margin-top:12px">Sign out</button>'}
async function clRestore(k){if(!CL.user)return;if(!confirm('Restore this backup? Your current character is backed up first, then replaced.'))return;
  try{const q=await CL.FB.db.get(clRef(clP('bak',CL.user.uid)+'/'+k));if(!q.exists())return;const s=JSON.parse(q.val().json);try{save()}catch(e){}await clBackup('restore',JSON.parse(JSON.stringify(S)));
    s.savedAt=Date.now();await CL.FB.db.set(clRef(clP('saves',CL.user.uid)),{json:JSON.stringify(s),savedAt:s.savedAt,sid:CL.sid});store.set('save',s);location.reload()}catch(e){clErr(e)}}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='account'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Account';$('#pbody').innerHTML='<p class="dim">Loading…</p>';clAccountHTML().then(h=>{if(pnOpen==='account')$('#pbody').innerHTML=h});return}return _rp.apply(this,arguments)}}
setInterval(()=>{if(started&&CL.user&&CL.ready&&!CL.lost&&CL.dirty&&Date.now()-CL.lastUp>30000)clUpload()},5000);
if(CL.on)clLoad().catch(clErr);
if(window.SQ3D_TEST)window.__sqcl={CL,clStart,clUpload,clLoad,clLost};

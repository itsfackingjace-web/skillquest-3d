/* 52. Sword sound. The voice shouts are switched off (Jace, 8 Dec: "get rid of the player's voice entirely"); only the whoosh plays.
   The shout code below is kept but never called. Originally (7 Dec): a little Zelda-style shout on sword swings ("hyah!", "hup!", "hah!", "hyuh!"),
   synthesized: a youthful voice (about 500 Hz) through three vowel formants, a breathy "h" before it, and a limiter so
   it never clips. Plus a sharper blade whoosh. Every sword swing gets the whoosh, hit or miss; about two in three
   also get a shout, never the same one twice in a row. Follows the sound-effects switch. */
const VOX=[
 {/* hyah */ f0:[520,600,440],d:.26,F:[[300,850],[2300,1400],[3000,2700]],h:.045,g:1.35},
 {/* hup  */ f0:[560,540,500],d:.13,F:[[420,480],[1300,1000],[2600,2500]],h:.035,cut:1,g:.78},
 {/* hah  */ f0:[500,560,420],d:.22,F:[[780,850],[1300,1400],[2600,2700]],h:.06,g:2.4},
 {/* hyuh */ f0:[540,620,470],d:.18,F:[[300,650],[2200,1250],[2900,2600]],h:.04,g:3}];
let VOXLAST=-1;
function voxPlay(ctx,dest,t,V,pm){const out=ctx.createGain();out.gain.value=.5*(V.g||1);const lim=ctx.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.08;out.connect(lim);lim.connect(dest);
 /* the breathy h */{const n=ctx.sampleRate*V.h|0,b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);for(let k=0;k<n;k++)a[k]=(Math.random()*2-1)*Math.sin(Math.PI*k/n);
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=2000;f.Q.value=1;g.gain.value=.18;s.connect(f);f.connect(g);g.connect(out);s.start(t)}
 const t1=t+V.h*.7,o=ctx.createOscillator(),env=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;lp.Q.value=.5;
 o.type='sawtooth';o.frequency.setValueAtTime(V.f0[0]*pm,t1);o.frequency.linearRampToValueAtTime(V.f0[1]*pm,t1+V.d*.3);o.frequency.exponentialRampToValueAtTime(V.f0[2]*pm,t1+V.d);
 /* a little vibrato keeps it from sounding like a buzzer */const vb=ctx.createOscillator(),vg=ctx.createGain();vb.frequency.value=7;vg.gain.value=6;vb.connect(vg);vg.connect(o.frequency);
 o.connect(env);const GN=[1,.45,.18],Q=[6,9,11];
 V.F.forEach((fr,i)=>{const F=ctx.createBiquadFilter(),g=ctx.createGain();F.type='bandpass';F.Q.value=Q[i];F.frequency.setValueAtTime(fr[0],t1);F.frequency.exponentialRampToValueAtTime(fr[1],t1+Math.min(.07,V.d*.4));g.gain.value=GN[i]*2.2;env.connect(F);F.connect(g);g.connect(lp)});
 lp.connect(out);
 env.gain.setValueAtTime(0,t1);env.gain.linearRampToValueAtTime(.55,t1+.02);if(V.cut){env.gain.setValueAtTime(.55,t1+V.d*.8);env.gain.linearRampToValueAtTime(0,t1+V.d)}else env.gain.exponentialRampToValueAtTime(.001,t1+V.d);
 o.start(t1);vb.start(t1);o.stop(t1+V.d+.03);vb.stop(t1+V.d+.03)}
/* recorded clips: if voice/voice.json (a list like ["sword-1.mp3", ...]) is published beside the page, those clips
   play instead of the synthesized shouts, picked at random with a slight change of speed so repeats don't sound identical */
const VOXC={st:0,bufs:[],last:-1};
function voxLoad(){if(VOXC.st||!AC)return;VOXC.st=1;fetch('voice/voice.json').then(r=>r.ok?r.json():[]).then(L=>Promise.all((Array.isArray(L)?L:[]).map(f=>fetch('voice/'+f).then(r=>r.arrayBuffer()).then(a=>AC.decodeAudioData(a)).catch(()=>null))))
 .then(B=>{VOXC.bufs=(B||[]).filter(Boolean);VOXC.st=2}).catch(()=>{VOXC.st=2})}
function voxClip(){if(!VOXC.bufs.length)return false;let i;do i=Math.floor(Math.random()*VOXC.bufs.length);while(i===VOXC.last&&VOXC.bufs.length>1);VOXC.last=i;
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=VOXC.bufs[i];s.playbackRate.value=.96+Math.random()*.08;g.gain.value=.8;s.connect(g);g.connect(AC.destination);s.start();return true}
function voxShout(){if(!AC||!sfxOn)return;voxLoad();if(voxClip())return;let i;do i=Math.floor(Math.random()*VOX.length);while(i===VOXLAST&&VOX.length>1);VOXLAST=i;voxPlay(AC,AC.destination,AC.currentTime+.01,VOX[i],.94+Math.random()*.12)}
function swordWhoosh(){if(!AC||!sfxOn)return;const t=AC.currentTime,d=.16,n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let k=0;k<n;k++)a[k]=Math.random()*2-1;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(3200,t+d*.6);f.frequency.exponentialRampToValueAtTime(1500,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+d*.45);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t)}
/* a sword swing: a hit on a monster (tool 'sword'), or a swing at nothing (doHit's swing(.45, null)) with a sword in hand */
const voxSword=()=>{try{const e=S.eq.main&&IT[S.eq.main]&&IT[S.eq.main].eq;return !!e&&e.kind==='sword'&&baseOf(S.eq.main)!=='eq_sledge'}catch(e){return false}};
/* heavier tools get a lower, slower whoosh as they swing */
function toolWhoosh(heavy){if(!AC||!sfxOn)return;const t=AC.currentTime,d=heavy?.24:.18,n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let k=0;k<n;k++)a[k]=Math.random()*2-1;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.6;const f0=heavy?320:450,f1=heavy?1300:1900;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.55);f.frequency.exponentialRampToValueAtTime(f0*1.5,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(heavy?.16:.1,t+d*.5);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t)}
{const _sw=swing;swing=function(dur,tool){const r=_sw.apply(this,arguments);if(tool==='sword'||(tool==null&&dur===.45&&voxSword())){try{swordWhoosh()}catch(e){}}else if(tool==='axe'||tool==='pick'||tool==='sledge'){try{toolWhoosh(tool!=='axe')}catch(e){}}return r}}
if(window.SQ3D_TEST)window.__sqvox={VOXC,voxShout,swordWhoosh,voxPlay,VOX,voxSword};

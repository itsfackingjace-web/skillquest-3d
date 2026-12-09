/* 62. Weather (2D 021, 093, 206; the 3D audit, 8 Dec).
   2D's rules: the weather can change every 2.5 minutes of game time, and a stretch is a rain shower when hsh(stretch, 77) % 100 < 26
   (never the first two). Where you are decides what you get (2D's biomeHere): mostly snow around you (10 of the 30 tiles sampled) is
   snowy country, where it snows lightly all the time and properly when it would rain; mostly sand is desert, with heat haze by day and no
   rain; anywhere else it rains. Islands: Ashfall is desert (ash haze), Ironcrest snows on its snow and high ground, the others rain.
   Rain waters your crops (every planted crop, yards too, for at least 90 seconds), and you're told once. Gulls circle Saltmere by day.
   Rain hisses softly; indoors and in dungeons there's no weather. */
const WSEG=150;const whsh=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(h^(h>>>16))>>>0};
const rainingNow=()=>{const seg=Math.floor(S.time/WSEG);return seg>1&&whsh(seg,77)%100<26};
let RAINV=0,SNOWV=0,HAZEV=0,WXT=0,rainTip=false,rainWas=false;
function biomeHere(){if(S.dun||(typeof curRoom!=='undefined'&&curRoom&&!(HIN&&HIN.F&&HIN.F.yard)))return'in';const m=curMap();if(m&&m.id==='ashfall')return'desert';
 const{tx,ty}=tilePos(),x=Math.floor(tx),y=Math.floor(ty);let s=0,d=0;for(let dy=-4;dy<=4;dy+=2)for(let dx=-5;dx<=5;dx+=2){const t=tAt(x+dx,y+dy);if(t===4||t===12)s++;else if(t===5&&!(m&&m.id==='ironcrest'))d++}
 return s>=10?'snow':d>=10?'desert':'grass'}
/* ---- rain and snow: streaks and flakes in a box around the camera ---- */
const RN=1400,SN=900,WBOX=[34,22,34];
const rainGeo=new T.BufferGeometry(),rainPos=new Float32Array(RN*6);rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rainMesh=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc8dcff,transparent:true,opacity:0,depthWrite:false}));rainMesh.frustumCulled=false;rainMesh.renderOrder=3;scene.add(rainMesh);
const snowGeo=new T.BufferGeometry(),snowPos=new Float32Array(SN*3);snowGeo.setAttribute('position',new T.BufferAttribute(snowPos,3));
const snowMesh=new T.Points(snowGeo,new T.PointsMaterial({color:0xffffff,size:touch?.16:.12,transparent:true,opacity:0,depthWrite:false}));snowMesh.frustumCulled=false;scene.add(snowMesh);
const WRD=[],WSD=[];for(let i=0;i<RN;i++)WRD.push([Math.random()*WBOX[0],Math.random()*WBOX[1],Math.random()*WBOX[2],.85+Math.random()*.4]);for(let i=0;i<SN;i++)WSD.push([Math.random()*WBOX[0],Math.random()*WBOX[1],Math.random()*WBOX[2],Math.random()*6.3,.4+Math.random()*.5]);
/* ---- the screen: a grey veil in rain, warm shimmer in heat ---- */
const wxVeil=document.createElement('div');wxVeil.id='wxveil';wxVeil.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:rgba(40,52,78,.22)';
const wxHaze=document.createElement('div');wxHaze.id='wxhaze';wxHaze.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,248,224,.06) 0 2px,transparent 2px 46px),rgba(255,196,110,.10);background-size:100% 100%;animation:wxhz 6s linear infinite';
{const st=document.createElement('style');st.textContent='@keyframes wxhz{from{background-position:0 0,0 0}to{background-position:0 280px,0 0}}';document.head.appendChild(st);const G=document.getElementById('game')||document.body;G.appendChild(wxVeil);G.appendChild(wxHaze)}
/* ---- gulls over Saltmere ---- */
const GULLC=[183.5,104],gulls=[];for(let k=0;k<3;k++){const g=new T.Group(),b=part(.16,.12,.42,0xf4f4f4,0,0,0,g);part(.08,.06,.1,0xe8b040,0,-.01,.25,g);const wl=new T.Group(),wr=new T.Group();part(.5,.04,.2,0xf8f8f8,-.25,0,0,wl);part(.5,.04,.2,0xf8f8f8,.25,0,0,wr);
 part(.14,.045,.2,0x50565c,-.47,0,0,wl);part(.14,.045,.2,0x50565c,.47,0,0,wr);g.add(wl);g.add(wr);g.userData={wl,wr};g.scale.setScalar(1.2);g.visible=false;scene.add(g);gulls.push(g)}
/* ---- rain sound: soft filtered noise ---- */
let rainSrc=null,rainGain=null;
function rainAudio(){if(!AC||AC.state!=='running')return;if(!rainSrc){try{const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;
  rainSrc=AC.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;rainGain=AC.createGain();rainGain.gain.value=0;rainSrc.connect(f);f.connect(rainGain);rainGain.connect(AC.destination);rainSrc.start()}catch(e){rainSrc=1;return}}
 if(rainGain&&rainGain.gain)rainGain.gain.value=sfxOn?RAINV*.035:0}
function wxTick(dt){if(!started){rainMesh.visible=snowMesh.visible=false;return}
 const bm=biomeHere(),wet=rainingNow(),inside=bm==='in',k=Math.min(1,dt*.35);
 RAINV+=((wet&&bm!=='desert'&&bm!=='snow'&&!inside?1:0)-RAINV)*k;SNOWV+=((bm==='snow'?(wet?1:.4):0)-SNOWV)*Math.min(1,dt*.5);HAZEV+=((bm==='desert'&&!isNight()?1:0)-HAZEV)*Math.min(1,dt*.5);
 if(inside){RAINV=Math.min(RAINV,0);SNOWV=0;HAZEV=0}
 const c=camera.position,ox=Math.floor(c.x/WBOX[0])*WBOX[0],oz=Math.floor(c.z/WBOX[2])*WBOX[2];
 /* rain streaks, falling fast and slanting a little with the wind */
 rainMesh.visible=RAINV>.03;if(rainMesh.visible){const n=Math.round(RN*RAINV);for(let i=0;i<RN;i++){const d=WRD[i];d[1]-=dt*26*d[3];d[0]-=dt*2;if(d[1]<0){d[1]+=WBOX[1];d[0]=Math.random()*WBOX[0];d[2]=Math.random()*WBOX[2]}if(d[0]<0)d[0]+=WBOX[0];
   let x=ox+d[0],z=oz+d[2];if(x-c.x>WBOX[0]/2)x-=WBOX[0];if(x-c.x<-WBOX[0]/2)x+=WBOX[0];if(z-c.z>WBOX[2]/2)z-=WBOX[2];if(z-c.z<-WBOX[2]/2)z+=WBOX[2];const y=c.y-WBOX[1]*.45+d[1],j=i*6;
   if(i<n){rainPos[j]=x;rainPos[j+1]=y;rainPos[j+2]=z;rainPos[j+3]=x+.08;rainPos[j+4]=y+.55;rainPos[j+5]=z}else{rainPos[j+1]=rainPos[j+4]=-1e4}}rainGeo.attributes.position.needsUpdate=true;rainMesh.material.opacity=.55*RAINV}
 /* snowflakes drifting down */
 snowMesh.visible=SNOWV>.03;if(snowMesh.visible){const n=Math.round(SN*SNOWV),t=performance.now()/1000;for(let i=0;i<SN;i++){const d=WSD[i];d[1]-=dt*1.6*d[4];if(d[1]<0){d[1]+=WBOX[1];d[0]=Math.random()*WBOX[0];d[2]=Math.random()*WBOX[2]}
   let x=ox+d[0]+Math.sin(t*1.3+d[3])*.4,z=oz+d[2]+Math.cos(t*.9+d[3])*.3;if(x-c.x>WBOX[0]/2)x-=WBOX[0];if(x-c.x<-WBOX[0]/2)x+=WBOX[0];if(z-c.z>WBOX[2]/2)z-=WBOX[2];if(z-c.z<-WBOX[2]/2)z+=WBOX[2];
   const j=i*3;if(i<n){snowPos[j]=x;snowPos[j+1]=c.y-WBOX[1]*.45+d[1];snowPos[j+2]=z}else snowPos[j+1]=-1e4}snowGeo.attributes.position.needsUpdate=true;snowMesh.material.opacity=.9*Math.min(1,SNOWV+.2)}
 wxVeil.style.opacity=RAINV.toFixed(3);wxHaze.style.opacity=HAZEV.toFixed(3);
 /* gulls: three of them circling the harbour by day (2D's paths: 0.25-0.39 turns a second, 4-7 tiles out) */
 const t=performance.now()/1000,gx=(GULLC[0]*TV)*VS,gz=(GULLC[1]*TV)*VS,near=Math.hypot(pl.x*VS-gx,pl.z*VS-gz)<60&&!isNight()&&!inside&&(!curMap()||curMap().id==='hollow');
 gulls.forEach((g,k)=>{g.visible=near;if(!near)return;const a=t*(.25+k*.07)+k*2.1,r=(6+k*2.6)*TV*VS*.9;const x=gx+Math.cos(a)*r*1.4,z=gz+Math.sin(a)*r*.9;
  g.position.set(x,(groundV(Math.floor(x/VS),Math.floor(z/VS))+16+k*2)*VS,z);g.rotation.y=-a+Math.PI;const f=Math.sin(t*9+k)*.5;g.userData.wl.rotation.z=f;g.userData.wr.rotation.z=-f});
 if((WXT+=dt)>1){WXT=0;rainAudio();
  if(wet&&bm!=='desert'&&bm!=='snow'){let n=0;for(const p of plots)if(p.crop){const C=CROPS[p.crop];if(C&&p.stage<C.max){if((p.wl||0)<90){p.wl=90;p.w=1;p.dirty=1}n++}}
   if(S.home&&S.home.yp)for(const i in S.home.yp){const v=S.home.yp[i];if(v&&v[0]){const C=CROPS[v[0]];if(C&&v[1]<C.max){if((v[3]||0)<90)v[3]=90;n++}}}
   if(n&&!rainTip&&!rainWas){rainTip=true;say('It\'s raining! Your crops are getting watered.')}}rainWas=wet}}
{const _v=vmTick;vmTick=function(dt){_v.apply(this,arguments);try{wxTick(dt)}catch(e){if(!wxTick.e){wxTick.e=1;console.warn('weather',e)}}}}
if(window.SQ3D_TEST)window.__sqwx={rainingNow,biomeHere,get RAINV(){return RAINV},get SNOWV(){return SNOWV},get HAZEV(){return HAZEV}};

/* ===== 04 render: renderer, lights, sky, water, clouds ===== */
const renderer=new T.WebGLRenderer({antialias:!touch||devicePixelRatio<2,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,touch?2:1.75));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
document.getElementById('app').appendChild(renderer.domElement);
const canvas=renderer.domElement;canvas.tabIndex=0;
const scene=new T.Scene();
const world=new T.Group();world.scale.set(VS,VS,VS);scene.add(world);
const camera=new T.PerspectiveCamera(66,innerWidth/innerHeight,.05,1100);
scene.fog=new T.Fog(0xbfe3f5,30,70);
const landMat=new T.MeshLambertMaterial({vertexColors:true});
const hemi=new T.HemisphereLight(0xd6ecff,0x7a5a44,.5);scene.add(hemi);
const sun=new T.DirectionalLight(0xffffff,.6);sun.castShadow=true;
{const SM=touch?1536:2048;sun.shadow.mapSize.set(SM,SM)}
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:240});
sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);
const sky=new T.Mesh(new T.SphereGeometry(800,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{uTop:{value:new T.Color()},uHor:{value:new T.Color()},uSun:{value:new T.Vector3()},uSunCol:{value:new T.Color()},uNight:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uTop,uHor,uSun,uSunCol;uniform float uNight;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(uHor,uTop,pow(max(h,0.),.45));if(h<0.)c=mix(uHor,uHor*.6,min(-h*3.,1.));float s=max(dot(d,uSun),0.);c+=uSunCol*(smoothstep(.9975,.9988,s)*1.4+pow(s,6.)*.38*(1.-uNight));float m=max(dot(d,-uSun),0.);c+=vec3(.95,.95,1.)*smoothstep(.9986,.9991,m)*uNight+vec3(.35,.38,.6)*pow(m,24.)*.3*uNight;gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-1;scene.add(sky);
const stars=(()=>{const g=new T.BufferGeometry(),sp=[];for(let i=0;i<1400;i++){const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u);sp.push(r*Math.cos(a)*700,Math.abs(u)*700,r*Math.sin(a)*700)}
  g.setAttribute('position',new T.Float32BufferAttribute(sp,3));const s=new T.Points(g,new T.PointsMaterial({color:0xfff6e0,size:touch?2.4:1.8,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(s);return s})();
const waterMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{uTime:{value:0},uSun:{value:new T.Vector3()},uCam:{value:new T.Vector3()},uFog:{value:new T.Color()},uSky:{value:new T.Color()},uNear:{value:30},uFar:{value:70},uLight:{value:1},uDay:{value:1}},
  vertexShader:'uniform float uTime;attribute float aDepth;varying vec3 vW;varying float vDp;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=(sin(w.x*1.3+uTime*1.5)+sin(w.z*1.6+uTime*1.2))*.025;vW=w.xyz;vDp=aDepth;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float uTime,uNear,uFar,uLight,uDay;uniform vec3 uSun,uCam,uFog,uSky;varying vec3 vW;varying float vDp;void main(){vec3 V=normalize(uCam-vW);vec3 N=normalize(vec3(cos(vW.x*1.3+uTime*1.5)*.07+sin(vW.z*3.1+uTime*2.)*.035,1.,cos(vW.z*1.6+uTime*1.2)*.07+sin(vW.x*3.4-uTime*1.7)*.035));if(V.y<0.)N.y=-N.y;float fr=pow(1.-abs(dot(N,V)),3.);float sh=smoothstep(1.,10.,vDp);vec3 col=mix(vec3(.33,.82,.78),vec3(.1,.42,.62),sh)*uLight;col=mix(col,uSky,fr*.55);float foam=(1.-smoothstep(1.,2.2,vDp))*(.55+.45*sin(uTime*2.+vW.x*2.+vW.z*1.7));col=mix(col,vec3(.96,.98,1.)*uLight,foam*.45);vec3 Hh=normalize(uSun+V);col+=vec3(1.,.93,.78)*pow(max(dot(N,Hh),0.),160.)*1.3*uDay;float d=length(uCam-vW);col=mix(col,uFog,smoothstep(uNear,uFar,d));gl_FragColor=vec4(col,mix(mix(.62,.84,sh),.95,fr));}'});
const clouds=new T.Group();scene.add(clouds);
const cloudMat=new T.MeshLambertMaterial({color:0xffffff,flatShading:true});
const CT=420,CY=H*VS+10;let wind=0;
(()=>{let ico=new T.IcosahedronGeometry(1,1);if(ico.index)ico=ico.toNonIndexed();const src=ico.attributes.position.array,P=[],r=mulberry(99);
  for(let n=0;n<22;n++){const cx=20+r()*(CT-40),cz=20+r()*(CT-40),cy=r()*10,len=8+r()*14,k=4+Math.floor(r()*5);
    for(let b=0;b<k;b++){const t=b/(k-1),bx=cx+(t-.5)*len,bz=cz+(r()-.5)*6,mid=1-Math.abs(t-.5)*1.2,sx=(3+r()*2.5)*mid+1.5,sy=(2+r()*1.6)*mid+1,sz=sx*(.8+r()*.3),by=cy+sy*.35;
      for(let i=0;i<src.length;i+=3)P.push(bx+src[i]*sx,by+Math.max(src[i+1]*sy,-sy*.35),bz+src[i+2]*sz)}}
  ico.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();for(let k=0;k<9;k++)clouds.add(new T.Mesh(g,cloudMat))})();
const FF=64,ffPos=new Float32Array(FF*3),ffBase=[];
const ffGeo=new T.BufferGeometry();ffGeo.setAttribute('position',new T.BufferAttribute(ffPos,3));
const fireflies=new T.Points(ffGeo,new T.PointsMaterial({color:0xffe27a,size:touch?5:4,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
fireflies.frustumCulled=false;scene.add(fireflies);

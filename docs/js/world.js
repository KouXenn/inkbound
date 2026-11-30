'use strict';
/* ================= THREE SETUP ================= */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,IS_TOUCH?1.15:1.5));
renderer.shadowMap.enabled=!IS_TOUCH; // phones: no shadows, smoother frame rate
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#cfe6f7');scene.fog=new THREE.Fog('#cfe6f7',IS_TOUCH?60:80,IS_TOUCH?190:265);
const camera=new THREE.PerspectiveCamera(68,1,.1,IS_TOUCH?215:290); // nothing past the fog is drawn
scene.add(new THREE.HemisphereLight('#ffffff','#b9ad92',.8));
const sun=new THREE.DirectionalLight('#fff4dc',.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:220});sun.shadow.bias=-.0006;scene.add(sun,sun.target);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const lineMat=new THREE.LineBasicMaterial({color:'#16161d'});
const edgeCache=new Map(), matCache=new Map();
function inked(mesh,th=20){const g=mesh.geometry;let e=edgeCache.get(g);if(!e){e=new THREE.EdgesGeometry(g,th);edgeCache.set(g,e);}mesh.add(new THREE.LineSegments(e,lineMat));return mesh;}
function mat(col,opt){const k=col+(opt?JSON.stringify(opt):'');if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.85,flatShading:true},opt||{})));return matCache.get(k);}
function mesh(geo,m,par,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;if(par)par.add(o);return o;}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function textMat(text,o={}){const w=o.w||512,h=o.h||96;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.font=`${o.size||44}px 'Permanent Marker', Nunito, sans-serif`;const tw=Math.min(w-12,g.measureText(text).width+40);if(o.bg!==false){g.fillStyle=o.bg||'rgba(246,243,234,.93)';rr(g,(w-tw)/2,8,tw,h-16,18);g.fill();g.lineWidth=5;g.strokeStyle='#16161d';g.stroke();}g.fillStyle=o.col||'#16161d';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+3);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false});}
function sprite(m,sc){const s=new THREE.Sprite(m);s.scale.set(sc,sc*96/512,1);return s;}

const OB=[], decor=[];
/* ---------- ground & zones ---------- */
function paperTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#f6f3ea';g.fillRect(0,0,512,512);g.strokeStyle='rgba(110,165,220,.45)';g.lineWidth=2;for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke();}g.strokeStyle='rgba(80,135,200,.6)';g.lineWidth=4;g.strokeRect(0,0,512,512);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.04})`;g.fillRect(Math.random()*512,Math.random()*512,2,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(52,52);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
/* terrain: hills, an ink river, a canyon, folded peaks in the south */
function riverX(z){return 72+24*Math.sin(z*.032)+10*Math.sin(z*.011+1.7);}
function riverD(x,z){return Math.abs(z)>200?99:Math.abs(x-riverX(z));}
function canyonD(x,z){if(x<-175||x>-85)return 99;return Math.abs(z-(20+6*Math.sin(x*.05)));}
function terrainH(x,z){
 const r=Math.hypot(x,z);
 let h=Math.sin(x*.031)*Math.cos(z*.027)*3.2+Math.sin((x+z)*.017+1.3)*2.4+Math.cos(x*.07-z*.05)*.8;
 if(r>200)h+=Math.abs(Math.sin(x*.06)*Math.sin(z*.06))*6*smooth(200,215,r)*(1-smooth(250,262,r)*.75);
 if(r>255)h+=Math.sin(x*.045+.7)*Math.sin(z*.04)*3.5*smooth(255,270,r)+(r>325?Math.abs(Math.sin(x*.025)+Math.cos(z*.03))*2.2*smooth(325,340,r):0);
 if(x>INST_X)return 0; // dungeons and the arena have flat floors
 if(r>395){const k=smooth(395,410,r);h=h*(1-k)+k*(Math.round(Math.sin(x*.05)*Math.cos(z*.05)*2)*.4);}
 let f=smooth(28,42,r)*smooth(26,40,Math.hypot(x-ARENA5.x,z-ARENA5.z))*smooth(26,40,Math.hypot(x-ARENA.x,z-ARENA.z))*smooth(24,38,Math.hypot(x-ARENA2.x,z-ARENA2.z))*smooth(26,40,Math.hypot(x-ARENA3.x,z-ARENA3.z))*smooth(26,40,Math.hypot(x-ARENA4.x,z-ARENA4.z));
 h*=f;
 const rd=riverD(x,z);if(rd<10){const k=1-rd/10;h-=k*k*3.2*smooth(185,165,Math.abs(z));}
 const cd=canyonD(x,z);if(cd<16){const k=1-cd/16,tap=smooth(-175,-160,x)*smooth(-85,-100,x);h-=Math.min(1,k*1.6)*7*tap;}
 return h;
}
const gy=terrainH;
function paperTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,512,512);g.strokeStyle='rgba(110,165,220,.45)';g.lineWidth=2;for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke();}g.strokeStyle='rgba(80,135,200,.6)';g.lineWidth=4;g.strokeRect(0,0,512,512);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.04})`;g.fillRect(Math.random()*512,Math.random()*512,2,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.round((WR+90)/5),Math.round((WR+90)/5));t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
{
 const SZ=2*(WR+90),SEG=IS_TOUCH?250:320,geo=new THREE.PlaneGeometry(SZ,SZ,SEG,SEG);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,cols=new Float32Array(pos.count*3),c=new THREE.Color(),tint=new THREE.Color();
 const ZC=['#fff6d6','#f6f3ea','#fbe3e8','#e4dcf2','#e2eefb','#b5d6a7','#e8cf98','#cfe3f5','#e9ecef'];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,terrainH(x,z));
  const r=Math.hypot(x,z);c.set(ZC[zoneAt(x,z)]);
  if(r<200&&r>140)c.lerp(tint.set(ZC[3]),0);
  const rd=riverD(x,z);if(rd<9)c.lerp(tint.set('#9fb3d9'),(1-rd/9)*.8);
  const cd=canyonD(x,z);if(cd<16)c.lerp(tint.set('#e9d4b0'),(1-cd/16)*.7*smooth(-175,-160,x)*smooth(-85,-100,x));
  if(Math.hypot(x-ARENA.x,z-ARENA.z)<24)c.lerp(tint.set('#c9bde6'),.7);
  if(Math.hypot(x-ARENA2.x,z-ARENA2.z)<24)c.lerp(tint.set('#bfe9f2'),.7);
  if(Math.hypot(x-ARENA3.x,z-ARENA3.z)<24)c.lerp(tint.set('#d0bfff'),.7);
  if(Math.hypot(x-ARENA4.x,z-ARENA4.z)<24)c.lerp(tint.set('#ffc9c9'),.7);
  if(Math.hypot(x-ARENA5.x,z-ARENA5.z)<24)c.lerp(tint.set('#99e9f2'),.7);
  cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b;}
 geo.setAttribute('color',new THREE.BufferAttribute(cols,3));geo.computeVertexNormals();
 const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:paperTex(),roughness:1,vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
 // ink river ribbon
 const rp=[],ri=[];let n=0;for(let z=-182;z<=182;z+=3){const cx=riverX(z),y=terrainH(cx,z)+1.25;rp.push(cx-6.5,y,z,cx+6.5,y,z);if(n>0){const b=n*2;ri.push(b-2,b-1,b,b-1,b+1,b);}n++;}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rg.setIndex(ri);rg.computeVertexNormals();
 const water=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:'#1d2b6b',roughness:.15,metalness:.35,transparent:true,opacity:.82,side:THREE.DoubleSide}));scene.add(water);decor.push({water});
}
/* ---------- scenery ---------- */
let seed=1337;const srand=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const sr=(a,b)=>a+srand()*(b-a);
const CHEST_SPOTS=[[-130,19,2],[225,-60,5],[-215,90,5],[180,170,5],[-230,-40,5],[120,-215,5],[-150,195,5],[18,40,1],[-45,30,1],[48,-25,1],[-30,-60,1],[70,55,1],[-75,-10,1],[5,-80,1],[110,20,2],[-100,60,2],[40,125,2],[-120,-40,2],[95,-95,2],[-60,120,2],[170,40,3],[-160,-70,3],[60,-170,3],[-80,-165,3],[150,-110,3],[290,60,5],[-270,140,5],[60,-300,5],[-150,-260,5],[200,230,5],[310,-180,5],[-340,180,5],[120,360,5],[-200,-310,5],[365,90,5]];
function freeSpot(x,z,r){if(Math.hypot(x,z)<31)return false;if(nearArena(x,z,30)||riverD(x,z)<9)return false;for(const o of OB)if(Math.hypot(x-o.x,z-o.z)<o.r+r+1.5)return false;for(const c of CHEST_SPOTS)if(Math.hypot(x-c[0],z-c[1])<5)return false;return true;}
const G={
 pBody:new THREE.CylinderGeometry(.4,.4,5,6),pWood:new THREE.ConeGeometry(.4,1.1,6),pLead:new THREE.ConeGeometry(.15,.42,6),pEr:new THREE.CylinderGeometry(.4,.4,.6,6),pBand:new THREE.CylinderGeometry(.43,.43,.35,6),
 trunk:new THREE.CylinderGeometry(.22,.32,2.4,6),canopy:new THREE.IcosahedronGeometry(1.8,0),canopy2:new THREE.IcosahedronGeometry(1.1,0),
 eraser:new THREE.BoxGeometry(2.4,1.2,1.4),sleeve:new THREE.BoxGeometry(1.1,1.26,1.46),ball:new THREE.IcosahedronGeometry(.9,1),crystal:new THREE.OctahedronGeometry(1.2,0),
 cube:new THREE.BoxGeometry(1,1,1),plane:new THREE.PlaneGeometry(1,1)
};
const PENCOL=['#f5c542','#ff6b6b','#4dabf7','#51cf66','#cc5de8'];
function pencilTree(x,z,s){const g=new THREE.Group();inked(mesh(G.pEr,mat('#f7a6b8'),g,0,.3,0));mesh(G.pBand,mat('#adb5bd',{metalness:.5,roughness:.4}),g,0,.775,0);inked(mesh(G.pBody,mat(PENCOL[Math.floor(srand()*5)]),g,0,3.45,0));inked(mesh(G.pWood,mat('#f1cfa3'),g,0,6.5,0));mesh(G.pLead,mat('#343a40'),g,0,6.85,0);g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.set(sr(-.08,.08),sr(0,TAU),sr(-.08,.08));scene.add(g);OB.push({x,z,r:.5*s});}
function doodleTree(x,z,s){const g=new THREE.Group();inked(mesh(G.trunk,mat('#8d6748'),g,0,1.2,0));inked(mesh(G.canopy,mat(srand()<.5?'#8ed081':'#a9e34b'),g,0,3.5,0),25);inked(mesh(G.canopy2,mat('#74c69d'),g,.9,4.4,.3),25);g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:.45*s});}
function eraserRock(x,z,s){const g=new THREE.Group();inked(mesh(G.eraser,mat('#f7a6b8'),g,0,.6,0));inked(mesh(G.sleeve,mat('#4dabf7'),g,.5,.6,0));g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:1.2*s});}
function paperBall(x,z,s){const m=inked(mesh(G.ball,mat('#fbfbf8'),null,x,gy(x,z)+.6*s,z),25);m.scale.setScalar(s);m.rotation.set(sr(0,3),sr(0,3),0);scene.add(m);OB.push({x,z,r:.8*s});}
function crystal(x,z,s){const m=inked(mesh(G.crystal,mat('#5b3fa8',{emissive:'#21123f'}),null,x,gy(x,z)+1.3*s*1.8,z));m.scale.set(s,s*1.8,s);m.rotation.y=sr(0,TAU);scene.add(m);OB.push({x,z,r:.9*s});}
const peakG=new THREE.ConeGeometry(1.4,3.2,3),craneG=new THREE.TetrahedronGeometry(1,0);
function origamiPeak(x,z,s){const g=new THREE.Group();inked(mesh(peakG,mat(srand()<.5?'#e7f5ff':'#f3d9fa'),g,0,1.5,0));if(srand()<.4){const c=inked(mesh(craneG,mat('#fff'),g,1.2,.6,.4));c.scale.set(.8,.5,1.4);}g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:1.1*s});}
function scatter(n,rmin,rmax,fn,smin,smax,rad){let made=0,tries=0;while(made<n&&tries<n*30){tries++;const a=sr(0,TAU),r=sr(rmin,rmax),x=Math.cos(a)*r,z=Math.sin(a)*r,s=sr(smin,smax);if(!freeSpot(x,z,rad*s))continue;fn(x,z,s);made++;}}
scatter(45,32,148,pencilTree,.8,1.3,.5);scatter(55,32,148,doodleTree,.8,1.4,.5);scatter(34,50,150,eraserRock,.7,1.4,1.2);scatter(30,32,190,paperBall,.6,1.5,.8);scatter(42,152,196,crystal,.8,1.8,.9);scatter(46,206,247,origamiPeak,.9,1.9,1.1);for(let x=-168;x<-92;x+=7){for(const s of [-1,1]){const z=20+6*Math.sin(x*.05)+s*sr(13,16);if(srand()<.7)paperBall(x,z,sr(.9,1.7));}}
{const N=170,wm=new THREE.InstancedMesh(G.cube,mat('#2a1f4d',{emissive:'#120a24'}),N),o=new THREE.Object3D();
 for(let i=0;i<N;i++){const a=i/N*TAU,h=sr(8,16),x=Math.cos(a)*(WR+6),z=Math.sin(a)*(WR+6);o.position.set(x,h/2+gy(x,z)-1,z);o.scale.set(16,h,7);o.rotation.set(0,-a+Math.PI/2,0);o.updateMatrix();wm.setMatrixAt(i,o.matrix);}
 scene.add(wm);}
/* ---------- Hexwood Hollow ---------- */
const hexTrunkG=new THREE.CylinderGeometry(.18,.42,3.2,5),hexCapG=new THREE.ConeGeometry(1.6,2.4,6),shroomStemG=new THREE.CylinderGeometry(.18,.26,.9,6),shroomCapG=new THREE.SphereGeometry(.7,10,6,0,TAU,0,Math.PI/2);
function hexTree(x,z,s){const g=new THREE.Group();const t=inked(mesh(hexTrunkG,mat('#3b2a3f'),g,0,1.6,0));t.rotation.z=sr(-.2,.2);inked(mesh(hexCapG,mat(srand()<.5?'#2b8a3e':'#5f3dc4'),g,0,3.9,0));const c2=inked(mesh(hexCapG,mat('#1b4332'),g,.3,5.1,.1));c2.scale.setScalar(.6);g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:.5*s});}
function shroom(x,z,s){const g=new THREE.Group();inked(mesh(shroomStemG,mat('#f8f0e3'),g,0,.45,0));inked(mesh(shroomCapG,mat(srand()<.6?'#e03131':'#9c36b5'),g,0,.85,0));g.position.set(x,gy(x,z),z);g.scale.setScalar(s);scene.add(g);OB.push({x,z,r:.55*s});}
function cauldronProp(x,z,s){const g=new THREE.Group();inked(mesh(new THREE.CylinderGeometry(.9,.7,1.1,10),mat('#212529'),g,0,.55,0));const l=mesh(new THREE.CircleGeometry(.82,12),new THREE.MeshBasicMaterial({color:'#69db7c'}),g,0,1.08,0,false);l.rotation.x=-Math.PI/2;g.position.set(x,gy(x,z),z);g.scale.setScalar(s);scene.add(g);OB.push({x,z,r:.9*s});}
/* ---------- The Ancient Ruins ---------- */
const pillarG=new THREE.BoxGeometry(1.4,1,1.4),capG=new THREE.BoxGeometry(2,.5,2),obelG=new THREE.ConeGeometry(1,1,4);
function pillar(x,z,s){const g=new THREE.Group(),h=srand()<.4?sr(1.5,3):sr(5,8);const p=inked(mesh(pillarG,mat('#d8c7a4'),g,0,h/2,0));p.scale.y=h;if(h>4)inked(mesh(capG,mat('#c9b48a'),g,0,h+.25,0));g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.set(sr(-.05,.05),sr(0,TAU),sr(-.05,.05));scene.add(g);OB.push({x,z,r:1*s});}
function obelisk(x,z,s){const m=inked(mesh(obelG,mat('#a68a64',{emissive:'#1a1208'}),null,x,gy(x,z)+3*s,z));m.scale.set(s,6*s,s);m.rotation.y=Math.PI/4;scene.add(m);OB.push({x,z,r:.9*s});}
function rubble(x,z,s){const m=inked(mesh(G.cube,mat('#c9b48a'),null,x,gy(x,z)+.4*s,z));m.scale.set(1.6*s,.8*s,1.1*s);m.rotation.set(sr(-.3,.3),sr(0,3),sr(-.3,.3));scene.add(m);OB.push({x,z,r:.8*s});}
scatter(150,262,320,hexTree,.9,1.6,.5);scatter(80,260,322,shroom,.8,2,.55);scatter(14,265,318,cauldronProp,.9,1.3,.9);
scatter(70,332,388,pillar,.8,1.3,1);scatter(22,335,385,obelisk,.8,1.4,.9);scatter(70,330,390,rubble,.7,1.6,.8);
// Elder Wizard's rune circle (opening faces the middle of the world)
for(let i=0;i<24;i++){const a=i/24*TAU;const da=Math.abs(((a-Math.PI+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.45)continue;const x=ARENA3.x+Math.cos(a)*25,z=ARENA3.z+Math.sin(a)*25,h=sr(6,9);const m=inked(mesh(G.cube,mat('#d8c7a4'),null,x,gy(x,z)+h/2,z));m.scale.set(2.2,h,2.2);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:1.5});
 const rn=mesh(G.plane,new THREE.MeshBasicMaterial({color:'#9775fa'}),m,0,.1,0,false);rn.scale.set(.5,.12,1);rn.position.set(-.51,.1,0);rn.rotation.y=-Math.PI/2;}
for(let i=0;i<6;i++){const m=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#b197fc',emissive:'#3b2a6b',roughness:.3,flatShading:true}),null,ARENA3.x+sr(-28,28),sr(18,30),ARENA3.z+sr(-28,28),false));m.scale.setScalar(sr(1.5,3.5));scene.add(m);decor.push({m,s:sr(.2,.6),b:m.position.y,ph:sr(0,6)});}
// Dragon's lair: a ring of scorched crags
for(let i=0;i<28;i++){const a=i/28*TAU;const da=Math.abs(((a+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.42)continue;const x=ARENA4.x+Math.cos(a)*25,z=ARENA4.z+Math.sin(a)*25;const m=inked(mesh(peakG,mat(srand()<.5?'#495057':'#862e2e',{emissive:'#200606'}),null,x,gy(x,z)+3,z));m.scale.set(2.2,2.2,2.2);m.rotation.y=sr(0,TAU);scene.add(m);OB.push({x,z,r:2.4});}
{const lm=new THREE.MeshBasicMaterial({color:'#ff6b00',transparent:true,opacity:.55,depthWrite:false});for(let i=0;i<9;i++){const x=ARENA4.x+sr(-20,20),z=ARENA4.z+sr(-20,20),m=new THREE.Mesh(new THREE.CircleGeometry(sr(1.2,2.6),10),lm);m.rotation.x=-Math.PI/2;m.position.set(x,gy(x,z)+.08,z);scene.add(m);}}
// citadel walls
for(let i=0;i<30;i++){const a=i/30*TAU;if(Math.abs(lerpAngle(a,Math.PI/2,1)-a)<.001)continue;const da=Math.abs(((a-Math.PI/2+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.42)continue;const x=ARENA.x+Math.cos(a)*25,z=ARENA.z+Math.sin(a)*25,h=sr(5,8);const m=inked(mesh(G.cube,mat('#3b2a6b',{emissive:'#150b2c'}),null,x,h/2,z));m.scale.set(4.6,h,4.6);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:2.7});}
for(let i=0;i<7;i++){const m=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#7b5cff',emissive:'#2a1660',roughness:.3,flatShading:true}),null,ARENA.x+sr(-30,30),sr(18,32),ARENA.z+sr(-25,15),false));m.scale.setScalar(sr(2,5));scene.add(m);decor.push({m,s:sr(.2,.6),b:m.position.y,ph:sr(0,6)});}
// tesseract arena
for(let i=0;i<26;i++){const a=i/26*TAU;const da=Math.abs(((a+Math.PI/2+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.45)continue;const x=ARENA2.x+Math.cos(a)*24,z=ARENA2.z+Math.sin(a)*24;const m=inked(mesh(peakG,mat('#d0ebff',{emissive:'#0b3a4a'}),null,x,2.6,z));m.scale.set(1.8,1.7,1.8);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:2.2});}
for(let i=0;i<6;i++){const m=new THREE.LineSegments(new THREE.EdgesGeometry(G.cube),new THREE.LineBasicMaterial({color:'#15aabf'}));m.position.set(ARENA2.x+sr(-28,28),sr(16,28),ARENA2.z+sr(-10,28));m.scale.setScalar(sr(2.5,5));scene.add(m);decor.push({m,s:sr(.3,.7),b:m.position.y,ph:sr(0,6)});}
// camp
function rulerTex(){const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#ffd86b';g.fillRect(0,0,512,64);g.fillStyle='#16161d';g.font='bold 14px Nunito,sans-serif';for(let i=0;i<=100;i++){const x=6+i*5,h=i%10===0?30:i%5===0?20:11;g.fillRect(x,0,1.5,h);if(i%10===0&&i<100)g.fillText(String(i/10),x+3,50);}return new THREE.CanvasTexture(c);}
{const rm=new THREE.MeshStandardMaterial({map:rulerTex(),roughness:.7});const rg=new THREE.BoxGeometry(3.2,1,.14);
 for(let i=0;i<48;i++){const a=(i+.5)/48*TAU;let gate=false;for(const ga of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const d=Math.abs(((a-ga+Math.PI)%TAU+TAU)%TAU-Math.PI);if(d<.13)gate=true;}if(gate)continue;
  const x=Math.cos(a)*25,z=Math.sin(a)*25;const m=inked(mesh(rg,rm,null,x,.7,z));m.rotation.y=-a-Math.PI/2;scene.add(m);
  const tx=-Math.sin(a),tz=Math.cos(a);for(const o of [-1.1,0,1.1])OB.push({x:x+tx*o,z:z+tz*o,r:.6});}
 const tentG=new THREE.ConeGeometry(2.6,3.2,4);[['#ff6b6b',.785],['#4dabf7',2.356],['#51cf66',3.927],['#cc5de8',5.498]].forEach(([c,a])=>{const x=Math.cos(a)*16,z=Math.sin(a)*16;const t=inked(mesh(tentG,mat(c),null,x,1.6,z));t.rotation.y=a;scene.add(t);OB.push({x,z,r:2.2});});
 const fire=new THREE.Group();const logG=new THREE.CylinderGeometry(.16,.16,1.8,6);for(let i=0;i<3;i++){const l=inked(mesh(logG,mat('#8d6748'),fire,0,.18,0));l.rotation.set(Math.PI/2,0,i*1.05);}
 const fl=mesh(new THREE.ConeGeometry(.55,1.5,7),new THREE.MeshBasicMaterial({color:'#ff922b'}),fire,0,.9,0,false);const fl2=mesh(new THREE.ConeGeometry(.3,.9,7),new THREE.MeshBasicMaterial({color:'#ffe066'}),fire,0,.75,0,false);
 scene.add(fire);OB.push({x:0,z:0,r:1.1});decor.push({fire:fl,fire2:fl2});
 const pl=new THREE.PointLight('#ffa94d',1.1,22);pl.position.set(0,2,0);scene.add(pl);decor.push({light:pl});
 const crateG=new THREE.BoxGeometry(1.2,1.2,1.2);[[11,-7],[12.3,-6.2],[11.6,-6.7,1.2]].forEach(([x,z,y])=>{const c=inked(mesh(crateG,mat('#c98b4e'),null,x,(y||0)+.6,z));c.rotation.y=sr(0,1);scene.add(c);if(!y)OB.push({x,z,r:.8});});
 const sg=sprite(textMat('Margin Camp · Safe Zone',{size:40}),7);sg.position.set(0,6.5,0);scene.add(sg);
 const poleG=new THREE.CylinderGeometry(.08,.08,6,6),flagG=new THREE.PlaneGeometry(1.8,1.1);[[0,-27],[27,0],[0,27],[-27,0]].forEach(([x,z],i)=>{for(const s of [-1,1]){const ox=z?s*3.6:0,oz=x?s*3.6:0;mesh(poleG,INK(),scene,x+ox,3,z+oz);const f=mesh(flagG,new THREE.MeshStandardMaterial({color:PENCOL[i+1],side:THREE.DoubleSide}),scene,x+ox+.9,5.3,z+oz,false);f.rotation.y=x?Math.PI/2:0;if(x)f.position.set(x+ox,5.3,z+oz+.9);decor.push({flag:f,ph:i+s});}});
}
function INK(){return mat('#16161d',{flatShading:false,roughness:.55});}

/* ---------- stickmen ---------- */
const limbG=new THREE.CylinderGeometry(.07,.07,1,6);limbG.translate(0,-.5,0);
const headG=new THREE.SphereGeometry(.3,16,12),eyeG=new THREE.SphereGeometry(.055,8,6),bandG=new THREE.TorusGeometry(.3,.05,6,20),scarfG=new THREE.BoxGeometry(.34,.12,.3),tailG=new THREE.BoxGeometry(.1,.35,.06);
const gripG=new THREE.BoxGeometry(.1,.22,.12),barrelG=new THREE.CylinderGeometry(.045,.045,.28,8);barrelG.rotateX(Math.PI/2);
const EYE=new THREE.MeshBasicMaterial({color:'#ffffff'}), gunGeo={};
function makeStick(col,hat){
 const g=new THREE.Group(),ink=INK();
 mesh(limbG,ink,g,0,1.52,0).scale.set(1.2,.58,1.2);
 const head=mesh(headG,ink,g,0,1.84,0);
 mesh(eyeG,EYE,head,.1,.04,.26,false);mesh(eyeG,EYE,head,-.1,.04,.26,false);
 const band=mesh(bandG,mat(col),head,0,.08,0);band.rotation.x=Math.PI/2;
 mesh(scarfG,mat(col),g,0,1.5,0);const tail=mesh(tailG,mat(col),g,.08,1.36,-.2);tail.rotation.x=.5;
 const limb=(x,y,len)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);mesh(limbG,ink,p).scale.y=len;return p;};
 const armR=limb(-.19,1.45,.66),armL=limb(.19,1.45,.66),legR=limb(-.13,.95,.95),legL=limb(.13,.95,.95);
 if(hat==='cone')mesh(new THREE.ConeGeometry(.34,.62,8),mat('#ffb020'),head,0,.43,0);
 if(hat==='beanie'){mesh(new THREE.SphereGeometry(.33,12,8,0,TAU,0,Math.PI/2),mat('#e03131'),head,0,.08,0);mesh(new THREE.SphereGeometry(.09,8,6),mat('#fff'),head,0,.43,0);}
 if(hat==='crown'){const cr=mesh(new THREE.CylinderGeometry(.3,.27,.22,5,1,true),mat('#f5c542',{metalness:.6,roughness:.3,side:THREE.DoubleSide}),head,0,.36,0);for(let k=0;k<5;k++){const a=k/5*TAU;mesh(new THREE.ConeGeometry(.06,.16,4),mat('#f5c542',{metalness:.6,roughness:.3}),head,Math.cos(a)*.28,.53,Math.sin(a)*.28);}}
 if(hat==='tophat'){mesh(new THREE.CylinderGeometry(.42,.42,.04,16),INK(),head,0,.27,0);mesh(new THREE.CylinderGeometry(.25,.27,.5,14),INK(),head,0,.52,0);mesh(new THREE.CylinderGeometry(.272,.272,.08,14),mat('#e03131'),head,0,.33,0);}
 if(hat==='horns'){for(const s of [-1,1]){const h=mesh(new THREE.ConeGeometry(.07,.32,5),mat('#22b8cf',{emissive:'#0b3a4a'}),head,s*.2,.32,0);h.rotation.z=-s*.5;}}
 if(hat==='cap'){mesh(new THREE.CylinderGeometry(.33,.33,.16,12),mat('#2f3b8f'),head,0,.27,0);mesh(new THREE.BoxGeometry(.4,.04,.26),mat('#2f3b8f'),head,0,.2,.3);}
 scene.add(g);
 return {g,head,armR,armL,legR,legL,gun:null,gunLen:.5,phase:Math.random()*6};
}
function setGun(st,key){
 if(st.gun)st.armR.remove(st.gun);const W=WEAPONS[key];
 if(!gunGeo[key])gunGeo[key]=new THREE.BoxGeometry(.14,.18,W.len);
 const gg=new THREE.Group();inked(mesh(gunGeo[key],mat(W.col),gg,0,0,W.len/2-.12));mesh(gripG,INK(),gg,0,-.14,0);mesh(barrelG,INK(),gg,0,.01,W.len-.12+.12);
 if(key==='launcher')mesh(new THREE.CylinderGeometry(.16,.16,.3,10),mat('#16161d'),gg,0,.12,.1).rotation.x=Math.PI/2;
 gg.rotation.x=Math.PI/2;gg.position.y=-.62;st.armR.add(gg);st.gun=gg;st.gunLen=W.len+.12;
}
function animStick(st,spd,dt,aim,pitch=0,air=false){
 const k=Math.min(1,spd/6);if(k>.05)st.phase+=dt*(4+spd*1.3);
 const sw=Math.sin(st.phase)*.85*k;
 if(air){st.legR.rotation.x=-.6;st.legL.rotation.x=.4;}else{st.legR.rotation.x=sw;st.legL.rotation.x=-sw;}
 if(aim){st.armR.rotation.set(-Math.PI/2-pitch,0,.12);st.armL.rotation.set(-Math.PI/2-pitch+.05,0,-.42);}
 else{st.armR.rotation.set(-sw*.8,0,.12);st.armL.rotation.set(sw*.8,0,-.12);}
 st.head.position.y=1.84+Math.abs(Math.sin(st.phase))*.05*k;
}
const muzzleOf=st=>{st.g.updateMatrixWorld(true);return st.gun.localToWorld(new V3(0,.01,st.gunLen));};

/* ---------- player ---------- */
const player={pos:new V3(0,0,-7),vel:new V3(),yaw:0,pitch:-.08,onGround:true,stick:makeStick('#ff4d6d')};player.stick.g.rotation.order='YXZ';
function recolorPlayer(){const old=player.stick;scene.remove(old.g);player.stick=makeStick(safeColP(P.cos.col),P.cos.hat);player.stick.g.rotation.order='YXZ';const w=P.weapons[P.cur];setGun(player.stick,w?w.key:'pencil');}
const safeColP=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:'#ff4d6d';
const PE={pos:player.pos,isPlayer:true};
let started=false,dead=false,deadT=0,invuln=0;
const alive=ent=>ent===PE?(started&&!dead&&P.hp>0):!ent.dead;
const inCampPos=q=>q.x*q.x+q.z*q.z<26*26, inCamp=()=>inCampPos(player.pos);
const distToPlayer=v=>Math.hypot(v.x-player.pos.x,v.z-player.pos.z);

/* ---------- NPCs ---------- */
const npcs=[];
function makeNPC(kind,name,col,hat,x,z,tag){const st=makeStick(col,hat);st.g.position.set(x,0,z);st.g.rotation.y=Math.atan2(-x,-z);animStick(st,0,0,false);const lb=sprite(textMat(name,{size:34}),3.4);lb.position.y=2.7;st.g.add(lb);let mk=null;if(tag){mk=sprite(textMat(tag,{size:58,bg:'#ffd43b',w:128,h:96}),1.2);mk.scale.set(.9,.68,1);mk.position.y=3.4;st.g.add(mk);}npcs.push({kind,st,pos:new V3(x,0,z),mk});}
makeNPC('shop','Quartermaster Nib · Shop','#ffb020','cone',9,-4,'$');
makeNPC('quest','Captain Ink · Quests','#4dabf7','cap',-9,-4,'!');
makeNPC('gate','Gatekeeper Quill · Dungeons','#e64980','horns',0,10,'⚔');


/* ---------- pet models ---------- */
const petG={body:new THREE.IcosahedronGeometry(.3,1),ear:new THREE.ConeGeometry(.09,.24,5),flop:new THREE.BoxGeometry(.08,.22,.14),long:new THREE.BoxGeometry(.07,.38,.05),shell:new THREE.SphereGeometry(.36,10,6,0,TAU,0,Math.PI/2),wing:new THREE.PlaneGeometry(.55,.26),glow:new THREE.SphereGeometry(.16,10,8),eye:new THREE.SphereGeometry(.05,8,6),beye:new THREE.SphereGeometry(.1,10,8),tail:new THREE.ConeGeometry(.09,.4,5)};
const petWhite=new THREE.MeshBasicMaterial({color:'#ffffff'});
function makePet(key){
 const d=PETS[key],g=new THREE.Group(),c=mat(d.col),ink=INK(),root=new THREE.Group();g.add(root);
 const body=inked(mesh(petG.body,c,root),30);
 const wingM=new THREE.MeshStandardMaterial({color:d.col,side:THREE.DoubleSide,transparent:true,opacity:.85});const wings=[];
 const E=(x,y,z,big)=>{if(big){mesh(petG.beye,petWhite,root,x,y,z,false);mesh(petG.eye,ink,root,x,y,z+.07,false);}else mesh(petG.eye,ink,root,x,y,z,false);};
 if(key==='pup'){E(.1,.08,.26);E(-.1,.08,.26);const a=mesh(petG.flop,mat('#a0673a'),root,.24,.14,0);a.rotation.z=-.4;const b=mesh(petG.flop,mat('#a0673a'),root,-.24,.14,0);b.rotation.z=.4;const t=mesh(petG.tail,c,root,0,.1,-.32);t.rotation.x=-1;}
 if(key==='turtle'){body.scale.set(1,.65,1.1);inked(mesh(petG.shell,mat('#2b8a3e'),root,0,.05,0),30);E(.08,.02,.3);E(-.08,.02,.3);}
 if(key==='fox'){E(.1,.07,.26);E(-.1,.07,.26);mesh(petG.ear,c,root,.13,.32,0);mesh(petG.ear,c,root,-.13,.32,0);const t=mesh(petG.tail,mat('#fff4e6'),root,0,.08,-.36);t.rotation.x=-1.3;t.scale.setScalar(1.4);}
 if(key==='bunny'){E(.1,.06,.26);E(-.1,.06,.26);const a=mesh(petG.long,c,root,.09,.42,0);a.rotation.z=-.15;const b=mesh(petG.long,c,root,-.09,.42,0);b.rotation.z=.15;}
 if(key==='firefly'){body.scale.setScalar(.6);E(.06,.05,.16);E(-.06,.05,.16);const gl=mesh(petG.glow,new THREE.MeshBasicMaterial({color:'#f4fce3'}),root,0,-.05,-.2,false);gl.scale.set(1,1,1.4);}
 if(key==='owl'){E(.11,.06,.22,true);E(-.11,.06,.22,true);mesh(petG.ear,c,root,.15,.3,0);mesh(petG.ear,c,root,-.15,.3,0);}
 if(key==='dragon'){E(.1,.08,.26);E(-.1,.08,.26);mesh(petG.ear,mat('#f5c542'),root,.1,.32,.05);mesh(petG.ear,mat('#f5c542'),root,-.1,.32,.05);const t=mesh(petG.tail,c,root,0,0,-.38);t.rotation.x=-1.4;}
 if(d.fly||key==='owl'){for(const s of [1,-1]){const w=new THREE.Mesh(petG.wing,wingM);w.position.set(s*.32,.05,-.05);w.rotation.y=s*.2;root.add(w);wings.push({w,s});}}
 scene.add(g);return {g,root,wings,key,fly:!!d.fly,ph:Math.random()*6};
}
function disposePet(o){if(o)scene.remove(o.g);}

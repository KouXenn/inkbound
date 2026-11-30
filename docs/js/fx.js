'use strict';
/* ================= PROJECTILES & FX ================= */
const ebul=[],rockets=[],tracers=[],debris=[],rings=[],flashes=[];
const bulG=new THREE.BoxGeometry(.42,.42,.42);
for(let i=0;i<90;i++){const m=new THREE.Mesh(bulG,new THREE.MeshBasicMaterial({color:'#7b5cff'}));m.visible=false;scene.add(m);ebul.push({m,v:new V3(),life:0,on:false,dmg:0,src:null});}
const ECOL=['#7b5cff','#ff3b5c','#e64980','#22b8cf','#ffd43b'];
function shootE(o,v,dmg,col,src,vis,noNet){const b=ebul.find(b=>!b.on);if(!b)return;b.on=true;b.m.visible=true;b.m.position.copy(o);b.v.copy(v);b.life=3.2;b.dmg=dmg;b.src=src;b.vis=!!vis;b.m.material.color.set(col);if(isHost&&!vis&&!noNet&&netActive())netEv(['b',Math.round(o.x*10),Math.round(o.y*10),Math.round(o.z*10),Math.round(v.x*10),Math.round(v.y*10),Math.round(v.z*10),ECOL.indexOf(col)]);}
const rocketG=new THREE.SphereGeometry(.28,10,8);
for(let i=0;i<8;i++){const m=new THREE.Mesh(rocketG,new THREE.MeshBasicMaterial({color:'#16161d'}));m.visible=false;scene.add(m);rockets.push({m,v:new V3(),life:0,on:false,dmg:0,rad:6});}
function spawnRocket(o,dir,dmg,rad){const r=rockets.find(r=>!r.on);if(!r)return;r.on=true;r.m.visible=true;r.m.position.copy(o);r.v.copy(dir).multiplyScalar(50);r.life=3;r.dmg=dmg;r.rad=rad;}
function explode(pos,dmg,rad){
 burst(pos,'#7b5cff',22,10,.3);burst(pos,'#16161d',12,8,.22);ring(pos,rad,'#7b5cff',.4);flash(pos,rad*.6,'#b197fc');
 const d=distToPlayer(pos);if(d<50){SFX.boom(.4);shake=Math.max(shake,.25*(1-d/50));}
 for(const e of enemies){if(!e.alive)continue;const c=enemyCenter(e),dd=c.distanceTo(pos)-e.t.s*.5;if(dd<rad){const crit=Math.random()<D.crit;const kd=c.clone().sub(pos).setY(0).normalize();hitEnemy(e,Math.round(dmg*(1-Math.max(0,dd)/rad*.6)*(crit?1.8:1)),PE,crit,c,kd,5);}}
 pvpSplash(pos,dmg,rad);
}
const trG=new THREE.CylinderGeometry(.035,.035,1,5);trG.rotateX(Math.PI/2);trG.translate(0,0,.5);
for(let i=0;i<48;i++){const m=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({color:'#16161d',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);tracers.push({m,life:0});}
let trI=0;
function tracer(a,b,col,w=1,dur=.08){const t=tracers[trI=(trI+1)%tracers.length];t.m.visible=true;t.m.position.copy(a);t.m.lookAt(b);t.m.scale.set(w,w,Math.max(.01,a.distanceTo(b)));t.m.material.color.set(col);t.m.material.opacity=.9;t.life=t.max=dur;}
for(let i=0;i<180;i++){const m=new THREE.Mesh(G.cube,mat('#ffffff'));m.visible=false;m.castShadow=false;scene.add(m);debris.push({m,v:new V3(),life:0,sp:new V3(),s:1});}
let dbI=0;
function burst(pos,col,n,spd=8,size=.3){const mt=mat(col,{roughness:.45});for(let i=0;i<n;i++){const d=debris[dbI=(dbI+1)%debris.length];d.m.material=mt;d.m.visible=true;d.m.position.copy(pos);d.v.set(rand(-1,1),rand(.3,1.4),rand(-1,1)).normalize().multiplyScalar(spd*rand(.4,1));d.life=rand(.6,1.2);d.s=size*rand(.6,1.3);d.m.scale.setScalar(d.s);d.sp.set(rand(-8,8),rand(-8,8),0);}}
const ringG=new THREE.RingGeometry(.85,1,48);
for(let i=0;i<10;i++){const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);rings.push({m,life:0,dur:1,rad:1});}
function ring(pos,rad,col,dur){const r=rings.find(r=>r.life<=0)||rings[0];r.m.visible=true;r.m.position.set(pos.x,gy(pos.x,pos.z)+.12,pos.z);r.m.material.color.set(col);r.life=r.dur=dur;r.rad=rad;}
const flG=new THREE.SphereGeometry(1,14,10);
for(let i=0;i<6;i++){const m=new THREE.Mesh(flG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);flashes.push({m,life:0,rad:1});}
function flash(pos,rad,col){const f=flashes.find(f=>f.life<=0)||flashes[0];f.m.visible=true;f.m.position.copy(pos);f.m.material.color.set(col);f.life=.25;f.rad=rad;}
const muzM=new THREE.Mesh(new THREE.OctahedronGeometry(.2,0),new THREE.MeshBasicMaterial({color:'#ffe066'}));muzM.visible=false;scene.add(muzM);
let muzT=0,hitSnd=0,shake=0;


/* ink splats (kill decals) */
const splatTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';for(let i=0;i<14;i++){const a=Math.random()*TAU,d=Math.random()*38,r=8+Math.random()*22;g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,r,0,TAU);g.fill();}for(let i=0;i<10;i++){const a=Math.random()*TAU,d=44+Math.random()*16;g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,2+Math.random()*4,0,TAU);g.fill();}return new THREE.CanvasTexture(c);})();
const splats=[];const splatG=new THREE.PlaneGeometry(1,1);splatG.rotateX(-Math.PI/2);
for(let i=0;i<50;i++){const m=new THREE.Mesh(splatG,new THREE.MeshBasicMaterial({map:splatTex,color:'#16161d',transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;scene.add(m);splats.push({m,life:0});}
let spI=0;
function splat(x,z,size,col){const s=splats[spI=(spI+1)%splats.length];s.m.visible=true;s.m.position.set(x,gy(x,z)+.06,z);s.m.rotation.y=Math.random()*TAU;s.m.scale.setScalar(size);s.m.material.color.set(Math.random()<.5?'#16161d':col);s.m.material.opacity=.6;s.life=25;}
/* cosmetic trails */
const trails=[];const trailG=new THREE.OctahedronGeometry(.09,0);
for(let i=0;i<90;i++){const m=new THREE.Mesh(trailG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);trails.push({m,life:0,vy:0});}
let tlI=0;const TRAILCOL={ink:()=> '#16161d',sparkle:()=>Math.random()<.5?'#fff3bf':'#ffffff',rainbow:()=>'hsl('+((performance.now()/6)%360|0)+',90%,60%)',flame:()=>Math.random()<.5?'#ff922b':'#ffd43b'};
function trailPuff(pos,kind){const f=TRAILCOL[kind];if(!f)return;const t=trails[tlI=(tlI+1)%trails.length];t.m.visible=true;t.m.position.set(pos.x+rand(-.25,.25),pos.y+rand(.1,.6),pos.z+rand(-.25,.25));t.m.material.color.set(f());t.m.material.opacity=.9;t.life=.8;t.vy=kind==='ink'?-1.5:kind==='flame'?1.6:.6;t.m.scale.setScalar(kind==='flame'?1.5:1);}
/* lancer laser lines + warden shields */
const laserM=new THREE.LineBasicMaterial({color:'#ff2d55',transparent:true,opacity:.8});
function setLaser(e,on,to){if(!e.laser){if(!on)return;const g=new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]);e.laser=new THREE.Line(g,laserM);e.laser.frustumCulled=false;scene.add(e.laser);}
 e.laser.visible=on;if(on){const p=e.laser.geometry.attributes.position,o=enemyCenter(e);p.setXYZ(0,o.x,o.y,o.z);p.setXYZ(1,to.x,to.y,to.z);p.needsUpdate=true;}}
const shieldG=new THREE.SphereGeometry(1,16,12),shieldM=new THREE.MeshBasicMaterial({color:'#4dabf7',transparent:true,opacity:.22,depthWrite:false});
function setShield(e,on){if(!e.shieldM){if(!on)return;e.shieldM=new THREE.Mesh(shieldG,shieldM);e.shieldM.scale.setScalar(e.t.s*.95+.4);e.cube.parent.add(e.shieldM);}e.shieldM.visible=on;if(on)e.shieldM.position.y=e.cube.position.y;}
function updFx(dt){
 for(const b of ebul){if(!b.on)continue;b.life-=dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*8;b.m.rotation.y+=dt*6;const q=b.m.position;let kill=b.life<=0||q.y<gy(q.x,q.z)+.05||(q.x*q.x+q.z*q.z<25*25);
  if(!kill&&!b.vis){const chk=ent=>{if(!alive(ent))return false;const dx=q.x-ent.pos.x,dz=q.z-ent.pos.z,dy=q.y-ent.pos.y;return dx*dx+dz*dz<.6&&dy>-.2&&dy<2.2;};if(chk(PE)){hurt(PE,b.dmg,b.src);kill=true;}else for(const a of remoteEnts())if(chk(a)){hurt(a,b.dmg,b.src);kill=true;break;}}
  if(kill){b.on=false;b.m.visible=false;}}
 for(const r of rockets){if(!r.on)continue;r.life-=dt;r.v.y-=4*dt;r.m.position.addScaledVector(r.v,dt);const q=r.m.position;let boom=r.life<=0||q.y<gy(q.x,q.z)+.15;if(!boom)for(const e of enemies){if(e.alive&&enemyCenter(e).distanceTo(q)<e.t.s*.72+.35){boom=true;break;}}if(!boom&&pvpOn)for(const o of others.values())if(canPvp(o)&&o.st.g.position.distanceTo(q)<1.6){boom=true;break;}if(Math.random()<.6)burst(q,'#7b5cff',1,1,.12);if(boom){r.on=false;r.m.visible=false;explode(q.clone(),r.dmg,r.rad);}}
 for(const t of tracers)if(t.life>0){t.life-=dt;t.m.material.opacity=Math.max(0,t.life/t.max)*.9;if(t.life<=0)t.m.visible=false;}
 for(const d of debris)if(d.life>0){d.life-=dt;d.v.y-=20*dt;d.m.position.addScaledVector(d.v,dt);const fl=gy(d.m.position.x,d.m.position.z)+d.s/2;if(d.m.position.y<fl){d.m.position.y=fl;d.v.y*=-.35;d.v.x*=.7;d.v.z*=.7;}d.m.rotation.x+=d.sp.x*dt;d.m.rotation.y+=d.sp.y*dt;if(d.life<.3)d.m.scale.setScalar(Math.max(.001,d.s*d.life/.3));if(d.life<=0)d.m.visible=false;}
 for(const r of rings)if(r.life>0){r.life-=dt;const k=1-r.life/r.dur;r.m.scale.setScalar(.3+k*r.rad);r.m.material.opacity=(1-k)*.8;if(r.life<=0)r.m.visible=false;}
 for(const f of flashes)if(f.life>0){f.life-=dt;const k=1-f.life/.25;f.m.scale.setScalar(.2+k*f.rad);f.m.material.opacity=(1-k)*.7;if(f.life<=0)f.m.visible=false;}
 for(const s of splats)if(s.life>0){s.life-=dt;if(s.life<5)s.m.material.opacity=.6*s.life/5;if(s.life<=0)s.m.visible=false;}
 for(const t of trails)if(t.life>0){t.life-=dt;t.m.position.y+=t.vy*dt;t.m.material.opacity=t.life/.8*.9;if(t.life<=0)t.m.visible=false;}
}

'use strict';
/* ================= ENEMIES ================= */
let enemies=[],eidN=1;
const fillG=new THREE.PlaneGeometry(1,1);fillG.translate(.5,0,0);
const barBgM=new THREE.MeshBasicMaterial({color:'#16161d',depthWrite:false}),barFgM=new THREE.MeshBasicMaterial({color:'#ff4d6d',depthWrite:false});
const slitM=new THREE.MeshBasicMaterial({color:'#fff6a8'}),bossSlitM=new THREE.MeshBasicMaterial({color:'#ff3b5c'});
const labelCache=new Map();
function enemyLabel(type,lvl){const hard=lvl>P.lvl+2;const k=type+lvl+hard;if(!labelCache.has(k))labelCache.set(k,textMat(ET[type].boss?ET[type].n:`Lv${lvl} ${ET[type].n}`,{size:36,col:hard?'#e03131':'#16161d'}));return labelCache.get(k);}
function spawnEnemy(type,x,z,lvl,zone,id){
 const t=ET[type],s=t.s,g=new THREE.Group();
 const tess=type==='tesseract';
 const m=new THREE.MeshStandardMaterial({color:t.col,roughness:.35,metalness:.08,flatShading:true,transparent:tess,opacity:tess?.3:1,depthWrite:!tess});
 const baseEm=new THREE.Color(type==='golden'?'#6b4f00':type==='monolith'?'#160c2e':tess?'#0b3a4a':'#000000');m.emissive.copy(baseEm);
 const cube=inked(mesh(G.cube,m,g,0,s/2,0));cube.scale.setScalar(s);cube.rotation.order='YXZ';
 if(t.flat)cube.scale.set(s,s*.28,s);
 let inner=null;
 if(tess){inner=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#0b7285',emissive:'#063c47',roughness:.3,flatShading:true}),cube));inner.scale.setScalar(.48);}
 else{const slit=mesh(G.plane,t.boss?bossSlitM:slitM,cube,0,.12,.505,false);slit.scale.set(t.boss?.7:.55,t.boss?.12:.16,1);}
 const bar=new THREE.Group();mesh(G.plane,barBgM,bar,0,0,0,false).scale.set(1.75,.24,1);const fill=mesh(fillG,barFgM,bar,-.8,0,.01,false);fill.scale.set(1.6,.14,1);bar.position.y=s+.85;bar.visible=false;g.add(bar);
 const label=new THREE.Sprite(enemyLabel(type,lvl));label.scale.set(2.6,2.6*96/512,1);label.position.y=s+1.35;label.visible=false;g.add(label);
 g.position.set(x,gy(x,z),z);scene.add(g);
 const boss=!!t.boss;
 const e={id:id||eidN++,type,t,lvl,zone,g,cube,inner,mat:m,baseEm,bar,fill,label,alive:true,hp:boss?t.hp:Math.round(t.hp*(1+(lvl-1)*.28)),dmg:boss?t.dmg:t.dmg*(1+(lvl-1)*.16),home:new V3(x,0,z),wander:new V3(x,0,z),wt:0,think:Math.random()*.4,cd:rand(.5,1.5),flash:0,anim:Math.random()*6,target:null,threat:null,tag:false,windup:0,strafe:Math.random()<.5?1:-1,spMul:rand(.9,1.1),life:type==='golden'?90:null,kb:new V3(),shieldT:0,aimT:0,aimAt:new V3()};
 if(t.fly){e.altC=t.fly;e.dive=0;e.wings=[];const wm=new THREE.MeshLambertMaterial({color:t.col,side:THREE.DoubleSide});
  for(const sd of [-1,1]){const w=new THREE.Mesh(G.plane,wm);w.scale.set(1.5,.7,1);w.position.set(sd*.95,.15,0);w.rotation.x=-Math.PI/2;const piv=new THREE.Group();piv.add(w);piv.userData.sd=sd;cube.add(piv);e.wings.push(piv);}}
 e.maxhp=e.hp;if(boss){e.label.scale.set(6,6*96/512,1);e.label.position.y=s+4;}
 decorate(e);
 enemies.push(e);return e;
}
const enemyCenter=e=>new V3(e.g.position.x,e.g.position.y+e.cube.position.y,e.g.position.z);
function removeEnemy(e){e.alive=false;scene.remove(e.g);e.mat.dispose();if(e.laser){scene.remove(e.laser);e.laser.geometry.dispose();}if(e===petS.mark)petS.mark=null;}
function findTarget(p,r){let best=null,bd=r*r;const c=ent=>{if(!alive(ent))return;const q=ent.pos;if(inCampPos(q))return;const dx=q.x-p.x,dz=q.z-p.z,d2=(dx*dx+dz*dz)*tauntMul(ent)*tauntMul(ent);if(d2<bd){bd=d2;best=ent;}};c(PE);for(const a of remoteEnts())c(a);return best;}
function collide(p,rad,camp){
 for(const o of OB){const dx=p.x-o.x,dz=p.z-o.z,rr2=o.r+rad;if(Math.abs(dx)<rr2&&Math.abs(dz)<rr2){const d2=dx*dx+dz*dz;if(d2<rr2*rr2){const d=Math.sqrt(d2)||.01;p.x=o.x+dx/d*rr2;p.z=o.z+dz/d*rr2;}}}
 if(p.x>INST_X){clampInst(p,rad);return;}
 const r=Math.hypot(p.x,p.z);if(r>WR-1.5){p.x*=(WR-1.5)/r;p.z*=(WR-1.5)/r;}
 if(camp&&r<27.5){const k=27.5/(r||.01);p.x*=k;p.z*=k;}
}
function newWander(e){for(let i=0;i<6;i++){const x=e.home.x+rand(-18,18),z=e.home.z+rand(-18,18);if(Math.hypot(x,z)>30&&Math.hypot(x,z)<WR-4){e.wander.set(x,0,z);return;}}e.wander.copy(e.home);}
function hurtAround(p,rad,dmg,src){const hit=ent=>{if(alive(ent)&&Math.hypot(ent.pos.x-p.x,ent.pos.z-p.z)<rad)hurt(ent,dmg,src);};hit(PE);for(const a of remoteEnts())hit(a);}
function shootRing(x,y,z,n,off,spd,dmg,col,arc,src){
 arc=arc||TAU;for(let i=0;i<n;i++){const a=off+(arc===TAU?i/n*TAU:(i/(n-1)-.5)*arc),dx=Math.cos(a),dz=Math.sin(a);shootE(new V3(x+dx*1.5,y,z+dz*1.5),new V3(dx*spd,0,dz*spd),dmg,col,src,false,true);}
 if(netActive())netEv(['r',Math.round(x*10),Math.round(z*10),n,Math.round(off*100),Math.round(spd*10),ECOL.indexOf(col),Math.round(y*10),Math.round(arc*100)]);
 if(distToPlayer({x,z})<60)SFX.bolt();
}
function updEnemy(e,dt){
 const t=e.t,p=e.g.position,c=e.cube,s=t.s;
 e.anim+=dt;e.think-=dt;e.cd-=dt;
 if(e.flash>0){e.flash-=dt;e.mat.emissive.setRGB(.9,.9,.9);}else e.mat.emissive.copy(e.baseEm);
 const near=distToPlayer(p);
 const show=near<38&&(e.hp<e.maxhp||e.target||near<20);
 e.label.visible=show;e.bar.visible=show&&!t.boss;
 if(e.bar.visible){e.fill.scale.x=Math.max(.001,e.hp/e.maxhp)*1.6;e.bar.quaternion.copy(camera.quaternion);}
 if(e.shieldT>0)e.shieldT-=dt;setShield(e,e.shieldT>0);
 if(t.ai==='boss')return updBoss(e,dt);
 if(t.ai==='boss2')return updBoss2(e,dt);
 if(t.ai==='elder')return updElder(e,dt);
 if(t.ai==='dragon')return updDragon(e,dt);
 if(t.ai==='mecha')return updMecha(e,dt);
 if(e.rotors)for(const r of e.rotors)r.rotation.y+=dt*30*r.userData.spin;
 if(e.spin)e.spin.rotation.z+=dt*2;
 if(e.life!=null){e.life-=dt;if(e.life<=0){removeEnemy(e);toast('The Golden Cube slipped away…');return;}}
 if(e.target&&(!alive(e.target)||inCampPos(e.target.pos)))e.target=null;
 if(e.think<=0){e.think=.35+Math.random()*.2;
  if(t.ai==='flee')e.threat=findTarget(p,22);
  else{if(e.target&&Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>(e.tag?60:t.ai==='sniper'?48:36))e.target=null;if(!e.target)e.target=findTarget(p,e.tag?40:t.ai==='sniper'?38:24);}
  if(t.ai==='support')for(const o of enemies)if(o!==e&&o.alive&&!o.t.boss&&o.g.position.distanceTo(p)<9)o.shieldT=.8;}
 let mvx=0,mvz=0,face=null,sp=t.sp*e.spMul;
 if(Math.hypot(p.x-e.home.x,p.z-e.home.z)>75){e.target=null;e.tag=false;e.wander.copy(e.home);}
 if(t.ai!=='sniper'||e.aimT<=0)setLaser(e,false);
 if(e.windup>0){e.windup-=dt;sp=0;if(e.windup<=0){ring(p,5.5,'#ff9f1c',.45);burst(new V3(p.x,p.y+.3,p.z),'#c9b79c',12,7,.25);hurtAround(p,5.5,e.dmg,e);if(t.slamFx==='poison'){statusAround(p,5.5,'poison',5,e.dmg*.18);burst(new V3(p.x,p.y+.5,p.z),'#40c057',14,6,.2);}if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),55]);const d=near;if(d<30){shake=Math.max(shake,.45*(1-d/30));SFX.boom(.25);}}}
 else if(e.target&&t.ai!=='flee'){
  const tp=e.target.pos,dx=tp.x-p.x,dz=tp.z-p.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;face=Math.atan2(nx,nz);
  if(t.ai==='melee'||t.ai==='glitch'){if(t.ai==='glitch')aiGlitch(e,dt,tp,d);if(d>t.rng+s*.45){mvx=nx;mvz=nz;}else if(e.cd<=0){e.cd=t.cd;hurt(e.target,e.dmg,e);e.lunge=.2;}}
  else if(t.ai==='turret')aiTurret(e,dt,tp,d);
  else if(t.ai==='ranged'||t.ai==='support'){const far=t.ai==='support'?18:19,close=t.ai==='support'?12:11;if(d>far){mvx=nx;mvz=nz;}else if(d<close){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.6;mvz=nx*e.strafe*.6;if(Math.random()<dt*.4)e.strafe*=-1;}
   if(e.cd<=0&&d<32){e.cd=t.cd*rand(.8,1.25);const o=enemyCenter(e);const aim=new V3(tp.x+rand(-.8,.8),tp.y+1.2+rand(-.4,.4),tp.z+rand(-.8,.8));shootE(o,aim.sub(o).normalize().multiplyScalar(21),e.dmg,t.ai==='support'?'#22b8cf':'#7b5cff',e);if(near<40)SFX.bolt();}}
  else if(t.ai==='sniper'){
   if(e.aimT>0){e.aimT-=dt;sp=0;e.aimAt.set(tp.x,tp.y+1.2,tp.z);setLaser(e,true,e.aimAt);
    if(e.aimT<=0){setLaser(e,false);const o=enemyCenter(e);shootE(o,e.aimAt.clone().sub(o).normalize().multiplyScalar(70),e.dmg,'#e64980',e);if(near<50)tone(1200,.12,'sawtooth',.06,.3);e.cd=t.cd*rand(.8,1.2);}}
   else{if(d>30){mvx=nx;mvz=nz;}else if(d<20){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.4;mvz=nx*e.strafe*.4;if(Math.random()<dt*.3)e.strafe*=-1;}
    if(e.cd<=0&&d<42){e.aimT=1.15;if(near<45)tone(880,.5,'sine',.035,1.6);}}}
  else if(t.ai==='swoop'){ // circle overhead, then dive at the target
   if(e.dive>0){e.dive-=dt;mvx=nx;mvz=nz;sp=t.sp*2.3;if(d<t.rng&&!e.hitDone&&e.altC<3){e.hitDone=true;hurt(e.target,e.dmg,e);e.dive=Math.min(e.dive,.3);}}
   else{if(d>10){mvx=nx;mvz=nz;}else{mvx=-nz*e.strafe;mvz=nx*e.strafe;if(Math.random()<dt*.3)e.strafe*=-1;}
    if(e.cd<=0&&d<16){e.dive=1.15;e.cd=t.cd*rand(.85,1.2);e.hitDone=false;if(near<40)tone(520,.35,'sawtooth',.04,.2);}}}
  else if(t.ai==='slam'){if(d>t.rng){mvx=nx;mvz=nz;}else if(e.cd<=0){e.windup=.75;e.cd=t.cd;}}
  else if(t.ai==='witch'||t.ai==='drake'){if(d>19){mvx=nx;mvz=nz;}else if(d<11){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.6;mvz=nx*e.strafe*.6;if(Math.random()<dt*.4)e.strafe*=-1;}
   if(e.cd<=0&&d<26){e.cd=t.cd*rand(.85,1.25);if(t.ai==='witch')witchThrow(e,e.target);else{const o=enemyCenter(e),aim=new V3(tp.x+rand(-.6,.6),tp.y+1.1,tp.z+rand(-.6,.6));shootE(o,aim.sub(o).normalize().multiplyScalar(23),e.dmg,'#fd7e14',e);if(near<40)noise(.25,.1,700,.6);}}}
  else if(t.ai==='broom'){if(d>13){mvx=nx;mvz=nz;}else{mvx=-nz*e.strafe;mvz=nx*e.strafe;if(Math.random()<dt*.3)e.strafe*=-1;}
   if(e.cd<=0&&d<22){e.cd=t.cd*rand(.85,1.2);witchThrow(e,e.target);}}
 }else if(t.ai==='flee'&&e.threat){const dx=p.x-e.threat.pos.x,dz=p.z-e.threat.pos.z,d=Math.hypot(dx,dz)||1;mvx=dx/d;mvz=dz/d;face=Math.atan2(mvx,mvz);}
 else{e.wt-=dt;const dx=e.wander.x-p.x,dz=e.wander.z-p.z,d=Math.hypot(dx,dz);if(d<1.5||e.wt<=0){e.wt=rand(3,8);newWander(e);}else{mvx=dx/d*.45;mvz=dz/d*.45;face=Math.atan2(dx,dz);}}
 for(const o of enemies){if(o===e||!o.alive)continue;const dx=p.x-o.g.position.x,dz=p.z-o.g.position.z,r2=(s+o.t.s)*.55,d2=dx*dx+dz*dz;if(d2<r2*r2&&d2>1e-4){const d=Math.sqrt(d2),pu=(r2-d)/r2*1.5;mvx+=dx/d*pu;mvz+=dz/d*pu;}}
 if(riverD(p.x,p.z)<5)sp*=.6;
 const step=sp*dt;p.x+=mvx*step+e.kb.x*dt;p.z+=mvz*step+e.kb.z*dt;e.kb.multiplyScalar(Math.max(0,1-dt*5));collide(p,s*.5,true);p.y=gy(p.x,p.z);
 if(t.fly){const want=e.dive>0?1.1:t.fly;e.altC+=(want-e.altC)*Math.min(1,dt*(e.dive>0?3.2:1.4));}
 const moved=Math.hypot(mvx,mvz)*step;
 if(face!=null)c.rotation.y=lerpAngle(c.rotation.y,face,Math.min(1,dt*6));
 animEnemy(e,dt,moved);
}
function flap(e){if(!e.wings)return;const a=Math.sin(e.anim*(e.dive>0?6:10))*.55;for(const w of e.wings)w.rotation.z=a*w.userData.sd;}
function animEnemy(e,dt,moved){
 const c=e.cube,s=e.t.s;
 if(e.t.fly){c.position.y=s/2+e.altC+Math.sin(e.anim*2.2)*.35;c.rotation.x=e.dive>0?.5:Math.sin(e.anim*1.3)*.08;flap(e);return;}
 if(e.type==='cubelet'){c.position.y=s/2+(moved>.001?Math.abs(Math.sin(e.anim*10))*.8:0);c.rotation.x+=moved*2.2;}
 else if(e.type==='blocker'||e.type==='warden')c.position.y=s/2+.7+Math.sin(e.anim*2.2)*.3;
 else if(e.type==='lancer'){c.position.y=s/2+1.2+Math.sin(e.anim*3)*.2;c.rotation.z=Math.sin(e.anim*2)*.2;}
 else if(e.type==='brick'){if(e.windup>0)c.position.y=s/2+(.75-e.windup)/.75*2.6;else{c.position.y+=(s/2-c.position.y)*Math.min(1,dt*20);c.rotation.x+=moved/(s*.5);}}
 else if(e.type==='splitter'||e.type==='tiler'){const k=1+Math.sin(e.anim*6)*.07;c.scale.set(s*k,s/k,s*k);c.position.y=s/2/k;}
 else if(e.type==='tile'){c.position.y=s*.16+(moved>.001?Math.abs(Math.sin(e.anim*12))*.35:0);c.rotation.y+=dt*6;}
 else if(e.type==='golden'){c.rotation.y+=dt*4;c.position.y=s/2+.6+Math.sin(e.anim*4)*.3;if(Math.random()<dt*6)burst(enemyCenter(e),'#ffe066',1,2,.12);}
 if(e.lunge>0){e.lunge-=dt;c.scale.setScalar(s*(1+e.lunge*.6));if(e.t.flat)c.scale.y=s*.28;}else if(!['splitter','tiler','tile'].includes(e.type)&&!e.t.boss)c.scale.setScalar(s);
}
/* ---------- bosses ---------- */
let bossE=null,bossT=0,bossOb=null,boss2E=null,boss2T=0;
function spawnBoss(){bossE=spawnEnemy('monolith',ARENA.x,ARENA.z,15,-2);Object.assign(bossE,{ringT:3,volT:2,sumT:10,awake:false,enraged:false});bossOb={x:ARENA.x,z:ARENA.z,r:5.6};OB.push(bossOb);}
function spawnBoss2(){boss2E=spawnEnemy('tesseract',ARENA2.x,ARENA2.z,22,-2);Object.assign(boss2E,{blinkT:6,spirT:2,spirA:0,sumT:12,awake:false,enraged:false});}
function bossLine(key,who,prio){say(who,VL[key],prio);if(netActive())netEv(['v',key]);}
function updBoss(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s;
 c.position.y=s/2+2.5+Math.sin(e.anim*1.2)*.6;c.rotation.y+=dt*(e.enraged?.6:.25);
 if(e.target&&(!alive(e.target)||Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>60))e.target=null;
 if(e.think<=0){e.think=.5;if(!e.target)e.target=findTarget(p,48);}
 if(e.target){
  if(!e.awake){e.awake=true;bossLine('mono_dare','mono',2);}
  const k=e.enraged?.6:1;e.ringT-=dt;e.volT-=dt;e.sumT-=dt;
  if(e.ringT<=0){e.ringT=4.5*k;shootRing(p.x,p.y+1.1,p.z,e.enraged?24:16,e.anim,13,e.dmg*.8,'#ff3b5c',TAU,e);}
  if(e.volT<=0){e.volT=1.9*k;const o=new V3(p.x,p.y+c.position.y,p.z),tp=e.target.pos;for(let i=0;i<3;i++){const aim=new V3(tp.x+rand(-1.5,1.5),tp.y+1.1,tp.z+rand(-1.5,1.5));shootE(o.clone(),aim.sub(o).normalize().multiplyScalar(24),e.dmg,'#7b5cff',e);}}
  if(e.sumT<=0){e.sumT=15*k;if(distToPlayer(p)<70)bossLine('mono_rise','mono',1);for(let i=0;i<3;i++){const a=rand(0,TAU),n=spawnEnemy('cubelet',p.x+Math.cos(a)*9,p.z+Math.sin(a)*9,12,-1);n.home.copy(e.arena||ARENA);n.target=e.target;dunTag(n,e);}}
  if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;e.mat.color.set('#4a1f6d');bossLine('mono_six','mono',2);}
 }else bossIdle(e,dt);
}
function updBoss2(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s;
 c.position.y=s/2+2+Math.sin(e.anim*1.6)*.5;c.rotation.x+=dt*.3;c.rotation.y+=dt*(e.enraged?.9:.45);if(e.inner){e.inner.rotation.x-=dt*1.2;e.inner.rotation.z+=dt*.9;}
 if(e.target&&(!alive(e.target)||Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>60))e.target=null;
 if(e.think<=0){e.think=.5;if(!e.target)e.target=findTarget(p,46);}
 if(e.target){
  if(!e.awake){e.awake=true;bossLine('tess_dare','tess',2);}
  const k=e.enraged?.62:1;e.spirT-=dt;e.blinkT-=dt;e.sumT-=dt;
  if(e.spirT<=0){e.spirT=.6*k;shootRing(p.x,p.y+1.2,p.z,e.enraged?8:6,e.spirA,15,e.dmg*.55,'#22b8cf',TAU/3,e);e.spirA+=.9;}
  if(e.blinkT<=0){e.blinkT=6.5*k;ring(p,6,'#22b8cf',.6);burst(enemyCenter(e),'#22b8cf',18,10,.3);if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),60]);
   const A2=e.arena||ARENA2;let nx=A2.x,nz=A2.z;for(let i=0;i<8;i++){nx=A2.x+rand(-15,15);nz=A2.z+rand(-15,15);if(Math.hypot(nx-e.target.pos.x,nz-e.target.pos.z)>8)break;}
   p.set(nx,gy(nx,nz),nz);ring(p,6,'#22b8cf',.6);burst(enemyCenter(e),'#22b8cf',18,10,.3);if(netActive())netEv(['w',Math.round(nx*10),Math.round(nz*10),60]);
   shootRing(p.x,p.y+1.2,p.z,e.enraged?28:20,e.anim,12,e.dmg*.7,'#22b8cf',TAU,e);if(Math.random()<.4&&distToPlayer(p)<70)bossLine('tess_blink','tess',1);}
  if(e.sumT<=0){e.sumT=14*k;for(let i=0;i<4;i++){const a=i/4*TAU,n=spawnEnemy('tile',p.x+Math.cos(a)*8,p.z+Math.sin(a)*8,20,-1);n.home.copy(e.arena||ARENA2);n.target=e.target;dunTag(n,e);}}
  if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;if(e.inner)e.inner.material.color.set('#e03131');bossLine('tess_rage','tess',2);}
 }else bossIdle(e,dt);
}
function bossDown(type,pos,credit){
 const mono=type==='monolith';
 if(mono)say('mono',VL.mono_imp,2);else say('tess',VL.tess_die,2);
 setTimeout(()=>{say('margin',mono?VL.mg_fallen:VL.mg_tfallen,1);toast(`A legendary chest awaits in ${mono?'the Citadel':'the Folded Expanse'}!`,'legendary');},3600);
 const col=mono?'#7b5cff':'#22b8cf';burst(new V3(pos.x,pos.y+6,pos.z),col,60,16,.7);ring(pos,16,col,1.2);splat(pos.x,pos.z,14,col);if(distToPlayer(pos)<80){shake=1;SFX.boom(.6);hitStop=.12;}
 if(credit||distToPlayer(pos)<90){const A=mono?ARENA:ARENA2;chests.push(makeChest(A.x,A.z+(mono?4:-4),4,true));}
}
function hitEnemy(e,dmg,src,crit,pt,kd,kf){
 if(!e.alive)return;
 if(src===PE&&e===petS.mark)dmg=Math.round(dmg*1.3);
 if(e.shieldT>0)dmg=Math.max(1,Math.round(dmg*.5));
 e.flash=.07;e.lastHitAt=performance.now();
 if(src===PE){
  e.tag=true;myTags.add(e.id);
  dmgNum(pt||enemyCenter(e),String(dmg),crit?'crit':e.shieldT>0?'shield':'');if(D.life>0&&!hexed())P.hp=Math.min(D.maxhp,P.hp+dmg*D.life);if(hitSnd<=0){SFX.hit();hitSnd=.03;}
  if(crit)hitStop=Math.max(hitStop,.045);goalEvent('dmg',null,dmg);
  if(!isHost){e.hp=Math.max(1,e.hp-dmg);e.myHitAt=performance.now();queueHit(e.id,dmg,kd,kf);return;}
  if(e.type!=='golden'&&!inCamp())e.target=PE;
 }else if(src&&src.remote&&!e.target&&e.type!=='golden')e.target=src;
 if(kd&&kf&&!e.t.boss){const k=kf/Math.max(1,e.t.s*.6);e.kb.x+=kd.x*k;e.kb.z+=kd.z*k;}
 e.hp-=dmg;
 if(e.hp<=0)killEnemy(e);
}
function addLoot(k,n){if(addItem(k,n,null,true))chat('',`Looted ${ITEMS[k].name} ×${n}`,'sys');}
function deathFx(type,c,gp){
 const t=ET[type];if(!t.boss){burst(c,t.col,Math.round(8+t.s*5),t.s*3+5,.15+t.s*.12);splat(gp.x,gp.z,t.s*2.2+1,t.col);}
 const d=distToPlayer(gp);if(d<60){SFX.kill();SFX.pop();if(t.s>=2.4&&d<30){hitStop=Math.max(hitStop,.06);shake=Math.max(shake,.15);}}
}
function killEnemy(e){
 if(!e.alive)return;e.alive=false;
 const c=enemyCenter(e),gp=e.g.position.clone(),t=e.t;
 deathFx(e.type,c,gp);
 if(e.type==='splitter')for(let i=0;i<2;i++){const n=spawnEnemy('cubelet',gp.x+rand(-1.5,1.5),gp.z+rand(-1.5,1.5),e.lvl,-1);n.home.copy(e.home);n.target=e.target;}
 if(e.type==='tiler')for(let i=0;i<4;i++){const a=i/4*TAU,n=spawnEnemy('tile',gp.x+Math.cos(a)*1.6,gp.z+Math.sin(a)*1.6,e.lvl,-1);n.home.copy(e.home);n.target=e.target;n.kb.set(Math.cos(a)*8,0,Math.sin(a)*8);}
 if(netActive())netEv(['k',e.id,ETK.indexOf(e.type),e.lvl,Math.round(gp.x*10),Math.round(gp.z*10),e.zone]);
 if(e===bossE){bossE=null;bossT=180;const i=OB.indexOf(bossOb);if(i>=0)OB.splice(i,1);}
 if(e===boss2E){boss2E=null;boss2T=240;}
 {const nb=nbOf(e);if(nb){nb.e=null;nb.t=nb.resp;}}
 evOnKill(e);
 if(e.prime){}else if(NB[e.type])nbDown(e.type,gp,e.tag);else if(t.boss)bossDown(e.type,gp,e.tag);
 if(e.type==='golden'){say('margin',VL.mg_goldx,1);if(netActive())netEv(['v','mg_goldx']);}
 if(e.tag)rewardKill(e.type,e.lvl,e.zone,c);
 removeEnemy(e);
}
function rewardKill(type,lvl,zone,c){if(ET[type]&&ET[type].fly)P.st.fly=(P.st.fly||0)+1;
 const t=ET[type],boss=!!t.boss;
 gainXP(Math.round(t.xp*(boss?1:1+(lvl-1)*.22)*evXpMul(zone)));
 const coins=Math.round(randi(t.coin[0],t.coin[1])*(boss?1:1+(lvl-1)*.12)*D.coin);P.coins+=coins;dmgNum(c.clone().add(new V3(0,1,0)),'+'+coins+' coins','coin');
 if(Math.random()<.55)addLoot('shard',randi(1,2));
 if((type==='brick'||type==='splitter'||type==='tiler'||zone>=2)&&Math.random()<.3)addLoot('core',1);
 if(Math.random()<.06)addLoot('potion_s',1);
 if(type==='golden'){addLoot('gold_bit',randi(1,3));P.st.golden++;goalEvent('golden');}
 if(type==='monolith'){P.st.mono++;goalEvent('boss');}
 if(type==='tesseract'){P.st.tess++;goalEvent('boss');}
 if(NB[type]){P.st[type]=(P.st[type]||0)+1;goalEvent('boss');}
 if(others.size)P.st.coop++;
 P.kills++;wkAdd('kills');if(boss)wkAdd('boss');petGainXP(Math.round(2+t.xp/25));if(zone===7&&Math.random()<.3)addLoot('circuit',1);questEvent('kill',type);goalEvent('kill',type);if(!boss)bark('kill',pick(KILL_LINES),30,.2);
}
let spawnT=0;
function trySpawn(z,initial){const Z=ZONES[z];for(let k=0;k<10;k++){const a=rand(0,TAU),r=rand(Z.r[0]+4,Z.r[1]-4),x=Math.cos(a)*r,y=Math.sin(a)*r;if(!initial&&Math.hypot(x-player.pos.x,y-player.pos.z)<26)continue;if(nearArena(x,y,32))continue;let bad=false;for(const o of OB)if(Math.hypot(x-o.x,y-o.z)<o.r+2){bad=true;break;}if(bad)continue;spawnEnemy(pick(Z.types),x,y,lvlAt(r),z);return;}}
function fillWorld(){for(let z=1;z<ZONES.length;z++)for(let i=0;i<ZONES[z].cap;i++)trySpawn(z,true);if(!bossE)spawnBoss();if(!boss2E)spawnBoss2();for(const k in NB)if(!NB[k].e)spawnNB(k);}
function clearEnemies(){for(const e of enemies)removeEnemy(e);enemies=[];bossE=null;boss2E=null;for(const k in NB)NB[k].e=null;const i=OB.indexOf(bossOb);if(i>=0)OB.splice(i,1);for(const b of ebul){b.on=false;b.m.visible=false;}}

/* ---------- chests ---------- */
const chests=[];
const chestBaseG=new THREE.BoxGeometry(1.5,.8,1),chestLidG=new THREE.BoxGeometry(1.5,.38,1),chestBandG=new THREE.BoxGeometry(.26,.86,1.04),beamG=new THREE.CylinderGeometry(.3,.3,10,8,1,true),glowG=new THREE.RingGeometry(1.1,1.5,32);
const TIERC=['','#f5c542','#3fa9ff','#a764ff','#ff922b','#e599f7'],TIERN=['','Wooden','Silver','Royal','Titan','Origami'];
function makeChest(x,z,tier,once){
 const g=new THREE.Group();inked(mesh(chestBaseG,mat('#a0673a'),g,0,.4,0));mesh(chestBandG,mat(TIERC[tier],{metalness:.4,roughness:.4}),g,0,.4,0);
 const lp=new THREE.Group();lp.position.set(0,.8,-.5);g.add(lp);inked(mesh(chestLidG,mat('#8a5530'),lp,0,.19,.5));
 const gm=new THREE.MeshBasicMaterial({color:TIERC[tier],transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
 const glow=new THREE.Mesh(glowG,gm);glow.rotation.x=-Math.PI/2;glow.position.y=.04;g.add(glow);
 const beam=new THREE.Mesh(beamG,new THREE.MeshBasicMaterial({color:TIERC[tier],transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=5;g.add(beam);
 g.position.set(x,gy(x,z),z);g.rotation.y=Math.atan2(-x,-z);scene.add(g);const ob={x,z,r:.9};OB.push(ob);
 return {g,lp,glow,beam,open:false,t:0,tier,once,pos:new V3(x,gy(x,z),z),ob};
}
for(const [x,z,t] of CHEST_SPOTS)chests.push(makeChest(x,z,t,false));
const RW={1:{common:70,rare:25,epic:5,legendary:0},2:{common:38,rare:42,epic:17,legendary:3},3:{common:12,rare:40,epic:35,legendary:13},4:{common:0,rare:0,epic:30,legendary:70},5:{common:5,rare:30,epic:45,legendary:20}};
function rollRarity(t){const w=RW[t];let s=Math.random()*100;for(const k in w){s-=w[k];if(s<=0)return k;}return 'common';}
function openChest(ch){
 ch.open=true;ch.t=150;SFX.chest();P.chests++;ring(ch.pos,2.5,TIERC[ch.tier],.6);burst(ch.pos.clone().setY(ch.pos.y+1),TIERC[ch.tier],14,6,.2);
 const coins=Math.round(randi(15,40)*Math.min(ch.tier,4)*(ch.tier===4?6:1)*D.coin);P.coins+=coins;
 if(Math.random()<[0,.55,.8,1,1,1][ch.tier]){const r=rollRarity(ch.tier);const a=pick(ARTS.filter(a=>a.r===r));const fresh=!P.codex[a.k];P.codex[a.k]=1;
  if(addItem(a.k,1)){toast(`${RAR[r].n} artifact: ${a.n}${fresh?' (new!)':''}`,r);if(r==='legendary')say('margin',VL.mg_leg,1);else bark('chest',VL.hero_chest,6);}}
 if(Math.random()<.5){addLoot(ch.tier>=3?'potion_l':'potion_s',1);}
 if(Math.random()<[0,.03,.07,.12,.35,.2][ch.tier])addLoot('egg',1);
 toast(`+${coins} Ink Coins`,'good');questEvent('chest');goalEvent('chest');save();hbDirty=true;
}

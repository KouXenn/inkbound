'use strict';
/* ================= THE NEON GRID (Lv 41–50): robots of the future and The Mecha Cube ================= */
NB.mecha={A:ARENA5,lvl:50,resp:420,e:null,t:0,col:'#22b8cf',where:'the Neon Grid (far north)'};
const NB_MUSIC={elder:'boss3',dragon:'boss4',mecha:'boss5'};

/* ---------- looks ---------- */
const FG={antenna:new THREE.CylinderGeometry(.03,.03,.6,5),bulb:new THREE.SphereGeometry(.1,8,6),visor:new THREE.PlaneGeometry(.8,.18),barrel:new THREE.CylinderGeometry(.12,.12,1.1,8),rotor:new THREE.BoxGeometry(1.4,.04,.16),cannon:new THREE.BoxGeometry(.45,.45,1.4)};
const neonM=c=>new THREE.MeshBasicMaterial({color:c});
function decorateFuture(e){
 const d=e.t.deco,c=e.cube,add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);c.add(o);return o;};
 if(d==='robot'||d==='mecha'){const v=add(FG.visor,neonM('#3bc9db'),0,.18,.505);v.scale.set(d==='mecha'?1.1:1,1,1);add(FG.antenna,mat('#343a40'),.25,.8,0);add(FG.bulb,neonM('#ff6b6b'),.25,1.1,0);}
 if(d==='drone'){for(const s of [-1,1]){const r=add(FG.rotor,mat('#212529'),s*.55,.62,0);r.userData.spin=s;}add(FG.visor,neonM('#ff8787'),0,0,.505).scale.set(.5,1,1);e.rotors=c.children.filter(o=>o.userData.spin);}
 if(d==='turret'){const b=add(FG.barrel,mat('#212529'),0,.2,.75);b.rotation.x=Math.PI/2;add(G.cube,mat('#343a40'),0,-.55,0).scale.set(1.3,.2,1.3);add(FG.visor,neonM('#ffd43b'),0,.25,.505).scale.set(.4,1,1);}
 if(d==='glitch'){e.mat.transparent=true;e.mat.opacity=.85;}
 if(d==='mecha'){for(const s of [-1,1]){const k=add(FG.cannon,mat('#495057'),s*.62,.42,.15);k.scale.set(.6,.6,.7);}add(G.cube,mat('#22b8cf',{emissive:'#0b7285'}),0,-.1,.51).scale.set(.3,.3,.05);}
}

/* ---------- normal robots (called from updEnemy) ---------- */
function aiTurret(e,dt,tp,d){ // bolted to the ground: turns and fires bursts
 if(e.cd<=0&&d<t_rng(e)){e.cd=e.t.cd*(e.burst>0?1:6);e.burst=(e.burst>0?e.burst:5)-1;const o=enemyCenter(e),aim=new V3(tp.x+rand(-.5,.5),tp.y+1.1,tp.z+rand(-.5,.5));shootE(o,aim.sub(o).normalize().multiplyScalar(30),e.dmg,'#ffd43b',e);if(distToPlayer(e.g.position)<40)tone(1800,.04,'square',.03,.6);}
}
const t_rng=e=>e.t.rng;
function aiGlitch(e,dt,tp,d){ // blinks next to its target, then strikes
 e.gl=(e.gl||rand(2,3.5))-dt;
 if(e.gl<=0){e.gl=rand(2.6,3.8);const p=e.g.position;burst(enemyCenter(e),'#f06595',10,6,.16);const a=rand(0,TAU),r=rand(2.2,3.2);p.x=tp.x+Math.cos(a)*r;p.z=tp.z+Math.sin(a)*r;collide(p,e.t.s*.5,true);p.y=gy(p.x,p.z);burst(enemyCenter(e),'#f06595',10,6,.16);e.cd=Math.min(e.cd,.35);if(distToPlayer(p)<40)tone(300,.12,'square',.04,3);}
 e.mat.opacity=.55+Math.random()*.4;
}

/* ---------- the boss ---------- */
function spawnMecha(){const e=spawnNB('mecha');Object.assign(e,{misT:4,sweepT:7,sweepOn:0,sweepA:0,stompT:10,sumT:18,windup:0});return e;}
function updMecha(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s,A=e.arena||ARENA5;
 c.position.y=s/2+.3+Math.abs(Math.sin(e.anim*2))*.15;
 bossTarget(e,p,dt,48);meteorTick(e,dt);
 if(!e.target)return bossIdle(e,dt);
 if(!e.awake){e.awake=true;bossLine('mecha_dare','mecha',2);if(distToPlayer(p)<70)SFX.robo();}
 const tp=e.target.pos,k=e.enraged?.62:1;
 // walks slowly toward its target, but never leaves its arena
 const dx=tp.x-p.x,dz=tp.z-p.z,d=Math.hypot(dx,dz);if(d>9&&e.windup<=0&&e.sweepOn<=0){const st=Math.min(d-9,2.2*dt);p.x+=dx/d*st;p.z+=dz/d*st;const ax=p.x-A.x,az=p.z-A.z,ar=Math.hypot(ax,az);if(ar>18){p.x=A.x+ax/ar*18;p.z=A.z+az/ar*18;}p.y=gy(p.x,p.z);}
 c.rotation.y=lerpAngle(c.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*2.5));
 e.misT-=dt;e.sweepT-=dt;e.stompT-=dt;e.sumT-=dt;
 if(e.misT<=0){e.misT=5*k;const o=enemyCenter(e);o.y+=s*.4;const n=e.enraged?6:4;for(let i=0;i<n;i++){const a=rand(0,TAU),r=i===0?0:rand(2,7);throwPotion(o,new V3(tp.x+Math.cos(a)*r,tp.y,tp.z+Math.sin(a)*r),'harm',e.dmg*.9,e);}if(distToPlayer(p)<60)noise(.4,.12,1200,.8);}
 if(e.sweepOn>0){e.sweepOn-=dt;e.st2=(e.st2||0)-dt;if(e.st2<=0){e.st2=.12;e.sweepA+=.32;shootRing(p.x,tp.y+1.1,p.z,e.enraged?4:3,e.sweepA,30,e.dmg*.35,'#22b8cf',TAU,e);}}
 else if(e.sweepT<=0){e.sweepT=8*k;e.sweepOn=2.4;e.sweepA=Math.atan2(dz,dx);if(distToPlayer(p)<60)tone(220,2.2,'sawtooth',.03,3);}
 if(e.windup>0){e.windup-=dt;c.position.y=s/2+.3+(1.1-e.windup)*2;if(e.windup<=0){ring(p,10,'#22b8cf',.6);burst(new V3(p.x,p.y+.4,p.z),'#adb5bd',24,10,.3);hurtAround(p,10,e.dmg*1.2,e);statusAround(p,10,'slow',3);
   if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),100]);const dd=distToPlayer(p);if(dd<35){shake=Math.max(shake,.6*(1-dd/35));SFX.boom(.45);}}}
 else if(e.stompT<=0&&d<14){e.stompT=11*k;e.windup=1.1;ring(p,10,'#e03131',1.1);if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),100]);}
 if(e.sumT<=0){e.sumT=20*k;for(let i=0;i<2;i++){const a=rand(0,TAU),n=spawnEnemy('drone',p.x+Math.cos(a)*10,p.z+Math.sin(a)*10,48,e.dun!=null?-4:-1);n.home.copy(A);n.target=e.target;if(e.dun!=null)n.dun=e.dun;}}
 if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;e.mat.color.set('#c92a2a');bossLine('mecha_rage','mecha',2);}
}

/* ---------- scenery ---------- */
{
 const towerG=new THREE.BoxGeometry(1,1,1),pane=new THREE.PlaneGeometry(1,1);
 const neonCols=['#22b8cf','#f06595','#845ef7','#51cf66'];
 function neonTower(x,z,s){const g=new THREE.Group(),h=sr(6,14);const t=inked(mesh(towerG,mat('#343a40'),g,0,h/2,0));t.scale.set(2.2,h,2.2);const col=neonCols[Math.floor(srand()*4)];
  for(let y=1.5;y<h-.5;y+=2){const st=mesh(pane,neonM(col),g,0,y,1.11,false);st.scale.set(1.6,.18,1);}g.position.set(x,gy(x,z)-.1,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:1.4*s});}
 function holoCube(x,z,s){const m=new THREE.LineSegments(new THREE.EdgesGeometry(G.cube),new THREE.LineBasicMaterial({color:neonCols[Math.floor(srand()*4)]}));m.position.set(x,gy(x,z)+sr(4,9),z);m.scale.setScalar(s*2);scene.add(m);decor.push({m,s:sr(.2,.6),b:m.position.y,ph:sr(0,6)});}
 function crate(x,z,s){const m=inked(mesh(towerG,mat('#495057'),null,x,gy(x,z)+.6*s,z));m.scale.setScalar(1.2*s);m.rotation.y=sr(0,TAU);scene.add(m);OB.push({x,z,r:.9*s});const l=mesh(pane,neonM('#22b8cf'),m,0,.2,.51,false);l.scale.set(.7,.08,1);}
 scatter(70,402,462,neonTower,.8,1.3,1.4);scatter(40,400,465,holoCube,.6,1.4,.1);scatter(80,398,466,crate,.7,1.5,.9);
 // glowing grid lines on the floor of the Neon Grid
 const lm=new THREE.LineBasicMaterial({color:'#3bc9db',transparent:true,opacity:.55}),pts=[];
 for(let a=0;a<TAU;a+=TAU/96){for(const r of [400,415,430,445,460]){const a2=a+TAU/96;pts.push(Math.cos(a)*r,gy(Math.cos(a)*r,Math.sin(a)*r)+.08,Math.sin(a)*r,Math.cos(a2)*r,gy(Math.cos(a2)*r,Math.sin(a2)*r)+.08,Math.sin(a2)*r);}
  const x1=Math.cos(a)*398,z1=Math.sin(a)*398,x2=Math.cos(a)*464,z2=Math.sin(a)*464;for(let k=0;k<6;k++){const t1=k/6,t2=(k+1)/6;pts.push(x1+(x2-x1)*t1,gy(x1+(x2-x1)*t1,z1+(z2-z1)*t1)+.08,z1+(z2-z1)*t1,x1+(x2-x1)*t2,gy(x1+(x2-x1)*t2,z1+(z2-z1)*t2)+.08,z1+(z2-z1)*t2);}}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.LineSegments(lg,lm));
 // the Mecha Cube's arena: a ring of pylons, open toward the middle of the world
 for(let i=0;i<22;i++){const a=i/22*TAU;const da=Math.abs(((a-Math.PI/2+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.45)continue;const x=ARENA5.x+Math.cos(a)*25,z=ARENA5.z+Math.sin(a)*25;const m=inked(mesh(towerG,mat('#212529'),null,x,gy(x,z)+4,z));m.scale.set(1.6,8,1.6);scene.add(m);OB.push({x,z,r:1.2});
  const l=mesh(pane,neonM(i%2?'#22b8cf':'#f06595'),m,0,0,.51,false);l.scale.set(.5,.9,1);}
}

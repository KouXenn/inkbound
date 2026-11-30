'use strict';
/* ================= HEXWOOD HOLLOW & THE ANCIENT RUINS =================
   Thrown potions, status effects (poison, burning, slowness, heal block),
   new cube decorations, and the two ancient bosses: The Elder Wizard and The Ancient Dragon. */

/* ---------- status effects on me ---------- */
const ST={poison:{t:0,dps:0},hex:{t:0,dps:0},slow:{t:0,dps:0},burn:{t:0,dps:0},fireproof:{t:0},ward:{t:0}}; // last two: immunities from brews
const STK=['poison','hex','slow','burn'];
const STINFO={poison:{n:'Poisoned',col:'#2f9e44'},hex:{n:'Heal block',col:'#9c36b5'},slow:{n:'Slowed',col:'#4c6ef5'},burn:{n:'Burning',col:'#e8590c'},fireproof:{n:'Fireproof',col:'#f08c00'},ward:{n:'Warded',col:'#7048e8'}};
const hexed=()=>ST.hex.t>0;
const slowMul=()=>ST.slow.t>0?.62:1;
function addStatus(k,dur,dps){
 const s=ST[k];if(!s||!started||dead)return;
 if(k==='burn'&&ST.fireproof.t>0)return;if((k==='poison'||k==='slow'||k==='hex')&&ST.ward.t>0)return;
 dur=clamp(+dur||0,0,10);dps=clamp(+dps||0,0,D.maxhp*.05); // never more than 5% max HP a second
 if(dur<=0)return;const fresh=s.t<=0;s.t=Math.max(s.t,dur);s.dps=fresh?dps:Math.max(s.dps,dps);
 if(fresh){if(k==='hex')toast('Hexed! Healing is blocked for a few seconds.','bad');}
}
let stFxT=0;
function updStatus(dt){
 if(dead||!started){for(const k in ST){ST[k].t=0;ST[k].dps=0;}return;}
 for(const k of ['fireproof','ward'])if(ST[k].t>0)ST[k].t-=dt;
 for(const k of STK){const s=ST[k];if(s.t<=0)continue;s.t-=dt;
  if(s.dps>0){const d=s.dps*dt;if(k==='poison')P.hp=Math.max(1,P.hp-d); // poison can't finish you off
   else if(k==='burn'){P.hp-=d;lastHurt=0;if(P.hp<=0){P.hp=0;die({type:'dragon'});return;}}}
  if(s.t<=0){s.t=0;s.dps=0;}}
 stFxT-=dt;if(stFxT<=0){stFxT=.12;const c=player.pos.clone().setY(player.pos.y+1.2);
  if(ST.poison.t>0)burst(c,'#40c057',1,2,.12);if(ST.burn.t>0)burst(c,'#fd7e14',2,3,.14);if(ST.hex.t>0)burst(c,'#9c36b5',1,1.5,.1);}
}
/* give a status to anyone (me now, or a friend through the host's events) */
function giveStatus(ent,k,dur,dps){
 if(ent===PE)return addStatus(k,dur,dps);
 if(ent&&ent.remote&&isHost&&ent.peer)netEv(['s',ent.peer.slice(0,8),STK.indexOf(k),Math.round(dur*10),Math.round(dps||0)]);
}
function statusAround(p,rad,k,dur,dps){const f=ent=>{if(alive(ent)&&Math.hypot(ent.pos.x-p.x,ent.pos.z-p.z)<rad)giveStatus(ent,k,dur,dps);};f(PE);for(const a of remoteEnts())f(a);}

/* ---------- thrown potions ---------- */
const POTK=['harm','poison','hex','slow','mend','fire'];
const POTC={harm:'#e03131',poison:'#40c057',hex:'#9c36b5',slow:'#4c6ef5',mend:'#ff8cc6',fire:'#fd7e14'};
const GPOT=22,pots=[];
{const bG=new THREE.SphereGeometry(.3,8,6),nG=new THREE.CylinderGeometry(.09,.12,.28,6),cork=mat('#a0673a');
 for(let i=0;i<28;i++){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#e03131',roughness:.25,metalness:.1,emissive:'#220000'});
  const b=new THREE.Mesh(bG,m);g.add(b);const n=new THREE.Mesh(nG,mat('#e7f5ff',{transparent:true,opacity:.8}));n.position.y=.34;g.add(n);const c=new THREE.Mesh(nG,cork);c.scale.set(.9,.4,.9);c.position.y=.5;g.add(c);
  g.visible=false;scene.add(g);pots.push({g,m,v:new V3(),on:false,life:0,kind:'harm',dmg:0,src:null,vis:false});}}
function throwPotion(o,tgt,kind,dmg,src,vis){
 const p=pots.find(p=>!p.on);if(!p)return;
 const dx=tgt.x-o.x,dz=tgt.z-o.z,d=Math.hypot(dx,dz),T=clamp(d/15,.55,1.5);
 p.v.set(dx/T,(tgt.y-o.y+.5*GPOT*T*T)/T,dz/T);p.g.position.copy(o);p.on=true;p.g.visible=true;p.life=T+.6;p.kind=kind;p.dmg=dmg;p.src=src;p.vis=!!vis;
 const c=POTC[kind]||'#e03131';p.m.color.set(c);p.m.emissive.set(c).multiplyScalar(.25);
 if(isHost&&!vis&&netActive())netEv(['pt',Math.round(o.x*10),Math.round(o.y*10),Math.round(o.z*10),Math.round(p.v.x*10),Math.round(p.v.y*10),Math.round(p.v.z*10),POTK.indexOf(kind)]);
 if(distToPlayer(o)<40)tone(420,.18,'triangle',.04,1.8);
}
/* a friend's copy of the host's potion: same arc, no effect (the host applies effects) */
function mirrorPotion(a){
 const p=pots.find(p=>!p.on);if(!p)return;const kind=POTK[a[7]];if(!kind)return;
 p.g.position.set(numv(a[1],-4e4,4e4)/10,numv(a[2],-999,999)/10,numv(a[3],-4e4,4e4)/10);if(distToPlayer(p.g.position)>90)return;
 p.v.set(numv(a[4],-999,999)/10,numv(a[5],-999,999)/10,numv(a[6],-999,999)/10);p.on=true;p.g.visible=true;p.life=2.4;p.kind=kind;p.dmg=0;p.src=null;p.vis=true;
 const c=POTC[kind];p.m.color.set(c);p.m.emissive.set(c).multiplyScalar(.25);
}
function potSplash(q,p){
 const col=POTC[p.kind],gp=new V3(q.x,gy(q.x,q.z),q.z);
 ring(gp,p.kind==='mend'?5:3.6,col,.55);burst(q,col,16,6,.18);burst(q,'#e7f5ff',6,5,.1);splat(q.x,q.z,3.2,col);
 if(distToPlayer(q)<45)SFX.smash();
 if(p.vis)return;
 if(p.kind==='mend'){for(const e of enemies)if(e.alive&&!e.t.boss&&e.g.position.distanceTo(gp)<5){e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.22);burst(enemyCenter(e),'#ff8cc6',6,3,.15);}return;}
 const hit=ent=>{if(!alive(ent))return;const dx=ent.pos.x-q.x,dz=ent.pos.z-q.z,dy=ent.pos.y-q.y;if(dx*dx+dz*dz>3.6*3.6||Math.abs(dy)>4)return;
  if(p.kind==='harm')hurt(ent,p.dmg*1.3,p.src);
  else if(p.kind==='poison'){hurt(ent,p.dmg*.3,p.src);giveStatus(ent,'poison',5,p.dmg*.2);}
  else if(p.kind==='hex'){hurt(ent,p.dmg*.25,p.src);giveStatus(ent,'hex',7);}
  else if(p.kind==='slow'){hurt(ent,p.dmg*.3,p.src);giveStatus(ent,'slow',4);}
  else if(p.kind==='fire'){hurt(ent,p.dmg*.8,p.src);giveStatus(ent,'burn',3,p.dmg*.12);}};
 hit(PE);for(const a of remoteEnts())hit(a);
}
function updPotions(dt){
 for(const p of pots){if(!p.on)continue;p.life-=dt;p.v.y-=GPOT*dt;p.g.position.addScaledVector(p.v,dt);p.g.rotation.x+=dt*9;p.g.rotation.z+=dt*6;
  const q=p.g.position;let land=p.life<=0||q.y<gy(q.x,q.z)+.25;
  if(!land&&!p.vis){const near=ent=>alive(ent)&&Math.hypot(ent.pos.x-q.x,ent.pos.z-q.z)<.9&&q.y-ent.pos.y>-.3&&q.y-ent.pos.y<2.2;if(near(PE))land=true;else for(const a of remoteEnts())if(near(a)){land=true;break;}}
  if(land){p.on=false;p.g.visible=false;potSplash(q.clone(),p);}}
}
/* a witch decides what to throw */
function witchThrow(e,tgt){
 const o=enemyCenter(e);o.y+=e.t.s*.6;
 if(Math.random()<.3){let best=null;for(const a of enemies)if(a!==e&&a.alive&&!a.t.boss&&a.hp<a.maxhp*.6&&a.g.position.distanceTo(e.g.position)<16){best=a;break;}
  if(best){throwPotion(o,enemyCenter(best),'mend',0,e);return;}}
 const r=Math.random(),kind=r<.34?'harm':r<.64?'poison':r<.82?'slow':'hex';
 const tp=tgt.pos;throwPotion(o,new V3(tp.x+rand(-1.2,1.2),tp.y+.4,tp.z+rand(-1.2,1.2)),kind,e.dmg,e);
}

/* ---------- looks: hats, brooms, beards, dragon heads ---------- */
const DG={cone:new THREE.ConeGeometry(.55,1.1,8),tall:new THREE.ConeGeometry(.5,1.6,8),brim:new THREE.CylinderGeometry(.8,.8,.06,14),stick:new THREE.CylinderGeometry(.06,.06,2.4,6),bristle:new THREE.ConeGeometry(.28,.7,8),
 rim:new THREE.TorusGeometry(.48,.08,6,16),disc:new THREE.CircleGeometry(.46,14),halo:new THREE.TorusGeometry(.62,.05,6,24),horn:new THREE.ConeGeometry(.09,.4,5),staff:new THREE.CylinderGeometry(.05,.05,2.2,6),orb:new THREE.IcosahedronGeometry(.22,1),spike:new THREE.ConeGeometry(.12,.35,4)};
function decorate(e){
 const d=e.t.deco;if(!d)return;const c=e.cube,add=(geo,m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(sx)o.scale.set(sx,sy,sz);c.add(o);return o;};
 if(d==='witch'||d==='broom'){add(DG.brim,mat('#212529'),0,.53,0);const h=add(DG.cone,mat('#343a40'),0,1.08,0);h.rotation.z=.18;}
 if(d==='broom'){const s=add(DG.stick,mat('#8d6748'),0,-.62,0);s.rotation.x=Math.PI/2;const b=add(DG.bristle,mat('#ffd43b'),0,-.62,-1.3);b.rotation.x=-Math.PI/2;}
 if(d==='cauldron'){const r=add(DG.rim,mat('#212529'),0,.5,0);r.rotation.x=Math.PI/2;const l=add(DG.disc,new THREE.MeshBasicMaterial({color:'#69db7c'}),0,.51,0);l.rotation.x=-Math.PI/2;}
 if(d==='rune'){const h=add(DG.halo,new THREE.MeshBasicMaterial({color:'#74c0fc'}),0,.85,0);h.rotation.x=Math.PI/2;e.spin=h;}
 if(d==='golem'){add(G.cube,mat('#5c940d'),0,.52,0,1.02,.08,1.02);for(const s of [-1,1])add(G.cube,mat('#8f7a5a'),s*.65,-.05,.05,.3,.6,.35);}
 if(d==='drake'||d==='dragon'){add(G.cube,e.mat,0,.08,.72,.55,.42,.6);for(const s of [-1,1]){const h=add(DG.horn,mat('#f1f3f5'),s*.18,.4,.62);h.rotation.x=-.5;}const t=add(G.cube,e.mat,0,-.1,-.85,.25,.25,.8);t.rotation.x=.25;
  add(G.plane,slitM,.14,.16,1.025,.12,.08,1);add(G.plane,slitM,-.14,.16,1.025,.12,.08,1);
  if(d==='dragon')for(let i=0;i<4;i++)add(DG.spike,mat('#ffd43b'),0,.55,.3-i*.25);}
 decorateFuture(e);
 if(d==='wizard'){add(DG.brim,mat('#3b2a6b'),0,.53,0,1.1,1,1.1);const h=add(DG.tall,mat('#5f3dc4',{emissive:'#1b0f3d'}),0,1.3,0);h.rotation.z=-.15;
  add(G.cube,mat('#f8f9fa'),0,-.18,.52,.55,.5,.08);const st=new THREE.Group();st.position.set(.8,0,.2);c.add(st);
  const sf=new THREE.Mesh(DG.staff,mat('#8d6748'));st.add(sf);const orb=new THREE.Mesh(DG.orb,new THREE.MeshBasicMaterial({color:'#b197fc'}));orb.position.y=1.15;st.add(orb);e.spin=orb;}
}

/* ---------- the ancient bosses ---------- */
const NB={
 elder:{A:ARENA3,lvl:35,resp:300,e:null,t:0,col:'#7048e8',where:'the Ancient Ruins (far east)'},
 dragon:{A:ARENA4,lvl:40,resp:360,e:null,t:0,col:'#e03131',where:'the Ancient Ruins (far west)'}
};
function spawnNB(k){
 const b=NB[k],e=spawnEnemy(k,b.A.x,b.A.z,b.lvl,-2);b.e=e;
 Object.assign(e,{awake:false,enraged:false,boltT:2,metT:6,hexT:9,blinkT:10,sumT:16,breathT:5,breathOn:0,fireT:3,diveT:11,ang:0,alt:9,mets:[],misT:4,sweepT:7,sweepOn:0,sweepA:0,stompT:10});
 return e;
}
function nbOf(e){for(const k in NB)if(NB[k].e===e)return NB[k];return null;}
function bossIdle(e,dt){ // out of combat: heal back slowly, but only if nobody has hit it lately
 if(performance.now()-(e.lastHitAt||0)>9000)e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.015*dt);e.awake=false;
}
function bossTarget(e,p,dt,r){
 if(e.target&&(!alive(e.target)||Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>65))e.target=null;
 if(e.think<=0){e.think=.5;if(!e.target)e.target=findTarget(p,r);}
}
function meteorTick(e,dt){
 for(const m of e.mets){m.t-=dt;if(m.t<=0){const gp=new V3(m.x,gy(m.x,m.z),m.z);ring(gp,4.2,'#fd7e14',.5);burst(gp.clone().setY(gp.y+1),'#fd7e14',16,9,.25);hurtAround(gp,4.2,m.dmg,e);
  if(netActive())netEv(['w',Math.round(m.x*10),Math.round(m.z*10),42]);const d=distToPlayer(gp);if(d<30){shake=Math.max(shake,.35*(1-d/30));SFX.boom(.25);}}}
 e.mets=e.mets.filter(m=>m.t>0);
}
function updElder(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s,A=e.arena||ARENA3;
 c.position.y=s/2+1.6+Math.sin(e.anim*1.4)*.5;if(e.spin)e.spin.rotation.y+=dt*3;
 bossTarget(e,p,dt,46);meteorTick(e,dt);
 if(!e.target)return bossIdle(e,dt);
 if(!e.awake){e.awake=true;bossLine('elder_dare','elder',2);}
 const tp=e.target.pos,ang=Math.atan2(tp.z-p.z,tp.x-p.x);c.rotation.y=lerpAngle(c.rotation.y,Math.atan2(tp.x-p.x,tp.z-p.z),Math.min(1,dt*4));
 const k=e.enraged?.65:1;e.boltT-=dt;e.metT-=dt;e.hexT-=dt;e.blinkT-=dt;e.sumT-=dt;
 if(e.boltT<=0){e.boltT=1.5*k;if(distToPlayer(p)<50)SFX.spell();shootRing(p.x,tp.y+1.2,p.z,e.enraged?7:5,ang,21,e.dmg*.55,'#9c36b5',.9,e);}
 if(e.metT<=0){e.metT=8*k;const n=e.enraged?6:4;for(let i=0;i<n;i++){const a=rand(0,TAU),r=i===0?0:rand(2,9),x=tp.x+Math.cos(a)*r,z=tp.z+Math.sin(a)*r;e.mets.push({x,z,t:1.3,dmg:e.dmg*1.1});
   ring(new V3(x,0,z),4.2,'#e03131',1.3);if(netActive())netEv(['w',Math.round(x*10),Math.round(z*10),42]);
   shootE(new V3(x,gy(x,z)+27,z),new V3(0,-20,0),0,'#fd7e14',null,true);}}
 if(e.hexT<=0){e.hexT=12*k;const o=enemyCenter(e);o.y+=2;for(let i=0;i<8;i++){const a=i/8*TAU,r=rand(6,12);throwPotion(o,new V3(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r),i%2?'hex':'poison',e.dmg*.8,e);}
  throwPotion(o,new V3(tp.x,tp.y+.4,tp.z),'hex',e.dmg*.8,e);}
 if(e.blinkT<=0){e.blinkT=11*k;ring(p,6,'#b197fc',.6);burst(enemyCenter(e),'#b197fc',18,10,.3);if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),60]);
  let nx=A.x,nz=A.z;for(let i=0;i<8;i++){nx=A.x+rand(-15,15);nz=A.z+rand(-15,15);if(Math.hypot(nx-tp.x,nz-tp.z)>9)break;}
  p.set(nx,gy(nx,nz),nz);ring(p,6,'#b197fc',.6);if(netActive())netEv(['w',Math.round(nx*10),Math.round(nz*10),60]);if(Math.random()<.4&&distToPlayer(p)<70)bossLine('elder_blink','elder',1);}
 if(e.sumT<=0){e.sumT=20*k;for(let i=0;i<2;i++){const a=rand(0,TAU),n=spawnEnemy(i?'sage':'runeguard',p.x+Math.cos(a)*9,p.z+Math.sin(a)*9,33,-1);n.home.copy(A);n.target=e.target;dunTag(n,e);}}
 if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;e.mat.color.set('#9c36b5');bossLine('elder_rage','elder',2);}
}
function updDragon(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s,A=e.arena||ARENA4;flap(e);
 bossTarget(e,p,dt,50);
 const want=e.dive>0?1.2:e.breathOn>0?3:9;e.alt+=(want-e.alt)*Math.min(1,dt*(e.dive>0?3:1.2));
 c.position.y=s/2+e.alt+Math.sin(e.anim*1.6)*.4;
 if(!e.target){const dx=A.x-p.x,dz=A.z-p.z,d=Math.hypot(dx,dz);if(d>1){const st=Math.min(d,6*dt);p.x+=dx/d*st;p.z+=dz/d*st;}p.y=gy(p.x,p.z);c.rotation.y+=dt*.3;return bossIdle(e,dt);}
 if(!e.awake){e.awake=true;bossLine('dragon_dare','dragon',2);if(distToPlayer(p)<70)SFX.roar();}
 const tp=e.target.pos,k=e.enraged?.65:1;
 if(e.dive>0){ // diving slam onto a marked spot
  e.dive-=dt;const dx=e.dvx-p.x,dz=e.dvz-p.z,d=Math.hypot(dx,dz);if(d>.5){const st=Math.min(d,30*dt);p.x+=dx/d*st;p.z+=dz/d*st;}
  if(e.dive<=0){const gp=new V3(e.dvx,gy(e.dvx,e.dvz),e.dvz);ring(gp,7.5,'#fd7e14',.6);burst(gp.clone().setY(gp.y+.5),'#c92a2a',24,11,.3);hurtAround(gp,7.5,e.dmg*1.3,e);statusAround(gp,7.5,'burn',3,e.dmg*.1);
   if(netActive())netEv(['w',Math.round(e.dvx*10),Math.round(e.dvz*10),75]);const dd=distToPlayer(gp);if(dd<35){shake=Math.max(shake,.6*(1-dd/35));SFX.boom(.4);}}}
 else{e.ang+=dt*(e.enraged?.5:.35);const R=14,gx=A.x+Math.cos(e.ang)*R,gz=A.z+Math.sin(e.ang)*R,dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz);if(d>.3){const st=Math.min(d,10*dt);p.x+=dx/d*st;p.z+=dz/d*st;}}
 p.y=gy(p.x,p.z);
 c.rotation.y=lerpAngle(c.rotation.y,Math.atan2(tp.x-p.x,tp.z-p.z),Math.min(1,dt*3));
 e.breathT-=dt;e.fireT-=dt;e.diveT-=dt;e.sumT-=dt;
 if(e.breathOn>0){e.breathOn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.2;const ang=Math.atan2(tp.z-p.z,tp.x-p.x);shootRing(p.x,tp.y+1.1,p.z,3,ang+rand(-.12,.12),24,e.dmg*.32,'#fd7e14',.4,e);}}
 else if(e.breathT<=0&&e.dive<=0){e.breathT=7*k;e.breathOn=1.8;if(distToPlayer(p)<60)noise(1.6,.18,500,.5);}
 if(e.fireT<=0&&e.breathOn<=0&&e.dive<=0){e.fireT=4.5*k;const o=enemyCenter(e);for(let i=0;i<(e.enraged?3:2);i++)throwPotion(o,new V3(tp.x+rand(-2.5,2.5),tp.y,tp.z+rand(-2.5,2.5)),'fire',e.dmg,e);
  if(e.enraged)shootRing(p.x,p.y+1.2,p.z,18,e.anim,13,e.dmg*.45,'#fd7e14',TAU,e);}
 if(e.diveT<=0&&e.breathOn<=0){e.diveT=12*k;if(distToPlayer(p)<70)SFX.roar();e.dive=1.4;e.dvx=tp.x;e.dvz=tp.z;ring(new V3(tp.x,0,tp.z),7.5,'#e03131',1.4);if(netActive())netEv(['w',Math.round(tp.x*10),Math.round(tp.z*10),75]);}
 if(e.sumT<=0){e.sumT=22*k;for(let i=0;i<2;i++){const a=rand(0,TAU),n=spawnEnemy('drake',p.x+Math.cos(a)*10,p.z+Math.sin(a)*10,38,-1);n.home.copy(A);n.target=e.target;dunTag(n,e);}}
 if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;e.mat.color.set('#a61e4d');bossLine('dragon_rage','dragon',2);}
}
function nbDown(type,pos,credit){
 const b=NB[type];if(!b)return;
 say(type,VL[type+'_die'],2);
 setTimeout(()=>toast(`${ET[type].n} has fallen! A legendary chest awaits in ${b.where}.`,'legendary'),3200);
 burst(new V3(pos.x,pos.y+6,pos.z),b.col,60,16,.7);ring(pos,16,b.col,1.2);splat(pos.x,pos.z,14,b.col);if(distToPlayer(pos)<80){shake=1;SFX.boom(.6);hitStop=.12;}
 if(credit||distToPlayer(pos)<90)chests.push(makeChest(b.A.x+4,b.A.z,5,true));
}
function nbTick(dt){
 for(const k in NB){const b=NB[k];if(b.e)continue;b.t-=dt;if(b.t<=0){spawnNB(k);if(started)toast(`${ET[k].n} has returned to ${b.where}.`,'rare');}}
}
function nbMusic(){for(const k in NB){const b=NB[k],e=b.e;if(e&&(e.awake||e.mirror)&&Math.hypot(player.pos.x-b.A.x,player.pos.z-b.A.z)<55)return NB_MUSIC[k];}return null;}
function dunTag(n,e){if(e.dun!=null){n.dun=e.dun;n.zone=-4;}}

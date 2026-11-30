'use strict';
let lastAchVo=null;
/* ================= PLAYER COMBAT ================= */
let fireCd=0,reloadT=0,mouseDown=false,trigHeld=false,jumpReq=false,touchJumpHeld=false;
const joy={x:0,y:0};
function raySphere(o,d,c,r){const ox=o.x-c.x,oy=o.y-c.y,oz=o.z-c.z,b=ox*d.x+oy*d.y+oz*d.z,cc=ox*ox+oy*oy+oz*oz-r*r,h=b*b-cc;if(h<0)return -1;const t=-b-Math.sqrt(h);return t>0?t:-1;}
function groundHit(o,d,max){let prev=0;for(let t=1.5;t<max;t+=1.5){const y=o.y+d.y*t;if(y<gy(o.x+d.x*t,o.z+d.z*t)){let a=prev,b=t;for(let k=0;k<6;k++){const m=(a+b)/2;if(o.y+d.y*m<gy(o.x+d.x*m,o.z+d.z*m))b=m;else a=m;}return b;}prev=t;}return max;}
function castShot(o,d,range,all){let best=null,bt=range;const hits=[];for(const e of enemies){if(!e.alive)continue;const t=raySphere(o,d,enemyCenter(e),e.t.s*(e.t.boss?.8:.75));if(t>2&&t<range){if(all)hits.push([t,e]);if(t<bt){bt=t;best=e;}}}const gt=groundHit(o,d,all?range:bt);let end=all?gt:Math.min(bt,gt);if(!all&&gt<bt)best=null;return {e:best,t:end,p:o.clone().addScaledVector(d,end),hits:hits.filter(h=>h[0]<gt)};}
let crossT=0;
function fire(){
 const w=P.weapons[P.cur],W=WEAPONS[w.key];
 const storm=stormT>0&&w.key==='smg',over=overT>0&&w.key==='laser';fireCd=1/(W.rate*D.rate*(storm?2:1));if(!storm&&!over&&!(burstN>0))w.ammo--;hbDirty=true;myShot++;
 const base=W.dmg*(1+w.up*.12)*D.dmg*(clanBuff?1.05:1)*classDmgMul(w.key)*(over?2:1)*(typeof evDmgMul==='function'?evDmgMul():1),mz=muzzleOf(player.stick);
 muzM.position.copy(mz);muzM.visible=true;muzT=.05;SFX.shot(W);
 camera.updateMatrixWorld();const fwd=new V3();camera.getWorldDirection(fwd);
 if(isTouch){let best=null,ba=.085;for(const e of enemies){if(!e.alive)continue;const c=enemyCenter(e),v=c.clone().sub(camera.position);const dist=v.length();if(dist>W.range)continue;v.normalize();const a=Math.acos(Math.min(1,v.dot(fwd)));if(a<ba){ba=a;best=v;}}if(best)fwd.lerp(best,.85).normalize();}
 if(W.melee){meleeSwing(w,W,base,fwd,mz);if(w.ammo<=0)startReload();return;}
 const spk=(Math.hypot(player.vel.x,player.vel.z)>1?1.35:1)*(player.onGround?1:1.8);
 for(let i=0;i<W.pellets;i++){
  const d=fwd.clone(),sp=W.spread*spk;if(sp>0){d.x+=rand(-sp,sp);d.y+=rand(-sp,sp);d.z+=rand(-sp,sp);d.normalize();}
  if(W.pierce){pierceShot(w,W,base,d,mz);continue;}
  const h=castShot(camera.position,d,W.range);
  const pv=pvpRay(camera.position,d,h.t);
  if(W.proj){spawnRocket(mz,(pv?camera.position.clone().addScaledVector(d,pv.t):h.p).sub(mz).normalize(),base,W.splash);break;}
  if(pv){const crit=burstN>0||Math.random()<D.crit;let dmg=base*(crit?1.8:1);if(W.pellets>1&&pv.t>12)dmg*=Math.max(.35,1-(pv.t-12)/25);const at=camera.position.clone().addScaledVector(d,pv.t);pvpHit(pv.peer,pv.o,dmg,at);tracer(mz,at,W.tr,W.pellets>1?.7:1);continue;}
  if(h.e){const crit=burstN>0||Math.random()<D.crit;let dmg=base*(crit?critMul(h.t):1)*rand(.92,1.08);if(W.pellets>1&&h.t>12)dmg*=Math.max(.35,1-(h.t-12)/25);hitEnemy(h.e,Math.max(1,Math.round(dmg)),PE,crit,h.p,new V3(d.x,0,d.z).normalize(),W.kb||.5);crossT=.08;}
  tracer(mz,h.p,W.tr,W.pellets>1?.7:1);
 }
 player.pitch=Math.min(.85,player.pitch+W.kick);
 if(w.ammo<=0)startReload();
}
/* ---------- weapon specials (F) & dodge roll (Shift tap) ---------- */
const spCd={};let stormT=0,burstN=0,burstT=0,dodgeT=0,dodgeCd=0;const dodgeDir=new V3();
function useSpecial(){
 if(!started||dead||panelOpen)return;const w=P.weapons[P.cur];if(!w)return;const SP=SPECIALS[w.key],W=WEAPONS[w.key];
 if((spCd[w.key]||0)>0){SFX.err();toast(`${SP.n} recharging…`);return;}
 spCd[w.key]=SP.cd;SFX.special();P.st.specials++;goalEvent('special');bark('special',VL.hero_special,40,.3);
 const base=W.dmg*(1+w.up*.12)*D.dmg*classDmgMul(w.key),mz=muzzleOf(player.stick);camera.updateMatrixWorld();const fwd=new V3();camera.getWorldDirection(fwd);
 if(newSpecial(w.key,W,base,fwd,mz)){hbDirty=true;return;}
 if(w.key==='pencil'){burstN=5;burstT=0;}
 else if(w.key==='smg'){stormT=3;toast('Scribble Storm!');}
 else if(w.key==='shotgun'){const fl=new V3(fwd.x,0,fwd.z).normalize();ring(player.pos,14,'#ff6b6b',.4);burst(mz,'#16161d',26,14,.25);shake=Math.max(shake,.3);SFX.boom(.35);
  for(const e of enemies){if(!e.alive)continue;const c=enemyCenter(e),v=c.clone().sub(player.pos);const d=v.length();if(d>14)continue;v.y=0;v.normalize();if(v.dot(fl)<.5)continue;const crit=Math.random()<D.crit;hitEnemy(e,Math.round(base*W.pellets*1.5*(1-d/28)*(crit?1.8:1)),PE,crit,c,v,26);}if(pvpOn)for(const [peer,o] of others){if(!canPvp(o))continue;const v=o.st.g.position.clone().sub(player.pos);const d=v.length();if(d>14)continue;v.y=0;v.normalize();if(v.dot(fl)<.5)continue;pvpHit(peer,o,base*W.pellets*1.5*(1-d/28));}
  for(let i=0;i<10;i++){const d=fl.clone().applyAxisAngle(new V3(0,1,0),rand(-.5,.5));tracer(mz,mz.clone().addScaledVector(d,rand(8,14)),'#e03131',1.6,.15);}}
 else if(w.key==='rifle'){const h=castShot(camera.position,fwd,170,true);if(pvpOn)for(const [peer,o] of others){if(!canPvp(o))continue;pvpC.copy(o.st.g.position);pvpC.y+=1.05;const t=raySphere(camera.position,fwd,pvpC,.7);if(t>1&&t<h.t)pvpHit(peer,o,base*3);}for(const [t,e] of h.hits){const crit=Math.random()<D.crit;hitEnemy(e,Math.round(base*3*(crit?1.8:1)),PE,crit,camera.position.clone().addScaledVector(fwd,t),new V3(fwd.x,0,fwd.z).normalize(),6);}tracer(mz,h.p,'#f08c00',3.5,.35);flash(mz,1.2,'#ffd43b');shake=Math.max(shake,.15);}
 else if(w.key==='launcher'){const h=castShot(camera.position,fwd,W.range);const dir=h.p.clone().sub(mz).normalize();for(const a of [-.15,-.05,.05,.15])spawnRocket(mz,dir.clone().applyAxisAngle(new V3(0,1,0),a),base,W.splash);}
 hbDirty=true;
}
function tryDodge(){if(riding)toggleRide(false);
 if(!started||dead||panelOpen||dodgeCd>0||dodgeT>0)return;
 let ix=0,iz=0;if(keys.w||keys.arrowup)iz+=1;if(keys.s||keys.arrowdown)iz-=1;if(keys.d||keys.arrowright)ix+=1;if(keys.a||keys.arrowleft)ix-=1;ix+=joy.x;iz+=joy.y;if(Math.hypot(ix,iz)<.2){iz=-1;}
 const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);dodgeDir.set(-sy*iz+cy*ix,0,-cy*iz-sy*ix).normalize();
 dodgeT=.34;dodgeCd=1.1;invuln=Math.max(invuln,.38);SFX.whoosh();P.st.dodges++;goalEvent('dodge');burst(player.pos.clone().setY(player.pos.y+.3),'#c9b79c',6,4,.15);
}
function updCombatTimers(dt){
 for(const k in spCd)if(spCd[k]>0)spCd[k]-=dt;
 if(potCd>0){potCd-=dt;if(potCd<=0){potCd=0;hbDirty=true;}}
 if(overT>0)overT-=dt;
 if(stormT>0)stormT-=dt;if(dodgeCd>0)dodgeCd-=dt;
 if(burstN>0){burstT-=dt;if(burstT<=0){burstT=.07;const w=P.weapons[P.cur];if(w&&w.key==='pencil'){fireCd=0;fire();}burstN--;}}
}
function startReload(){const w=P.weapons[P.cur];if(!w)return;const W=WEAPONS[w.key];if(reloadT>0||w.ammo>=W.mag)return;reloadT=W.reload/D.reload;SFX.reload();bark('reload',VL.hero_reload1,45,.2);hbDirty=true;}
function setWeapon(i){if(!P.weapons[i]||(i===P.cur&&player.stick.gun))return;P.cur=i;reloadT=0;burstN=0;stormT=0;setGun(player.stick,P.weapons[i].key);hbDirty=true;SFX.swap();}
function cycleWeapon(dir){for(let k=1;k<=4;k++){const i=((P.cur+dir*k)%4+4)%4;if(P.weapons[i]){setWeapon(i);return;}}}
let lastHurt=9,hurtFx=0,potCd=0;const POT_CD=12;
function hurt(ent,dmg,src){
 if(ent===PE){if(!alive(PE)||invuln>0)return;knockOffRide();const d=Math.max(1,Math.round(dmg*100/(100+D.armor*4)));P.hp-=d;hurtFx=1;lastHurt=0;SFX.hurt();
  if(P.hp<=0){P.hp=0;die(src);}else{if(P.hp<D.maxhp*.3)bark('low',VL.hero_low1,40);const T=src&&ET[src.type];if(T&&T.burn&&!(src.mirror))addStatus('burn',2.5,d*.12);}}
 else if(ent.remote)netDamage(ent,dmg,src);
}
function die(src){
 dead=true;deadT=4;if(riding)toggleRide(false);P.deaths++;const pvpd=!!(src&&src.pvp);const lost=pvpd?0:Math.floor(P.coins*.1);P.coins-=lost;mouseDown=false;if(pvpd)pvpDefeated(src);
 burst(player.pos.clone().setY(1.2),'#16161d',24,8,.22);player.stick.g.visible=false;
 $('#deadmsg').textContent=pvpd?`Defeated by ${src.name} in PvP. No coins lost. Respawning at Margin Camp…`:`Dropped ${lost} Ink Coins. Respawning at Margin Camp…`;$('#dead').style.display='grid';
 if(src&&src.type==='monolith')say('mono',VL.mono_erased,2);
}
function respawn(){dead=false;recalc();P.hp=D.maxhp;player.pos.set(rand(-3,3),0,-7);player.vel.set(0,0,0);dodgeT=0;invuln=3;player.stick.g.visible=true;$('#dead').style.display='none';bark('respawn',VL.hero_respawn,5);save();}
function heal(n){if(hexed()){dmgNum(player.pos.clone().setY(2.3),'Heal blocked','shield');return false;}P.hp=Math.min(D.maxhp,P.hp+n);dmgNum(player.pos.clone().setY(2.3),'+'+n,'heal');return true;}
function gainXP(n){
 if(P.lvl>=MAXL)return;P.xp+=n*D.xp*(clanBuff?1.1:1)*(evActive('doublexp')?2:1);let up=false;
 while(P.lvl<MAXL&&P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);P.lvl++;P.pts+=3;up=true;}
 if(up){recalc();P.hp=D.maxhp;SFX.lvl();ring(player.pos,4,'#7b5cff',.8);burst(player.pos.clone().setY(1),'#f5c542',24,7,.18);toast(`Level ${P.lvl}! +3 stat points (press C)`,'big');for(const k of Object.keys(labelCache))labelCache.delete(k);checkQuest();save();}
}

/* ================= INVENTORY / BAG ================= */
const canAdd=k=>(ITEMS[k].stack&&P.bag.some(b=>b.key===k&&b.qty<99))||P.bag.length<P.bagSize;
function addItem(k,n=1,extra,silent){
 const d=ITEMS[k];
 if(d.stack){const s=P.bag.find(b=>b.key===k&&b.qty+n<=99);if(s){s.qty+=n;return true;}}
 if(P.bag.length>=P.bagSize){const g=Object.assign({key:k,qty:d.stack?n:1},extra||{});if(groundDrop(g,true)){toast(`Bag full: ${d.name} is waiting on the ground next to you.`,'bad');return true;}return false;}
 if(d.stack)P.bag.push({key:k,qty:n});else for(let i=0;i<n&&P.bag.length<P.bagSize;i++)P.bag.push(Object.assign({key:k,qty:1},extra||{}));
 return true;
}
function takeOne(i){const it=P.bag[i];if(!it)return;if(it.qty>1)it.qty--;else P.bag.splice(i,1);}
const potCount=()=>P.bag.reduce((s,b)=>s+(ITEMS[b.key].kind==='potion'?b.qty:0),0);
function useItem(i){
 const it=P.bag[i];if(!it)return;const d=ITEMS[it.key];
 if(d.kind==='potion'){if(P.hp>=D.maxhp){toast('Already at full health');return;}if(hexed()){toast(`Healing is hexed for ${Math.ceil(ST.hex.t)}s!`,'bad');SFX.err();return;}if(potCd>0){toast(`Potion ready in ${Math.ceil(potCd)}s`,'bad');SFX.err();return;}heal(d.heal);potCd=POT_CD;takeOne(i);bark('potion',VL.hero_potion,8,.5);}
 else if(d.kind==='tonic'){P.pts++;takeOne(i);toast('+1 stat point','good');SFX.lvl();}
 else if(d.kind==='brew'){useBrew(d);takeOne(i);}
 else if(d.kind==='treat'){if(!P.pet){toast('Summon a pet first (P)','bad');return;}petGainXP(250);takeOne(i);toast(`${PETS[P.pet].n} loved the treat! (+250 pet XP)`,'good');}
 else if(d.kind==='egg'){takeOne(i);hatchEgg();}
 hbDirty=true;
}
function quickPotion(){const miss=D.maxhp-P.hp;if(miss<1)return;if(potCd>0||hexed()){useItem(P.bag.findIndex(b=>ITEMS[b.key].kind==='potion'));return;}let i=P.bag.findIndex(b=>b.key===(miss>110?'potion_l':'potion_s'));if(i<0)i=P.bag.findIndex(b=>ITEMS[b.key].kind==='potion');if(i<0){toast('No potions! Buy some from Nib.','bad');SFX.err();return;}useItem(i);}
function equipFromBag(i,slot){
 const it=P.bag[i];if(!it)return;const d=ITEMS[it.key];
 if(d.kind==='weapon'){let s=P.weapons.findIndex(w=>!w);if(s<0)s=P.cur;const old=P.weapons[s];P.bag.splice(i,1);P.weapons[s]={key:it.key,up:it.up||0,ammo:WEAPONS[it.key].mag};if(old)P.bag.splice(i,0,{key:old.key,qty:1,up:old.up});P.cur=-1;setWeapon(s);toast(`${d.name} equipped to slot ${s+1}`,'good');}
 else if(d.kind==='armor'){const old=P.armor;P.bag.splice(i,1);P.armor={key:it.key};if(old)P.bag.splice(i,0,{key:old.key,qty:1});toast(`${d.name} equipped`,'good');}
 else if(d.kind==='artifact'){if(P.arts.some((a,j)=>a&&a.key===it.key&&j!==slot)){toast('That artifact is already equipped','bad');return;}const old=P.arts[slot];P.bag.splice(i,1);P.arts[slot]={key:it.key};if(old)P.bag.splice(i,0,{key:old.key,qty:1});toast(`${d.name} equipped`,'good');checkQuest();}
 recalc();hbDirty=true;selBag=-1;save();
}
function unequip(kind,i){
 if(P.bag.length>=P.bagSize){toast('Bag full','bad');return;}
 if(kind==='w'){if(P.weapons.filter(Boolean).length<2){toast('Keep at least one weapon','bad');return;}const w=P.weapons[i];if(!w)return;P.bag.push({key:w.key,qty:1,up:w.up});P.weapons[i]=null;if(P.cur===i){P.cur=-1;setWeapon(P.weapons.findIndex(Boolean));}}
 else if(kind==='armor'){if(!P.armor)return;P.bag.push({key:P.armor.key,qty:1});P.armor=null;}
 else if(kind==='art'){if(!P.arts[i])return;P.bag.push({key:P.arts[i].key,qty:1});P.arts[i]=null;}
 recalc();hbDirty=true;save();
}
function sellPrice(it){const d=ITEMS[it.key];if(d.kind==='weapon')return Math.round((d.price||25)*.4+(it.up||0)*40);if(d.kind==='artifact')return RAR[d.r].sell;if(d.kind==='mat')return d.sell;if(d.kind==='tonic')return 300;return Math.round(d.price*.45);}
const sharpenCost=w=>Math.round(120*(w.up+1)*SHARP[w.key]);
const packCost=()=>200*(P.packs+1);
function shopGate(){if(!inCamp()){toast('Trading is only open inside Margin Camp','bad');SFX.err();return false;}return true;}
function buy(k){
 const d=ITEMS[k];if(!shopGate())return;
 if(P.lvl<(d.lvl||1)){toast(`Requires level ${d.lvl}`,'bad');SFX.err();return;}
 if(P.coins<d.price){toast('Not enough Ink Coins','bad');SFX.err();say('nib',VL.nib_short,1);return;}
 if(d.kind==='pet'){if(P.pets.includes(d.pet)){toast('You already own '+d.name,'bad');return;}P.coins-=d.price;P.pets.push(d.pet);setPet(d.pet);toast(`${d.name} joined you!`,'good');}
 else if(d.kind==='weapon'){const s=P.weapons.findIndex(w=>!w);if(s>=0){P.coins-=d.price;P.weapons[s]={key:k,up:0,ammo:WEAPONS[k].mag};P.cur=-1;setWeapon(s);toast(`${d.name} equipped to slot ${s+1}`,'good');}else{if(!canAdd(k)){toast('Bag full','bad');return;}P.coins-=d.price;addItem(k,1,{up:0});toast(`${d.name} sent to your bag`,'good');}questEvent('buyw');}
 else{if(!canAdd(k)){toast('Bag full','bad');return;}P.coins-=d.price;addItem(k,1);toast(`Bought ${d.name}`,'good');}
 SFX.buy();if(Math.random()<.5)say('nib',pick([VL.nib_buy1,VL.nib_buy2]),1);hbDirty=true;save();
}

/* ================= QUESTS ================= */
const curQuest=()=>P.q<QUESTS.length?QUESTS[P.q]:BOUNTY();
function questEvent(kind,x){const q=curQuest();if(q.k!==kind)return;if(q.x&&q.x!=='any'&&q.x!==x)return;P.qp++;checkQuest();}
function checkQuest(){const q=curQuest();if(q.k==='level')P.qp=P.lvl;if(q.k==='arts')P.qp=P.arts.filter(Boolean).length;if(P.qp>=q.n)completeQuest();}
function completeQuest(){
 const q=curQuest();P.qp=0;if(P.q<QUESTS.length)P.q++;else P.bounties++;
 toast(`Quest complete: ${q.t}`,'big');SFX.lvl();say('captain',q.win||pick([VL.cap_win1,VL.cap_win2]),2);
 P.coins+=q.r.c;if(q.r.it)addItem(q.r.it[0],q.r.it[1]);if(q.r.xp)gainXP(q.r.xp);
 if(q.r.pet&&!P.pets.includes(q.r.pet)){P.pets.push(q.r.pet);if(!P.pet)setPet(q.r.pet);toast(`New pet: ${PETS[q.r.pet].n}! (press P)`,'rare');setTimeout(()=>say('captain',VL.cap_starter,1),2600);}
 setTimeout(()=>{const n=curQuest();toast(`New quest: ${n.t}`);if(n.i)say('captain',n.i,1);checkQuest();},5200);save();
}


/* ================= PETS ================= */
function nearestEnemy(p,r){let best=null,bd=r*r;for(const e of enemies){if(!e.alive)continue;const dx=e.g.position.x-p.x,dz=e.g.position.z-p.z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;best=e;}}return best;}
let myPet=null;const petS={t:2,mark:null,mt:0};
const markRing=new THREE.Mesh(new THREE.RingGeometry(.85,1,32),new THREE.MeshBasicMaterial({color:'#ffd43b',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));markRing.rotation.x=-Math.PI/2;markRing.visible=false;scene.add(markRing);
function setPet(key){P.pet=key&&PETS[key]?key:null;disposePet(myPet);myPet=P.pet?makePet(P.pet):null;if(myPet)myPet.g.position.copy(player.pos);petS.t=2;petS.mark=null;recalc();hbDirty=true;save();}
function hatchEgg(){const w={common:45,rare:35,epic:16,legendary:4};let s=Math.random()*100,r='common';for(const k in w){s-=w[k];if(s<=0){r=k;break;}}const k=pick(Object.keys(PETS).filter(x=>PETS[x].r===r));SFX.chest();
 if(P.pets.includes(k)){P.coins+=200;toast(`The egg hatched a ${PETS[k].n}, but you already have one. +200 Ink Coins`,'good');return;}
 P.pets.push(k);toast(`${RAR[r].n} pet hatched: ${PETS[k].n}!`,r);if(!P.pet)setPet(k);if(r==='legendary')say('margin',VL.mg_leg,1);else bark('pet',VL.hero_pet,4);save();}
function petFollow(o,pos,yaw,dt,moving){
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const tx=pos.x-fx*1.4-rx*1.2,tz=pos.z-fz*1.4-rz*1.2;o.ph+=dt*(moving?9:3);const gyv=gy(o.g.position.x,o.g.position.z);
 const g=o.g.position;g.x+=(tx-g.x)*Math.min(1,dt*5);g.z+=(tz-g.z)*Math.min(1,dt*5);
 const ty=o.fly?Math.max(pos.y,gyv)+1.7+Math.sin(o.ph*.6)*.2:gyv+(moving?Math.abs(Math.sin(o.ph))*.3:0)+.02;g.y+=(ty-g.y)*Math.min(1,dt*10);
 o.root.position.y=o.fly?0:.28;o.g.rotation.y=lerpAngle(o.g.rotation.y,yaw+Math.PI,Math.min(1,dt*6));
 for(const w of o.wings)w.w.rotation.z=w.s*(.3+Math.sin(o.ph*3)*.55);
}
function petAbility(dt){
 if(!myPet||!started||dead)return;const d=PETS[P.pet];if(!d.ab)return;
 const pp=myPet.g.position.clone().setY(myPet.g.position.y+.3);petS.t-=dt;
 if(d.ab==='heal'&&petS.t<=0&&lastHurt<6&&P.hp<D.maxhp*.95){petS.t=12*petCdMul();heal(Math.round(D.maxhp*.08));goalEvent('pet',null,3);burst(pp,'#f7a6b8',8,3,.12);bark('pet',VL.hero_pet,40,.3);}
 if(d.ab==='laser'&&petS.t<=0){const e=nearestEnemy(player.pos,22);petS.t=e?1.2*petCdMul():.3;if(e){tracer(pp,enemyCenter(e),'#94d82d',1.8);hitEnemy(e,Math.round((6+P.lvl*2.4)*D.dmg),PE,false);goalEvent('pet');}}
 if(d.ab==='mark'){petS.mt-=dt;if(petS.mt<=0){petS.mt=.25;camera.updateMatrixWorld();const f=new V3();camera.getWorldDirection(f);const h=castShot(camera.position,f,60);if(h.e)petS.mark=h.e;}
  if(petS.mark&&!petS.mark.alive)petS.mark=null;markRing.visible=!!petS.mark;if(petS.mark){const e=petS.mark;markRing.position.set(e.g.position.x,.1,e.g.position.z);markRing.scale.setScalar(e.t.s*.9+.4);}}
 if(d.ab==='breath'&&petS.t<=0){let any=false;for(const e of enemies)if(e.alive&&distToPlayer(e.g.position)<9){any=true;break;}
  if(any){petS.t=6*petCdMul();ring(player.pos,9,'#9775fa',.5);burst(pp,'#9775fa',22,9,.22);SFX.boom(.2);for(const e of enemies)if(e.alive&&distToPlayer(e.g.position)<9){hitEnemy(e,Math.round((18+P.lvl*6)*D.dmg),PE,false,enemyCenter(e),e.g.position.clone().sub(player.pos).setY(0).normalize(),8);goalEvent('pet');}bark('pet',VL.hero_pet,40,.3);}else petS.t=.3;}
}


/* ================= GOALS: dailies, achievements, cosmetics ================= */
function ensureDaily(){
 const k=dayKey();if(P.daily&&P.daily.k===k)return;
 const h=hashStr(k+P.name),pool=DAILY_POOL.slice(),list=[];let x=h;
 for(let i=0;i<3;i++){x=Math.imul(x^x>>>13,1597334677)>>>0;const j=x%pool.length;list.push(Object.assign({p:0,done:0},pool.splice(j,1)[0]));}
 P.daily={k,list,bonus:0};
}
function goalEvent(kind,x,n){
 if(!started)return;ensureDaily();n=n||1;if(kind==='dmg')P.st.dmg+=n;
 for(const d of P.daily.list){if(d.done||d.k!==kind)continue;if(d.x&&d.x!=='any'&&d.x!==x)continue;d.p=Math.min(d.n,d.p+n);
  if(d.p>=d.n){d.done=1;P.st.dailies++;const c=150+P.lvl*20,xp=100+P.lvl*40;P.coins+=c;gainXP(xp);toast(`Daily complete: ${d.t} (+${c} coins)`,'good');SFX.chime();say('margin',VL.mg_daily,0);
   if(!P.daily.bonus&&P.daily.list.every(q=>q.done)){P.daily.bonus=1;addItem('egg',1);toast('All 3 dailies done! Bonus: Mystery Pet Egg','rare');}hbDirty=true;}}
}
let achT=0;
function checkAch(){
 for(const [id,n,ds,fn,coins] of ACH){if(P.ach[id])continue;let ok=false;try{ok=fn();}catch(e){}if(!ok)continue;
  P.ach[id]=Date.now();P.coins+=coins;SFX.chime();const un=COS.find(c=>c.ach===id);toast(`Achievement: ${n}! +${coins} coins${un?` · unlocked ${un.n}`:''}`,'legendary');if(performance.now()-(lastAchVo||-1e9)>90000){lastAchVo=performance.now();say('margin',VL.mg_ach,0);}save();}
}
function buyCos(id){const c=COS.find(c=>c.id===id);if(!c||cosOwned(c)||!c.price)return;if(!shopGate())return;if(P.coins<c.price){toast('Not enough Ink Coins','bad');SFX.err();return;}P.coins-=c.price;P.owned[c.id]=1;SFX.buy();toast(`Unlocked ${c.n}`,'good');wearCos(id);}
function wearCos(id){const c=COS.find(c=>c.id===id);if(!c||!cosOwned(c))return;P.cos[c.k]=c.v;recolorPlayer();save();}

'use strict';
/* ================= MAIN UPDATE ================= */
let goldT=200,saveT=5,hudT=0,mmT=0,attract=0,hitStop=0;
function updatePlayer(dt){
 const pos=player.pos,can=started&&!panelOpen&&!dead&&!pauseVis;
 let ix=0,iz=0;
 if(can){if(keys.w||keys.arrowup)iz+=1;if(keys.s||keys.arrowdown)iz-=1;if(keys.d||keys.arrowright)ix+=1;if(keys.a||keys.arrowleft)ix-=1;ix+=joy.x;iz+=joy.y;}
 const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;}
 const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw),fx=-sy,fz=-cy,rx=cy,rz=-sy;
 const sprint=can&&keys.shift&&iz>0&&!mouseDown&&performance.now()-shiftT>210;
 const sp=D.speed*slowMul()*rideSpeedMul(pos)*(sprint&&!riding?1.5:1)*(reloadT>0?.85:1)*(riverD(pos.x,pos.z)<5&&pos.y<gy(pos.x,pos.z)+.3?.65:1);
 const acc=Math.min(1,dt*(player.onGround?14:4));
 if(dodgeT>0){dodgeT-=dt;player.vel.x=dodgeDir.x*21;player.vel.z=dodgeDir.z*21;}
 else{player.vel.x+=((fx*iz+rx*ix)*sp-player.vel.x)*acc;player.vel.z+=((fz*iz+rz*ix)*sp-player.vel.z)*acc;}
 if(jumpReq&&player.onGround&&can){player.vel.y=9.5*D.jump;player.onGround=false;}jumpReq=false;
 if(riding&&RIDES[rideKey()]&&RIDES[rideKey()].glide&&!player.onGround&&(keys[' ']||keys.space||touchJumpHeld)&&player.vel.y<-2.2)player.vel.y=-2.2; // glider: hold jump to glide
 player.vel.y-=26*dt;pos.addScaledVector(player.vel,dt);collide(pos,.45,false);
 const gh=gy(pos.x,pos.z);if(pos.y<=gh){pos.y=gh;player.vel.y=0;player.onGround=true;}else if(player.onGround&&pos.y-gh<.6&&player.vel.y<=0){pos.y=gh;player.vel.y=0;}else player.onGround=false;
 const st=player.stick;st.g.position.copy(pos);if(riding)st.g.position.y+=(RIDES[rideKey()]||{}).hover?.42:.28;st.g.rotation.y=player.yaw+Math.PI;
 if(dodgeT>0){const k=1-dodgeT/.34;st.g.rotation.x=-k*TAU;st.g.position.y+=Math.sin(k*Math.PI)*.9;}else st.g.rotation.x=0;
 animStick(st,riding?0:Math.hypot(player.vel.x,player.vel.z),dt,true,player.pitch,!player.onGround&&!riding);
 if(started&&!dead&&P.cos.trail!=='none'&&Math.hypot(player.vel.x,player.vel.z)>2&&Math.random()<dt*25)trailPuff(pos,P.cos.trail);
 if(started){const cp=Math.cos(player.pitch),spc=Math.sin(player.pitch),dist=5.4;
  camera.position.set(pos.x+rx*1.05-fx*cp*dist,pos.y+2.2-spc*dist,pos.z+rz*1.05-fz*cp*dist);{const cg=gy(camera.position.x,camera.position.z)+.6;if(camera.position.y<cg)camera.position.y=cg;}
  if(shake>0){camera.position.x+=rand(-shake,shake);camera.position.y+=rand(-shake,shake)*.6;camera.position.z+=rand(-shake,shake);}
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');camera.updateMatrixWorld();}
}
function update(dt){
 if(started&&!dead)P.time+=dt;
 shake=Math.max(0,shake-dt*2.2);hurtFx=Math.max(0,hurtFx-dt*2.5);lastHurt+=dt;invuln-=dt;hitSnd-=dt;
 if(subT>0){subT-=dt;if(subT<=0)$('#sub').style.display='none';}
 if(crossT>0){crossT-=dt;$('#cross').classList.toggle('hit',crossT>0);}
 if(dead){deadT-=dt;if(deadT<=0)respawn();}
 updatePlayer(dt);
 if(started&&!dead&&!hexed()){P.hp=Math.min(D.maxhp,P.hp+D.regen*(inCamp()?6:lastHurt>4?1:.4)*dt);}
 updStatus(dt);updPotions(dt);
 fireCd-=dt;updCombatTimers(dt);
 if(reloadT>0){reloadT-=dt;if(reloadT<=0){reloadT=0;const w=P.weapons[P.cur];if(w)w.ammo=WEAPONS[w.key].mag;hbDirty=true;}}
 if(started&&!panelOpen&&!dead&&mouseDown&&!pauseVis&&riding)toggleRide(false); // firing hops off the ride
 if(started&&!panelOpen&&!dead&&mouseDown&&!pauseVis){const w=P.weapons[P.cur];if(w){const W=WEAPONS[w.key];if((W.auto||isTouch||!trigHeld)&&fireCd<=0&&reloadT<=0){if(w.ammo>0){fire();trigHeld=true;}else startReload();}}}
 if(muzT>0){muzT-=dt;if(muzT<=0)muzM.visible=false;}
 // far-away cubes (nobody within 150 m) think 3 times a second instead of every frame
 const watchers=[player.pos];for(const o of others.values())if(o.inGame)watchers.push(o.st.g.position);
 for(let i=0;i<enemies.length;i++){const e=enemies[i];if(!e.alive)continue;if(e.mirror){updMirror(e,dt);continue;}
  if(!e.t.boss&&!e.target){const q=e.g.position;let far=true;for(const w of watchers)if(Math.abs(w.x-q.x)<150&&Math.abs(w.z-q.z)<150){far=false;break;}
   if(far){e.lodT=(e.lodT||0)+dt;if(e.lodT<.33)continue;const d2=e.lodT;e.lodT=0;updEnemy(e,d2);continue;}}
  updEnemy(e,dt);}
 enemies=enemies.filter(e=>e.alive);
 if(isHost){
  spawnT-=dt;if(spawnT<=0){spawnT=.7;for(let z=1;z<ZONES.length;z++){if(!ZONES[z].types)continue;let n=0;for(const e of enemies)if(e.zone===z)n++;if(n<ZONES[z].cap*(z===5&&evActive('witchmoon')?2:1))trySpawn(z,false);}}
  if(!bossE){bossT-=dt;if(bossT<=0){spawnBoss();if(started)bossLine('mg_risen','margin',1);}}
  if(!boss2E){boss2T-=dt;if(boss2T<=0){spawnBoss2();if(started)bossLine('mg_trisen','margin',1);}}
  nbTick(dt);
  goldT-=dt;if(goldT<=0){goldT=rand(200,320);if(!enemies.some(e=>e.type==='golden')){const z=Math.random()<.6?1:2,Z=ZONES[z],a=rand(0,TAU),r=rand(Z.r[0]+8,Z.r[1]-8);spawnEnemy('golden',Math.cos(a)*r,Math.sin(a)*r,z===1?3:8,-1);if(started){bossLine('mg_gold','margin',1);toast(`Golden Cube spotted in ${Z.n}! (gold dot on map)`,'legendary');}}}
 }
 roleT-=dt;if(roleT<=0){roleT=.5;decideRole();}
 if(myPet){myPet.g.visible=!dead;petFollow(myPet,player.pos,player.yaw,dt,Math.hypot(player.vel.x,player.vel.z)>1);}
 petAbility(dt);coopTick(dt);polishTick(dt);cloudTick(dt);updOthers(dt);socialTick(dt);updGround(dt,performance.now()/1000);updRide(dt);sendPresence(dt);updFx(dt);
 for(const c of chests){if(c.open){c.lp.rotation.x+=(-1.9-c.lp.rotation.x)*Math.min(1,dt*6);c.glow.visible=c.beam.visible=false;c.t-=dt;if(c.once&&c.t<145){scene.remove(c.g);const i=OB.indexOf(c.ob);if(i>=0)OB.splice(i,1);c.dead=true;}else if(c.t<=0){c.open=false;c.lp.rotation.x=0;}}else{c.glow.visible=c.beam.visible=true;c.glow.material.opacity=.35+Math.sin(performance.now()/300)*.2;}}
 for(let i=chests.length-1;i>=0;i--)if(chests[i].dead)chests.splice(i,1);
 const tm=performance.now()/1000;
 for(const d of decor){if(d.m){d.m.rotation.x+=d.s*dt;d.m.rotation.y+=d.s*.7*dt;d.m.position.y=d.b+Math.sin(tm+d.ph)*1.2;}if(d.fire){const k=1+Math.sin(tm*17)*.12+Math.sin(tm*7)*.08;d.fire.scale.set(k,k*1.1,k);d.fire2.scale.setScalar(2-k);}if(d.light)d.light.intensity=1+Math.sin(tm*13)*.15;if(d.flag)d.flag.rotation.z=Math.sin(tm*3+d.ph)*.08;}
 for(const n of npcs)if(n.mk)n.mk.position.y=3.4+Math.sin(tm*3)*.12;
 for(const n of nums)if(n.life>0){n.life-=dt;n.pos.y+=dt*1.6;const v=n.pos.clone().project(camera);if(v.z>1||n.life<=0){n.el.style.display='none';continue;}n.el.style.display='block';n.el.style.left=((v.x+1)/2*innerWidth)+'px';n.el.style.top=((1-v.y)/2*innerHeight)+'px';n.el.style.opacity=Math.min(1,n.life*2.5);}
 sun.position.set(player.pos.x+40,player.pos.y+70,player.pos.z+25);sun.target.position.copy(player.pos);
 musWant=!started?'camp':boss2E&&boss2E.awake!==false&&Math.hypot(player.pos.x-ARENA2.x,player.pos.z-ARENA2.z)<55&&(boss2E.awake||boss2E.mirror)?'boss2':bossE&&Math.hypot(player.pos.x-ARENA.x,player.pos.z-ARENA.z)<55&&(bossE.awake||bossE.mirror)?'boss1':nbMusic()||['camp','meadow','flats','citadel','expanse','hexwood','ancient','neon','dungeon'][zoneAt(player.pos.x,player.pos.z)];musicTick();
 achT-=dt;if(started&&achT<=0){achT=1;checkAch();}
 findInteract();
 hudT-=dt;if(hudT<=0){hudT=.1;hud();}
 mmT-=dt;if(mmT<=0){mmT=.1;drawMinimap();}
 if(started){saveT-=dt;if(saveT<=0){saveT=5;save();}}
}
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(hitStop>0){hitStop-=dt;dt*=.08;}
 if(!pauseVis)update(dt);
 if(!started){attract+=dt*.07;camera.position.set(Math.cos(attract)*42,17,Math.sin(attract)*42);camera.lookAt(0,2,0);}
 renderer.render(scene,camera);
}

/* ================= START ================= */
fillWorld();
recalc();setGun(player.stick,'pencil');
const goBtn=$('#go'),nmIn=$('#nm');
function playHero(id){loadRoster();const h=roster.heroes[id];if(!h)return;heroId=id;P=Object.assign(freshP(h.P.name),JSON.parse(JSON.stringify(h.P)));Object.assign(S,roster.S||{});S.vmap=S.vmap||{};begin(false);}
let delArm=null;
function renderHeroes(){
 if(started)return;const list=heroList();const box=$('#cont');
 if(!list.length){box.innerHTML='';goBtn.textContent='Enter the Notebook';goBtn.classList.remove('alt');return;}
 box.innerHTML=`<div class="fine" style="margin-bottom:6px">Your heroes (each saves automatically)</div><div class="heroes">${list.slice(0,12).map(h=>`<div class="row" style="margin-bottom:6px"><button class="btn" data-hero="${esc(h.id)}">Continue as ${esc(h.P.name)} · Lv ${esc(h.P.lvl)}${h.P.clan&&h.P.clan.tag?' ['+esc(h.P.clan.tag)+']':''}</button><button class="btn sm alt" data-delhero="${esc(h.id)}" title="Delete this hero">${delArm===h.id?'Delete for good?':'✕'}</button></div>`).join('')}</div>`;
 goBtn.textContent='Create new hero';goBtn.classList.add('alt');
}
$('#cont').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.hero){playHero(b.dataset.hero);return;}
 if(b.dataset.delhero){const id=b.dataset.delhero;if(delArm===id){delArm=null;deleteHero(id);}else delArm=id;renderHeroes();}});
importHeroesFromLink();renderHeroes();renderAcct();onCloudHeroes=renderHeroes;cloudInit();
/* ---- moving heroes from the Claude version to the website, by one click ---- */
function importHeroesFromLink(){
 const h=location.hash||'';if(!window.INK_CONFIG||!h.startsWith('#heroes='))return;
 try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
 let data;try{data=JSON.parse(decodeURIComponent(escape(atob(h.slice(8).replace(/-/g,'+').replace(/_/g,'/')))));}catch(e){return;}
 if(!data||typeof data!=='object'||!data.heroes||typeof data.heroes!=='object')return;
 loadRoster();let n=0;
 for(const [id,hh] of Object.entries(data.heroes).slice(0,20)){
  if(!/^h[a-z0-9]{4,30}$/.test(id)||!hh||!hh.P||!hh.P.name)continue;
  const m=migrate({v:hh.v,P:hh.P,S:{}});if(!m)continue;const cur=roster.heroes[id];
  if(!cur||(hh.t||0)>(cur.t||0)){roster.heroes[id]={v:SAVE_VER,P:m.P,t:Number(hh.t)||Date.now()};n++;}
 }
 if(n){lsSet(RKEY,JSON.stringify(roster));setTimeout(()=>toast(`${n} hero${n>1?'es':''} moved here with all progress`,'good'),600);}
}
const INK_SITE='https://kouxenn.github.io/inkbound/';
if(!window.INK_CONFIG&&INK_SITE){const a=document.createElement('a');a.className='btn sm';a.id='gosite';a.target='_blank';a.rel='noopener';a.textContent='Play on the Inkbound website (your heroes come with you)';
 a.addEventListener('click',()=>{try{save();}catch(e){}loadRoster();const body=JSON.stringify({heroes:roster.heroes});a.href=INK_SITE+'#heroes='+btoa(unescape(encodeURIComponent(body))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');});
 a.href=INK_SITE;$('#appbox').prepend(a);}
/* ---- version + app install ---- */
const GAME_VER='4.0';$('#gver').textContent='Version '+GAME_VER+' · updates arrive automatically';
{const last=lsGet('inkbound_ver');if(last&&last!==GAME_VER)setTimeout(()=>toast(`Updated to version ${GAME_VER}`,'good'),800);lsSet('inkbound_ver',GAME_VER);}
(async()=>{try{if(!window.claude||typeof window.claude.use!=='function')return;const desktop=await window.claude.use('desktop');if(!desktop)return;
 if(desktop.app&&desktop.app.dock){desktop.app.dock.setIcon(drawAppIcon()).catch(()=>{});return;} // running as the installed app
 if(desktop.install&&(await desktop.install.state())==='available'){const b=$('#instapp');b.style.display='';b.addEventListener('click',()=>{desktop.install.request().then(r=>{if(r==='installed')toast('Installing Inkbound as an app…','good');}).catch(()=>{});});}
}catch(e){}})();
function drawAppIcon(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle='#fbf8ef';g.fillRect(0,0,256,256);g.strokeStyle='rgba(28,126,214,.25)';g.lineWidth=3;for(let y=40;y<256;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();}
 g.fillStyle='#7048e8';g.save();g.translate(176,150);g.rotate(.35);g.fillRect(-42,-42,84,84);g.restore();
 g.strokeStyle='#16161d';g.lineWidth=12;g.lineCap='round';g.beginPath();g.arc(84,70,22,0,Math.PI*2);g.stroke();
 g.beginPath();g.moveTo(84,92);g.lineTo(84,160);g.moveTo(84,160);g.lineTo(60,214);g.moveTo(84,160);g.lineTo(108,214);g.moveTo(84,112);g.lineTo(140,118);g.moveTo(84,112);g.lineTo(52,140);g.stroke();
 g.fillStyle='#ff4d6d';g.fillRect(132,108,40,16);return c.toDataURL('image/png');}
goBtn.addEventListener('click',()=>{const n=nmIn.value.trim().slice(0,16)||'Sketchy';heroId=newHeroId();P=freshP(n);begin(true);save();});
nmIn.addEventListener('keydown',e=>{if(e.key==='Enter')goBtn.click();});
function begin(isNew){
 sanitize();sanitizeGround();groundRebuild();sanitizeRides();riding=false;setRideVisual(player.stick,null);recalc();if(P.hp<=0)P.hp=D.maxhp;initAudio();if(master)master.gain.value=S.sfx;loadVoices();
 started=true;$('#start').style.display='none';player.pos.set(0,gy(0,-7),-7);player.yaw=0;player.pitch=-.08;
 for(const k of Object.keys(labelCache))labelCache.delete(k);ensureDaily();
 const ci=P.cur;P.cur=-1;setWeapon(ci);hbDirty=true;setPet(P.pet);recolorPlayer();
 if(isTouch){$('#touch').style.display='block';goFullscreen();fitTouch();}else requestLock();
 if(isNew){say('captain',VL.cap_welcome,2);setTimeout(()=>{const q=curQuest();toast(`New quest: ${q.t}`);say('captain',q.i,1);},7500);}
 else{say('captain',VL.cap_back,2);if(migratedFrom){const n=migratedFrom;setTimeout(()=>toast(`Welcome back, ${P.name}! Your save from version ${n} carried over. New: the Folded Expanse, the Tesseract, dodge rolls, specials and more.`,'big'),1200);migratedFrom=0;save();}}
 chat('',isTouch?'Left stick moves, drag right side to aim. MENU opens your inventory.':'Click to aim. Tap Shift to dodge-roll, F for your weapon special. I inventory, B bag, P pets, Y style, G goals, V shop, Enter chat.','sys');
 save();
}
mpInit();
requestAnimationFrame(loop);

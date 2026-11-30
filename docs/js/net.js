'use strict';
/* ================= MULTIPLAYER: live room + shared fights =================
   One player's game (the "host": the earliest peer id among players in-game) runs every cube.
   Everyone else mirrors those cubes from the host's presence and sends their hits back in their own presence.
   Kills, damage to players, boss attacks and boss lines travel as short-lived events in the host's presence. */
const others=new Map();let room=null,myPeer=null,myShot=0,myChatId=0,myChatText='',presT=0,isHost=true,hostPeer=null,roleT=0,lastEv=-1;
const myTags=new Set();let RE=[];
const numv=(v,a=-600,b=600)=>Number.isFinite(+v)?clamp(+v,a,b):0;
const safeCol=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:'#adb5bd';
const safeTxt=(t,n)=>typeof t==='string'?t.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,n):'';
const remoteEnts=()=>RE;
const verCmp=(a,b)=>{const x=String(a).split('.').map(n=>+n||0),y=String(b).split('.').map(n=>+n||0);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1;}return 0;};
let newerTold=false;
const _enc=typeof TextEncoder!=='undefined'?new TextEncoder():null;const presBytes=o=>{const t=JSON.stringify(o);return _enc?_enc.encode(t).length:unescape(encodeURIComponent(t)).length;};
const netActive=()=>!!room&&isHost&&others.size>0;
/* host -> clients events */
let evSeq=Math.floor(Math.random()*1e6);const evBuf=[];
function netEv(a){evSeq++;evBuf.push([evSeq,performance.now(),a]);if(evBuf.length>60)evBuf.shift();}
function netDamage(ent,dmg,src){if(!isHost||!ent.peer)return;netEv(['d',ent.peer.slice(0,8),Math.round(dmg),src&&src.type?ETK.indexOf(src.type):-1]);}
/* client -> host hits */
let hitSeq=0;const hitBuf=[];const hitPend=new Map();
function queueHit(id,dmg,kd,kf){const p=hitPend.get(id)||{d:0,kx:0,kz:0};p.d+=dmg;if(kd&&kf){p.kx+=kd.x*kf;p.kz+=kd.z*kf;}hitPend.set(id,p);}
const maxSeq=arr=>Array.isArray(arr)&&arr.length?Math.max(...arr.slice(0,64).map(h=>numv(h&&h[0],0,1e12))):0;

function peerLabel(o){if(o.lbl)o.st.g.remove(o.lbl);o.lbl=sprite(textMat(peerTitle(o),{size:34,col:peerTitleCol(o)}),2.8);o.lbl.position.y=2.55;o.st.g.add(o.lbl);}
function buildPeerStick(o){const old=o.st;o.st=makeStick(o.col,o.hat);if(old){o.st.g.position.copy(old.g.position);scene.remove(old.g);}o.lbl=null;peerLabel(o);setGun(o.st,o.w||'pencil');if(o.rd)setRideVisual(o.st,o.rd);o.ent.pos=o.st.g.position;}
function upPeer(p){
 const s=p.presence;if(!s||typeof s!=='object'||typeof s.x!=='number'||typeof p.peer!=='string'||p.peer.length>200)return;
 let o=others.get(p.peer);if(!o&&others.size>=40)return;/* ignore floods of fake players */const name=safeTxt(s.n,16)||'Stickman',lvl=Math.round(numv(s.l,1,99))||1;
 const col=safeCol(s.c),hat=['none','cap','cone','beanie','crown','tophat','horns'].includes(s.h)?s.h:'none';
 if(!o){o={st:null,tp:new V3(numv(s.x,-3e3,3e3),numv(s.y,-30,60),numv(s.z,-3e3,3e3)),yaw:numv(s.yaw,-1e4,1e4),pitch:0,w:null,pet:null,petKey:'',shot:numv(s.sh,0,1e9),ci:s.ci,name,lvl,col,hat,lbl:null,lastHq:maxSeq(s.hq),ent:{remote:true,peer:p.peer,pos:null,dead:false}};
  o.st=makeStick(col,hat);o.st.g.position.copy(o.tp);o.ent.pos=o.st.g.position;peerLabel(o);others.set(p.peer,o);if(started)chat('',`${name} joined the Notebook`,'sys');}
 if(o.col!==col||o.hat!==hat){o.col=col;o.hat=hat;buildPeerStick(o);}
 if(o.name!==name||o.lvl!==lvl){o.name=name;o.lvl=lvl;peerLabel(o);}
 o.tp.set(numv(s.x,-3e3,3e3),numv(s.y,-30,60),numv(s.z,-3e3,3e3));o.tyaw=numv(s.yaw,-1e4,1e4);o.pitch=numv(s.pi,-1.5,1.5);o.dead=!!s.d;o.inGame=s.g===1;o.trail=TRAILCOL[s.tr]?s.tr:'none';o.ent.dead=o.dead||!o.inGame;
 const w=WEAPONS[s.w]?s.w:'pencil';if(o.w!==w){o.w=w;setGun(o.st,w);}
 const pk=PETS[s.pet]?s.pet:'';if(o.petKey!==pk){o.petKey=pk;disposePet(o.pet);o.pet=pk?makePet(pk):null;if(o.pet)o.pet.g.position.copy(o.tp);}
 const sh=numv(s.sh,0,1e9);if(sh>o.shot){o.fire=Math.min(3,sh-o.shot);o.shot=sh;}
 if(s.ci!==o.ci){o.ci=s.ci;const t=safeTxt(s.ct,120);const now=performance.now();if(t&&started&&!(o.lastChatAt&&now-o.lastChatAt<800)){o.lastChatAt=now;chat(name,t,'pl');}}
 o.rawPres=s;o.ver=typeof s.v==='string'&&/^[0-9.]{1,8}$/.test(s.v)?s.v:'0';
 if(!newerTold&&verCmp(o.ver,GAME_VER)>0){newerTold=true;toast('A newer version of Inkbound is out! Refresh the page to update.','legendary');chat('','A newer version of Inkbound is out. Refresh the page (your hero is saved) to get it.','sys');}const rd=RIDES[s.rd]?s.rd:'';if(rd!==(o.rd||'')){o.rd=rd;setRideVisual(o.st,rd);}
 socialPeer(o,s,p.peer);coopPeer(o,s,p.peer);
 // host: apply this player's hits to my cubes
 if(isHost&&Array.isArray(s.hq)){for(const h of s.hq.slice(0,64)){if(!Array.isArray(h))continue;const seq=numv(h[0],0,1e12);if(seq<=o.lastHq)continue;o.lastHq=Math.max(o.lastHq,seq);
   const now=performance.now();if(!o.hqW||now-o.hqW>1000){o.hqW=now;o.hqN=0;}if(++o.hqN>120)continue; // at most 120 hit reports a second from one player
   const e=enemies.find(e=>e.id===h[1]&&e.alive);if(!e||!o.st||e.g.position.distanceTo(o.st.g.position)>230)continue;const dmg=Math.min(9000,Math.round(numv(h[2],0,99999))),kx=numv(h[3],-9999,9999)/10,kz=numv(h[4],-9999,9999)/10,kf=Math.hypot(kx,kz);
   hitEnemy(e,dmg,o.ent,false,null,kf?new V3(kx/kf,0,kz/kf):null,kf);}}
 // client: mirror the host's world
 if(!isHost&&p.peer===hostPeer&&s.wd&&typeof s.wd==="object")applyWorld(s.wd);
}
function dropPeer(id){const o=others.get(id);if(!o)return;scene.remove(o.st.g);disposePet(o.pet);others.delete(id);if(started)chat('',`${o.name} left`,'sys');}
function updOthers(dt){
 RE=[];
 for(const o of others.values()){
  const g=o.st.g,prev=g.position.clone();g.position.lerp(o.tp,Math.min(1,dt*10));g.visible=!o.dead&&o.inGame;
  o.yaw=lerpAngle(o.yaw,o.tyaw,Math.min(1,dt*12));g.rotation.y=o.yaw+Math.PI;
  const spd=prev.distanceTo(g.position)/Math.max(dt,1e-3);animStick(o.st,spd,dt,true,o.pitch,g.position.y>gy(g.position.x,g.position.z)+.15);
  if(o.pet){o.pet.g.visible=g.visible;petFollow(o.pet,g.position,o.yaw,dt,spd>1);}
  if(o.trail!=='none'&&spd>2&&g.visible&&Math.random()<dt*25)trailPuff(g.position,o.trail);
  if(o.fire&&g.visible){o.fire=0;const m=muzzleOf(o.st),cp=Math.cos(o.pitch),dir=new V3(-Math.sin(o.yaw)*cp,Math.sin(o.pitch),-Math.cos(o.yaw)*cp);tracer(m,m.clone().addScaledVector(dir,35),WEAPONS[o.w].tr);if(distToPlayer(g.position)<40)noise(.05,.08,1600,.8);}
  if(o.inGame&&!o.dead)RE.push(o.ent);
 }
}
/* ---------- host: publish world ---------- */
function worldState(){
 const near=[];for(const o of others.values())if(o.inGame)near.push(o.st.g.position);
 const en=[];
 for(const e of enemies){if(!e.alive)continue;const p=e.g.position;let ok=e.t.boss;if(!ok)for(const q of near)if(Math.abs(q.x-p.x)<110&&Math.abs(q.z-p.z)<110){ok=true;break;}if(!ok)continue;
  const f=(e.shieldT>0?1:0)|(e.enraged?2:0)|(e.aimT>0?4:0);
  const row=[e.id,ETK.indexOf(e.type),e.lvl,Math.round(p.x*10),Math.round(p.z*10),Math.round(e.cube.position.y*10),Math.round(e.cube.rotation.y*100),Math.round(e.hp/e.maxhp*1000),f];
  if(f&4)row.push(Math.round(e.aimAt.x*10),Math.round(e.aimAt.y*10),Math.round(e.aimAt.z*10));
  let dm=1e9;for(const q of near)dm=Math.min(dm,Math.abs(q.x-p.x)+Math.abs(q.z-p.z));row._d=e.t.boss?-1:dm;en.push(row);}
 const now=performance.now();while(evBuf.length&&now-evBuf[0][1]>1400)evBuf.shift();
 const we=evPres();const out={s:evSeq,en,ev:evBuf.map(x=>[x[0]].concat(x[2]))};if(we)out.we=we;return out;
}
/* ---------- client: mirror ---------- */
function applyWorld(w){
 const ev=Array.isArray(w.ev)?w.ev:[];evFromHost(w.we);
 if(lastEv<0)lastEv=maxSeq(ev);
 for(const a of ev){if(!Array.isArray(a))continue;const seq=numv(a[0],0,1e12);if(seq<=lastEv)continue;lastEv=seq;try{applyEv(a.slice(1));}catch(err){}}
 const seen=new Set();
 if(Array.isArray(w.en))for(const r of w.en){if(!Array.isArray(r))continue;const id=numv(r[0],0,1e12),type=ETK[r[1]];if(!type)continue;seen.add(id);
  let e=enemies.find(e=>e.id===id);
  if(!e||!e.alive){const x=numv(r[3],-4e4,4e4)/10,z=numv(r[4],-4e4,4e4)/10;e=spawnEnemy(type,x,z,Math.round(numv(r[2],1,99)),-3,id);e.mirror=true;e.tx=x;e.tz=z;if(!inInst({x})){if(type==='monolith')bossE=e;if(type==='tesseract')boss2E=e;if(NB[type])NB[type].e=e;}}
  e.tx=numv(r[3],-4e4,4e4)/10;e.tz=numv(r[4],-4e4,4e4)/10;e.tcy=numv(r[5],-999,999)/10;e.try=numv(r[6],-1e6,1e6)/100;{const hh=Math.max(1,numv(r[7],0,1000)/1000*e.maxhp);e.hp=performance.now()-(e.myHitAt||0)<800?Math.min(e.hp,hh):hh;} /* keep my own fresh hits on screen until the host confirms them */const f=numv(r[8],0,7);
  e.shieldT=f&1?.3:0;if((f&2)&&!e.enraged){e.enraged=true;if(e.type==='monolith')e.mat.color.set('#4a1f6d');if(e.inner)e.inner.material.color.set('#e03131');}
  e.aimT=f&4?.2:0;if(f&4)e.aimAt.set(numv(r[9],-4e4,4e4)/10,numv(r[10],-4e4,4e4)/10,numv(r[11],-4e4,4e4)/10);e.lastSeen=performance.now();}
 for(const e of enemies)if(e.alive&&e.mirror&&!seen.has(e.id)&&performance.now()-(e.lastSeen||0)>700){if(e===bossE)bossE=null;if(e===boss2E)boss2E=null;{const nb=nbOf(e);if(nb)nb.e=null;}removeEnemy(e);}
 enemies=enemies.filter(e=>e.alive);
}
let hostDmgW=0,hostDmgB=0;
function applyEv(a){
 const k=a[0];
 if(k==='k'){const id=a[1],type=ETK[a[2]];if(!type)return;const gp=new V3(numv(a[4],-4e4,4e4)/10,0,numv(a[5],-4e4,4e4)/10);gp.y=gy(gp.x,gp.z);
  const e=enemies.find(e=>e.id===id&&e.alive);const c=e?enemyCenter(e):gp.clone().setY(gp.y+1);deathFx(type,c,gp);
  if(inInst(gp)){}else if(NB[type])nbDown(type,gp,myTags.has(id));else if(ET[type].boss)bossDown(type,gp,myTags.has(id));
  if(myTags.has(id)){rewardKill(type,Math.round(numv(a[3],1,99)),numv(a[6],-9,9),c);myTags.delete(id);}
  if(e){if(e===bossE)bossE=null;if(e===boss2E)boss2E=null;{const nb=nbOf(e);if(nb)nb.e=null;}removeEnemy(e);}}
 else if(k==='d'){if(myPeer&&a[1]===myPeer.slice(0,8)){const type=ETK[a[3]];if(!type)return;const now=performance.now();if(!hostDmgW||now-hostDmgW>1000){hostDmgW=now;hostDmgB=0;}const dmg=Math.min(600,numv(a[2],0,99999));if(hostDmgB+dmg>Math.max(400,D.maxhp*.9))return;hostDmgB+=dmg;hurt(PE,dmg,{type});}}
 else if(k==='b'){const o=new V3(numv(a[1],-4e4,4e4)/10,numv(a[2],-999,999)/10,numv(a[3],-4e4,4e4)/10);if(distToPlayer(o)>90)return;shootE(o,new V3(numv(a[4],-4e4,4e4)/10,numv(a[5],-4e4,4e4)/10,numv(a[6],-4e4,4e4)/10),0,ECOL[a[7]]||'#7b5cff',null,true);}
 else if(k==='r'){const x=numv(a[1],-4e4,4e4)/10,z=numv(a[2],-4e4,4e4)/10;if(distToPlayer({x,z})>90)return;const n=Math.round(numv(a[3],1,40)),off=numv(a[4],-1e6,1e6)/100,spd=numv(a[5],0,999)/10,col=ECOL[a[6]]||'#ff3b5c',y=numv(a[7],-999,999)/10,arc=numv(a[8],1,700)/100;
  for(let i=0;i<n;i++){const ang=off+(arc>=6.28?i/n*TAU:(i/(Math.max(2,n)-1)-.5)*arc),dx=Math.cos(ang),dz=Math.sin(ang);shootE(new V3(x+dx*1.5,y,z+dz*1.5),new V3(dx*spd,0,dz*spd),0,col,null,true);}SFX.bolt();}
 else if(k==='w'){const p=new V3(numv(a[1],-4e4,4e4)/10,0,numv(a[2],-4e4,4e4)/10);const d=distToPlayer(p);if(d>80)return;ring(p,numv(a[3],0,999)/10,'#ff9f1c',.45);if(d<30){shake=Math.max(shake,.4*(1-d/30));SFX.boom(.25);}}
 else if(coopEv(a)){}
 else if(k==='pt')mirrorPotion(a);
 else if(k==='s'){if(myPeer&&a[1]===myPeer.slice(0,8)){const sk=STK[a[2]];if(sk)addStatus(sk,numv(a[3],0,100)/10,numv(a[4],0,5000));}}
 else if(k==='v'){const key=String(a[1]);if(!VL[key])return;say(key.startsWith('mono')?'mono':key.startsWith('tess')?'tess':key.startsWith('elder')?'elder':key.startsWith('dragon')?'dragon':'margin',VL[key],1);}
}
function updMirror(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s;e.anim+=dt;flap(e);
 if(e.flash>0){e.flash-=dt;e.mat.emissive.setRGB(.9,.9,.9);}else e.mat.emissive.copy(e.baseEm);
 const ox=p.x,oz=p.z;p.x+=(e.tx-p.x)*Math.min(1,dt*10);p.z+=(e.tz-p.z)*Math.min(1,dt*10);p.y=gy(p.x,p.z);
 const moved=Math.hypot(p.x-ox,p.z-oz);
 c.position.y+=((e.tcy||s/2)-c.position.y)*Math.min(1,dt*12);
 if(e.spin)e.spin.rotation.z+=dt*2;
 if(e.t.boss&&!e.t.face){c.rotation.y+=dt*(e.enraged?.7:.35);if(e.inner){e.inner.rotation.x-=dt*1.2;e.inner.rotation.z+=dt*.9;}}
 else c.rotation.y=lerpAngle(c.rotation.y,e.try||0,Math.min(1,dt*10));
 if(e.type==='cubelet')c.rotation.x+=moved*2.2;if(e.type==='brick')c.rotation.x+=moved/(s*.5);if(e.type==='tile')c.rotation.y+=dt*6;
 if(e.type==='golden'&&Math.random()<dt*6)burst(enemyCenter(e),'#ffe066',1,2,.12);
 setShield(e,e.shieldT>0);setLaser(e,e.aimT>0,e.aimAt);
 const near=distToPlayer(p),show=near<38&&(e.hp<e.maxhp||near<20);e.label.visible=show;e.bar.visible=show&&!e.t.boss;
 if(e.bar.visible){e.fill.scale.x=Math.max(.001,e.hp/e.maxhp)*1.6;e.bar.quaternion.copy(camera.quaternion);}
}
/* ---------- roles ---------- */
function decideRole(){
 if(!room||!myPeer){if(!isHost)setHost(true,null);return;}
 // the newest game version runs the world (so new monsters appear for everyone); ties go to the lowest id
 const cands=[];if(started)cands.push([myPeer,GAME_VER]);for(const [peer,o] of others)if(o.inGame)cands.push([peer,o.ver||'0']);
 cands.sort((a,b)=>verCmp(b[1],a[1])||(a[0]<b[0]?-1:a[0]>b[0]?1:0));for(let i=0;i<cands.length;i++)cands[i]=cands[i][0];setHost((cands[0]||myPeer)===myPeer,cands[0]||myPeer);
}
function setHost(v,h){
 if(h!==hostPeer){hostPeer=h;lastEv=-1;}
 if(v===isHost)return;
 isHost=v;clearEnemies();myTags.clear();
 if(v){fillWorld();for(const o of others.values())o.lastHq=Math.max(o.lastHq,0);if(started&&others.size)chat('','You are now running the shared cube battle.','sys');}
 else{const o=others.get(h);if(started)chat('',`Joined ${o?o.name:'a friend'}'s battle: cubes, kills and bosses are shared.`,'sys');}
}
function sendPresence(dt){
 roomSync(dt);if(!room||!started)return;presT-=dt;if(presT>0)return;presT=.1;const w=P.weapons[P.cur];
 for(const [id,p] of hitPend){hitSeq++;hitBuf.push([hitSeq,id,Math.round(p.d),Math.round(p.kx*10),Math.round(p.kz*10)]);}hitPend.clear();while(hitBuf.length>24)hitBuf.shift();
 const pres={n:P.name,l:P.lvl,c:P.cos.col,h:P.cos.hat,tr:P.cos.trail,x:+player.pos.x.toFixed(2),y:+player.pos.y.toFixed(2),z:+player.pos.z.toFixed(2),yaw:+player.yaw.toFixed(3),pi:+player.pitch.toFixed(3),w:w?w.key:'pencil',pet:P.pet||'',sh:myShot,ci:myChatId,ct:myChatText,d:dead?1:0,g:1,hq:isHost?[]:hitBuf.slice(),wd:null,rd:riding?(rideKey()||''):'',v:GAME_VER};Object.assign(pres,socialPres(),coopPres());
 if(isHost&&others.size){let ws=worldState();pres.wd=ws;
  // Stay under the 4 KB presence limit (measured in bytes). If it's tight, drop the least
  // important things first: cosmetic bolts and potion arcs, then the cubes farthest from
  // everyone. Kills, damage and status effects are dropped last.
  const BUD=3700;let len=presBytes(pres);
  for(const kind of ['b','pt','r','w','v']){if(len<=BUD)break;ws.ev=ws.ev.filter(e=>e[1]!==kind);len=presBytes(pres);}
  if(len>BUD){ws.en.sort((a,b)=>a._d-b._d);while(len>BUD&&ws.en.length){ws.en.pop();len=presBytes(pres);}}
  while(len>BUD&&ws.ev.length){ws.ev.shift();len=presBytes(pres);}
  for(const r of ws.en)delete r._d;}
 room.presence(pres).catch(()=>{});
}
let roomConn=false,roomErr='',syncT=0;
/* Safety net: once a second, read the full room list so a player can never stay invisible
   because one join/update message was missed. */
function roomSync(dt){
 if(!room||typeof room.peers!=='function')return;syncT-=dt;if(syncT>0)return;syncT=.25;
 let list;try{list=room.peers();}catch(e){return;}if(!Array.isArray(list))return;
 const seen=new Set();
 for(const p of list){if(!p||p.kind!=='viewer')continue;if(p.isMe&&p.sameTab){myPeer=p.peer;continue;}
  seen.add(p.peer);const o=others.get(p.peer);if(p.presence&&typeof p.presence.x==='number'&&(!o||o.rawPres!==p.presence))upPeer(p);}
 if(list.length)for(const id of [...others.keys()])if(!seen.has(id))dropPeer(id);
 decideRole();
}
function mpInit(){
 try{if(!window.claude||typeof window.claude.use!=='function')return;
  window.claude.use('room').then(r=>{if(!r)return;room=r;
   r.onPeers(ch=>{for(const p of ch.peers)if(p.isMe&&p.sameTab)myPeer=p.peer;
    for(const p of ch.left)dropPeer(p.peer);
    for(const p of ch.joined)if(!p.sameTab&&p.kind==='viewer')upPeer(p);
    for(const p of ch.updated)if(!p.sameTab&&p.kind==='viewer')upPeer(p);
    decideRole();},e=>{roomErr=(e&&e.code)||'error';room=null;if(!isHost)setHost(true,null);});
   if(typeof r.onConnection==='function')r.onConnection(c=>{roomConn=!!c;},()=>{});
  }).catch(()=>{});
 }catch(e){}
}
function sendChat(t){t=safeTxt(t,120).trim();if(!t)return;if(/^\/c\s/i.test(t)){const m=t.slice(3).trim();if(m)clanSay(m);return;}myChatId++;myChatText=t;chat(P.name,t,'pl');presT=0;}

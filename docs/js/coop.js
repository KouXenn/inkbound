'use strict';
/* ================= PLAYING TOGETHER: world events, dungeons, the PvP Pit, trading ================= */
const me8=()=>(myPeer||'me').slice(0,8);

/* ---------- instance space (dungeons + PvP Pit): flat floors far east of the world ---------- */
const instCenter=p=>p.z<-200?PIT:DSLOT(Math.max(0,Math.min(7,Math.round((p.x-1000)/260))));
const inPit=p=>p.x>INST_X&&p.z<-200;
const inDun=p=>p.x>INST_X&&p.z>=-200;
const INST_R=38;
const builtFloors=new Set();
function buildFloor(c,col,key){
 if(builtFloors.has(key))return;builtFloors.add(key);
 const f=new THREE.Mesh(new THREE.CircleGeometry(INST_R+4,48),new THREE.MeshStandardMaterial({color:col,roughness:.9}));f.rotation.x=-Math.PI/2;f.position.set(c.x,0,c.z);f.receiveShadow=true;scene.add(f);
 const ring=new THREE.Mesh(new THREE.RingGeometry(INST_R-.4,INST_R+.4,64),new THREE.MeshBasicMaterial({color:'#16161d'}));ring.rotation.x=-Math.PI/2;ring.position.set(c.x,.03,c.z);scene.add(ring);
 const N=40,wm=new THREE.InstancedMesh(G.cube,mat('#2a1f4d',{emissive:'#120a24'}),N),o=new THREE.Object3D();
 for(let i=0;i<N;i++){const a=i/N*TAU,h=6+(i%3)*2;o.position.set(c.x+Math.cos(a)*(INST_R+3),h/2,c.z+Math.sin(a)*(INST_R+3));o.scale.set(6.4,h,3);o.rotation.set(0,-a+Math.PI/2,0);o.updateMatrix();wm.setMatrixAt(i,o.matrix);}scene.add(wm);
 const lt=new THREE.PointLight(col,1.2,90);lt.position.set(c.x,14,c.z);scene.add(lt);
}
function clampInst(p,rad){const c=instCenter(p),dx=p.x-c.x,dz=p.z-c.z,r=Math.hypot(dx,dz),m=INST_R-rad;if(r>m){p.x=c.x+dx/r*m;p.z=c.z+dz/r*m;}}
function teleport(x,z){player.pos.set(x,gy(x,z),z);player.vel.set(0,0,0);invuln=Math.max(invuln,2);burst(player.pos.clone().setY(1),'#7b5cff',20,8,.2);SFX.whoosh();}
function backToCamp(){teleport(rand(-3,3),12+rand(-1,1));}

/* ---------- world events (the host starts them; everyone shares them) ---------- */
const EVENTS={
 doublexp:{n:'Double XP',d:'All XP is doubled!',dur:600},
 witchmoon:{n:'Witch Moon',d:'Twice the witches in Hexwood Hollow, and +50% XP there.',dur:420},
 goldrush:{n:'Golden Rush',d:'Golden Cubes are loose across the Notebook! Hunt them down.',dur:300},
 invasion:{n:'Cube Invasion',d:'Cubes are storming Margin Camp! Defend the gates: defeat 40 invaders.',dur:300,goal:40}
};
let wev=null,wevSeenK='',evT=rand(360,600);
const evActive=k=>wev&&wev.k===k&&wev.end>Date.now();
const evXpMul=zone=>evActive('witchmoon')&&zone===5?1.5:1; // Double XP is applied in gainXP
const evDmgMul=()=>1;
function evStart(k){
 const E=EVENTS[k];wev={k,end:Date.now()+E.dur*1000,prog:0,goal:E.goal||0};
 if(k==='goldrush')for(let i=0;i<4;i++){const z=1+i%4,Z=ZONES[z],a=rand(0,TAU),r=rand(Z.r[0]+8,Z.r[1]-8);spawnEnemy('golden',Math.cos(a)*r,Math.sin(a)*r,4+z*6,-1);}
 evAnnounce();
}
function evAnnounce(){if(!wev||wevSeenK===wev.k+wev.end)return;wevSeenK=wev.k+wev.end;if(!started)return;const E=EVENTS[wev.k];toast(`World event: ${E.n}! ${E.d}`,'legendary');say('margin',VL.mg_event,1);chat('',`World event: ${E.n}. ${E.d}`,'sys');}
let invT=0;
function evHostTick(dt){
 if(!isHost)return;
 if(wev&&wev.end<=Date.now()){if(wev.k==='invasion'){netEvAll(['wr',0]);evResult(0);}wev=null;for(const e of enemies)if(e.inv&&e.alive)removeEnemy(e);}
 if(!wev){evT-=dt;if(evT<=0&&started){evT=rand(1500,2400);evStart(pick(Object.keys(EVENTS)));}return;}
 if(wev.k==='invasion'){invT-=dt;if(invT<=0){invT=5;let n=0;for(const e of enemies)if(e.inv&&e.alive)n++;
  const lv=Math.max(4,Math.min(45,Math.round((P.lvl+[...others.values()].reduce((s,o)=>s+o.lvl,0))/(1+others.size))-2));
  const types=lv<11?['cubelet','blocker','splitter']:lv<23?['brick','lancer','tiler','splitter']:lv<31?['witch','broom','cauldron']:['golem','drake','runeguard','robo'];
  for(;n<10;n++){const a=rand(0,TAU),r=rand(32,44),e=spawnEnemy(pick(types),Math.cos(a)*r,Math.sin(a)*r,lv,-1);e.inv=true;e.home.set(Math.cos(a)*36,0,Math.sin(a)*36);}}}
}
function evOnKill(e){if(!wev||!isHost)return;if(e.inv&&wev.k==='invasion'){wev.prog++;if(wev.prog>=wev.goal){netEvAll(['wr',1]);evResult(1);wev=null;for(const x of enemies)if(x.inv&&x.alive)removeEnemy(x);}}}
function evResult(ok){
 if(!started)return;
 if(ok){const c=400+P.lvl*30;P.coins+=c;addItem('sigil',1);toast(`Margin Camp is safe! +${c} Ink Coins and a Dungeon Sigil`,'legendary');say('margin',VL.mg_eventok,1);save();}
 else toast('The invasion ended. The cubes retreated… this time.');
}
const evPres=()=>wev?[wev.k,Math.max(0,Math.round((wev.end-Date.now())/1000)),wev.prog,wev.goal]:null;
function evFromHost(we){ // client side
 if(!Array.isArray(we)){if(wev&&!isHost)wev=null;return;}
 const k=String(we[0]);if(!EVENTS[k])return;const secs=numv(we[1],0,3600);
 if(!wev||wev.k!==k)wev={k,end:Date.now()+secs*1000,prog:0,goal:0};
 wev.end=Date.now()+secs*1000;wev.prog=numv(we[2],0,1e4);wev.goal=numv(we[3],0,1e4);evAnnounce();
}
function netEvAll(a){if(netActive())netEv(a);}

/* ---------- dungeons ---------- */
const DUNGEONS=[
 {k:'crypt',n:'Ink Crypt',lvl:10,mlvl:14,boss:'monolith',col:'#3b2a6b',waves:[['cubelet','blocker','splitter'],['brick','warden','lancer'],['splitter','brick','tiler']]},
 {k:'vault',n:'Fold Vault',lvl:20,mlvl:24,boss:'tesseract',col:'#0b4f5c',waves:[['tiler','lancer','kite'],['stormfold','brick','warden'],['kite','stormfold','tiler']]},
 {k:'spire',n:'Hex Spire',lvl:30,mlvl:33,boss:'elder',col:'#3d1f4d',waves:[['witch','broom','cauldron'],['witch','witch','broom'],['cauldron','broom','golem']]},
 {k:'sanctum',n:'Dragon Sanctum',lvl:38,mlvl:42,boss:'dragon',col:'#4a1414',waves:[['drake','golem','runeguard'],['drake','drake','sage'],['golem','runeguard','drake']]},
 {k:'core',n:'Neon Core',lvl:46,mlvl:50,boss:'mecha',col:'#0b2a3a',waves:[['robo','drone','glitch'],['turret','robo','drone'],['glitch','robo','drone']]}
];
let inDungeon=null; // {slot,idx} while I'm inside one
const runs=new Map(); // host only: slot -> run
let dqSeq=0,dqMsg=null;
function requestDungeon(idx){
 const Dn=DUNGEONS[idx];if(!Dn)return;if(P.lvl<Dn.lvl){toast(`${Dn.n} needs level ${Dn.lvl}`,'bad');SFX.err();return;}
 if(!inCamp()){toast('Enter dungeons from Gatekeeper Quill at Margin Camp.','bad');return;}
 closePanel();
 if(isHost)hostStartDungeon(idx,player.pos,[me8()]);
 else{dqSeq++;dqMsg={t:performance.now(),a:[dqSeq,idx]};presT=0;toast(`Opening ${Dn.n}…`);}
}
const dqPres=()=>dqMsg&&performance.now()-dqMsg.t<4000?dqMsg.a:null;
function dqHear(o,s,peer){ // host hears a friend asking for a dungeon
 const a=s.dq;if(!isHost||!Array.isArray(a))return;const seq=numv(a[0],0,1e12);if(o.lastDq==null){o.lastDq=seq-1;}if(seq<=o.lastDq)return;o.lastDq=seq;
 const idx=Math.round(numv(a[1],0,9));if(!DUNGEONS[idx]||!inCampPos(o.st.g.position))return;hostStartDungeon(idx,o.st.g.position,[peer.slice(0,8)]);
}
function hostStartDungeon(idx,at,starters){
 let slot=-1;for(let k=0;k<8;k++)if(!runs.has(k)){slot=k;break;}if(slot<0){toast('All dungeons are busy right now, try again in a minute.');return;}
 // everyone standing within 10 m of the one who opened it comes along
 const party=new Set(starters);if(started&&!dead&&player.pos.distanceTo(at)<10)party.add(me8());
 for(const [peer,o] of others)if(o.inGame&&!o.dead&&o.st.g.position.distanceTo(at)<10)party.add(peer.slice(0,8));
 const c=DSLOT(slot);runs.set(slot,{slot,idx,wave:0,next:3,boss:null,party:[...party],size:party.size,empty:0,done:false});
 netEvAll(['dg',slot,idx].concat([...party]));enterDungeonIfMine(slot,idx,[...party]);
}
function enterDungeonIfMine(slot,idx,party){
 if(!party.includes(me8())||!started)return;const c=DSLOT(slot),Dn=DUNGEONS[idx];buildFloor(c,Dn.col,'d'+slot);
 inDungeon={slot,idx};teleport(c.x+rand(-3,3),c.z+28);toast(`${Dn.n}: survive 3 waves, then defeat the ${ET[Dn.boss].n.replace('The ','')} Prime!`,'big');
}
function leaveDungeon(){inDungeon=null;backToCamp();}
const playersIn=c=>{const list=[];if(started&&!dead&&player.pos.distanceTo(c)<INST_R+2)list.push(PE);for(const o of others.values())if(o.inGame&&!o.dead&&o.st.g.position.distanceTo(c)<INST_R+2)list.push(o.ent);return list;};
function dunHostTick(dt){
 if(!isHost)return;
 for(const r of [...runs.values()]){
  const c=DSLOT(r.slot),Dn=DUNGEONS[r.idx],inside=playersIn(c);
  if(!inside.length){r.empty+=dt;if(r.empty>20){for(const e of enemies)if(e.dun===r.slot&&e.alive)removeEnemy(e);runs.delete(r.slot);}continue;}r.empty=0;
  if(r.done)continue;
  let alive=0;for(const e of enemies)if(e.dun===r.slot&&e.alive)alive++;
  if(alive>0)continue;
  if(r.boss){r.done=true;netEvAll(['dw',r.slot,r.idx]);dunCleared(r.slot,r.idx);setTimeout(()=>runs.delete(r.slot),90000);continue;}
  r.next-=dt;if(r.next>0)continue;r.next=4;
  if(r.wave<3){const types=Dn.waves[r.wave],n=4+2*r.size;for(let i=0;i<n;i++){const a=rand(0,TAU),rr=rand(16,30),e=spawnEnemy(pick(types),c.x+Math.cos(a)*rr,c.z+Math.sin(a)*rr,Dn.mlvl,-4);e.dun=r.slot;e.home.copy(c);e.target=pick(inside);}
   r.wave++;netEvAll(['dm',r.slot,r.wave]);dunMsg(r.slot,r.wave);}
  else{const b=spawnEnemy(Dn.boss,c.x,c.z,Dn.mlvl,-4);b.dun=r.slot;b.arena=c.clone();b.home.copy(c);b.prime=true;
   const k=1.4+.55*(r.size-1);b.hp=b.maxhp=Math.round(b.maxhp*k);b.dmg*=1.25;bossInit(b);r.boss=b;netEvAll(['dm',r.slot,4]);dunMsg(r.slot,4);}
 }
}
function bossInit(e){Object.assign(e,{awake:false,enraged:false,ringT:3,volT:2,sumT:12,blinkT:6,spirT:2,spirA:0,boltT:2,metT:6,hexT:9,breathT:5,breathOn:0,fireT:3,diveT:11,ang:0,alt:9,mets:[],misT:4,sweepT:7,sweepOn:0,sweepA:0,stompT:10});}
function dunMsg(slot,w){if(!inDungeon||inDungeon.slot!==slot)return;const Dn=DUNGEONS[inDungeon.idx];toast(w<4?`Wave ${w} of 3`:`${ET[Dn.boss].n} Prime awakens!`,w<4?'big':'legendary');if(w===4)SFX.boom(.4);}
function dunCleared(slot,idx){
 if(!inDungeon||inDungeon.slot!==slot||!started)return;const Dn=DUNGEONS[idx],c=DSLOT(slot);
 const coins=Math.round((600+idx*900)*D.coin);P.coins+=coins;addItem('sigil',1+idx);gainXP(Math.round(xpNeed(P.lvl)*.35));P.st.dun=(P.st.dun||0)+1;wkAdd('dun');
 chests.push(makeChest(c.x,c.z+6,5,true));toast(`${Dn.n} cleared! +${coins} Ink Coins and ${1+idx} Dungeon Sigil${idx?'s':''}. Open the chest, then step into the portal to leave.`,'legendary');say('margin',VL.mg_dun,1);save();
}
/* exit portal in every dungeon and in the Pit */
const portalM=new THREE.MeshBasicMaterial({color:'#b197fc',transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
const portals=new Map();
function ensurePortal(c,key){if(portals.has(key))return;const g=new THREE.Mesh(new THREE.TorusGeometry(1.6,.25,8,24),portalM);g.position.set(c.x,1.8,c.z+33);scene.add(g);portals.set(key,g);}
function instTick(dt){
 const p=player.pos;if(!inInst(p)){if(inDungeon&&started&&!dead)inDungeon=null;if(pitOn)pitLeave();return;}
 const c=instCenter(p),key=inPit(p)?'pit':'d'+Math.round((c.x-1000)/260);ensurePortal(c,key);for(const g of portals.values())g.rotation.y+=dt*1.5;
 if(inPit(p)){buildFloor(PIT,'#4a2a1a','pit');if(!pitOn)pitEnter();}
 if(Math.hypot(p.x-c.x,p.z-(c.z+33))<2.2&&started&&!dead){if(inPit(p))pitLeave();inDungeon=null;backToCamp();}
}
/* ---------- the Ink Pit: free-for-all PvP arena ---------- */
let pitOn=false,pitPrevPvp=false;
function enterPit(){if(!inCamp()){toast('Enter the Ink Pit from Gatekeeper Quill at Margin Camp.','bad');return;}closePanel();buildFloor(PIT,'#4a2a1a','pit');teleport(PIT.x+rand(-20,20),PIT.z+rand(-20,20));}
function pitEnter(){pitOn=true;pitPrevPvp=pvpOn;pvpOn=true;presT=0;toast('The Ink Pit: everyone here can fight everyone (except clanmates). Wins count for the weekly arena ranking. Portal at the south edge to leave.','bad');}
function pitLeave(){pitOn=false;pvpOn=pitPrevPvp;presT=0;}

/* ---------- trading (inside Margin Camp, both players confirm) ---------- */
let trade=null; // {peer, name, id, mine:{items:[[bagIndex,qty]],c}, lock, ok, done}
let trSeqOut=0;
function startTrade(peer){
 const o=others.get(peer);if(!o)return;if(!inCamp()||!inCampPos(o.st.g.position)){toast('Both of you need to be inside Margin Camp to trade.','bad');return;}
 trade={peer,name:o.name,id:me8()+Date.now().toString(36),mine:{items:[],c:0},lock:0,ok:0,done:false,theirs:null};presT=0;curTab='trade';renderPanel();toast(`Trade request sent to ${o.name}`);
}
function trOffer(){ // what I'm offering, as it goes into my presence
 if(!trade)return null;const items=trade.mine.items.map(([i,q])=>{const b=P.bag[i];return b?[b.key,Math.min(q,b.qty||1),b.up||0]:null;}).filter(Boolean);
 return {to:trade.peer.slice(0,8),id:trade.id,it:items,c:trade.mine.c,l:trade.lock,ok:trade.ok};
}
const validOffer=t=>t&&typeof t==='object'&&Array.isArray(t.it)&&t.it.length<=6&&t.it.every(x=>Array.isArray(x)&&ITEMS[x[0]]&&ITEMS[x[0]].kind!=='pet'&&Number.isInteger(x[1])&&x[1]>=1&&x[1]<=99&&Number.isInteger(x[2])&&x[2]>=0&&x[2]<=15)&&Number.isInteger(t.c)&&t.c>=0&&t.c<=1e7;
function trHear(o,s,peer){
 const t=s.tr;
 if(!t||typeof t!=='object'||t.to!==me8()){if(trade&&trade.peer===peer&&trade.theirs&&!trade.done&&!(trade.theirs.ok&&trade.ok)){trade.theirs=null;if(trade.lock||trade.ok){trade.lock=0;trade.ok=0;}}return;}
 if(!validOffer(t))return;
 if(!trade){ // a new request for me
  if(o.trAsked===t.id)return;o.trAsked=t.id;
  trade={peer,name:o.name,id:t.id,mine:{items:[],c:0},lock:0,ok:0,done:false,theirs:t};toast(`${o.name} wants to trade! Press T (or open the Trade tab).`,'rare');if(panelOpen&&curTab==='trade')renderPanel();return;}
 if(trade.peer!==peer)return;
 const prev=JSON.stringify(trade.theirs&&[trade.theirs.it,trade.theirs.c]);trade.theirs=t;
 if(prev!==JSON.stringify([t.it,t.c])&&(trade.lock||trade.ok)){trade.lock=0;trade.ok=0;presT=0;} // their offer changed: unlock
 if(trade.ok&&t.ok&&t.l&&trade.lock&&!trade.done)finishTrade();
 if(panelOpen&&curTab==='trade')renderPanel();
}
function finishTrade(){
 const t=trade.theirs,mine=trOffer();if(!mine||!t||!trade.lock||!trade.ok||!t.l||!t.ok||trade.done)return;
 if(!inCamp()){toast('Trade cancelled: you left Margin Camp.','bad');cancelTrade();return;}
 // the things I give must still be in my bag
 for(const [k,q] of mine.it)if(countItem(k)<q){toast('Trade cancelled: your offer changed.','bad');cancelTrade();return;}
 if(P.coins<mine.c){toast('Trade cancelled: not enough coins.','bad');cancelTrade();return;}
 const slotsNeeded=t.it.length;if(P.bag.length-mine.it.length+slotsNeeded>P.bagSize){toast('Trade cancelled: not enough bag space.','bad');cancelTrade();return;}
 for(const [k,q,up] of mine.it){const i=P.bag.findIndex(b=>b.key===k&&(b.up||0)===up&&(b.qty||1)>=q);if(i<0)continue;const b=P.bag[i];if((b.qty||1)>q)b.qty-=q;else P.bag.splice(i,1);}
 P.coins-=mine.c;P.coins+=t.c;
 for(const [k,q,up] of t.it){if(ITEMS[k].stack)addItem(k,q);else for(let n=0;n<q;n++)addItem(k,1,ITEMS[k].kind==='weapon'?{up}:null);}
 trade.final=Object.assign({},mine,{ok:1,l:1});trade.done=true;toast(`Trade with ${trade.name} complete!`,'good');SFX.coin();hbDirty=true;save();
 setTimeout(()=>{if(trade&&trade.done)trade=null;presT=0;if(panelOpen&&curTab==='trade')renderPanel();},5000);
}
function cancelTrade(){trade=null;presT=0;if(panelOpen&&curTab==='trade')renderPanel();}
function trTick(){if(trade&&!trade.done&&!others.has(trade.peer)){toast('Trade cancelled: the other player left.');cancelTrade();}}

/* ---------- presence glue ---------- */
function coopPres(){const o={};const tr=trade?(trade.done?trade.final:trOffer()):null;if(tr)o.tr=tr;const dq=dqPres();if(dq)o.dq=dq;const hl=medicPres();if(hl)o.hl=hl;if(P.cls)o.cz=P.cls;return o;}
function coopPeer(o,s,peer){o.cz=CLASSES[s.cz]?s.cz:null;medicHear(o,s);dqHear(o,s,peer);trHear(o,s,peer);}
function coopEv(a){ // host events for everyone
 const k=a[0];
 if(k==='dg'){const slot=Math.round(numv(a[1],0,7)),idx=Math.round(numv(a[2],0,9));if(!DUNGEONS[idx])return;const party=a.slice(3,12).map(String);enterDungeonIfMine(slot,idx,party);return true;}
 if(k==='dw'){dunCleared(Math.round(numv(a[1],0,7)),Math.round(numv(a[2],0,9)));return true;}
 if(k==='dm'){dunMsg(Math.round(numv(a[1],0,7)),Math.round(numv(a[2],0,4)));return true;}
 if(k==='wr'){evResult(numv(a[1],0,1)===1);if(wev&&wev.k==='invasion')wev=null;return true;}
 return false;
}
function coopTick(dt){evHostTick(dt);dunHostTick(dt);instTick(dt);medicTick(dt);trTick();}

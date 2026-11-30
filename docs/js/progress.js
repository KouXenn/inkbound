'use strict';
/* ================= PROGRESSION: classes, crafting, pet levels, brews, ride upgrades, new weapons ================= */

/* ---------- classes ---------- */
const CLASSES={
 vanguard:{n:'Vanguard',role:'Tank',col:'#4dabf7',d:'+35% max HP and +15 armor. Cubes near you go after you first, so your friends can shoot freely.'},
 medic:{n:'Medic',role:'Healer',col:'#51cf66',d:'+50% regen. Every 5s you heal yourself and every friend within 12m for 4% of their max HP.'},
 marksman:{n:'Marksman',role:'Sniper',col:'#f59f00',d:'+10% crit chance. Hits from more than 25m away crit for ×2.3. +15% damage with the Rifle, Bow and Railgun.'},
 brawler:{n:'Brawler',role:'Fighter',col:'#e03131',d:'+25% damage with the Ink Blade and Shotgun, +10% move speed and +4% lifesteal.'}
};
const CLASS_COST=500;
function classMods(){ // applied at the end of recalc()
 const c=P.cls;if(!CLASSES[c])return;
 if(c==='vanguard'){D.maxhp=Math.round(D.maxhp*1.35);D.armor+=15;}
 if(c==='medic')D.regen*=1.5;
 if(c==='marksman')D.crit+=.1;
 if(c==='brawler'){D.speed*=1.1;D.life+=.04;}
}
function classDmgMul(wkey,dist){
 const c=P.cls;let m=1;
 if(c==='marksman'&&(wkey==='rifle'||wkey==='bow'||wkey==='railgun'))m*=1.15;
 if(c==='brawler'&&(wkey==='blade'||wkey==='shotgun'))m*=1.25;
 return m*petBondMul();
}
const critMul=dist=>P.cls==='marksman'&&dist>25?2.3:1.8;
function chooseClass(k){
 if(!CLASSES[k]||P.cls===k)return;
 if(!inCamp()){toast('Choose your class at Margin Camp.','bad');return;}
 const cost=P.cls?CLASS_COST:0;if(P.coins<cost){toast(`Changing class costs ${cost} Ink Coins`,'bad');SFX.err();return;}
 P.coins-=cost;P.cls=k;const was=D.maxhp;recalc();P.hp=Math.min(D.maxhp,P.hp+Math.max(0,D.maxhp-was));toast(`You are now a ${CLASSES[k].n}!`,'big');SFX.lvl();presT=0;save();
}
/* medic aura: heal me, and tell friends nearby (they apply it themselves if they're close) */
let medicT=5,healSeq=0,healMsg=null;
function medicTick(dt){
 if(P.cls!=='medic'||!started||dead)return;medicT-=dt;if(medicT>0)return;medicT=5;
 if(P.hp<D.maxhp)heal(Math.round(D.maxhp*.04));
 let any=false;for(const o of others.values())if(o.inGame&&!o.dead&&o.st.g.position.distanceTo(player.pos)<12){any=true;break;}
 if(any){healSeq++;healMsg={t:performance.now(),a:[healSeq,Math.round(player.pos.x*10),Math.round(player.pos.z*10)]};ring(player.pos,12,'#51cf66',.6);presT=0;}
}
const medicPres=()=>healMsg&&performance.now()-healMsg.t<2500?healMsg.a:null;
function medicHear(o,s){ // a friend's medic pulse
 const a=s.hl;if(!Array.isArray(a)||a.length<3)return;const seq=numv(a[0],0,1e12);if(o.lastHl==null){o.lastHl=seq;return;}if(seq<=o.lastHl)return;o.lastHl=seq;
 const now=performance.now();if(o.hlAt&&now-o.hlAt<4500)return;o.hlAt=now; // at most one pulse every 4.5s per medic
 if(o.st.g.position.distanceTo(player.pos)<13&&started&&!dead&&P.hp<D.maxhp)heal(Math.round(D.maxhp*.04));
}
/* vanguard taunt: cubes treat a vanguard as closer than they are */
function tauntMul(ent){if(ent===PE)return P.cls==='vanguard'?.55:1;const o=ent.peer&&others.get(ent.peer);return o&&o.cz==='vanguard'?.55:1;}

/* ---------- pet levels ---------- */
const PET_MAX=10;
const petLvOf=k=>{const xp=(P.petXP&&P.petXP[k])||0;return Math.min(PET_MAX,1+Math.floor(Math.sqrt(xp/150)));};
const petNext=lv=>lv>=PET_MAX?null:150*lv*lv;
function petGainXP(n,k){k=k||P.pet;if(!k||!PETS[k])return;P.petXP=P.petXP||{};const before=petLvOf(k);P.petXP[k]=Math.min(1e7,(P.petXP[k]||0)+n);const after=petLvOf(k);
 if(after>before){toast(`${PETS[k].n} reached pet level ${after}!${after===5?' Bond unlocked: +6% damage.':after===10?' Max level: Bond is now +12% damage.':''}`,'rare');recalc();}}
const petFxMul=()=>P.pet?1+.06*(petLvOf(P.pet)-1):1;      // buff pets grow stronger
const petCdMul=()=>P.pet?1-.04*(petLvOf(P.pet)-1):1;      // ability pets act faster
const petBondMul=()=>{if(!P.pet)return 1;const l=petLvOf(P.pet);return l>=10?1.12:l>=5?1.06:1;};

/* ---------- crafting (Nib's workbench) ---------- */
const RECIPES=[
 {k:'potion_l',n:1,need:{shard:6,core:1}},
 {k:'potion_mega',n:1,need:{shard:10,core:2}},
 {k:'brew_fire',n:1,need:{shard:6,core:2}},
 {k:'brew_ward',n:1,need:{core:3,gold_bit:1}},
 {k:'treat',n:2,need:{shard:4,core:1}},
 {k:'tonic',n:1,need:{gold_bit:3,sigil:2}},
 {k:'egg',n:1,need:{core:6,sigil:1}}
];
const countItem=k=>P.bag.reduce((s,b)=>s+(b.key===k?(b.qty||1):0),0);
function takeItems(k,n){for(let i=P.bag.length-1;i>=0&&n>0;i--){const b=P.bag[i];if(b.key!==k)continue;const q=Math.min(n,b.qty||1);n-=q;if((b.qty||1)>q)b.qty-=q;else P.bag.splice(i,1);}}
const canCraft=r=>Object.entries(r.need).every(([k,n])=>countItem(k)>=n);
function craft(i){
 const r=RECIPES[i];if(!r)return;if(!inCamp()){toast('Craft at Margin Camp.','bad');return;}
 if(!canCraft(r)){toast('Not enough materials','bad');SFX.err();return;}
 for(const [k,n] of Object.entries(r.need))takeItems(k,n);addItem(r.k,r.n);SFX.buy();toast(`Crafted ${ITEMS[r.k].name}${r.n>1?' ×'+r.n:''}`,'good');
}
/* masterwork: sharpen past +10 with sigils */
const masterCost=w=>({sigil:2,core:4+(w.up-10)*2,coins:Math.round(2500*(w.up-9)*SHARP[w.key])});
function masterwork(){
 const w=P.weapons[P.cur];if(!w||w.up<10||w.up>=15)return;if(!inCamp()){toast('Use the workbench at Margin Camp.','bad');return;}
 const c=masterCost(w);if(countItem('sigil')<c.sigil||countItem('core')<c.core||P.coins<c.coins){toast('Not enough materials','bad');SFX.err();return;}
 takeItems('sigil',c.sigil);takeItems('core',c.core);P.coins-=c.coins;w.up++;toast(`${WEAPONS[w.key].name} masterworked to +${w.up}!`,'epic');SFX.lvl();
}
/* ride upgrades: +6% speed per level, up to level 3 */
const rideLv=k=>(P.rideLv&&P.rideLv[k])||0;
const rideUpCost=k=>({core:3+rideLv(k)*3,coins:800*(rideLv(k)+1)});
function upgradeRide(k){
 if(!RIDES[k]||!P.rides.includes(k)||rideLv(k)>=3)return;if(!inCamp()){toast('Use the workbench at Margin Camp.','bad');return;}
 const c=rideUpCost(k);if(countItem('core')<c.core||P.coins<c.coins){toast('Not enough materials','bad');SFX.err();return;}
 takeItems('core',c.core);P.coins-=c.coins;P.rideLv=P.rideLv||{};P.rideLv[k]=rideLv(k)+1;toast(`${RIDES[k].n} upgraded to level ${P.rideLv[k]}`,'good');SFX.buy();
}

/* ---------- brews (status immunity) ---------- */
function useBrew(d){
 if(d.fx==='fireproof'){ST.fireproof.t=d.dur;ST.burn.t=0;ST.burn.dps=0;toast('Fireproof for 90 seconds','good');}
 if(d.fx==='ward'){ST.ward.t=d.dur;for(const k of ['poison','slow','hex']){ST[k].t=0;ST[k].dps=0;}toast('Hexes broken. Warded for 30 seconds.','good');}
 SFX.chime();burst(player.pos.clone().setY(player.pos.y+1.2),d.color,14,5,.15);
}

/* ---------- new weapon types ---------- */
function meleeSwing(w,W,base,fwd,mz){
 const f=new V3(fwd.x,0,fwd.z).normalize(),R=W.range;let hitAny=false;
 for(const e of enemies){if(!e.alive)continue;const c=enemyCenter(e),v=c.clone().sub(player.pos);const d=Math.hypot(v.x,v.z)-e.t.s*.45;if(d>R)continue;v.y=0;v.normalize();if(v.dot(f)<.45)continue;
  const crit=Math.random()<D.crit;hitEnemy(e,Math.max(1,Math.round(base*(crit?critMul(d):1)*rand(.92,1.08))),PE,crit,c,v,W.kb);hitAny=true;}
 if(pvpOn||typeof inPit==='function'&&inPit(player.pos))for(const [peer,o] of others){if(!canPvp(o))continue;const v=o.st.g.position.clone().sub(player.pos);if(v.length()>R)continue;v.y=0;v.normalize();if(v.dot(f)<.45)continue;pvpHit(peer,o,base);hitAny=true;}
 for(let i=0;i<5;i++){const a=(i/4-.5)*1.4,d=f.clone().applyAxisAngle(new V3(0,1,0),a);tracer(mz,mz.clone().addScaledVector(d,R*.9),'#343a40',1.4,.1);}
 SFX.slash();if(hitAny){crossT=.08;SFX.hit();}
}
function pierceShot(w,W,base,d,mz){
 const h=castShot(camera.position,d,W.range,true);
 if(pvpOn)for(const [peer,o] of others){if(!canPvp(o))continue;pvpC.copy(o.st.g.position);pvpC.y+=1.05;const t=raySphere(camera.position,d,pvpC,.7);if(t>1&&t<h.t)pvpHit(peer,o,base);}
 for(const [t,e] of h.hits){const crit=Math.random()<D.crit;hitEnemy(e,Math.max(1,Math.round(base*(crit?critMul(t):1)*rand(.95,1.05))),PE,crit,camera.position.clone().addScaledVector(d,t),new V3(d.x,0,d.z).normalize(),W.kb);crossT=.08;}
 tracer(mz,h.p,W.tr,w.key==='railgun'?2.6:w.key==='laser'?.8:1.3,w.key==='railgun'?.25:.08);
}
let overT=0;
function newSpecial(key,W,base,fwd,mz){
 if(key==='blade'){invuln=Math.max(invuln,1);ring(player.pos,6.5,'#343a40',.5);burst(player.pos.clone().setY(player.pos.y+1),'#16161d',20,9,.2);SFX.whoosh();
  for(const e of enemies){if(!e.alive)continue;const d=distToPlayer(e.g.position)-e.t.s*.45;if(d>6.5)continue;const v=e.g.position.clone().sub(player.pos).setY(0).normalize();hitEnemy(e,Math.round(base*3),PE,false,enemyCenter(e),v,10);}
  for(const [peer,o] of others)if(canPvp(o)&&o.st.g.position.distanceTo(player.pos)<6.5)pvpHit(peer,o,base*3);return true;}
 if(key==='staff'){ring(player.pos,11,'#9775fa',.6);flash(player.pos.clone().setY(player.pos.y+1),5,'#b197fc');SFX.boom(.3);
  for(const e of enemies){if(!e.alive)continue;const d=distToPlayer(e.g.position);if(d>11)continue;const v=e.g.position.clone().sub(player.pos).setY(0).normalize();hitEnemy(e,Math.round(base*5*(1-d/22)),PE,false,enemyCenter(e),v,14);}
  for(const [peer,o] of others)if(canPvp(o)&&o.st.g.position.distanceTo(player.pos)<11)pvpHit(peer,o,base*4);return true;}
 if(key==='bow'){for(let i=0;i<7;i++){const d=fwd.clone().applyAxisAngle(new V3(0,1,0),(i/6-.5)*.5);pierceShot({key:'bow'},W,base*1.2,d,mz);}return true;}
 if(key==='plasma'){const h=castShot(camera.position,fwd,W.range);spawnRocket(mz,h.p.sub(mz).normalize(),base*6,9);return true;}
 if(key==='laser'){overT=3;toast('Overdrive!');return true;}
 if(key==='railgun'){const h=castShot(camera.position,fwd,W.range,true);for(const [t,e] of h.hits)hitEnemy(e,Math.round(base*4),PE,true,camera.position.clone().addScaledVector(fwd,t),new V3(fwd.x,0,fwd.z).normalize(),12);
  if(pvpOn)for(const [peer,o] of others){if(!canPvp(o))continue;pvpC.copy(o.st.g.position);pvpC.y+=1.05;const t=raySphere(camera.position,fwd,pvpC,.8);if(t>1&&t<h.t)pvpHit(peer,o,base*4);}
  tracer(mz,h.p,'#4c6ef5',5,.45);flash(mz,1.6,'#748ffc');shake=Math.max(shake,.3);SFX.boom(.3);return true;}
 return false;
}

/* ---------- weekly counters (for weekly leaderboards) ---------- */
const weekId=()=>{const d=new Date(),j=new Date(Date.UTC(d.getUTCFullYear(),0,1));return d.getUTCFullYear()+'-'+Math.ceil(((d-j)/864e5+j.getUTCDay()+1)/7);};
function wkAdd(k,n=1){const id=weekId();if(!P.wk||P.wk.id!==id)P.wk={id,arena:0,dun:0,boss:0,kills:0};P.wk[k]=(P.wk[k]||0)+n;}

/* ---------- keep older heroes valid ---------- */
function sanitizeProgress(f){
 if(!CLASSES[P.cls])P.cls=null;
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 P.petXP=obj(P.petXP);for(const k of Object.keys(P.petXP))if(!PETS[k]||!Number.isFinite(P.petXP[k]))delete P.petXP[k];else P.petXP[k]=Math.min(1e7,Math.max(0,P.petXP[k]));
 P.rideLv=obj(P.rideLv);for(const k of Object.keys(P.rideLv))if(!RIDES[k]||!Number.isFinite(P.rideLv[k]))delete P.rideLv[k];else P.rideLv[k]=Math.min(3,Math.max(0,Math.round(P.rideLv[k])));
 if(P.wk&&(typeof P.wk!=='object'||typeof P.wk.id!=='string'))P.wk=null;
 if(P.wk)for(const k of ['arena','dun','boss','kills'])P.wk[k]=Number.isFinite(P.wk[k])?Math.max(0,Math.min(1e6,P.wk[k])):0;
 // heroes from before the tutorial existed have obviously played already: never show it to them
 if(!Number.isFinite(P.tut))P.tut=0;if(P.tut<99&&(P.lvl>1||P.kills>0||P.time>180))P.tut=99;
}

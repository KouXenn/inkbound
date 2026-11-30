'use strict';
/* ================= CLANS & PVP =================
   Everything travels in each player's room presence, so it works for every player on the page.
   PvP is opt-in: you can only hit, and be hit by, players who also turned PvP on, never clanmates,
   and never inside Margin Camp. Clan membership is stored in each hero's save. */
const CLAN_COST=300, CLAN_COLS=['#e03131','#1c7ed6','#2f9e44','#f08c00','#7048e8','#0c8599','#d6336c','#495057'];
const PVP_SCALE=.45, PVP_REWARD_CD=120000;
let pvpOn=false, clanBuff=false, pendingInvite=null, socialT=0;
let phSeq=Math.floor(Math.random()*1e6), kbSeq=phSeq, ivSeq=phSeq, ccSeq=phSeq;
const phBuf=[], kbBuf=[], ivBuf=[]; let ccMsg=null;
const lastReward=new Map(); // victim name -> time, stops kill farming
const short=p=>String(p||'').slice(0,8);
const safeZone=pos=>zoneAt(pos.x,pos.z)===0;
const myClanId=()=>P&&P.clan?P.clan.id:null;
const sameClan=o=>!!(o.clan&&myClanId()&&o.clan.id===myClanId());
const canPvp=o=>pvpOn&&o.pv&&!sameClan(o)&&!o.dead&&o.inGame&&!safeZone(player.pos)&&!safeZone(o.st.g.position);

function sanitizeClan(c){
 if(!c||typeof c!=='object')return null;
 const id=typeof c.id==='string'&&/^c[a-z0-9]{6,20}$/.test(c.id)?c.id:null;
 const tag=typeof c.tag==='string'?c.tag.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4):'';
 const name=safeTxt(c.name,20).trim();
 if(!id||tag.length<2||name.length<3)return null;
 const mem={};if(c.mem&&typeof c.mem==='object')for(const [n,m] of Object.entries(c.mem).slice(0,40)){const k=safeTxt(n,16);if(k&&!['__proto__','constructor','prototype'].includes(k))mem[k]={l:Math.round(numv(m&&m.l,1,99))||1,t:numv(m&&m.t,0,1e13)};}
 return {id,tag,name,col:CLAN_COLS.includes(c.col)?c.col:CLAN_COLS[0],founder:!!c.founder,mem};
}
function clanFromWire(a){if(!Array.isArray(a))return null;return sanitizeClan({id:a[0],tag:a[1],col:a[2],name:a[3]});}

/* ---------- what I tell everyone ---------- */
function socialPres(){
 const now=performance.now();
 for(const b of [phBuf,kbBuf,ivBuf])while(b.length&&now-b[0].t>2500)b.shift();
 const o={pv:pvpOn?1:0,pk:P.st.pvpk||0};
 if(P.clan)o.cl=[P.clan.id,P.clan.tag,P.clan.col,P.clan.name];
 if(phBuf.length)o.ph=phBuf.map(x=>x.a);
 if(kbBuf.length)o.kb=kbBuf.map(x=>x.a);
 if(ivBuf.length)o.iv=ivBuf.map(x=>x.a);
 if(ccMsg&&now-ccMsg.t<4000)o.cc=ccMsg.a;
 return o;
}
/* ---------- what I hear from one player ---------- */
function socialPeer(o,s,peer){
 const first=o.socInit!==true;o.socInit=true;
 const pv=s.pv===1,clan=clanFromWire(s.cl),pk=Math.round(numv(s.pk,0,1e6));
 const changed=pv!==o.pv||(clan&&clan.id)!==(o.clan&&o.clan.id)||(clan&&clan.tag)!==(o.clan&&o.clan.tag);
 o.pv=pv;o.clan=clan;o.pk=pk;if(changed&&o.st)peerLabel(o);
 const me=short(myPeer);
 const fresh=(arr,key)=>{const list=Array.isArray(arr)?arr.slice(0,32).filter(Array.isArray):[];const top=maxSeq(list);if(first||o[key]===undefined){o[key]=top;return [];}const out=list.filter(a=>numv(a[0],0,1e12)>o[key]);o[key]=Math.max(o[key],top);return out;};
 // PvP hits aimed at me
 for(const a of fresh(s.ph,'lastPh')){if(a[1]!==me||!myPeer)continue;
  if(!canPvp(o)||!alive(PE)||o.st.g.position.distanceTo(player.pos)>200)continue;
  const now=performance.now();if(!o.pvW||now-o.pvW>1000){o.pvW=now;o.pvB=0;}
  const dmg=Math.min(Math.max(15,D.maxhp*.35),Math.round(numv(a[2],0,5000)));if(o.pvB+dmg>Math.max(30,D.maxhp*.5))continue; // no one-shots: one player can take at most half your health per second
  o.pvB+=dmg;hurt(PE,dmg,{pvp:peer,name:o.name});}
 // someone was defeated (kill feed), maybe by me
 for(const a of fresh(s.kb,'lastKb')){const killer=a[1];const kname=killer===me?P.name:([...others.entries()].find(([p])=>short(p)===killer)||[,{name:'someone'}])[1].name;
  if(started)chat('',`⚔ ${o.name} was defeated by ${kname}`,'sys');
  if(killer===me&&o.hitByMe&&performance.now()-o.hitByMe<15000)pvpWin(o);}
 // clan invites for me
 for(const a of fresh(s.iv,'lastIv')){if(a[1]!==me)continue;const c=clanFromWire(a.slice(2));if(!c||myClanId()===c.id)continue;
  if(o.lastInvAt&&performance.now()-o.lastInvAt<20000)continue;o.lastInvAt=performance.now();
  pendingInvite={from:o.name,clan:c};toast(`${o.name} invited you to [${c.tag}] ${c.name}. Open Clan (N) to accept.`,'rare');SFX.chime&&SFX.chime();}
 // clan chat
 if(Array.isArray(s.cc)&&s.cc.length>=3){const seq=numv(s.cc[0],0,1e12);if(first)o.lastCc=seq;else if(seq>(o.lastCc||0)){o.lastCc=seq;if(s.cc[1]===myClanId()){const t=safeTxt(s.cc[2],120);if(t&&started&&!(o.lastCcAt&&performance.now()-o.lastCcAt<800)){o.lastCcAt=performance.now();chat(`[${P.clan.tag}] ${o.name}`,t,'clan');}}}}
 // remember clanmates I meet
 if(sameClan(o)){const m=P.clan.mem[o.name]||{};if(m.l!==o.lvl||!m.t||Date.now()-m.t>60000){P.clan.mem[o.name]={l:o.lvl,t:Date.now()};}}
}
function peerTitle(o){return `${o.clan?'['+o.clan.tag+'] ':''}[Lv${o.lvl}] ${o.name}${o.pv?' ⚔':''}`;}
function peerTitleCol(o){return o.pv&&!sameClan(o)?'#e03131':o.clan?o.clan.col:'#1c7ed6';}

/* ---------- my shots vs other players ---------- */
const pvpC=new V3();
function pvpRay(org,dir,maxT){
 if(!pvpOn||!room)return null;let best=null,bt=maxT;
 for(const [peer,o] of others){if(!canPvp(o))continue;pvpC.copy(o.st.g.position);pvpC.y+=1.05;const t=raySphere(org,dir,pvpC,.75);if(t>1&&t<bt){bt=t;best={peer,o,t};}}
 return best;
}
function pvpHit(peer,o,dmg,at){
 o.hitByMe=performance.now();
 dmg=Math.max(1,Math.round(dmg*PVP_SCALE));phSeq++;phBuf.push({t:performance.now(),a:[phSeq,short(peer),dmg]});while(phBuf.length>16)phBuf.shift();
 presT=0;dmgNum((at||o.st.g.position.clone()).clone().setY(o.st.g.position.y+2.1),dmg,'pvp');crossT=.08;
}
function pvpSplash(pos,dmg,rad){
 if(!pvpOn||!room)return;
 for(const [peer,o] of others){if(!canPvp(o))continue;const d=o.st.g.position.distanceTo(pos);if(d<rad)pvpHit(peer,o,dmg*(1-d/rad*.6));}
}
function pvpDefeated(src){kbSeq++;kbBuf.push({t:performance.now(),a:[kbSeq,short(src.pvp)]});presT=0;P.st.pvpd=(P.st.pvpd||0)+1;}
function pvpWin(o){
 P.st.pvpk=(P.st.pvpk||0)+1;goalEvent&&goalEvent('pvp');if(inPit(player.pos)){P.st.arenaW=(P.st.arenaW||0)+1;wkAdd('arena');}
 const now=Date.now(),last=lastReward.get(o.name)||0,fair=o.lvl>=P.lvl-8;
 if(now-last>PVP_REWARD_CD&&fair){lastReward.set(o.name,now);const c=20+o.lvl*6;P.coins+=c;gainXP(30+o.lvl*10);toast(`You defeated ${o.name}! +${c} Ink Coins`,'big');if(P.clan&&o.clan&&o.clan.id!==P.clan.id)P.st.clanpts=(P.st.clanpts||0)+1;}
 else toast(`You defeated ${o.name}! (no reward: ${fair?'same player again too soon':'much lower level'})`);
 bark('kill',pick([VL.hero_kill1,VL.hero_kill2,VL.hero_kill3]),2,.6);hbDirty=true;save();
}
function setPvp(v){
 if(v&&safeZone(player.pos)){toast('PvP turns on, but nobody can be hurt inside Margin Camp.');}
 pvpOn=!!v;presT=0;toast(pvpOn?'PvP ON: players with PvP on can fight you outside camp. Clanmates never can.':'PvP OFF: other players cannot hurt you.',pvpOn?'bad':'good');hbDirty=true;
}

/* ---------- clans ---------- */
function createClan(name,tag,col){
 name=safeTxt(name,20).trim();tag=String(tag||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);
 if(P.clan)return 'Leave your clan first.';
 if(name.length<3)return 'Clan name needs at least 3 characters.';
 if(tag.length<2)return 'Tag needs 2 to 4 letters or numbers.';
 if(P.coins<CLAN_COST)return `Founding a clan costs ${CLAN_COST} Ink Coins.`;
 P.coins-=CLAN_COST;P.clan=sanitizeClan({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),tag,name,col,founder:true,mem:{}});
 P.clan.mem[P.name]={l:P.lvl,t:Date.now()};goalEvent&&goalEvent('clan');presT=0;save();toast(`Founded [${P.clan.tag}] ${P.clan.name}!`,'big');SFX.lvl();return '';
}
function leaveClan(){if(!P.clan)return;const n=P.clan.name;P.clan=null;presT=0;save();toast(`You left ${n}`);}
function invitePlayer(peer){const o=others.get(peer);if(!o||!P.clan)return;ivSeq++;ivBuf.push({t:performance.now(),a:[ivSeq,short(peer),P.clan.id,P.clan.tag,P.clan.col,P.clan.name]});presT=0;toast(`Invited ${o.name} to [${P.clan.tag}]`,'good');}
function acceptInvite(){if(!pendingInvite)return;const c=pendingInvite.clan;P.clan=sanitizeClan({id:c.id,tag:c.tag,name:c.name,col:c.col,founder:false,mem:{}});P.clan.mem[P.name]={l:P.lvl,t:Date.now()};pendingInvite=null;goalEvent&&goalEvent('clan');presT=0;save();toast(`You joined [${P.clan.tag}] ${P.clan.name}!`,'big');SFX.lvl();}
function clanSay(t){if(!P.clan){chat('','You are not in a clan. Open Clan (N) to found or join one.','sys');return;}ccSeq++;ccMsg={t:performance.now(),a:[ccSeq,P.clan.id,t]};presT=0;chat(`[${P.clan.tag}] ${P.name}`,t,'clan');}

/* ---------- every frame ---------- */
function socialTick(dt){
 socialT-=dt;if(socialT>0)return;socialT=.5;
 let near=false;if(P.clan)for(const o of others.values())if(sameClan(o)&&o.inGame&&!o.dead&&o.st.g.position.distanceTo(player.pos)<40){near=true;break;}
 if(near!==clanBuff){clanBuff=near;hbDirty=true;if(near)toast('Clanmate nearby: +5% damage, +10% XP','good');}
 const b=$('#pvpb');if(b){b.style.display=started&&room?'block':'none';b.textContent=pvpOn?(safeZone(player.pos)?'⚔ PvP on · safe in camp':'⚔ PvP ON'):'PvP off (U)';b.className=pvpOn?'on':'';}
}

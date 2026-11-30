'use strict';
/* ================= UI ================= */
function chat(name,text,cls){const c=$('#chat'),d=document.createElement('div');d.className=cls||'';d.innerHTML=name?`<b>[${esc(name)}]</b> ${esc(text)}`:esc(text);c.appendChild(d);while(c.children.length>8)c.firstChild.remove();}
function toast(text,cls=''){const t=$('#toasts'),d=document.createElement('div');d.className='toast note '+cls;d.textContent=text;t.appendChild(d);while(t.children.length>4)t.firstChild.remove();setTimeout(()=>d.remove(),3200);}
const nums=[];for(let i=0;i<40;i++){const el=document.createElement('div');el.className='dmg';document.body.appendChild(el);nums.push({el,pos:new V3(),life:0});}
let nI=0;
function dmgNum(pos,text,cls){const n=nums[nI=(nI+1)%nums.length];n.pos.copy(pos);n.pos.x+=rand(-.3,.3);n.life=.9;n.el.className='dmg '+(cls||'');n.el.textContent=text;n.el.style.display='block';}
function icon(it){
 const d=ITEMS[it.key],c=d.color;
 switch(d.kind){
  case 'weapon':return `<svg viewBox="0 0 32 32"><path d="M3 11h19l3-3h4v8h-9l-2 2h-4l-1 8H7l1-8H3z" fill="${c}" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  case 'potion':return `<svg viewBox="0 0 32 32"><path d="M12 3h8v3h-1v6l7 11a4 4 0 0 1-3.5 6h-13A4 4 0 0 1 6 23l7-11V6h-1z" fill="#fff" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.6 19h12.8l2.8 4.6a2 2 0 0 1-1.7 3H8.5a2 2 0 0 1-1.7-3z" fill="${c}"/></svg>`;
  case 'artifact':return `<svg viewBox="0 0 32 32"><path d="M16 3l11 9-11 17L5 12z" fill="${c}" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 12h22M11 12l5 17 5-17M11 12l5-9 5 9" fill="none" stroke="#16161d" stroke-width="1"/></svg>`;
  case 'armor':return `<svg viewBox="0 0 32 32"><path d="M10 4l6 3 6-3 6 5-3 5v14H7V14L4 9z" fill="${c}" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 7v21" stroke="#16161d" stroke-width="1.2"/></svg>`;
  case 'egg':return `<svg viewBox="0 0 32 32"><ellipse cx="16" cy="17" rx="9" ry="12" fill="#f1f3f5" stroke="#16161d" stroke-width="1.8"/><path d="M9 15l3 2 3-3 3 3 3-2 2 2" fill="none" stroke="#7b5cff" stroke-width="1.6"/><circle cx="12" cy="22" r="1.6" fill="#ff922b"/><circle cx="19" cy="24" r="1.3" fill="#4dabf7"/></svg>`;
  case 'pet':return `<svg viewBox="0 0 32 32"><circle cx="16" cy="20" r="7" fill="${c}" stroke="#16161d" stroke-width="1.8"/><circle cx="7.5" cy="12" r="3.2" fill="${c}" stroke="#16161d" stroke-width="1.6"/><circle cx="13" cy="7" r="3.2" fill="${c}" stroke="#16161d" stroke-width="1.6"/><circle cx="19.5" cy="7" r="3.2" fill="${c}" stroke="#16161d" stroke-width="1.6"/><circle cx="25" cy="12" r="3.2" fill="${c}" stroke="#16161d" stroke-width="1.6"/></svg>`;
  case 'tonic':return `<svg viewBox="0 0 32 32"><path d="M16 3l3.6 8 8.4.8-6.4 5.6 2 8.6-7.6-4.6-7.6 4.6 2-8.6L4 11.8l8.4-.8z" fill="${c}" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  default:return `<svg viewBox="0 0 32 32"><path d="M16 4l11 6v12l-11 6-11-6V10z" fill="${c}" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 10l11 6 11-6M16 16v12" fill="none" stroke="#16161d" stroke-width="1.4"/></svg>`;
 }
}
const nm=it=>ITEMS[it.key].name+(it.up?` +${it.up}`:'');
function describe(it){const d=ITEMS[it.key];
 if(d.kind==='weapon'){const W=WEAPONS[it.key],dm=Math.round(W.dmg*(1+(it.up||0)*.12));return `Damage ${dm}${W.pellets>1?' × '+W.pellets:''} · ${W.rate}/s · Mag ${W.mag} · Reload ${W.reload}s${W.proj?' · Explodes ('+W.splash+'m)':''}. Requires Lv ${W.lvl}.`;}
 if(d.kind==='artifact')return `${fxText(d.fx)}. <i>${esc(d.desc)}</i>`;
 if(d.kind==='armor')return `+${d.armor} armor (reduces damage taken). Requires Lv ${d.lvl}.`;
 if(d.kind==='potion')return `Restores ${d.heal} HP. Quick-drink with Q.`;
 if(d.kind==='pet')return `${esc(d.desc)} Requires Lv ${d.lvl}.${P.pets.includes(d.pet)?' <b>Owned.</b>':''}`;
 return esc(d.desc||'');}
const cell=(it,attrs,sel,sub)=>{const d=ITEMS[it.key];return `<div class="cell r-${d.r}${sel?' sel':''}" ${attrs}>${icon(it)}<span>${esc(d.short||d.name)}${it.up?' +'+it.up:''}</span>${sub?`<span style="font-size:9.5px;opacity:.7">${sub}</span>`:''}${it.qty>1?`<span class="q">×${it.qty}</span>`:''}</div>`;};
const empty=(label,attrs='')=>`<div class="cell empty" ${attrs}>${label}</div>`;
let panelOpen=false,curTab='inv',selBag=-1,dropArm=-1,selInv=null,resetArm=false;
const TABS=[['inv','Inventory'],['bag','Bag'],['pets','Pets'],['style','Style'],['stats','Stats'],['cls','Class'],['arts','Artifacts'],['quests','Quests'],['goals','Goals'],['shop','Shop'],['craft','Workbench'],['dungeon','Dungeons'],['clan','Clan & PvP'],['trade','Trade'],['ranks','Ranks'],['settings','Settings']];
function openPanel(tab){panelOpen=true;curTab=tab;for(const k in keys)keys[k]=false;mouseDown=false;joy.x=joy.y=0;$('#panel').style.display='flex';hidePause();if(document.pointerLockElement)document.exitPointerLock();renderPanel();}
function closePanel(){panelOpen=false;$('#panel').style.display='none';dropArm=-1;resetArm=false;hidePause();relock();}
function togglePanel(tab){if(panelOpen&&curTab===tab)closePanel();else openPanel(tab);}
function renderPanel(){
 if(!panelOpen)return;
 $('#tabs').innerHTML=TABS.map(([k,n])=>`<button data-tab="${k}" class="${k===curTab?'on':''}">${n}${k==='stats'&&P.pts?' ('+P.pts+')':''}${k==='goals'&&P.daily&&P.daily.list.some(d=>!d.done)?' •':''}</button>`).join('')+'<button class="x" data-act="close">Close</button>';
 $('#pbody').innerHTML=({style:tabStyle,goals:tabGoals,pets:tabPets,inv:tabInv,bag:tabBag,stats:tabStats,cls:tabClass,arts:tabArts,quests:tabQuests,shop:tabShop,craft:tabCraft,dungeon:tabDungeon,clan:tabClan,trade:tabTrade,ranks:tabRanks,settings:tabSettings})[curTab]();
}
function tabInv(){
 const w=P.weapons.map((x,i)=>x?cell(x,`data-act="selinv" data-k="w" data-i="${i}"`,selInv&&selInv.k==='w'&&selInv.i===i,i===P.cur?'active':'slot '+(i+1)):empty('Slot '+(i+1))).join('');
 const ar=P.armor?cell(P.armor,'data-act="selinv" data-k="armor" data-i="0"',selInv&&selInv.k==='armor'):empty('No armor');
 const at=P.arts.map((x,i)=>x?cell(x,`data-act="selinv" data-k="art" data-i="${i}"`,selInv&&selInv.k==='art'&&selInv.i===i):empty('Artifact '+(i+1))).join('');
 let det='<p>Select equipped gear to manage it. New gear goes in your <b>Bag</b> (B).</p>';
 if(selInv){const it=selInv.k==='w'?P.weapons[selInv.i]:selInv.k==='armor'?P.armor:P.arts[selInv.i];
  if(it){const d=ITEMS[it.key];det=`<h4>${esc(nm(it))}</h4><div class="rar" style="color:${RAR[d.r].c}">${RAR[d.r].n} ${d.kind}</div><p>${describe(it)}</p><div class="row">${selInv.k==='w'&&selInv.i!==P.cur?`<button class="btn sm" data-act="active" data-i="${selInv.i}">Make active</button>`:''}<button class="btn sm alt" data-act="unequip" data-k="${selInv.k}" data-i="${selInv.i}">Unequip to bag</button></div>`;}}
 return `<div class="two"><div><h3>Weapons</h3><div class="grid">${w}</div><h3 style="margin-top:14px">Armor</h3><div class="grid">${ar}</div><h3 style="margin-top:14px">Artifacts</h3><div class="grid">${at}</div></div>
 <div><div class="detail" style="margin-bottom:12px">${det}</div><table class="st"><tr><td>Level</td><td>${P.lvl}</td></tr><tr><td>Health</td><td>${Math.ceil(P.hp)} / ${D.maxhp}</td></tr><tr><td>Armor</td><td>${D.armor}</td></tr><tr><td>Damage</td><td>×${D.dmg.toFixed(2)}</td></tr><tr><td>Ink Coins</td><td>${P.coins}</td></tr></table></div></div>`;
}
function tabBag(){
 let cells='';for(let i=0;i<P.bagSize;i++){const it=P.bag[i];cells+=it?cell(it,`data-act="selbag" data-i="${i}"`,i===selBag):empty('');}
 let det='<p>Select an item to use, equip or drop it. Sell items at the <b>Shop</b> inside Margin Camp.</p>';
 const it=P.bag[selBag];
 if(it){const d=ITEMS[it.key];let acts='';
  if(d.kind==='weapon'||d.kind==='armor')acts+=`<button class="btn sm" data-act="equip" data-i="${selBag}">Equip</button>`;
  if(d.kind==='artifact')acts+=[0,1,2].map(s=>`<button class="btn sm" data-act="equip" data-i="${selBag}" data-s="${s}">Slot ${s+1}${P.arts[s]?' (swap)':''}</button>`).join('');
  if(d.kind==='potion'||d.kind==='tonic'||d.kind==='egg')acts+=`<button class="btn sm" data-act="use" data-i="${selBag}">${d.kind==='egg'?'Hatch':'Use'}</button>`;
  acts+=`<button class="btn sm alt" data-act="drop" data-i="${selBag}">${dropArm===selBag?'Tap again to drop it here':'Drop on ground'}</button>`;
  det=`<h4>${esc(nm(it))}${it.qty>1?' ×'+it.qty:''}</h4><div class="rar" style="color:${RAR[d.r].c}">${RAR[d.r].n} ${d.kind}</div><p>${describe(it)}</p><p class="fine">Sells for ${sellPrice(it)} Ink Coins.</p><div class="row">${acts}</div>`;}
 return `<div class="two"><div><h3>Bag · ${P.bag.length} / ${P.bagSize} slots</h3><div class="grid">${cells}</div></div><div><div class="detail">${det}</div></div></div>`;
}
function tabPets(){
 const cards=Object.entries(PETS).map(([k,d])=>{const own=P.pets.includes(k),act=P.pet===k;return `<div class="shopitem" style="${act?'background:#fff3c4':''}${own?'':';opacity:.6'}">${icon({key:'pet_'+k})}<div class="nm">${esc(d.n)} <span class="rar" style="color:${RAR[d.r].c}">${RAR[d.r].n}</span>${own?` · <b>Pet Lv ${petLvOf(k)}</b>`:''}<small>${esc(d.d)}${own?` ${petNext(petLvOf(k))?`(${Math.floor((P.petXP[k]||0))} / ${petNext(petLvOf(k))} pet XP)`:'(max level)'}`:''}</small></div>${own?(act?'<button class="btn sm alt" data-act="petoff">Dismiss</button>':`<button class="btn sm" data-act="petset" data-k="${k}">Summon</button>`):`<span class="price">${d.price} c · Lv ${d.lvl}</span>`}</div>`;}).join('');
 return `<div class="two"><div><h3>Your pets · ${P.pets.length} / ${Object.keys(PETS).length}</h3>${cards}</div><div><div class="detail"><h4>How pets work</h4><p>One pet follows you at a time. <b>Buff pets</b> boost your stats while summoned. <b>Ability pets</b> fight beside you: healing, zapping, marking targets or breathing ink fire.</p><p>Buy pets or Mystery Pet Eggs from Quartermaster Nib, or find eggs in chests (better chests, better odds). Hatch an egg from your Bag.</p><p><b>Pet levels:</b> your summoned pet earns pet XP whenever you defeat cubes (Pet Treats from the Workbench give more). Each level makes buffs 6% stronger and abilities 4% faster. At level 5 your bond gives you +6% damage, and +12% at level 10.</p><p class="fine">Other players can see your pet when you play together.</p></div></div></div>`;
}
function tabStats(){
 const ST=[['STR','Strength','+4% weapon damage'],['VIT','Vitality','+12 max HP, +0.12 HP/s regen'],['AGI','Agility','+2% fire rate, +1% move speed'],['LUK','Luck','+1% crit chance, +2% Ink Coins']];
 const need=xpNeed(P.lvl),m=Math.floor(P.time/60);
 return `<div class="two"><div><h3>Level ${P.lvl} · ${P.lvl>=MAXL?'MAX':Math.floor(P.xp)+' / '+need+' XP'}</h3><p><b>${P.pts}</b> unspent stat point${P.pts===1?'':'s'}. You earn 3 per level.</p>
 ${ST.map(([k,n,dsc])=>`<div class="statrow"><b>${k}</b><span><strong>${n}</strong><br>${dsc}</span><span class="v">${P.stat[k]}</span><button class="btn sm" data-act="stat" data-s="${k}" ${P.pts?'':'disabled'} aria-label="Add point to ${n}">+1</button></div>`).join('')}</div>
 <div><table class="st"><tr><td>Max HP</td><td>${D.maxhp}</td></tr><tr><td>Damage</td><td>×${D.dmg.toFixed(2)}</td></tr><tr><td>Fire rate</td><td>×${D.rate.toFixed(2)}</td></tr><tr><td>Move speed</td><td>${D.speed.toFixed(1)} m/s</td></tr><tr><td>Crit chance</td><td>${Math.round(D.crit*100)}%</td></tr><tr><td>Armor</td><td>${D.armor} (−${Math.round((1-100/(100+D.armor*4))*100)}% dmg)</td></tr><tr><td>Regen</td><td>${D.regen.toFixed(1)} HP/s</td></tr><tr><td>XP bonus</td><td>+${Math.round((D.xp-1)*100)}%</td></tr><tr><td>Coin bonus</td><td>+${Math.round((D.coin-1)*100)}%</td></tr><tr><td>Lifesteal</td><td>${Math.round(D.life*100)}%</td></tr><tr><td>Reload speed</td><td>×${D.reload.toFixed(2)}</td></tr><tr><td>Cubes defeated</td><td>${P.kills}</td></tr><tr><td>Chests opened</td><td>${P.chests}</td></tr><tr><td>Times erased</td><td>${P.deaths}</td></tr><tr><td>Time played</td><td>${Math.floor(m/60)}h ${m%60}m</td></tr></table></div></div>`;
}
function tabArts(){
 const eq=P.arts.map((x,i)=>x?cell(x,`data-act="unequip" data-k="art" data-i="${i}"`,false,'click to unequip'):empty('Slot '+(i+1))).join('');
 const inBag=P.bag.map((b,i)=>[b,i]).filter(([b])=>ITEMS[b.key].kind==='artifact');
 const found=ARTS.filter(a=>P.codex[a.k]).length;
 const codex=ARTS.map(a=>P.codex[a.k]?`<div class="cell r-${a.r}" title="${esc(a.n)}">${icon({key:a.k})}<span>${esc(a.n)}</span><span style="font-size:9.5px;color:${RAR[a.r].c}">${RAR[a.r].n}</span></div>`:`<div class="cell unk"><svg viewBox="0 0 32 32"><path d="M16 3l11 9-11 17L5 12z" fill="#d6d0c2" stroke="#999" stroke-width="1.8"/></svg><span>???</span><span style="font-size:9.5px">${RAR[a.r].n}</span></div>`).join('');
 return `<div class="two"><div><h3>Equipped artifacts</h3><div class="grid">${eq}</div>
 <h3 style="margin-top:14px">Artifacts in your bag</h3>${inBag.length?inBag.map(([b,i])=>{const d=ITEMS[b.key];return `<div class="shopitem">${icon(b)}<div class="nm">${esc(d.name)} <small style="color:${RAR[d.r].c}">${RAR[d.r].n} · ${fxText(d.fx)}</small></div><div class="row">${[0,1,2].map(s=>`<button class="btn sm" data-act="equip" data-i="${i}" data-s="${s}">${s+1}</button>`).join('')}</div></div>`;}).join(''):'<p>None yet. Open chests out in the world: they glow with a beam of light.</p>'}</div>
 <div><h3>Codex · ${found} / ${ARTS.length} found</h3><div class="grid">${codex}</div><p class="fine">Wooden chests (Meadows) mostly hold commons, Silver chests (Flats) rares and epics, Royal chests (Citadel) the best loot. Chests refill 2½ minutes after opening.</p></div></div>`;
}
function tabQuests(){
 const q=curQuest(),pr=q.k==='level'?P.lvl:q.k==='arts'?P.arts.filter(Boolean).length:P.qp;
 return `<div class="two"><div><h3>Current quest</h3><div class="qcard"><h4 style="margin:0;font-family:'Permanent Marker';font-weight:400;font-size:20px">${esc(q.t)}</h4><p style="margin:4px 0">${esc(q.d)}</p><div class="bar"><i style="width:${Math.min(100,pr/q.n*100)}%;background:var(--amb)"></i><b>${Math.min(pr,q.n)} / ${q.n}</b></div><p class="fine" style="margin-top:8px">Reward: ${q.r.xp?q.r.xp+' XP · ':''}${q.r.c} Ink Coins${q.r.it?' · '+ITEMS[q.r.it[0]].name+' ×'+q.r.it[1]:''}</p><p><i>Captain Ink: “${esc(q.i)}”</i></p><button class="btn sm alt" data-act="replay">Hear briefing again</button></div>
 <p>Story quests done: <b>${Math.min(P.q,QUESTS.length)} / ${QUESTS.length}</b>${P.bounties?` · Bounties: <b>${P.bounties}</b>`:''}</p></div>
 <div><h3>Field guide</h3><table class="st">${ZONES.map(z=>`<tr><td><b>${z.n}</b><br><span class="fine">${z.safe?'Shop, quests, fast regen. Cubes can’t enter.':z.inst?'Dungeons and the Ink Pit, through Gatekeeper Quill at camp.':z.types.filter((v,i,a)=>a.indexOf(v)===i).map(t=>ET[t].n).join(', ')}</span></td><td>${z.lv}</td></tr>`).join('')}<tr><td><b>The Monolith</b><br><span class="fine">Boss of the Citadel, far north. Respawns 3 min after defeat.</span></td><td>Lv 15</td></tr><tr><td><b>The Tesseract</b><br><span class="fine">Boss of the Folded Expanse, far south.</span></td><td>Lv 22</td></tr><tr><td><b>The Elder Wizard</b><br><span class="fine">Ancient Ruins, far east. Meteors, hexes, blinks.</span></td><td>Lv 35</td></tr><tr><td><b>The Ancient Dragon</b><br><span class="fine">Ancient Ruins, far west. Fire breath and diving slams.</span></td><td>Lv 40</td></tr><tr><td><b>Potions</b><br><span class="fine">Red hurts, green poisons, blue slows, purple blocks all healing. Pink heals cubes!</span></td><td>Hexwood</td></tr><tr><td><b>Golden Cube</b><br><span class="fine">Rare, fast, harmless. Chase it for a fortune.</span></td><td>Event</td></tr></table></div></div>`;
}
function tabShop(){
 const ok=inCamp(),w=P.weapons[P.cur];
 const row=k=>{const d=ITEMS[k],lock=P.lvl<(d.lvl||1),own=d.kind==='pet'&&P.pets.includes(d.pet);if(own)return `<div class="shopitem">${icon({key:k})}<div class="nm">${esc(d.name)}<small>${esc(d.desc)}</small></div><span class="price">Owned</span></div>`;return `<div class="shopitem">${icon({key:k})}<div class="nm">${esc(d.name)}<small>${describe({key:k,up:0})}</small></div><span class="price">${d.price} c</span><button class="btn sm" data-act="buy" data-k="${k}" ${!ok||lock||P.coins<d.price?'disabled':''}>${lock?'Lv '+d.lvl:'Buy'}</button></div>`;};
 const sells=P.bag.map((b,i)=>`<div class="shopitem">${icon(b)}<div class="nm">${esc(nm(b))}${b.qty>1?' ×'+b.qty:''}</div><span class="price">${sellPrice(b)} c</span><button class="btn sm alt" data-act="sell" data-i="${i}" ${ok?'':'disabled'}>Sell</button></div>`).join('');
 const sc=w?sharpenCost(w):0;
 return `${ok?'':'<div class="banner">You’re outside Margin Camp. Head back to trade with Quartermaster Nib.</div>'}<div class="two"><div><h3>Quartermaster Nib’s wares · ${P.coins} Ink Coins</h3>${Object.entries(SHOP).map(([g,ks])=>`<p style="margin:10px 0 6px;font-weight:800">${g}</p>${ks.map(row).join('')}`).join('')}
 <p style="margin:10px 0 6px;font-weight:800">Rides · press ${isTouch?'RIDE':'X'} to hop on</p>${Object.entries(RIDES).map(([k,r])=>{const own=P.rides.includes(k),on=P.ride===k,lock=P.lvl<r.lvl;return `<div class="shopitem"><svg viewBox="0 0 32 32"><rect x="5" y="13" width="22" height="7" rx="3" fill="${r.col}" stroke="#16161d" stroke-width="1.8"/></svg><div class="nm">${esc(r.n)}<small>${esc(r.desc)} ${Math.round(r.sp*100)}% speed.${lock?` Unlocks at level ${r.lvl}.`:''}</small></div><span class="price">${own?(on?'In use':'Owned'):r.price+' c'}</span>${own?(on?'':`<button class="btn sm" data-act="useride" data-k="${k}">Use</button>`):`<button class="btn sm" data-act="buyride" data-k="${k}" ${!ok||lock||P.coins<r.price?'disabled':''}>Buy</button>`}</div>`;}).join('')}
 <p style="margin:10px 0 6px;font-weight:800">Workshop</p>
 ${w?`<div class="shopitem">${icon(w)}<div class="nm">Sharpen ${esc(nm(w))}<small>${w.up>=10?'Fully sharpened.':`+12% damage per level → +${w.up+1}`}</small></div><span class="price">${w.up>=10?'—':sc+' c'}</span><button class="btn sm" data-act="sharpen" ${!ok||w.up>=10||P.coins<sc?'disabled':''}>Sharpen</button></div>`:''}
 <div class="shopitem"><svg viewBox="0 0 32 32"><path d="M8 10h16l2 18H6z" fill="#c98b4e" stroke="#16161d" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10a4 4 0 0 1 8 0" fill="none" stroke="#16161d" stroke-width="1.8"/></svg><div class="nm">Bigger Backpack<small>${P.bagSize>=40?'Maximum size reached.':`+5 bag slots (${P.bagSize} → ${P.bagSize+5})`}</small></div><span class="price">${P.bagSize>=40?'—':packCost()+' c'}</span><button class="btn sm" data-act="pack" ${!ok||P.bagSize>=40||P.coins<packCost()?'disabled':''}>Buy</button></div></div>
 <div><h3>Sell from bag</h3>${sells||'<p>Your bag is empty.</p>'}${P.bag.some(b=>ITEMS[b.key].kind==='mat')?`<button class="btn sm" data-act="sellmats" ${ok?'':'disabled'}>Sell all shards &amp; cores</button>`:''}</div></div>`;
}
function tabStyle(){
 const grp=k=>COS.filter(c=>c.k===k).map(c=>{const own=cosOwned(c),on=P.cos[k]===c.v;const sw=k==='col'?`<span style="display:inline-block;width:22px;height:22px;border-radius:6px;border:2.5px solid #16161d;background:${c.v};vertical-align:middle"></span>`:'';
  const how=own?(on?'<span class="price">Wearing</span>':`<button class="btn sm" data-act="wear" data-k="${c.id}">Wear</button>`):c.price?`<button class="btn sm" data-act="buycos" data-k="${c.id}" ${inCamp()&&P.coins>=c.price?'':'disabled'}>${c.price} c</button>`:`<span class="fine">Achievement: ${esc((ACH.find(a=>a[0]===c.ach)||['','?'])[1])}</span>`;
  return `<div class="shopitem" style="${on?'background:#fff3c4':''}${own?'':';opacity:.75'}">${sw}<div class="nm">${esc(c.n)}</div>${how}</div>`;}).join('');
 return `${inCamp()?'':'<div class="banner">Buying styles works inside Margin Camp; you can wear what you own anywhere.</div>'}<div class="two"><div><h3>${COSN.col}</h3>${grp('col')}</div><div><h3>${COSN.hat}</h3>${grp('hat')}<h3 style="margin-top:12px">${COSN.trail}</h3>${grp('trail')}<p class="fine">Friends see your style when you play together.</p></div></div>`;
}
function tabGoals(){
 ensureDaily();
 const dl=P.daily.list.map(d=>`<div class="qcard" style="margin-bottom:8px;${d.done?'background:#d3f9d8':''}"><b>${esc(d.t)}</b><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100,d.p/d.n*100)}%;background:var(--amb)"></i><b>${d.k==='dmg'?Math.floor(d.p).toLocaleString()+' / '+d.n.toLocaleString():d.p+' / '+d.n}</b></div><div class="fine" style="margin-top:4px">${d.done?'Complete!':`Reward: ${150+P.lvl*20} coins + ${100+P.lvl*40} XP`}</div></div>`).join('');
 const ac=ACH.map(([id,n,ds,fn,coins])=>{const got=P.ach[id];const un=COS.find(c=>c.ach===id);return `<div class="shopitem" style="${got?'background:#fff8e1':'opacity:.7'}"><div class="nm">${got?'★ ':''}${esc(n)}<small>${esc(ds)} · +${coins} coins${un?' · unlocks '+esc(un.n):''}</small></div><span class="price">${got?'Done':'—'}</span></div>`;}).join('');
 return `<div class="two"><div><h3>Daily challenges</h3><p class="fine">New set every day. Finish all three for a bonus Mystery Pet Egg${P.daily.bonus?' (claimed today)':''}.</p>${dl}</div><div><h3>Achievements · ${Object.keys(P.ach).length} / ${ACH.length}</h3>${ac}</div></div>`;
}
function tabSettings(){
 const vopts=k=>`<select data-vo="${k}"><option value="">Auto</option>${voices.map(v=>`<option value="${esc(v.name)}" ${VO[k].voice&&VO[k].voice.name===v.name&&S.vmap[k]?'selected':''}>${esc(v.name)}</option>`).join('')}</select>`;
 const roles=[['captain','Captain Ink'],['nib','Quartermaster Nib'],['hero','You (hero barks)'],['margin','The Margin (announcer)'],['mono','The Monolith (boss)'],['tess','The Tesseract (boss)']];
 return `<div class="two"><div><h3>Sound &amp; voice acting</h3><div class="set">
 <label for="s-voice">Voice acting</label><label><input type="checkbox" id="s-voice" ${S.voice?'checked':''}> spoken lines on</label>
 <label for="s-vvol">Voice volume</label><input type="range" id="s-vvol" min="0" max="1" step="0.05" value="${S.vvol}">
 <label for="s-sfx">Effects volume</label><input type="range" id="s-sfx" min="0" max="1" step="0.05" value="${S.sfx}">
 <label for="s-mus">Music volume</label><input type="range" id="s-mus" min="0" max="1" step="0.05" value="${S.mus}">
 ${window.speechSynthesis&&voices.length?roles.map(([k,n])=>`<label>${n}</label>${vopts(k)}`).join(''):'<span></span><span class="fine">Your browser has no speech voices, so lines appear as subtitles only.</span>'}
 </div><button class="btn sm alt" data-act="testvo">Play a line from each character</button>
 <h3 style="margin-top:16px">Saves</h3><div class="row" style="flex-wrap:wrap;gap:6px">${acctBox()}</div>
 <h3 style="margin-top:16px">Graphics</h3><div class="set"><label for="s-gfx">Quality</label><select id="s-gfx">${Object.entries(GFX).map(([k,g])=>`<option value="${k}" ${gfxKey()===k?'selected':''}>${g.n}</option>`).join('')}</select></div><p class="fine">Low is smoothest on older phones. High adds shadows.</p>
 <h3 style="margin-top:16px">Controls</h3><div class="set"><label for="s-sens">Mouse sensitivity</label><input type="range" id="s-sens" min="0.3" max="2.5" step="0.05" value="${S.sens}"><label for="s-inv">Invert look</label><label><input type="checkbox" id="s-inv" ${S.invert?'checked':''}> invert vertical aim</label></div></div>
 <div><h3>Keys</h3><div class="keys"><span><kbd>WASD</kbd> move · hold <kbd>Shift</kbd> sprint</span><span>tap <kbd>Shift</kbd> dodge roll</span><span><kbd>F</kbd> weapon special</span><span><kbd>P</kbd> pets · <kbd>Y</kbd> style</span><span><kbd>G</kbd> goals · <kbd>Enter</kbd> chat</span><span><kbd>Space</kbd> jump</span><span><kbd>Click</kbd> shoot · <kbd>R</kbd> reload</span><span><kbd>1–4</kbd>/wheel switch weapon</span><span><kbd>Q</kbd> potion · <kbd>E</kbd> interact</span><span><kbd>I</kbd> inventory · <kbd>B</kbd> bag</span><span><kbd>C</kbd> stats · <kbd>K</kbd> artifacts</span><span><kbd>J</kbd> quests · <kbd>V</kbd> shop</span><span><kbd>M</kbd> big map · </span><span><kbd>T</kbd> trade · <kbd>L</kbd> ranks</span><span>Controller: sticks move/aim · RT shoot · LT special · A jump · B dodge · X reload · Y potion · LB/RB weapon · Start menu</span><span><kbd>X</kbd> ride · <kbd>N</kbd> clan · <kbd>U</kbd> PvP<kbd>Esc</kbd> pause</span></div>
 <h3 style="margin-top:16px">Multiplayer</h3><p class="fine">${room?(roomConn?`Connected. ${(()=>{try{return room.peers().filter(p=>p.kind==='viewer').length;}catch(e){return others.size+1;}})()} open in this game right now, ${others.size} other player${others.size===1?'':'s'} in the world.`:'Connecting…'):(roomErr?'Multiplayer is not available for this account on this link. Ask the owner to invite you by email from the Share menu.':'Playing solo.')}${window.INK_CONFIG?' Anyone who opens this website joins the same world.':' Players join the same world when they open this page while signed in to Claude and invited to it.'}</p><h3 style="margin-top:16px">Save</h3><p class="fine">${esc(P.name)} saves automatically every few seconds and when you close the page, and keeps all progress through game updates.${cloud&&cloudOk?' Cloud save is on: this hero follows you to your other devices.':''}</p><div class="row"><button class="btn sm" data-act="save">Save now</button> <button class="btn sm alt" data-act="tut">Replay tutorial</button><button class="btn sm alt" data-act="reset">${resetArm?'Click again: erase '+esc(P.name)+'?':'Delete this hero'}</button></div></div></div>`;
}
let clanColSel=CLAN_COLS[1],clanErr='',leaveArm=false,clanNameV='',clanTagV='';
function tabClan(){
 const online=[...others.entries()].filter(([,o])=>o.inGame);
 let L='';
 if(P.clan){const c=P.clan;
  const on=online.filter(([,o])=>sameClan(o));
  const mem=Object.entries(c.mem||{}).sort((a,b)=>(b[1].t||0)-(a[1].t||0));
  const inv=online.filter(([,o])=>!sameClan(o));
  L=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${c.col};vertical-align:-2px"></span> [${esc(c.tag)}] ${esc(c.name)}</h3>
  <p class="fine">${c.founder?'You founded this clan. ':''}Clanmates can't hurt each other in PvP. Fighting near a clanmate (within 40 m) gives <b>+5% damage</b> and <b>+10% XP</b>${clanBuff?' <b style="color:#2b8a3e">(active now)</b>':''}. Clan chat: type <kbd>Enter</kbd> then <b>/c your message</b>.</p>
  <h4>Online now (${on.length+1})</h4><div class="clanrow"><span>${esc(P.name)} · Lv ${P.lvl} (you)</span></div>${on.map(([,o])=>`<div class="clanrow"><span>${esc(o.name)} · Lv ${o.lvl}</span><span class="fine">${Math.round(o.st.g.position.distanceTo(player.pos))} m away</span></div>`).join('')}
  <h4 style="margin-top:10px">Members you've fought beside</h4>${mem.filter(([n])=>n!==P.name).slice(0,20).map(([n,m])=>`<div class="clanrow"><span>${esc(n)} · Lv ${m.l}</span><span class="fine">${m.t?ago(m.t):''}</span></div>`).join('')||'<p class="fine">Nobody yet. Invite players below.</p>'}
  <h4 style="margin-top:10px">Invite players online</h4>${inv.map(([p,o])=>`<div class="clanrow"><span>${o.clan?'['+esc(o.clan.tag)+'] ':''}${esc(o.name)} · Lv ${o.lvl}</span><button class="btn sm" data-act="claninv" data-p="${esc(p)}">Invite</button></div>`).join('')||'<p class="fine">Nobody else is online right now. Share this page with friends; when they open it, they appear here.</p>'}
  <div class="row" style="margin-top:12px"><button class="btn sm alt" data-act="clanleave">${leaveArm?'Click again to leave '+esc(c.name):'Leave clan'}</button></div>`;
 }else{
  L=`${pendingInvite?`<div class="detail" style="margin-bottom:12px"><h4>Clan invite</h4><p><b>${esc(pendingInvite.from)}</b> invited you to <b>[${esc(pendingInvite.clan.tag)}] ${esc(pendingInvite.clan.name)}</b>.</p><div class="row"><button class="btn sm" data-act="clanacc">Join clan</button><button class="btn sm alt" data-act="clandec">Decline</button></div></div>`:''}
  <h3>Found a clan</h3><p class="fine">Costs ${CLAN_COST} Ink Coins. Your tag shows above your head and in chat. Invite friends who are online from this tab.</p>
  <div class="set"><label for="clanname">Clan name</label><input id="clanname" type="text" maxlength="20" placeholder="The Ink Blots" autocomplete="off" value="${esc(clanNameV)}"><label for="clantag">Tag (2–4)</label><input id="clantag" type="text" maxlength="4" placeholder="INK" autocomplete="off" value="${esc(clanTagV)}" style="text-transform:uppercase"></div>
  <div class="row" style="margin:8px 0">${CLAN_COLS.map(c=>`<button class="btn sm" data-act="clancol" data-c="${c}" aria-label="Clan colour ${c}" style="background:${c};width:28px;height:28px;padding:0;${c===clanColSel?'outline:3px solid #16161d;outline-offset:2px':''}"></button>`).join('')}</div>
  <div class="row"><button class="btn" data-act="clanmk">Found clan (${CLAN_COST} coins)</button></div>${clanErr?`<p class="fine" style="color:#c92a2a">${esc(clanErr)}</p>`:''}`;
 }
 const board=[{n:P.name,l:P.lvl,k:P.st.pvpk||0,t:P.clan&&P.clan.tag,pv:pvpOn,me:1}].concat(online.map(([,o])=>({n:o.name,l:o.lvl,k:o.pk||0,t:o.clan&&o.clan.tag,pv:o.pv}))).sort((a,b)=>b.k-a.k);
 const clans={};for(const r of board)if(r.t){clans[r.t]=clans[r.t]||{t:r.t,k:0,n:0};clans[r.t].k+=r.k;clans[r.t].n++;}
 const R=`<h3>PvP</h3><p class="fine">PvP is opt-in. You can only fight players who also have PvP on, never clanmates, and nobody can be hurt inside Margin Camp. Losing a PvP fight costs no coins. Winning pays Ink Coins and XP (once every 2 minutes per opponent, and only against players no more than 8 levels below you).</p>
  <div class="row"><button class="btn${pvpOn?'':' alt'}" data-act="pvp">${pvpOn?'⚔ PvP is ON (turn off)':'Turn PvP on'}</button><span class="fine">Shortcut: <kbd>U</kbd></span></div>
  <table class="st" style="margin-top:10px"><tr><td>Your PvP wins</td><td>${P.st.pvpk||0}</td></tr><tr><td>PvP defeats</td><td>${P.st.pvpd||0}</td></tr><tr><td>Wins against other clans</td><td>${P.st.clanpts||0}</td></tr></table>
  <h4 style="margin-top:12px">Players online now</h4>${board.map((r,i)=>`<div class="clanrow"><span>${i+1}. ${r.t?'['+esc(r.t)+'] ':''}${esc(r.n)}${r.me?' (you)':''} · Lv ${r.l}${r.pv?' ⚔':''}</span><span>${r.k} wins</span></div>`).join('')}
  ${Object.keys(clans).length?`<h4 style="margin-top:12px">Clans online</h4>${Object.values(clans).sort((a,b)=>b.k-a.k).map(c=>`<div class="clanrow"><span>[${esc(c.t)}] · ${c.n} online</span><span>${c.k} wins</span></div>`).join('')}`:''}`;
 return `<div class="two"><div>${L}</div><div>${R}</div></div>`;
}

/* ---------- new tabs ---------- */
function tabClass(){
 const cards=Object.entries(CLASSES).map(([k,c])=>{const on=P.cls===k;return `<div class="shopitem" style="${on?'background:#fff3c4':''}"><span style="display:inline-block;width:22px;height:22px;border-radius:50%;border:2.5px solid #16161d;background:${c.col}"></span><div class="nm">${esc(c.n)} <span class="fine">· ${c.role}</span><small>${esc(c.d)}</small></div>${on?'<span class="price">Your class</span>':`<button class="btn sm" data-act="cls" data-k="${k}" ${inCamp()?'':'disabled'}>${P.cls?CLASS_COST+' c':'Choose (free)'}</button>`}</div>`;}).join('');
 return `${inCamp()?'':'<div class="banner">Choose or change your class at Margin Camp.</div>'}<div class="two"><div><h3>Class${P.cls?': '+esc(CLASSES[P.cls].n):''}</h3>${cards}</div><div class="detail"><h4>Playing as a team</h4><p>Classes give a group roles: a <b>Vanguard</b> pulls the cubes, a <b>Medic</b> keeps everyone standing, a <b>Marksman</b> deletes them from afar and a <b>Brawler</b> fights up close.</p><p>Your first class is free. Changing later costs ${CLASS_COST} Ink Coins. Other players can see your class.</p></div></div>`;
}
function tabCraft(){
 const ok=inCamp(),have=k=>countItem(k),need=r=>Object.entries(r.need).map(([k,n])=>`<span style="color:${have(k)>=n?'#2b8a3e':'#c92a2a'}">${n} ${esc(ITEMS[k].short)}</span>`).join(' + ');
 const rec=RECIPES.map((r,i)=>`<div class="shopitem">${icon({key:r.k})}<div class="nm">${esc(ITEMS[r.k].name)}${r.n>1?' ×'+r.n:''}<small>${need(r)}</small></div><button class="btn sm" data-act="craft" data-i="${i}" ${ok&&canCraft(r)?'':'disabled'}>Craft</button></div>`).join('');
 const w=P.weapons[P.cur];let mw='';
 if(w){if(w.up<10)mw=`<p class="fine">Sharpen your ${esc(WEAPONS[w.key].name)} to +10 at Nib's shop first. Past +10, masterwork it here (up to +15).</p>`;
  else if(w.up>=15)mw=`<p class="fine">${esc(WEAPONS[w.key].name)} +15: a true masterpiece.</p>`;
  else{const c=masterCost(w);mw=`<div class="shopitem">${icon(w)}<div class="nm">Masterwork ${esc(WEAPONS[w.key].name)} → +${w.up+1}<small><span style="color:${have('sigil')>=c.sigil?'#2b8a3e':'#c92a2a'}">${c.sigil} Sigil</span> + <span style="color:${have('core')>=c.core?'#2b8a3e':'#c92a2a'}">${c.core} Core</span> + ${c.coins} c</small></div><button class="btn sm" data-act="master" ${ok?'':'disabled'}>Upgrade</button></div>`;}}
 const rides=P.rides.map(k=>{const r=RIDES[k],lv=rideLv(k),c=rideUpCost(k);return `<div class="shopitem"><div class="nm">${esc(r.n)} · Lv ${lv}/3<small>${lv>=3?'Fully upgraded (+18% speed).':`+6% speed · ${c.core} Prism Core + ${c.coins} c`}</small></div><button class="btn sm" data-act="rideup" data-k="${k}" ${ok&&lv<3?'':'disabled'}>Upgrade</button></div>`;}).join('');
 const mats=['shard','core','gold_bit','sigil','circuit'].map(k=>`${esc(ITEMS[k].short)}: <b>${have(k)}</b>`).join(' · ');
 return `${ok?'':'<div class="banner">The Workbench is at Margin Camp.</div>'}<p class="fine">Materials: ${mats}. Shards and cores drop from cubes, gold bits from Golden Cubes, sigils from dungeons and world events.</p><div class="two"><div><h3>Recipes</h3>${rec}</div><div><h3>Masterwork weapons</h3>${mw}<h3 style="margin-top:12px">Ride upgrades</h3>${rides}</div></div>`;
}
function tabDungeon(){
 const ok=inCamp();
 const list=DUNGEONS.map((d,i)=>`<div class="shopitem"><span style="display:inline-block;width:22px;height:22px;border-radius:6px;border:2.5px solid #16161d;background:${d.col}"></span><div class="nm">${esc(d.n)} <span class="fine">· Lv ${d.lvl}+</span><small>3 waves, then ${esc(ET[d.boss].n)} Prime. Reward: ${1+i} Dungeon Sigil${i?'s':''}, a legendary chest and a big XP boost.</small></div><button class="btn sm" data-act="dun" data-i="${i}" ${ok&&P.lvl>=d.lvl?'':'disabled'}>${P.lvl>=d.lvl?'Enter':'Lv '+d.lvl}</button></div>`).join('');
 const ev=wev&&wev.end>Date.now()?`<div class="qcard"><b>World event: ${esc(EVENTS[wev.k].n)}</b><div>${esc(EVENTS[wev.k].d)}</div><div class="fine">${Math.ceil((wev.end-Date.now())/60000)} min left${wev.goal?` · ${wev.prog} / ${wev.goal}`:''}</div></div>`:'<p class="fine">No world event right now. They start every 25 to 40 minutes: Double XP, Witch Moon, Golden Rush or a Cube Invasion of the camp.</p>';
 return `${ok?'':'<div class="banner">Talk to Gatekeeper Quill at Margin Camp to enter.</div>'}<div class="two"><div><h3>Dungeons</h3><p class="fine">Everyone standing within 10 m of you comes along (up to 4 is best). Bosses get tougher with more players.</p>${list}</div><div><h3>The Ink Pit</h3><p>A walled PvP arena where everyone fights everyone (clanmates excepted). No coins lost. Wins count for the weekly arena ranking.</p><button class="btn" data-act="pit" ${ok?'':'disabled'}>Enter the Ink Pit</button><p class="fine">Arena wins: ${P.st.arenaW||0} · this week ${P.wk&&P.wk.id===weekId()?P.wk.arena:0}</p><h3 style="margin-top:14px">World events</h3>${ev}</div></div>`;
}
function tabTrade(){
 const near=[...others.entries()].filter(([,o])=>o.inGame&&!o.dead);
 if(!trade)return `<div class="two"><div><h3>Trade</h3><p>Trade items and Ink Coins with another player. Both of you must be inside Margin Camp. Each side locks its offer, then both press Accept.</p>${near.length?near.map(([peer,o])=>`<div class="clanrow"><span>${esc(o.name)} · Lv ${o.lvl}</span><button class="btn sm" data-act="trstart" data-p="${esc(peer)}" ${inCamp()&&inCampPos(o.st.g.position)?'':'disabled'}>Trade</button></div>`).join(''):'<p class="fine">Nobody else is online right now.</p>'}</div><div class="detail"><h4>Safe trading</h4><p>If either offer changes, both locks are released. Pets can't be traded.</p></div></div>`;
 const t=trade.theirs,mine=trOffer();
 const itemRow=x=>`<div class="clanrow"><span>${esc(ITEMS[x[0]].name)}${x[2]?' +'+x[2]:''} ×${x[1]}</span></div>`;
 const bag=P.bag.map((b,i)=>{const sel=trade.mine.items.find(m=>m[0]===i);return `<button class="btn sm ${sel?'':'alt'}" data-act="tritem" data-i="${i}" ${trade.lock?'disabled':''}>${esc(nm(b))}${b.qty>1?' ×'+b.qty:''}</button>`;}).join(' ');
 return `<div class="two"><div><h3>Your offer to ${esc(trade.name)}</h3>${mine.it.map(itemRow).join('')||'<p class="fine">Nothing yet. Click items in your bag below.</p>'}
  <div class="row" style="margin:8px 0"><label>Ink Coins <input id="trcoins" type="number" min="0" max="${P.coins}" value="${trade.mine.c}" ${trade.lock?'disabled':''} style="width:110px"></label></div>
  <div style="display:flex;flex-wrap:wrap;gap:4px">${bag}</div>
  <div class="row" style="margin-top:10px"><button class="btn${trade.lock?'':' alt'}" data-act="trlock">${trade.lock?'Locked ✓ (unlock)':'Lock offer'}</button><button class="btn" data-act="trok" ${trade.lock&&t&&t.l?'':'disabled'}>${trade.ok?'Accepted ✓':'Accept trade'}</button><button class="btn alt" data-act="trcancel">Cancel</button></div></div>
  <div><h3>${esc(trade.name)} offers</h3>${t?(t.it.map(itemRow).join('')||'<p class="fine">No items.</p>')+`<p>Ink Coins: <b>${t.c}</b></p><p class="fine">${t.l?'They locked their offer.':'Not locked yet.'}${t.ok?' They accepted.':''}</p>`:'<p class="fine">Waiting for them to open the trade…</p>'}${trade.done?'<p><b>Trade complete!</b></p>':''}</div></div>`;
}
let ranks=null,ranksErr='',ranksAt=0;
function tabRanks(){
 if(typeof acctApi!=='function'||!ACCT_BASE)return '<h3>Leaderboards</h3><p>Leaderboards live on the Inkbound website, where heroes can be saved to the cloud.</p>';
 if(cloudOn===false)return '<h3>Leaderboards</h3><p>Leaderboards switch on together with cloud saves. Coming soon!</p>';
 if(Date.now()-ranksAt>60000){ranksAt=Date.now();acctApi('GET','/api/leaderboard').then(r=>{ranks=r;ranksErr='';if(panelOpen&&curTab==='ranks')renderPanel();}).catch(e=>{ranksErr=e.message||'offline';if(panelOpen&&curTab==='ranks')renderPanel();});}
 if(!ranks)return `<h3>Leaderboards</h3><p class="fine">${ranksErr?'Could not reach the game server ('+esc(ranksErr)+'). It may be waking up, try again in a minute.':'Loading…'}</p>`;
 const board=(title,rows,f)=>`<div><h4>${title}</h4>${(rows||[]).slice(0,10).map((r,i)=>`<div class="clanrow"><span>${i+1}. ${esc(r.name)}</span><span>${f(r)}</span></div>`).join('')||'<p class="fine">No entries yet.</p>'}</div>`;
 return `<h3>Leaderboards</h3><p class="fine">Heroes saved to the cloud appear here. Weekly boards reset every Monday.</p><div class="two">${board('Highest level',ranks.level,r=>'Lv '+r.lvl)}${board('Boss kills',ranks.bosses,r=>r.bosses)}</div><div class="two">${board('Arena wins this week',ranks.arena,r=>r.n)}${board('Dungeons cleared this week',ranks.dun,r=>r.n)}</div>`;
}
function ago(t){const s=(Date.now()-t)/1000;return s<90?'just now':s<5400?Math.round(s/60)+' min ago':s<129600?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago';}
function act(a,ds){
 {const cn=$('#clanname'),ct=$('#clantag');if(cn)clanNameV=cn.value;if(ct)clanTagV=ct.value;}
 const i=+ds.i;
 switch(a){
  case 'close':closePanel();return;
  case 'wear':wearCos(ds.k);break;
  case 'buycos':buyCos(ds.k);break;
  case 'petset':if(P.pets.includes(ds.k)){setPet(ds.k);toast(PETS[ds.k].n+' is following you','good');}break;
  case 'petoff':setPet(null);break;
  case 'selbag':selBag=i;dropArm=-1;break;
  case 'selinv':selInv={k:ds.k,i};break;
  case 'active':setWeapon(i);break;
  case 'unequip':unequip(ds.k,i);selInv=null;break;
  case 'equip':equipFromBag(i,ds.s!=null?+ds.s:0);break;
  case 'use':useItem(i);if(!P.bag[i])selBag=-1;break;
  case 'drop':if(dropArm===i){const it=P.bag[i];if(it&&groundDrop(it,false)){P.bag.splice(i,1);toast(`${ITEMS[it.key].name} dropped. Walk over it to pick it back up.`);}selBag=-1;dropArm=-1;}else dropArm=i;break;
  case 'stat':if(P.pts>0){P.stat[ds.s]++;P.pts--;const was=D.maxhp;recalc();P.hp+=D.maxhp-was;SFX.swap();}break;
  case 'buy':buy(ds.k);break;
  case 'sell':if(!shopGate())break;{const it=P.bag[i];if(!it)break;P.coins+=sellPrice(it);takeOne(i);SFX.coin();}break;
  case 'sellmats':if(!shopGate())break;{let t=0;P.bag=P.bag.filter(b=>{if(ITEMS[b.key].kind==='mat'){t+=sellPrice(b)*b.qty;return false;}return true;});P.coins+=t;toast(`Sold materials for ${t} Ink Coins`,'good');SFX.coin();}break;
  case 'sharpen':{const w=P.weapons[P.cur];if(!w||!shopGate())break;const c=sharpenCost(w);if(P.coins<c||w.up>=10)break;P.coins-=c;w.up++;toast(`${WEAPONS[w.key].name} sharpened to +${w.up}`,'good');SFX.buy();}break;
  case 'pack':if(!shopGate())break;if(P.coins>=packCost()&&P.bagSize<40){P.coins-=packCost();P.packs++;P.bagSize+=5;toast('Backpack upgraded!','good');SFX.buy();}break;
  case 'replay':say('captain',curQuest().i,2);break;
  case 'testvo':say('captain',VL.cap_back,2);say('nib',VL.nib_hi1);say('hero',VL.hero_chest);say('margin',VL.mg_gold);say('mono',VL.mono_dare);break;
  case 'save':save();toast('Saved','good');break;
  case 'tut':P.tut=0;closePanel();return;
  case 'pvp':setPvp(!pvpOn);break;
  case 'buyride':buyRide(ds.k);break;
  case 'useride':if(RIDES[ds.k]&&P.rides.includes(ds.k)){P.ride=ds.k;if(riding)setRideVisual(player.stick,ds.k);toast(`${RIDES[ds.k].n} selected`,'good');}break;
  case 'clancol':if(CLAN_COLS.includes(ds.c))clanColSel=ds.c;break;
  case 'clanmk':clanErr=createClan(($('#clanname')||{}).value,($('#clantag')||{}).value,clanColSel);if(clanErr)SFX.err();break;
  case 'clanleave':if(leaveArm){leaveArm=false;leaveClan();}else leaveArm=true;break;
  case 'clanacc':acceptInvite();break;
  case 'clandec':pendingInvite=null;break;
  case 'claninv':invitePlayer(ds.p);break;
  case 'cls':chooseClass(ds.k);break;
  case 'craft':craft(i);break;
  case 'master':masterwork();break;
  case 'rideup':upgradeRide(ds.k);break;
  case 'dun':requestDungeon(i);return;
  case 'pit':enterPit();return;
  case 'trstart':startTrade(ds.p);return;
  case 'tritem':if(trade&&!trade.lock){const k=trade.mine.items.findIndex(m=>m[0]===i);if(k>=0)trade.mine.items.splice(k,1);else if(trade.mine.items.length<6&&P.bag[i])trade.mine.items.push([i,P.bag[i].qty||1]);trade.ok=0;presT=0;}break;
  case 'trlock':if(trade){const c=$('#trcoins');if(c&&!trade.lock)trade.mine.c=Math.max(0,Math.min(P.coins,Math.round(+c.value||0)));trade.lock=trade.lock?0:1;trade.ok=0;presT=0;}break;
  case 'trok':if(trade&&trade.lock&&trade.theirs&&trade.theirs.l){trade.ok=1;presT=0;if(trade.theirs.ok)finishTrade();}break;
  case 'trcancel':cancelTrade();return;
  case 'reset':if(resetArm){deleteHero(heroId);heroId=null;location.reload();return;}resetArm=true;break;
 }
 hbDirty=true;save();renderPanel();
}
$('#panel').addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-tab]');if(!b||b.disabled)return;if(b.dataset.tab){curTab=b.dataset.tab;selBag=-1;selInv=null;dropArm=-1;renderPanel();return;}act(b.dataset.act,b.dataset);});
$('#panel').addEventListener('input',e=>{const t=e.target;
 if(t.id==='s-vvol')S.vvol=+t.value;if(t.id==='s-sfx'){S.sfx=+t.value;if(master)master.gain.value=S.sfx;}if(t.id==='s-mus')S.mus=+t.value;if(t.id==='s-sens')S.sens=+t.value;
 if(t.id==='s-gfx'&&GFX[t.value]){S.gfx=t.value;applyGfx();}
 if(t.id==='s-voice'){S.voice=t.checked;if(!S.voice&&window.speechSynthesis)speechSynthesis.cancel();}if(t.id==='s-inv')S.invert=t.checked;
 if(t.dataset.vo){if(t.value)S.vmap[t.dataset.vo]=t.value;else delete S.vmap[t.dataset.vo];loadVoices();say(t.dataset.vo,'How do I sound?',2);}
 save();});

/* ---------- HUD ---------- */
const hpI=$('#hpb i'),hpB=$('#hpb b'),xpI=$('#xpb i'),xpB=$('#xpb b');
let hbDirty=true;
function renderHotbar(){$('#hotbar').innerHTML=P.weapons.map((w,i)=>`<div class="slot note ${i===P.cur?'on':''}" data-w="${i}"><span class="k">${i+1}</span>${w?icon(w)+`<span>${WEAPONS[w.key].short}${w.up?' +'+w.up:''}</span>`:'<span style="opacity:.4">empty</span>'}</div>`).join('')+`<div class="slot note" data-pot="1"><span class="k">Q</span>${icon({key:'potion_s'})}<span>Potion</span><span class="q">${potCount()}</span></div>`;}
$('#hotbar').addEventListener('click',e=>{const s=e.target.closest('.slot');if(!s||!started)return;if(s.dataset.pot)quickPotion();else setWeapon(+s.dataset.w);});
function hud(){
 $('#pname').textContent=P.name;$('#plv').textContent=P.lvl;
 hpI.style.width=(P.hp/D.maxhp*100)+'%';hpB.textContent=`${Math.ceil(P.hp)} / ${D.maxhp} HP`;
 const need=xpNeed(P.lvl);xpI.style.width=(P.lvl>=MAXL?100:P.xp/need*100)+'%';xpB.textContent=P.lvl>=MAXL?'MAX LEVEL':`${Math.floor(P.xp)} / ${need} XP`;
 $('#coins').textContent=P.coins;const pt=$('#pts');pt.style.display=P.pts?'inline':'none';pt.textContent=`+${P.pts} stat pts (C)`;
 const w=P.weapons[P.cur];if(w){const W=WEAPONS[w.key],SP=SPECIALS[w.key],c=spCd[w.key]||0;$('#ammoN').textContent=reloadT>0?'Reloading…':stormT>0&&w.key==='smg'?'∞ STORM':`${w.ammo} / ${W.mag}`;$('#ammoW').textContent=W.name+(w.up?' +'+w.up:'');
  $('#spec').innerHTML=`<span class="${c>0?'':'rdy'}">[F] ${SP.n} ${c>0?Math.ceil(c)+'s':'ready'}</span><span class="${dodgeCd>0?'':'rdy'}">[Shift tap] Dodge ${dodgeCd>0?dodgeCd.toFixed(1)+'s':'ready'}</span>`;}
 if(hbDirty){renderHotbar();hbDirty=false;}
 lockHint(wantLock);
 {const wk=$('#wake');const show=started&&typeof ACCT_BASE==='string'&&ACCT_BASE&&!roomConn&&performance.now()-startAt>4000;if(wk.style.display!==(show?'block':'none'))wk.style.display=show?'block':'none';}
 {let h='';for(const k in STINFO)if(ST[k].t>0)h+=`<span style="background:${STINFO[k].col}">${STINFO[k].n} ${Math.ceil(ST[k].t)}s</span>`;if(potCd>0)h+=`<span style="background:#495057">Potion ${Math.ceil(potCd)}s</span>`;const se=$('#stat');if(se.innerHTML!==h)se.innerHTML=h;}
 const z=zoneAt(player.pos.x,player.pos.z);$('#zone').textContent=`${ZONES[z].n} · ${ZONES[z].lv}`;$('#srv').textContent=room?(!roomConn?'Notebook-1 · connecting…':others.size?`Notebook-1 · ${others.size+1} online · ${isHost?'you host the cubes':'shared battle'}`:'Notebook-1 · just you right now'):(roomErr?'Solo · multiplayer unavailable for this account here':'Solo · share this page to play together');$('#petn').textContent=P.pet?'Pet: '+PETS[P.pet].n:'';
 const q=curQuest(),pr=q.k==='level'?P.lvl:q.k==='arts'?P.arts.filter(Boolean).length:P.qp;
 $('#quest').innerHTML=`<h4>${esc(q.t)}</h4><div>${esc(q.d)}</div><div class="bar"><i style="width:${Math.min(100,pr/q.n*100)}%"></i></div><div class="fine">${Math.min(pr,q.n)} / ${q.n} · J for details</div>`;
 const low=P.hp/D.maxhp;$('#vig').style.boxShadow=`inset 0 0 ${90+hurtFx*60}px ${20+hurtFx*40}px rgba(255,40,70,${Math.max(hurtFx*.5,low<.3?(.3-low)*1.6:0)})`;
 const bb=$('#boss');let BE=null,BC='#5b3fa8';if(inInst(player.pos))for(const e of enemies)if(e.alive&&e.t.boss&&e.g.position.distanceTo(player.pos)<70){BE=e;BC='#e64980';break;}
 if(!BE)for(const [be,A,col] of [[bossE,ARENA,'#5b3fa8'],[boss2E,ARENA2,'#1098ad'],[NB.elder.e,ARENA3,'#7048e8'],[NB.dragon.e,ARENA4,'#e03131']])if(be&&be.alive&&Math.hypot(player.pos.x-A.x,player.pos.z-A.z)<70){BE=be;BC=col;break;}
 if(BE&&started){bb.style.display='block';bb.querySelector('div').textContent=BE.t.n+(BE.prime||(BE.mirror&&inInst(BE.g.position))?' Prime':'');bb.querySelector('i').style.width=(BE.hp/BE.maxhp*100)+'%';bb.querySelector('i').style.background=BC;bb.querySelector('b').textContent=`${Math.ceil(BE.hp)} / ${BE.maxhp}${BE.enraged?' · ENRAGED':''}`;}else bb.style.display='none';
 {const we=$('#wev');if(wev&&wev.end>Date.now()&&started){const E=EVENTS[wev.k],h=`★ ${E.n} · ${Math.max(0,Math.ceil((wev.end-Date.now())/1000/60))} min${wev.goal?` · ${wev.prog}/${wev.goal}`:''}`;if(we.textContent!==h)we.textContent=h;we.style.display='block';}else we.style.display='none';}
 if(lastZone!==z&&started){lastZone=z;toast(`${ZONES[z].n} · ${ZONES[z].lv}`,'big');seenZones.add(z);}
}
let lastZone=0;const seenZones=new Set([0]);
const mmc=$('#mmc'),mx=mmc.getContext('2d');let bigMap=false;
function drawMinimap(){
 const W=mmc.width,cx=bigMap?0:player.pos.x,cz=bigMap?0:player.pos.z,sc=bigMap?W/(2*WR+20):W/150;
 const X=x=>(x-cx)*sc+W/2,Y=z=>(z-cz)*sc+W/2;
 mx.fillStyle='#f6f3ea';mx.fillRect(0,0,W,W);
 mx.strokeStyle='rgba(110,165,220,.35)';mx.lineWidth=1;const step=10*sc;for(let g=((-cx*sc+W/2)%step+step)%step;g<W;g+=step){mx.beginPath();mx.moveTo(g,0);mx.lineTo(g,W);mx.stroke();}for(let g=((-cz*sc+W/2)%step+step)%step;g<W;g+=step){mx.beginPath();mx.moveTo(0,g);mx.lineTo(W,g);mx.stroke();}
 const circ=(x,z,r,fill,stroke,lw=2)=>{mx.beginPath();mx.arc(X(x),Y(z),r,0,TAU);if(fill){mx.fillStyle=fill;mx.fill();}if(stroke){mx.strokeStyle=stroke;mx.lineWidth=lw;mx.stroke();}};
 circ(0,0,WR*sc,'rgba(201,166,110,.22)');circ(0,0,325*sc,'rgba(92,148,13,.16)');circ(0,0,255*sc,'rgba(77,171,247,.12)');circ(0,0,200*sc,'rgba(123,92,255,.12)');circ(0,0,150*sc,'rgba(255,157,176,.2)');circ(0,0,90*sc,'#f6f3ea');circ(0,0,26*sc,'rgba(255,216,107,.45)','#16161d');for(const r of [90,150,200,255,325])circ(0,0,r*sc,null,'rgba(22,22,29,.35)',1.5);circ(ARENA3.x,ARENA3.z,24*sc,'rgba(112,72,232,.3)','#5f3dc4');circ(ARENA4.x,ARENA4.z,24*sc,'rgba(224,49,49,.25)','#c92a2a');circ(0,0,WR*sc,null,'#2a1f4d',3);circ(ARENA.x,ARENA.z,24*sc,'rgba(42,31,77,.35)','#2a1f4d');circ(ARENA2.x,ARENA2.z,24*sc,'rgba(34,184,207,.3)','#0b7285');
 mx.strokeStyle='rgba(29,43,107,.55)';mx.lineWidth=Math.max(2,9*sc);mx.beginPath();for(let z=-182;z<=182;z+=6){const x=riverX(z);if(z===-182)mx.moveTo(X(x),Y(z));else mx.lineTo(X(x),Y(z));}mx.stroke();
 mx.strokeStyle='rgba(201,160,100,.55)';mx.lineWidth=Math.max(2,14*sc);mx.beginPath();for(let x=-170;x<=-92;x+=6){const z=20+6*Math.sin(x*.05);if(x===-170)mx.moveTo(X(x),Y(z));else mx.lineTo(X(x),Y(z));}mx.stroke();
 for(const c of chests){mx.fillStyle=c.open?'#bbb':TIERC[c.tier];const s=bigMap?5:7;mx.fillRect(X(c.pos.x)-s/2,Y(c.pos.z)-s/2,s,s);mx.strokeStyle='#16161d';mx.lineWidth=1.5;mx.strokeRect(X(c.pos.x)-s/2,Y(c.pos.z)-s/2,s,s);}
 for(const e of enemies){if(!e.alive)continue;const b=e.t.boss,r=b?(bigMap?7:10):e.type==='golden'?5:3.2;circ(e.g.position.x,e.g.position.z,r,e.type==='golden'?'#f5c542':e.type==='monolith'?'#5b3fa8':e.type==='tesseract'?'#1098ad':e.type==='elder'?'#7048e8':e.type==='dragon'?'#e03131':'#ff4d6d',e.type==='golden'||b?'#16161d':null,1.5);}
 for(const n of npcs)circ(n.pos.x,n.pos.z,4,'#ffd43b','#16161d',1.5);
 for(const o of others.values())if(!o.dead&&o.inGame)circ(o.st.g.position.x,o.st.g.position.z,4,'#4dabf7','#16161d',1.5);
 const px=X(player.pos.x),pz=Y(player.pos.z),fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw),k=bigMap?1.6:2.2;
 mx.beginPath();mx.moveTo(px+fx*7*k,pz+fz*7*k);mx.lineTo(px-fx*4*k+rx*4.5*k,pz-fz*4*k+rz*4.5*k);mx.lineTo(px-fx*2*k,pz-fz*2*k);mx.lineTo(px-fx*4*k-rx*4.5*k,pz-fz*4*k-rz*4.5*k);mx.closePath();mx.fillStyle='#ff4d6d';mx.fill();mx.strokeStyle='#16161d';mx.lineWidth=2;mx.stroke();
 mx.fillStyle='#16161d';mx.font='bold 20px Nunito,sans-serif';mx.fillText('N',W/2-7,22);
}
let pauseVis=false;
function showPause(){if(panelOpen||!started)return;pauseVis=true;$('#pause').style.display='grid';}
function hidePause(){pauseVis=false;$('#pause').style.display='none';}

/* ================= INPUT ================= */
const keys={};
const isTouch=IS_TOUCH;
let locked=false,lockSupported=!isTouch&&!!canvas.requestPointerLock;
/* Shift-lock: the mouse is always captured while you play. Browsers only allow capturing it
   right after a click or key press, so if closing a menu can't re-capture it (e.g. you closed
   it with Esc), the very next click or key press does. */
let wantLock=false,userUnlock=false;
function requestLock(){if(!lockSupported||isTouch)return;try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{wantLock=true;lockHint(true);});}catch(e){wantLock=true;lockHint(true);}}
function lockHint(v){const h=$('#lockhint');if(h)h.style.display=v&&started&&!panelOpen&&!chatting&&!pauseVis&&!locked?'block':'none';}
function relock(){if(!started||panelOpen||chatting||pauseVis||locked||!lockSupported||isTouch)return;wantLock=true;requestLock();setTimeout(()=>{if(!locked&&wantLock)lockHint(true);},300);}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked){wantLock=false;hidePause();lockHint(false);}
 else if(started&&!panelOpen&&lockSupported&&!chatting&&!wantLock)showPause();});
document.addEventListener('pointerlockerror',()=>{wantLock=true;lockHint(true);});
addEventListener('mousedown',e=>{if(wantLock&&!locked&&started&&!panelOpen&&!chatting&&!pauseVis&&!e.target.closest('button,input,select,a,#panel,#hotbar'))requestLock();},true);
function look(dx,dy){const s=.0024*S.sens;player.yaw-=dx*s;player.pitch=clamp(player.pitch-dy*s*(S.invert?-1:1),-1.15,.85);}
let drag=null;
canvas.addEventListener('mousedown',e=>{if(!started||panelOpen||isTouch)return;if(e.button===0)mouseDown=true;if(!locked&&lockSupported)requestLock();drag={x:e.clientX,y:e.clientY};});
addEventListener('mouseup',e=>{if(e.button===0){mouseDown=false;trigHeld=false;}drag=null;});
addEventListener('mousemove',e=>{if(!started||panelOpen)return;if(locked)look(e.movementX,e.movementY);else if(drag){look(e.clientX-drag.x,e.clientY-drag.y);drag={x:e.clientX,y:e.clientY};}});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(started&&!panelOpen)cycleWeapon(e.deltaY>0?1:-1);},{passive:true});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;});
const TABKEY={p:'pets',i:'inv',b:'bag',y:'style',c:'stats',k:'arts',j:'quests',g:'goals',v:'shop',o:'settings',n:'clan',t:'trade',l:'ranks'};let shiftT=0;
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT')return;if(!started)return;
 const k=e.key.toLowerCase();
 if(k==='enter'&&!panelOpen&&!pauseVis){e.preventDefault();openChat();return;}
 if(k==='tab'){e.preventDefault();togglePanel('inv');return;}
 if(TABKEY[k]&&!e.ctrlKey&&!e.metaKey){togglePanel(TABKEY[k]);return;}
 if(k==='escape'){if(panelOpen)closePanel();else if(pauseVis){hidePause();relock();}else if(!locked&&!wantLock)openPanel('settings');return;}
 if(panelOpen||pauseVis)return;
 if(!locked&&wantLock&&k!=='escape')requestLock();
 if(k===' '){e.preventDefault();jumpReq=true;}
 keys[k]=true;
 if(k>='1'&&k<='4')setWeapon(+k-1);if(k==='r')startReload();if(k==='e')interact();if(k==='q')quickPotion();if(k==='m')bigMap=!bigMap;if(k==='f')useSpecial();if(k==='u'&&!e.repeat)setPvp(!pvpOn);if(k==='x'&&!e.repeat)toggleRide();
 if(k==='shift'&&!e.repeat)shiftT=performance.now();
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==='shift'&&started&&!panelOpen&&performance.now()-shiftT<210)tryDodge();});
const chatIn=$('#chatin');let chatting=false;
function openChat(){chatting=true;for(const k in keys)keys[k]=false;mouseDown=false;chatIn.style.display='block';chatIn.value='';if(document.pointerLockElement)document.exitPointerLock();setTimeout(()=>chatIn.focus(),0);}
function closeChat(send){if(send)sendChat(chatIn.value);chatting=false;chatIn.blur();chatIn.style.display='none';relock();}
chatIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')closeChat(true);else if(e.key==='Escape')closeChat(false);});
$('#resume').addEventListener('click',()=>{hidePause();wantLock=true;requestLock();});
$('#pmenu').addEventListener('click',()=>openPanel('settings'));
// touch
if(isTouch){
 document.body.classList.add('touch');$('#touch').style.display='block';
 const jz=$('#joy'),kn=$('#knob');let jid=null,jc=null;const lt={};
 jz.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];jid=t.identifier;const r=jz.getBoundingClientRect();jc={x:r.left+r.width/2,y:r.top+r.height/2};},{passive:false});
 const jm=e=>{for(const t of e.changedTouches)if(t.identifier===jid){let dx=t.clientX-jc.x,dy=t.clientY-jc.y;const d=Math.hypot(dx,dy);if(d>50){dx*=50/d;dy*=50/d;}joy.x=dx/50;joy.y=-dy/50;kn.style.transform=`translate(${dx}px,${dy}px)`;}};
 const je=e=>{for(const t of e.changedTouches)if(t.identifier===jid){jid=null;joy.x=joy.y=0;kn.style.transform='';}};
 jz.addEventListener('touchmove',e=>{e.preventDefault();jm(e);},{passive:false});jz.addEventListener('touchend',je);jz.addEventListener('touchcancel',je);
 const lp=$('#lookpad');
 lp.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches)lt[t.identifier]={x:t.clientX,y:t.clientY};},{passive:false});
 lp.addEventListener('touchmove',e=>{e.preventDefault();if(panelOpen)return;for(const t of e.changedTouches){const l=lt[t.identifier];if(l){look((t.clientX-l.x)*1.5,(t.clientY-l.y)*1.5);l.x=t.clientX;l.y=t.clientY;}}},{passive:false});
 const le=e=>{for(const t of e.changedTouches)delete lt[t.identifier];};lp.addEventListener('touchend',le);lp.addEventListener('touchcancel',le);
 const tb=(id,down,up)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(started&&!panelOpen)down();},{passive:false});if(up){b.addEventListener('touchend',e=>{e.preventDefault();up();});b.addEventListener('touchcancel',up);}};
 tb('#t-pvp',()=>setPvp(!pvpOn));tb('#t-ride',()=>toggleRide());
 tb('#t-fire',()=>{mouseDown=true;},()=>{mouseDown=false;trigHeld=false;});tb('#t-jump',()=>{jumpReq=true;touchJumpHeld=true;},()=>{touchJumpHeld=false;});tb('#t-rel',startReload);tb('#t-use',interact);tb('#t-swap',()=>cycleWeapon(1));tb('#t-pot',quickPotion);tb('#t-bag',()=>openPanel('inv'));tb('#t-chat',openChat);tb('#t-dodge',tryDodge);tb('#t-skill',useSpecial);
}
let nearI=null;
function findInteract(){nearI=null;let bd=99;const p=player.pos;for(const c of chests){if(c.open)continue;const d=Math.hypot(c.pos.x-p.x,c.pos.z-p.z);if(d<3.4&&d<bd){bd=d;nearI={kind:'chest',c};}}for(const n of npcs){const d=Math.hypot(n.pos.x-p.x,n.pos.z-p.z);if(d<4.5&&d<bd){bd=d;nearI={kind:n.kind};}}
 const pr=$('#prompt');if(nearI&&!panelOpen&&!dead&&started){const key=isTouch?'USE':'[E]';pr.textContent=nearI.kind==='chest'?`${key} Open ${TIERN[nearI.c.tier]} Chest`:nearI.kind==='shop'?`${key} Trade with Quartermaster Nib`:nearI.kind==='gate'?`${key} Dungeons & the Ink Pit`:`${key} Talk to Captain Ink`;pr.style.display='block';}else pr.style.display='none';}
function interact(){if(!nearI||dead)return;if(nearI.kind==='chest')openChest(nearI.c);else if(nearI.kind==='shop'){openPanel('shop');say('nib',pick(NIB_HI),2);}else if(nearI.kind==='gate'){openPanel('dungeon');say('gate',VL.gate_hi,2);}else{openPanel('quests');say('captain',curQuest().i,2);}}


/* ---- phones: scale controls and HUD to the screen, ask for landscape ---- */
let rotateOk=false;
function rideBtn(){const b=$('#t-ride');if(b)b.classList.toggle('on',riding);}
function fitTouch(){
 if(!isTouch)return;const w=innerWidth,h=innerHeight;
 document.documentElement.style.setProperty('--ts',Math.max(.62,Math.min(1.12,Math.min(h/440,w/880))).toFixed(3));
 document.documentElement.style.setProperty('--hs',Math.max(.6,Math.min(1,Math.min(h/620,w/1000))).toFixed(3));
 const tp=$('#t-pvp');if(tp)tp.classList.toggle('on',typeof pvpOn!=='undefined'&&pvpOn);rideBtn();
 $('#rotate').style.display=(!rotateOk&&h>w*1.1)?'flex':'none';
}
if(isTouch){addEventListener('resize',fitTouch);addEventListener('orientationchange',()=>setTimeout(fitTouch,250));fitTouch();setInterval(fitTouch,1000);}
$('#rotok').addEventListener('click',()=>{rotateOk=true;$('#rotate').style.display='none';});
function goFullscreen(){if(!isTouch)return;try{const el=document.documentElement;const p=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):null;
 if(p&&p.then)p.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}catch(e){}}

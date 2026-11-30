'use strict';
/* Inkbound: War of the Cubes — data */
if(!window.THREE){document.querySelector('#start .card').insertAdjacentHTML('beforeend','<p class="banner">The 3D engine could not load. Check your connection and reload the page.</p>');throw new Error('THREE missing');}
const V3=THREE.Vector3, TAU=Math.PI*2;
const $=s=>document.querySelector(s);
const IS_TOUCH=(()=>{try{return matchMedia('(pointer: coarse)').matches||(('ontouchstart' in window)&&navigator.maxTouchPoints>0);}catch(e){return false;}})();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rand=(a,b)=>a+Math.random()*(b-a), randi=(a,b)=>Math.floor(rand(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), pick=a=>a[Math.floor(Math.random()*a.length)];
const lerpAngle=(a,b,t)=>{const d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t;};
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

const VL={
 mono_dare:"Little lines. You dare draw yourselves against the Monolith?",mono_rise:"Rise, my little corners!",mono_six:"Six sides. Zero mercy!",mono_imp:"Impossible... a mere... doodle...",mono_erased:"Erased. As all lines must be.",
 cap_welcome:"Welcome to Margin Camp, recruit! The Cubes have invaded our Notebook. Grab your Pencil Pistol and show them what a stickman can do!",cap_back:"Welcome back, soldier. The Cubes haven't stopped stacking.",
 cap_q0:"Cubelets are bouncing all over Doodle Meadows. Go flatten eight of them!",cap_q1:"See those golden beams? Treasure chests! Crack two open.",cap_q2:"A pencil only goes so far. Visit Quartermaster Nib and buy a real weapon.",cap_q3:"Blockers fire from range. Keep moving, and take down ten!",cap_q4:"The Eraser Flats are tougher. Reach level six before you push in.",cap_q5:"Bricks slam hard. Watch them rise, then dodge! Take out five.",cap_q6:"Fill all three artifact slots. Every edge counts!",cap_q7:"Splitters break into Cubelets. Finish the pieces too! Twelve of them.",cap_q8:"This is it. The Monolith waits in the Citadel to the north. Bring it down!",
 cap_bounty:"More cubes keep stacking up. Sweep twenty of them for a bounty.",cap_win1:"Clean lines, soldier! Here's your pay.",cap_win2:"Outstanding work! The Notebook thanks you.",cap_win3:"Ha! That'll teach those blocks.",cap_victory:"You did it! The Monolith has fallen! Tonight, we celebrate!",
 nib_hi1:"Ink Coins only, friend! What'll it be?",nib_hi2:"Fresh stock, sharpened this morning!",nib_hi3:"Buying shards, selling firepower!",nib_buy1:"Pleasure doing business!",nib_buy2:"Heh. Point the pointy end at the cubes.",nib_buy3:"Spend it like you drew it!",nib_short:"Ooh... that's a few coins short, friend.",
 hero_kill1:"Cube down!",hero_kill2:"Ha! Flattened!",hero_kill3:"Squared away!",hero_lvl:"I feel sharper already!",hero_chest:"Ooh, an artifact!",hero_pet:"Aww, good buddy!",
 hero_reload1:"Reloading!",hero_reload2:"Cover me, I'm reloading!",hero_low1:"Ugh... I'm running low on ink!",hero_low2:"Need a potion, fast!",hero_respawn:"Okay... back to the drawing board.",hero_potion:"Ahh... fresh ink.",
 mg_lvl:"Level up! Your lines grow bolder.",mg_leg:"Legendary artifact discovered!",mg_gold:"A Golden Cube has appeared!",mg_goldx:"The Golden Cube has been shattered!",mg_risen:"The Monolith has risen again in the Cube Citadel.",mg_fallen:"The Monolith has fallen!",mg_z1:"Now entering... Doodle Meadows.",mg_z2:"Now entering... Eraser Flats.",mg_z3:"Now entering... The Cube Citadel."
};
Object.assign(VL,{
 cap_starter:"Good work! Take this little buddy along. Pets fight right beside you!",
 cap_q9:"Beyond the Citadel lies the Folded Expanse. Toughen up to level sixteen first.",
 cap_q10:"Something ancient is unfolding down south. The Tesseract. End it, soldier!",
 cap_victory2:"Two titans down! You're a legend of the Notebook!",
 tess_dare:"You see only three sides of me. I am so much more.",tess_blink:"Unfold!",tess_rage:"Four dimensions... of FURY!",tess_die:"Folded... flat... forever...",
 mg_tfallen:"The Tesseract has fallen!",mg_trisen:"The Tesseract has unfolded in the Folded Expanse.",mg_z4:"Now entering... The Folded Expanse.",
 mg_daily:"Daily challenge complete!",mg_ach:"Achievement unlocked!",hero_special:"Take THIS!",
 elder_dare:"A scribble, in my halls of stone? Then learn the old geometry.",elder_blink:"You cannot pin down what has no edges.",elder_rage:"Enough! Let the sky itself fall on you!",elder_die:"My pages... turn... to dust...",
 dragon_dare:"Tiny inkling. You will make a fine cinder.",dragon_rage:"BURN, little lines! BURN!",dragon_die:"The last flame of the ancient blocks... fades...",
 mecha_dare:"Intruder detected. Initiating cleanup protocol.",mecha_rage:"Warning. Core temperature critical. Overdrive engaged.",mecha_die:"System... failure... rebooting... never.",
 cap_q11:"Hexwood Hollow is crawling with witches! Reach level twenty-three before you go in, recruit.",cap_q12:"Those witches throw nasty potions. Break the coven! Defeat fifteen of them.",cap_q13:"Brooms in the sky! Ground twelve of those riders.",
 cap_q14:"East, in the Ancient Ruins, an old wizard guards a library of stone. Defeat him!",cap_q15:"West of the Ruins sleeps the Ancient Dragon. Wake it... and win.",
 cap_q16:"Past the Ruins, the cubes have gone futuristic. Reach level forty-one for the Neon Grid.",cap_q17:"Robots! Rust twenty Robo Cubes for me.",cap_q18:"Those laser drones are a menace. Shoot down fifteen of them!",cap_q19:"The Mecha Cube runs the Neon Grid, far north. Shut it down for good, recruit!",
 mg_event:"A world event has begun!",mg_eventok:"World event complete! Rewards for everyone!",mg_dun:"Dungeon cleared! Claim your reward.",gate_hi:"Brave enough for a dungeon? Bring friends."
});
const VKEY={};for(const k in VL)VKEY[VL[k]]=k;
const WEAPONS={
 pencil:{kb:.8,name:'Pencil Pistol',short:'Pistol',dmg:15,rate:3.2,mag:12,reload:1.1,spread:.012,pellets:1,range:90,auto:false,price:0,lvl:1,kick:.012,col:'#f5c542',len:.55,snd:[.08,1800,520],tr:'#16161d',r:'common'},
 smg:{kb:.35,name:'Scribble SMG',short:'SMG',dmg:9,rate:11,mag:36,reload:1.6,spread:.03,pellets:1,range:70,auto:true,price:260,lvl:3,kick:.005,col:'#4dabf7',len:.75,snd:[.05,2400,700],tr:'#1c7ed6',r:'common'},
 shotgun:{kb:1.1,name:'Splatter Shotgun',short:'Shotgun',dmg:10,rate:1.25,mag:6,reload:2,spread:.075,pellets:8,range:34,auto:false,price:480,lvl:5,kick:.05,col:'#ff6b6b',len:.85,snd:[.2,700,180],tr:'#e03131',r:'rare'},
 rifle:{kb:4,name:'Ruler Rifle',short:'Rifle',dmg:62,rate:1.15,mag:5,reload:2.1,spread:.002,pellets:1,range:170,auto:false,price:850,lvl:8,kick:.04,col:'#ffd43b',len:1.25,snd:[.18,1100,260],tr:'#f08c00',r:'rare'},
 launcher:{kb:0,name:'Inkpot Launcher',short:'Launcher',dmg:85,rate:.8,mag:3,reload:2.6,spread:.004,pellets:1,range:120,auto:false,price:1600,lvl:12,kick:.06,col:'#7b5cff',len:1,snd:[.3,400,120],tr:'#7b5cff',r:'epic',proj:true,splash:6.5},
 blade:{kb:2.2,name:'Ink Blade',short:'Blade',dmg:78,rate:2.3,mag:40,reload:.6,spread:0,pellets:1,range:4.6,auto:true,price:2400,lvl:14,kick:0,col:'#343a40',len:1.3,snd:[.12,900,300],tr:'#16161d',r:'epic',melee:true},
 staff:{kb:.6,name:'Ink Staff',short:'Staff',dmg:40,rate:2.4,mag:18,reload:1.6,spread:.006,pellets:1,range:100,auto:true,price:2600,lvl:16,kick:.008,col:'#9775fa',len:1.4,snd:[.14,1500,640],tr:'#9775fa',r:'epic',proj:true,splash:3.4},
 bow:{kb:3,name:'Ruler Bow',short:'Bow',dmg:118,rate:1,mag:6,reload:1.5,spread:.002,pellets:1,range:160,auto:false,price:3400,lvl:20,kick:.03,col:'#f08c00',len:1.1,snd:[.1,700,240],tr:'#f08c00',r:'epic',pierce:true},
 plasma:{kb:.7,name:'Plasma Rifle',short:'Plasma',dmg:52,rate:7,mag:40,reload:1.8,spread:.014,pellets:1,range:110,auto:true,price:9000,lvl:41,kick:.008,col:'#22b8cf',len:1.05,snd:[.07,2600,900],tr:'#15aabf',r:'legendary'},
 laser:{kb:.2,name:'Laser Beam',short:'Laser',dmg:26,rate:14,mag:80,reload:2.2,spread:.001,pellets:1,range:90,auto:true,price:12000,lvl:44,kick:.002,col:'#f783ac',len:1,snd:[.04,3200,1400],tr:'#f06595',r:'legendary',pierce:true},
 railgun:{kb:6,name:'Railgun',short:'Railgun',dmg:560,rate:.55,mag:3,reload:2.6,spread:.001,pellets:1,range:220,auto:false,price:16000,lvl:47,kick:.07,col:'#4263eb',len:1.5,snd:[.3,500,160],tr:'#4c6ef5',r:'legendary',pierce:true}
};
const SHARP={pencil:1,smg:1.3,shotgun:1.6,rifle:2,launcher:2.6,blade:2.4,staff:2.6,bow:2.8,plasma:4,laser:4.5,railgun:5};
const RAR={common:{c:'#6b6b6b',n:'Common',sell:40},rare:{c:'#3fa9ff',n:'Rare',sell:120},epic:{c:'#a764ff',n:'Epic',sell:350},legendary:{c:'#ffb020',n:'Legendary',sell:900}};
const ARTS=[
 {k:'a_nib',n:'Sharpened Nib',r:'common',fx:{dmg:.08},d:'Still smells of fresh graphite.'},
 {k:'a_band',n:'Rubber Band',r:'common',fx:{rate:.1},d:'Snap, snap, snap.'},
 {k:'a_clip',n:'Paperclip Charm',r:'common',fx:{hp:25},d:'Holds you together.'},
 {k:'a_shoe',n:'Sticky Note Sneakers',r:'common',fx:{speed:.08},d:'Peel and go.'},
 {k:'a_ruler',n:'Ruler of Precision',r:'rare',fx:{crit:.07},d:'Measure twice, shoot once.'},
 {k:'a_well',n:'Bottomless Inkwell',r:'rare',fx:{regen:2},d:'It never runs dry.'},
 {k:'a_card',n:'Cardboard Aegis',r:'rare',fx:{armor:10},d:'Corrugated for your protection.'},
 {k:'a_crane',n:'Origami Crane',r:'rare',fx:{xp:.25,jump:.2},d:'Folded a thousand times.'},
 {k:'a_staple',n:'Golden Staple',r:'epic',fx:{coin:.35,crit:.05},d:'Binds fortune to you.'},
 {k:'a_eraser',n:'Vampire Eraser',r:'epic',fx:{life:.05},d:'It takes a little back.'},
 {k:'a_clock',n:'Doodle Stopwatch',r:'epic',fx:{reload:.4,rate:.08},d:'Ticks faster than cubes think.'},
 {k:'a_heart',n:'Graphite Heart',r:'legendary',fx:{dmg:.2,hp:60},d:'The core of the very first stickman.'},
 {k:'a_quill',n:'Quill of the First Line',r:'legendary',fx:{crit:.12,speed:.12,rate:.12},d:'Every story starts with one stroke.'}
];
const FXL={hp:['max HP',0],dmg:['damage',1],rate:['fire rate',1],speed:['move speed',1],crit:['crit chance',1],regen:['HP/s regen',0],armor:['armor',0],xp:['XP gain',1],coin:['Ink Coins',1],life:['lifesteal',1],jump:['jump height',1],reload:['reload speed',1]};
const fxText=fx=>Object.entries(fx).map(([k,v])=>'+'+(FXL[k][1]?Math.round(v*100)+'%':v)+' '+FXL[k][0]).join(', ');
const ITEMS={};
for(const k in WEAPONS){const w=WEAPONS[k];ITEMS[k]={kind:'weapon',name:w.name,short:w.short,price:w.price,lvl:w.lvl,color:w.col,r:w.r};}
Object.assign(ITEMS,{
 potion_s:{kind:'potion',name:'Small Ink Potion',short:'Small Potion',heal:50,price:25,stack:true,color:'#4dabf7',r:'common',lvl:1},
 potion_l:{kind:'potion',name:'Large Ink Potion',short:'Large Potion',heal:160,price:80,stack:true,color:'#7b5cff',r:'rare',lvl:4},
 tonic:{kind:'tonic',name:'Stat Tonic',short:'Stat Tonic',price:900,stack:true,color:'#ffb020',r:'epic',lvl:5,desc:'Drink for +1 stat point.'},
 vest_card:{kind:'armor',name:'Cardboard Vest',short:'Card Vest',armor:6,price:150,lvl:1,color:'#c98b4e',r:'common'},
 vest_note:{kind:'armor',name:'Notebook Plate',short:'Note Plate',armor:14,price:600,lvl:6,color:'#4dabf7',r:'rare'},
 vest_lam:{kind:'armor',name:'Laminated Mail',short:'Lami Mail',armor:26,price:1400,lvl:11,color:'#a764ff',r:'epic'},
 shard:{kind:'mat',name:'Cube Shard',short:'Shard',sell:6,stack:true,color:'#ff4d6d',r:'common',desc:'A chipped corner. Merchants buy these.'},
 core:{kind:'mat',name:'Prism Core',short:'Prism Core',sell:45,stack:true,color:'#7b5cff',r:'rare',desc:'Still humming. Sells well.'},
 gold_bit:{kind:'mat',name:'Golden Fragment',short:'Gold Bit',sell:150,stack:true,color:'#f5c542',r:'epic',desc:'From a Golden Cube. Very valuable.'},
 sigil:{kind:'mat',name:'Dungeon Sigil',short:'Sigil',sell:200,stack:true,color:'#e64980',r:'epic',desc:'Earned by clearing dungeons and world events. Used for crafting.'},
 circuit:{kind:'mat',name:'Neon Circuit',short:'Circuit',sell:90,stack:true,color:'#22b8cf',r:'rare',desc:'Salvaged from the robots of the Neon Grid.'},
 potion_mega:{kind:'potion',name:'Mega Ink Potion',short:'Mega Potion',heal:450,stack:true,color:'#e64980',r:'epic',lvl:20,desc:'Restores 450 HP.'},
 brew_fire:{kind:'brew',name:'Fireproof Brew',short:'Fireproof',fx:'fireproof',dur:90,stack:true,color:'#fd7e14',r:'rare',lvl:1,desc:'Immune to burning for 90 seconds.'},
 brew_ward:{kind:'brew',name:'Hex Breaker',short:'Hex Breaker',fx:'ward',dur:30,stack:true,color:'#9c36b5',r:'epic',lvl:1,desc:'Clears poison, slowness and heal block, and wards them off for 30 seconds.'},
 treat:{kind:'treat',name:'Pet Treat',short:'Pet Treat',stack:true,color:'#ffa94d',r:'common',lvl:1,desc:'Your summoned pet gains 250 pet XP.'}
});
for(const a of ARTS) ITEMS[a.k]={kind:'artifact',name:a.n,short:a.n,r:a.r,fx:a.fx,color:RAR[a.r].c,desc:a.d};
const PETS={
 pup:{n:'Doodle Pup',r:'common',col:'#ffc078',fx:{speed:.1,xp:.1},d:'Buff: +10% move speed and +10% XP.',price:280,lvl:1},
 turtle:{n:'Paperclip Turtle',r:'common',col:'#8ce99a',fx:{armor:12,hp:30},d:'Buff: +12 armor and +30 max HP.',price:320,lvl:2},
 fox:{n:'Origami Fox',r:'rare',col:'#ff922b',fx:{crit:.08,coin:.2},d:'Buff: +8% crit chance and +20% Ink Coins.',price:650,lvl:4},
 bunny:{n:'Eraser Bunny',r:'rare',col:'#f7a6b8',ab:'heal',d:'Ability: heals you 8% of your max HP every 12s while you fight.',price:700,lvl:4},
 firefly:{n:'Highlighter Firefly',r:'epic',col:'#c0eb75',ab:'laser',fly:true,d:'Ability: zaps the nearest cube every 1.2s.',price:1150,lvl:7},
 owl:{n:'Sticky Note Owl',r:'epic',col:'#ffe066',ab:'mark',fly:true,d:'Ability: marks the cube you aim at. Marked cubes take +30% damage.',price:1250,lvl:8},
 dragon:{n:'Staple Dragon',r:'legendary',col:'#9775fa',ab:'breath',fly:true,d:'Ability: breathes ink fire every 6s, scorching every cube within 9m.',price:2300,lvl:12}
};
ITEMS.egg={kind:'egg',name:'Mystery Pet Egg',short:'Pet Egg',price:350,lvl:1,stack:true,color:'#f1f3f5',r:'rare',desc:'Use it from your bag to hatch a random pet. Duplicates refund 200 Ink Coins.'};
for(const k in PETS){const d=PETS[k];ITEMS['pet_'+k]={kind:'pet',pet:k,name:d.n,short:d.n,price:d.price,lvl:d.lvl,color:d.col,r:d.r,desc:d.d};}
const SHOP={Pets:['egg','pet_pup','pet_turtle','pet_fox','pet_bunny','pet_firefly','pet_owl','pet_dragon'],Weapons:['smg','shotgun','rifle','launcher','blade','staff','bow','plasma','laser','railgun'],Armor:['vest_card','vest_note','vest_lam'],Supplies:['potion_s','potion_l','tonic']};

/* weapon specials (F) */
const SPECIALS={
 pencil:{n:'Ink Burst',d:'Fires 5 guaranteed critical shots in a blink.',cd:8},
 smg:{n:'Scribble Storm',d:'3 seconds of double fire rate that uses no ammo.',cd:15},
 shotgun:{n:'Ink Blast',d:'A huge cone blast that hurls cubes backwards.',cd:9},
 rifle:{n:'Piercing Line',d:'A charged beam that passes through every cube in its path.',cd:10},
 launcher:{n:'Ink Barrage',d:'Four inkpots at once, fanned out.',cd:14},
 blade:{n:'Whirlwind',d:'Spin and slash every cube around you, briefly untouchable.',cd:9},
 staff:{n:'Arcane Nova',d:'A burst of ink magic that blasts every cube near you.',cd:11},
 bow:{n:'Volley',d:'Seven piercing arrows in a wide fan.',cd:10},
 plasma:{n:'Plasma Grenade',d:'Launches a huge plasma blast.',cd:12},
 laser:{n:'Overdrive',d:'3 seconds of double damage that uses no ammo.',cd:15},
 railgun:{n:'Hyper Rail',d:'A rail shot that pierces everything for 4x damage.',cd:12}
};

const ET={
 cubelet:{n:'Cubelet',s:1.1,hp:32,sp:7.5,dmg:8,xp:12,coin:[2,5],col:'#ff4d6d',ai:'melee',rng:1.6,cd:.9},
 blocker:{n:'Blocker',s:1.7,hp:70,sp:4.2,dmg:9,xp:24,coin:[4,8],col:'#7b5cff',ai:'ranged',rng:20,cd:1.7},
 splitter:{n:'Splitter',s:2.1,hp:95,sp:5,dmg:12,xp:34,coin:[5,10],col:'#21c7b5',ai:'melee',rng:2.2,cd:1.1},
 brick:{n:'Brick',s:3.1,hp:280,sp:2.8,dmg:24,xp:70,coin:[10,18],col:'#ff9f1c',ai:'slam',rng:4.2,cd:2.4},
 warden:{n:'Warden',s:2,hp:150,sp:3.6,dmg:7,xp:45,coin:[8,14],col:'#4dabf7',ai:'support',rng:16,cd:1.8},
 lancer:{n:'Lancer',s:1.5,hp:85,sp:4.6,dmg:30,xp:42,coin:[7,12],col:'#e64980',ai:'sniper',rng:30,cd:4},
 tiler:{n:'Tiler',s:2.4,hp:150,sp:4,dmg:14,xp:50,coin:[8,15],col:'#fab005',ai:'melee',rng:2.4,cd:1.2},
 tile:{n:'Tile',s:1.1,hp:28,sp:9.5,dmg:8,xp:6,coin:[1,2],col:'#ffd43b',ai:'melee',rng:1.4,cd:.8,flat:true},
 golden:{n:'Golden Cube',s:1.4,hp:180,sp:10,dmg:0,xp:160,coin:[120,200],col:'#f5c542',ai:'flee',rng:0,cd:9},
 monolith:{n:'The Monolith',s:8,hp:5200,sp:0,dmg:22,xp:1800,coin:[500,700],col:'#2a1f4d',ai:'boss',rng:45,cd:2,boss:true},
 tesseract:{n:'The Tesseract',s:7,hp:9000,sp:0,dmg:30,xp:3600,coin:[900,1200],col:'#22b8cf',ai:'boss2',rng:45,cd:2,boss:true},
 // flying monsters of the higher areas
 crane:{n:'Paper Crane',s:1.3,hp:60,sp:6.5,dmg:11,xp:32,coin:[5,9],col:'#74c0fc',ai:'swoop',rng:2.4,cd:3.2,fly:6},
 kite:{n:'Sky Kite',s:1.6,hp:120,sp:5,dmg:13,xp:55,coin:[8,14],col:'#ff922b',ai:'ranged',rng:24,cd:1.7,fly:9},
 stormfold:{n:'Stormfold',s:2.2,hp:260,sp:7.5,dmg:22,xp:100,coin:[14,24],col:'#5f3dc4',ai:'swoop',rng:3,cd:2.6,fly:11},
 // Hexwood Hollow: witches and their brooms throw potions
 witch:{n:'Witch Block',s:1.8,hp:240,sp:4.4,dmg:20,xp:120,coin:[16,26],col:'#5c940d',ai:'witch',rng:22,cd:2.3,deco:'witch'},
 broom:{n:'Broom Rider',s:1.4,hp:170,sp:7,dmg:18,xp:115,coin:[15,25],col:'#862e9c',ai:'broom',rng:20,cd:2.6,fly:8,deco:'broom'},
 cauldron:{n:'Cauldron Cube',s:2.8,hp:520,sp:2.6,dmg:30,xp:150,coin:[18,30],col:'#2b8a3e',ai:'slam',rng:4.6,cd:2.8,deco:'cauldron',slamFx:'poison'},
 // The Ancient Ruins
 golem:{n:'Ancient Golem',s:3.4,hp:900,sp:2.8,dmg:44,xp:230,coin:[26,40],col:'#a68a64',ai:'slam',rng:5,cd:2.6,deco:'golem'},
 runeguard:{n:'Rune Guardian',s:1.9,hp:380,sp:4.2,dmg:52,xp:200,coin:[22,36],col:'#1971c2',ai:'sniper',rng:34,cd:3.6,deco:'rune'},
 sage:{n:'Rune Sage',s:2,hp:420,sp:3.8,dmg:18,xp:190,coin:[22,34],col:'#e8c547',ai:'support',rng:16,cd:1.6,deco:'rune'},
 drake:{n:'Drake Block',s:1.9,hp:340,sp:6.5,dmg:26,xp:210,coin:[24,38],col:'#e8590c',ai:'drake',rng:24,cd:2,fly:8,deco:'drake',burn:1},
 elder:{n:'The Elder Wizard',s:4.2,hp:30000,sp:0,dmg:48,xp:9000,coin:[2200,2800],col:'#5f3dc4',ai:'elder',rng:45,cd:2,boss:true,deco:'wizard',face:true},
 dragon:{n:'The Ancient Dragon',s:5.2,hp:42000,sp:0,dmg:58,xp:14000,coin:[3200,4000],col:'#c92a2a',ai:'dragon',rng:50,cd:2,boss:true,fly:9,deco:'dragon',face:true,burn:1},
 // The Neon Grid (future)
 robo:{n:'Robo Cube',s:1.7,hp:950,sp:8,dmg:62,xp:330,coin:[34,50],col:'#adb5bd',ai:'melee',rng:2,cd:1,deco:'robot'},
 drone:{n:'Laser Drone',s:1.3,hp:620,sp:6.5,dmg:78,xp:320,coin:[32,48],col:'#22b8cf',ai:'sniper',rng:34,cd:3.4,fly:7,deco:'drone'},
 turret:{n:'Sentry Turret',s:2,hp:1250,sp:0,dmg:30,xp:300,coin:[30,46],col:'#495057',ai:'turret',rng:30,cd:.45,deco:'turret'},
 glitch:{n:'Glitch Cube',s:1.6,hp:820,sp:6,dmg:58,xp:340,coin:[34,52],col:'#f06595',ai:'glitch',rng:2.2,cd:1.1,deco:'glitch'},
 mecha:{n:'The Mecha Cube',s:6,hp:60000,sp:0,dmg:76,xp:22000,coin:[5000,6500],col:'#868e96',ai:'mecha',rng:50,cd:2,boss:true,deco:'mecha',face:true}
};
const ETK=Object.keys(ET);
const WR=470, ARENA=new V3(0,0,-185), ARENA2=new V3(0,0,226), ARENA3=new V3(358,0,0), ARENA4=new V3(-358,0,0), ARENA5=new V3(0,0,-433);
const ARENAS=[ARENA,ARENA2,ARENA3,ARENA4,ARENA5];
/* dungeons and the PvP arena live in their own space, far east of the world (x > 700) */
const INST_X=700,DSLOT=k=>new V3(1000+k*260,0,0),PIT=new V3(900,0,-400);
const inInst=p=>p.x>INST_X;
const nearArena=(x,z,r)=>ARENAS.some(A=>Math.hypot(x-A.x,z-A.z)<r);
const ZONES=[
 {n:'Margin Camp',lv:'Safe zone',safe:true},
 {n:'Doodle Meadows',lv:'Lv 1–4',types:['cubelet','cubelet','blocker'],cap:16,r:[26,90]},
 {n:'Eraser Flats',lv:'Lv 5–10',types:['cubelet','blocker','splitter','brick','warden','lancer','crane'],cap:15,r:[90,150]},
 {n:'The Cube Citadel',lv:'Lv 11–15',types:['blocker','splitter','brick','lancer','warden','tiler','crane','kite'],cap:14,r:[150,200]},
 {n:'The Folded Expanse',lv:'Lv 16–22',types:['tiler','lancer','warden','brick','splitter','kite','stormfold','stormfold'],cap:14,r:[200,255]},
 {n:'Hexwood Hollow',lv:'Lv 23–30',types:['witch','witch','broom','broom','cauldron','stormfold'],cap:14,r:[255,325]},
 {n:'The Ancient Ruins',lv:'Lv 31–40',types:['golem','runeguard','sage','drake','drake','witch'],cap:13,r:[325,395]},
 {n:'The Neon Grid',lv:'Lv 41–50',types:['robo','robo','drone','drone','turret','glitch'],cap:13,r:[395,WR-6]},
 {n:'Dungeon',lv:'Instance',inst:true}
];
const zoneAt=(x,z)=>{if(x>INST_X)return 8;const r=Math.hypot(x,z);return r<26?0:r<90?1:r<150?2:r<200?3:r<255?4:r<325?5:r<395?6:7;};
const lvlAt=r=>r<90?clamp(1+Math.floor((r-26)/64*4),1,4):r<150?clamp(5+Math.floor((r-90)/60*6),5,10):r<200?clamp(11+Math.floor((r-150)/48*5),11,15):r<255?clamp(16+Math.floor((r-200)/54*7),16,22):r<325?clamp(23+Math.floor((r-255)/70*8),23,30):r<395?clamp(31+Math.floor((r-325)/70*10),31,40):clamp(41+Math.floor((r-395)/69*10),41,50);

const QUESTS=[
 {t:'First Lines',d:'Defeat 8 Cubelets in Doodle Meadows. Reward includes your first pet!',k:'kill',x:'cubelet',n:8,r:{xp:120,c:80,pet:'pup'},i:VL.cap_q0},
 {t:'Treasure in the Margins',d:'Open 2 treasure chests (follow the gold beams).',k:'chest',n:2,r:{xp:160,c:60,it:['potion_s',3]},i:VL.cap_q1},
 {t:'Gear Up',d:'Buy a weapon from Quartermaster Nib at camp.',k:'buyw',n:1,r:{xp:120,c:50},i:VL.cap_q2},
 {t:'Block Party',d:'Defeat 10 Blockers.',k:'kill',x:'blocker',n:10,r:{xp:400,c:200},i:VL.cap_q3},
 {t:'Bolder Lines',d:'Reach level 6.',k:'level',n:6,r:{xp:0,c:250,it:['potion_l',2]},i:VL.cap_q4},
 {t:'Brick by Brick',d:'Defeat 5 Bricks in the Eraser Flats.',k:'kill',x:'brick',n:5,r:{xp:900,c:400},i:VL.cap_q5},
 {t:'Collector',d:'Equip 3 artifacts at once.',k:'arts',n:3,r:{xp:600,c:300,it:['tonic',1]},i:VL.cap_q6},
 {t:'Split Decision',d:'Defeat 12 Splitters.',k:'kill',x:'splitter',n:12,r:{xp:1400,c:500},i:VL.cap_q7},
 {t:'Topple the Monolith',d:'Defeat The Monolith in the Cube Citadel (far north).',k:'kill',x:'monolith',n:1,r:{xp:3000,c:1500},i:VL.cap_q8,win:VL.cap_victory},
 {t:'Into the Fold',d:'Reach level 16, ready for the Folded Expanse (far south).',k:'level',n:16,r:{xp:0,c:1200,it:['egg',1]},i:VL.cap_q9},
 {t:'Unfold the Tesseract',d:'Defeat The Tesseract in the Folded Expanse (far south).',k:'kill',x:'tesseract',n:1,r:{xp:6000,c:3000},i:VL.cap_q10,win:VL.cap_victory2},
 {t:'Into the Hexwood',d:'Reach level 23 and enter Hexwood Hollow, beyond the Folded Expanse.',k:'level',n:23,r:{xp:0,c:2000,it:['potion_l',5]}},
 {t:'Break the Coven',d:'Defeat 15 Witch Blocks. Their potions poison, burn and block your healing!',k:'kill',x:'witch',n:15,r:{xp:9000,c:2500}},
 {t:'Ground the Brooms',d:'Defeat 12 Broom Riders.',k:'kill',x:'broom',n:12,r:{xp:10000,c:2800,it:['tonic',1]}},
 {t:'The Elder Wizard',d:'Reach the Ancient Ruins and defeat The Elder Wizard (far east).',k:'kill',x:'elder',n:1,r:{xp:30000,c:6000,it:['tonic',2]}},
 {t:'Dragonfall',d:'Defeat The Ancient Dragon in the Ancient Ruins (far west).',k:'kill',x:'dragon',n:1,r:{xp:45000,c:9000,it:['tonic',3]}},
 {t:'Into the Neon Grid',d:'Reach level 41. Beyond the Ancient Ruins lies the Neon Grid: the cubes of the future.',k:'level',n:41,r:{xp:0,c:6000,it:['potion_mega',5]}},
 {t:'Rust the Robots',d:'Defeat 20 Robo Cubes in the Neon Grid.',k:'kill',x:'robo',n:20,r:{xp:60000,c:8000,it:['circuit',10]}},
 {t:'Clear the Skies',d:'Shoot down 15 Laser Drones.',k:'kill',x:'drone',n:15,r:{xp:70000,c:9000,it:['tonic',2]}},
 {t:'Mecha Meltdown',d:'Defeat The Mecha Cube in the Neon Grid (far north).',k:'kill',x:'mecha',n:1,r:{xp:120000,c:20000,it:['tonic',4]}}
];
for(let i=11;i<QUESTS.length;i++)QUESTS[i].i=VL['cap_q'+i]; // voiced by Captain Ink
const BOUNTY=()=>({t:'Bounty: Cube Sweep',d:'Defeat 20 cubes of any kind.',k:'kill',x:'any',n:20,r:{xp:200+P.lvl*80,c:120+P.lvl*25},i:VL.cap_bounty});
const KILL_LINES=[VL.hero_kill1,VL.hero_kill2];
const NIB_HI=[VL.nib_hi1,VL.nib_hi2];

/* daily challenges */
const DAILY_POOL=[
 {k:'kill',x:'any',n:40,t:'Defeat 40 cubes'},{k:'kill',x:'cubelet',n:20,t:'Defeat 20 Cubelets'},{k:'kill',x:'blocker',n:12,t:'Defeat 12 Blockers'},
 {k:'kill',x:'brick',n:6,t:'Defeat 6 Bricks'},{k:'kill',x:'lancer',n:6,t:'Defeat 6 Lancers'},{k:'kill',x:'warden',n:6,t:'Defeat 6 Wardens'},
 {k:'chest',n:4,t:'Open 4 chests'},{k:'dmg',n:20000,t:'Deal 20,000 damage'},{k:'dodge',n:25,t:'Dodge-roll 25 times'},
 {k:'special',n:15,t:'Use 15 weapon specials'},{k:'boss',n:1,t:'Defeat a boss'},{k:'golden',n:1,t:'Shatter a Golden Cube'},{k:'pet',n:30,t:'Let your pet land 30 hits'}
];
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* cosmetics */
const COS=[
 {id:'col:#ff4d6d',k:'col',v:'#ff4d6d',n:'Cherry',free:1},{id:'col:#4dabf7',k:'col',v:'#4dabf7',n:'Sky',free:1},{id:'col:#51cf66',k:'col',v:'#51cf66',n:'Leaf',free:1},
 {id:'col:#fcc419',k:'col',v:'#fcc419',n:'Sun',free:1},{id:'col:#cc5de8',k:'col',v:'#cc5de8',n:'Grape',free:1},{id:'col:#20c997',k:'col',v:'#20c997',n:'Mint',free:1},
 {id:'col:#ff922b',k:'col',v:'#ff922b',n:'Tangerine',ach:'k100'},{id:'col:#7b5cff',k:'col',v:'#7b5cff',n:'Royal Violet',ach:'mono'},{id:'col:#f5c542',k:'col',v:'#f5c542',n:'Gold Leaf',ach:'gold'},
 {id:'col:#343a40',k:'col',v:'#343a40',n:'Graphite',price:800},{id:'col:#f8f9fa',k:'col',v:'#f8f9fa',n:'Blank Page',price:800},
 {id:'hat:none',k:'hat',v:'none',n:'No hat',free:1},{id:'hat:cap',k:'hat',v:'cap',n:'Captain Cap',price:300},{id:'hat:cone',k:'hat',v:'cone',n:'Party Cone',price:300},
 {id:'hat:beanie',k:'hat',v:'beanie',n:'Doodle Beanie',ach:'lv10'},{id:'hat:crown',k:'hat',v:'crown',n:'Cube Crown',ach:'k1000'},{id:'hat:tophat',k:'hat',v:'tophat',n:'Legend Top Hat',ach:'lv30'},{id:'hat:horns',k:'hat',v:'horns',n:'Tesseract Horns',ach:'tess'},
 {id:'trail:none',k:'trail',v:'none',n:'No trail',free:1},{id:'trail:ink',k:'trail',v:'ink',n:'Ink Drips',price:600},{id:'trail:sparkle',k:'trail',v:'sparkle',n:'Sparkles',ach:'c10'},
 {id:'trail:rainbow',k:'trail',v:'rainbow',n:'Rainbow',ach:'lv20'},{id:'trail:flame',k:'trail',v:'flame',n:'Flame',ach:'arts'}
];
const COSN={col:'Scarf colour',hat:'Hat',trail:'Trail'};

/* achievements: [id,name,desc,check,coins] */
const ACH=[
 ['first','First Line','Defeat your first cube',()=>P.kills>=1,50],
 ['k100','Centurion','Defeat 100 cubes',()=>P.kills>=100,300],
 ['k1000','Cube Crusher','Defeat 1,000 cubes',()=>P.kills>=1000,2000],
 ['c10','Treasure Hunter','Open 10 chests',()=>P.chests>=10,200],
 ['c50','Hoarder','Open 50 chests',()=>P.chests>=50,1000],
 ['lv10','Bold Lines','Reach level 10',()=>P.lvl>=10,300],
 ['lv20','Masterpiece','Reach level 20',()=>P.lvl>=20,1000],
 ['lv30','Legend of the Notebook','Reach level 30',()=>P.lvl>=30,3000],
 ['mono','Monolith Breaker','Defeat The Monolith',()=>P.st.mono>=1,800],
 ['tess','Unfolded','Defeat The Tesseract',()=>P.st.tess>=1,2000],
 ['gold','Gold Rush','Shatter a Golden Cube',()=>P.st.golden>=1,300],
 ['arts','Curator','Discover every artifact',()=>ARTS.every(a=>P.codex[a.k]),2000],
 ['pets','Zookeeper','Own every pet',()=>Object.keys(PETS).every(k=>P.pets.includes(k)),2000],
 ['dodge','Untouchable','Dodge-roll 100 times',()=>P.st.dodges>=100,300],
 ['daily','Daily Doodler','Complete 10 daily challenges',()=>P.st.dailies>=10,1000],
 ['coop','Better Together','Defeat a cube while playing with a friend',()=>P.st.coop>=1,300],
 ['clan','Brothers in Ink','Found or join a clan',()=>!!P.clan,300],
 ['pvp1','First Duel','Win a PvP fight',()=>P.st.pvpk>=1,300],
 ['sky','Sky Hunter','Bring down 15 flying monsters',()=>(P.st.fly||0)>=15,600],
 ['pvp25','Duelist','Win 25 PvP fights',()=>P.st.pvpk>=25,1500]
];

/* ================= STATE ================= */
const freshP=name=>({name,lvl:1,xp:0,coins:60,pts:0,stat:{STR:0,VIT:0,AGI:0,LUK:0},weapons:[{key:'pencil',up:0,ammo:12},null,null,null],cur:0,armor:null,arts:[null,null,null],bag:[{key:'potion_s',qty:3}],bagSize:20,pets:[],pet:null,packs:0,codex:{},q:0,qp:0,bounties:0,kills:0,chests:0,deaths:0,time:0,hp:100,
 st:{dodges:0,specials:0,mono:0,tess:0,golden:0,dailies:0,coop:0,dmg:0,pvpk:0,pvpd:0,clanpts:0,fly:0},clan:null,ground:[],rides:['board'],ride:'board',ach:{},cos:{col:'#ff4d6d',hat:'none',trail:'none'},owned:{},daily:null,cls:null,petXP:{},rideLv:{},wk:null,tut:0});
let P=freshP('Hero');
const S={voice:true,vvol:1,sfx:.6,mus:.35,sens:1,invert:false,vmap:{},col:null};
const D={};
const MAXL=50, xpNeed=l=>Math.round(60*Math.pow(l,1.45));
const SKEY='inkbound_cubewar_v1'; // never rename: every past version saves here
const SAVE_VER=3;
let migratedFrom=0;
/* Each step upgrades a save by one version. Add a new step whenever an update changes the save. */
const MIGRATE={
 // v1/v2 -> v3: two story quests were added before the endless bounty, new stats/cosmetics, starter pet
 2:p=>{
  const OLD_STORY=9; // v1/v2 had 9 story quests; q>=9 meant "bounty mode"
  if(Number.isFinite(p.q)&&p.q>=OLD_STORY){p.q=OLD_STORY;p.qp=0;} // continue into the new Folded Expanse quests
  p.st=p.st&&typeof p.st==='object'?p.st:{};
  if(p.q>=OLD_STORY)p.st.mono=Math.max(p.st.mono||0,1); // they already beat the Monolith
  p.pets=Array.isArray(p.pets)?p.pets:[];
  if(p.q>=1&&!p.pets.includes('pup')){p.pets.push('pup');if(!p.pet)p.pet='pup';} // starter pet they missed
 }
};
function verOf(s){return Number.isFinite(s.v)?s.v:(s.P&&Array.isArray(s.P.pets)?2:1);}
function migrate(s){
 const from=verOf(s);if(from>=SAVE_VER)return s;
 try{localStorage.setItem(SKEY+'_backup_v'+from,JSON.stringify(s));}catch(e){} // keep the original, just in case
 for(let v=Math.max(2,from);v<SAVE_VER;v++)if(MIGRATE[v])MIGRATE[v](s.P);
 s.v=SAVE_VER;migratedFrom=from;return s;
}
/* ===== Automatic saving =====
 Every hero has its own save slot. Progress is written to this browser constantly (and when the tab closes),
 and also to the player's private cloud slot whenever the platform lets this viewer keep data, so the same hero
 follows them to other devices. The original single-save key is still written for the hero in play, so nothing
 that ever read it breaks. */
const RKEY='inkbound_heroes';
let heroId=null,roster=null;
const newHeroId=()=>'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function loadRoster(){
 if(roster)return roster;
 try{const r=JSON.parse(lsGet(RKEY));if(r&&r.heroes&&typeof r.heroes==='object')roster=r;}catch(e){}
 if(!roster)roster={heroes:{},active:null,S:null};
 // bring in the single save that versions 1 and 2 (and early 3) wrote, once
 const legacy=parseSave(lsGet(SKEY));
 if(legacy&&!roster.legacyDone){
  const dup=Object.entries(roster.heroes).find(([,h])=>h.P&&h.P.name===legacy.P.name);
  const id=dup?dup[0]:newHeroId();
  if(!dup||(dup[1].P.lvl||0)<=(legacy.P.lvl||0))roster.heroes[id]={v:SAVE_VER,P:legacy.P,t:Date.now()-1};
  if(!roster.active)roster.active=id;if(!roster.S&&legacy.S)roster.S=legacy.S;
  roster.legacyDone=1;lsSet(RKEY,JSON.stringify(roster));
 }
 for(const [id,h] of Object.entries(roster.heroes)){ // upgrade every stored hero
  const m=h&&h.P&&h.P.name?migrate({v:h.v,P:h.P,S:{}}):null;if(m)roster.heroes[id]={v:SAVE_VER,P:m.P,t:h.t||0};else delete roster.heroes[id];
 }
 return roster;
}
function heroList(){loadRoster();return Object.entries(roster.heroes).map(([id,h])=>({id,P:h.P,t:h.t||0})).sort((x,y)=>y.t-x.t);}
let lastSaved='';
function save(){
 if(!P||!heroId)return;loadRoster();
 const body=JSON.stringify(P);
 roster.heroes[heroId]={v:SAVE_VER,P:JSON.parse(body),t:Date.now()};roster.active=heroId;roster.S=S;
 lsSet(RKEY,JSON.stringify(roster));
 lsSet(SKEY,JSON.stringify({v:SAVE_VER,P,S}));
 if(body!==lastSaved){lastSaved=body;cloudQueue(heroId);}
}
function deleteHero(id){loadRoster();if(typeof cloudDelete==='function')cloudDelete(id);delete roster.heroes[id];if(roster.active===id)roster.active=null;lsSet(RKEY,JSON.stringify(roster));
 if(lsGet(SKEY)){try{const l=JSON.parse(lsGet(SKEY));if(l&&l.P&&P&&l.P.name===P.name)localStorage.removeItem(SKEY);}catch(e){}}
 cloudDelete(id);}
function parseSave(txt){try{const s=JSON.parse(txt);if(s&&s.P&&typeof s.P==='object'&&s.P.name)return migrate(s);}catch(e){}return null;}
function readSave(){ // newest hero, for the Continue button
 const l=heroList();if(!l.length)return null;const id=roster.active&&roster.heroes[roster.active]?roster.active:l[0].id;
 return {id,P:roster.heroes[id].P,S:roster.S||{}};
}
/* ---- cloud slot: data/users/<viewer id>/<hero id> (private to the player) ---- */
let cloud=null,cloudUid=null,cloudOk=true,cloudBusy=false;const cloudDirty=new Set();let cloudTimer=0,onCloudHeroes=null;
async function cloudInit(){
 try{if(!window.claude||typeof window.claude.use!=='function')return;
  const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  if(!db||!user)return;const uid=await user.id();if(!uid)return;cloud=db;cloudUid=uid;
  const snap=await Promise.race([db.collection('data/users/'+uid).get(),new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout'}),10000))]);
  loadRoster();let changed=false;
  for(const d of snap.docs){if(!d.exists||d.id==='settings')continue;const b=d.data()||{};let p;try{p=JSON.parse(b.p);}catch(e){continue;}
   const m=p&&p.P&&p.P.name?migrate({v:p.v,P:p.P,S:{}}):null;if(!m)continue;
   const loc=roster.heroes[d.id];
   if(!loc||(b.t||0)>(loc.t||0)){if(d.id===heroId&&started)continue; // never yank the hero being played
    roster.heroes[d.id]={v:SAVE_VER,P:m.P,t:b.t||0};changed=true;}
  }
  for(const id of Object.keys(roster.heroes))if(!snap.docs.some(d=>d.id===id))cloudDirty.add(id); // upload heroes the cloud lacks
  if(changed){lsSet(RKEY,JSON.stringify(roster));if(onCloudHeroes)onCloudHeroes();}
  cloudFlush();
 }catch(e){cloud=null;}
}
function cloudQueue(id){if(!cloud||!cloudOk)return;cloudDirty.add(id);if(!cloudTimer)cloudTimer=setTimeout(()=>{cloudTimer=0;cloudFlush();},8000);}
async function cloudFlush(){
 if(!cloud||!cloudOk||cloudBusy||!cloudDirty.size)return;cloudBusy=true;
 try{for(const id of [...cloudDirty]){cloudDirty.delete(id);const h=roster.heroes[id];if(!h)continue;
   try{await cloud.collection('data/users/'+cloudUid).doc(id).set({p:JSON.stringify({v:SAVE_VER,P:h.P}),t:h.t||Date.now()});}
   catch(e){if(e&&(e.code==='invalid_argument'||e.code==='revoked'||e.code==='not_granted'||e.code==='quota_exceeded'))cloudOk=false;else cloudDirty.add(id);break;}}
 }finally{cloudBusy=false;}
}
function cloudDelete(id){if(cloud&&cloudOk){try{cloud.collection('data/users/'+cloudUid).doc(id).delete().catch(()=>{});}catch(e){}}}
addEventListener('pagehide',()=>{try{save();cloudFlush();}catch(e){}});
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{save();cloudFlush();}catch(e){}}});
function sanitize(){
 const f=freshP(P.name);
 for(const k of ['lvl','xp','coins','pts','bagSize','packs','q','qp','bounties','kills','chests','deaths','time','hp']) if(!Number.isFinite(P[k])) P[k]=f[k];
 const cl=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
 P.lvl=cl(P.lvl,1,MAXL);P.coins=cl(P.coins,0,1e9);P.pts=cl(P.pts,0,500);P.bagSize=cl(P.bagSize,20,60);P.packs=cl(P.packs,0,10);P.q=cl(P.q,0,QUESTS.length);P.qp=cl(P.qp,0,1e6);P.xp=Math.max(0,Math.min(P.xp,1e12));
 P.name=String(P.name||'Hero').slice(0,16);
 P.stat=Object.assign({STR:0,VIT:0,AGI:0,LUK:0},P.stat||{});for(const k of Object.keys(P.stat)){if(!['STR','VIT','AGI','LUK'].includes(k))delete P.stat[k];else P.stat[k]=Number.isFinite(P.stat[k])?Math.min(300,Math.max(0,Math.round(P.stat[k]))):0;}
 for(const w of P.weapons||[])if(w){w.up=Number.isFinite(w.up)?Math.min(15,Math.max(0,Math.round(w.up))):0;}
 for(const b of P.bag||[])if(b&&b.up!=null)b.up=Number.isFinite(b.up)?Math.min(15,Math.max(0,Math.round(b.up))):0;
 if(typeof sanitizeProgress==='function')sanitizeProgress(f);
 P.bag=(Array.isArray(P.bag)?P.bag:[]).filter(b=>b&&ITEMS[b.key]).slice(0,P.bagSize);
 P.weapons=(Array.isArray(P.weapons)?P.weapons:[]).slice(0,4).map(w=>w&&WEAPONS[w.key]?w:null);while(P.weapons.length<4)P.weapons.push(null);
 if(!P.weapons.some(Boolean))P.weapons[0]={key:'pencil',up:0,ammo:12};
 if(!P.weapons[P.cur])P.cur=P.weapons.findIndex(Boolean);
 P.arts=(Array.isArray(P.arts)?P.arts:[]).slice(0,3).map(a=>a&&ITEMS[a.key]&&ITEMS[a.key].kind==='artifact'?a:null);while(P.arts.length<3)P.arts.push(null);
 if(P.armor&&!ITEMS[P.armor.key])P.armor=null;
 P.codex=P.codex&&typeof P.codex==='object'?P.codex:{};
 P.pets=(Array.isArray(P.pets)?P.pets:[]).filter(k=>PETS[k]);if(!PETS[P.pet])P.pet=null;
 P.q=clamp(P.q,0,QUESTS.length);
 P.st=Object.assign({},f.st,P.st&&typeof P.st==='object'?P.st:{});for(const k in P.st)if(!Number.isFinite(P.st[k]))P.st[k]=0;
 P.ach=P.ach&&typeof P.ach==='object'?P.ach:{};P.owned=P.owned&&typeof P.owned==='object'?P.owned:{};
 P.clan=typeof sanitizeClan==='function'?sanitizeClan(P.clan):null;
 P.cos=Object.assign({},f.cos,P.cos&&typeof P.cos==='object'?P.cos:{});
 if(S.col&&!P.cos._mig){P.cos.col=S.col;P.cos._mig=1;}
 for(const k of ['col','hat','trail']){const c=COS.find(c=>c.k===k&&c.v===P.cos[k]);if(!c||!cosOwned(c))P.cos[k]=f.cos[k];}
}
const cosOwned=c=>c.free||P.owned[c.id]||(c.ach&&P.ach[c.ach]);
function recalc(){
 const a={hp:0,dmg:0,rate:0,speed:0,crit:0,regen:0,armor:0,xp:0,coin:0,life:0,jump:0,reload:0};
 for(const it of P.arts) if(it){const e=ITEMS[it.key].fx;for(const k in e)a[k]+=e[k];}
 if(P.pet&&PETS[P.pet].fx){const e=PETS[P.pet].fx,m=typeof petFxMul==='function'?petFxMul():1;for(const k in e)a[k]+=e[k]*m;}
 const s=P.stat;
 D.maxhp=Math.round(100+s.VIT*12+(P.lvl-1)*8+a.hp);
 D.dmg=1+s.STR*.04+a.dmg; D.rate=1+s.AGI*.02+a.rate; D.speed=8.5*(1+s.AGI*.01+a.speed);
 D.crit=Math.min(.6,.05+s.LUK*.01+a.crit); D.armor=(P.armor?ITEMS[P.armor.key].armor:0)+a.armor;
 D.regen=.6+s.VIT*.12+a.regen; D.xp=1+a.xp; D.coin=1+s.LUK*.02+a.coin; D.life=a.life; D.jump=1+a.jump; D.reload=1+a.reload;
 if(typeof classMods==='function')classMods();
 P.hp=Math.min(P.hp,D.maxhp);
}

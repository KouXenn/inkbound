/* ===== data.js ===== */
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
 snowflake:{kind:'mat',name:'Snowflake',short:'Snowflake',sell:20,stack:true,color:'#a5d8ff',r:'rare',desc:'Only falls during Snow Cube Season (December). Trade them for winter styles in Style.'},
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
 {id:'col:#a5d8ff',k:'col',v:'#a5d8ff',n:'Frost',snow:15},{id:'col:#343a40',k:'col',v:'#343a40',n:'Graphite',price:800},{id:'col:#f8f9fa',k:'col',v:'#f8f9fa',n:'Blank Page',price:800},
 {id:'hat:none',k:'hat',v:'none',n:'No hat',free:1},{id:'hat:cap',k:'hat',v:'cap',n:'Captain Cap',price:300},{id:'hat:cone',k:'hat',v:'cone',n:'Party Cone',price:300},
 {id:'hat:beanie',k:'hat',v:'beanie',n:'Doodle Beanie',ach:'lv10'},{id:'hat:crown',k:'hat',v:'crown',n:'Cube Crown',ach:'k1000'},{id:'hat:tophat',k:'hat',v:'tophat',n:'Legend Top Hat',ach:'lv30'},{id:'hat:horns',k:'hat',v:'horns',n:'Tesseract Horns',ach:'tess'},
 {id:'trail:none',k:'trail',v:'none',n:'No trail',free:1},{id:'trail:ink',k:'trail',v:'ink',n:'Ink Drips',price:600},{id:'trail:sparkle',k:'trail',v:'sparkle',n:'Sparkles',ach:'c10'},
 {id:'trail:rainbow',k:'trail',v:'rainbow',n:'Rainbow',ach:'lv20'},{id:'trail:flame',k:'trail',v:'flame',n:'Flame',ach:'arts'},
 {id:'trail:snow',k:'trail',v:'snow',n:'Snowfall',snow:40}
];
const isWinter=()=>new Date().getMonth()===11; // Snow Cube Season runs all of December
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
;
/* ===== audio.js ===== */
'use strict';
/* ================= AUDIO ================= */
let AC=null,master=null,noiseBuf=null,musBus=null;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=S.sfx;master.connect(AC.destination);musBus=AC.createGain();musBus.gain.value=0;musBus.connect(AC.destination);}catch(e){AC=null;}}
function tone(f,dur,type='square',vol=.2,slide=0,delay=0){if(!AC)return;const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);}
function noise(dur,vol=.3,freq=1200,q=1,delay=0){if(!AC)return;if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}const t=AC.currentTime+delay;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+dur+.02);}
const SFX={
 shot:W=>{noise(W.snd[0],.32,W.snd[1],.8);tone(W.snd[2],.06,'square',.07,.5);},
 hit:()=>tone(900,.04,'square',.05,1.4), kill:()=>{tone(520,.12,'square',.1,.4);noise(.15,.18,600);},
 coin:()=>{tone(988,.07,'square',.07);tone(1319,.12,'square',.07,1,.07);},
 lvl:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.15,1,i*.09)),
 chest:()=>{noise(.3,.14,300);[660,880,1320].forEach((f,i)=>tone(f,.16,'triangle',.12,1,.1+i*.08));},
 hurt:()=>tone(180,.15,'sawtooth',.13,.6), reload:()=>{tone(300,.05,'square',.06);tone(420,.05,'square',.06,1,.2);},
 boom:(v=.5)=>{noise(.6,v,180,.6);tone(90,.5,'sine',v*.6,.4);}, bolt:()=>tone(620,.1,'sine',.04,.5),
 pop:()=>{tone(700,.09,'square',.08,2.2);noise(.12,.16,2400,1.5);},
 whoosh:()=>noise(.25,.18,900,.7),
 special:()=>{tone(330,.25,'sawtooth',.09,3);noise(.3,.2,1500,.6);},
 chime:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.25,'triangle',.12,1,i*.07)),
 buy:()=>{tone(784,.08,'square',.08);tone(1175,.14,'square',.08,1,.08);}, err:()=>tone(160,.18,'square',.09), swap:()=>tone(500,.04,'square',.05,1.5)
};

/* ================= VOICE ACTING ================= */
const VO={
 captain:{n:'Captain Ink',p:.75,r:.95,want:/daniel|george|arthur|ryan|guy|david|\bmale\b/i},
 nib:{n:'Quartermaster Nib',p:1.5,r:1.12,want:/samantha|zira|aria|jenny|libby|karen|moira|female/i},
 hero:{n:null,p:1.05,r:1.08,want:/alex|mark|tom|aaron|eric|christopher|us english/i},
 margin:{n:'The Margin',p:.85,r:.92,want:/serena|tessa|fiona|sonia|natasha|google uk english female/i},
 mono:{n:'The Monolith',p:.1,r:.72,want:/fred|ralph|bruce|daniel|\bmale\b/i},
 tess:{n:'The Tesseract',p:.35,r:.82,want:/zira|hazel|susan|catherine|female/i},
 elder:{n:'The Elder Wizard',p:.6,r:.85,want:/daniel|george|\bmale\b/i},
 dragon:{n:'The Ancient Dragon',p:.1,r:.7,want:/fred|ralph|\bmale\b/i},
 mecha:{n:'The Mecha Cube',p:.3,r:.8,want:/fred|\bmale\b/i},
 gate:{n:'Gatekeeper Quill',p:1.2,r:1,want:/zira|female/i}
};
let voices=[];
function loadVoices(){
 if(!window.speechSynthesis)return;
 const all=speechSynthesis.getVoices();let en=all.filter(v=>/^en/i.test(v.lang));if(!en.length)en=all;voices=en;
 const used=new Set();
 for(const k in VO){const v=VO[k];let pv=S.vmap[k]?en.find(x=>x.name===S.vmap[k]):null;
  if(!pv)pv=en.find(x=>v.want.test(x.name)&&!used.has(x.name));if(!pv)pv=en.find(x=>!used.has(x.name));if(!pv)pv=en[0];
  v.voice=pv||null;if(pv)used.add(pv.name);}
}
if(window.speechSynthesis){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;}
let subT=0;
let curClip=null;const clipQ=[];const clipBad={};
function playClip(id,who,text,prio){
 if(curClip&&!curClip.ended&&!curClip.paused){if(prio>=2){curClip.pause();clipQ.length=0;}else if(prio<1)return true;else{if(clipQ.length<3)clipQ.push([id,who,text]);return true;}}
 const a=new Audio('vo/'+id+'.mp3');a.volume=S.vvol;curClip=a;
 a.onended=()=>{const n=clipQ.shift();if(n)playClip(n[0],n[1],n[2],2);};
 a.onerror=()=>{clipBad[id]=1;ttsSay(who,text,prio);};
 const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});return true;
}
function say(who,text,prio=1){
 if(!text||!VO[who])return;
 const v=VO[who];const name=v.n||P.name;
 const sb=$('#sub');sb.innerHTML=`<span>${esc(name)}:</span>${esc(text)}`;sb.style.display='block';subT=Math.max(2.6,text.length*.07);
 chat(name,text,'vo');
 if(!S.voice||!started)return;
 try{
  if(v.quiet)return; // new speakers show subtitles until their voice lines are recorded
  const id=VKEY[text];if(id&&!clipBad[id]){playClip(id,who,text,prio);return;}
  ttsSay(who,text,prio);
 }catch(e){}
}
function ttsSay(who,text,prio){
 const v=VO[who];if(!window.speechSynthesis)return;
 try{
  if(prio>=2)speechSynthesis.cancel();else if(prio<1&&speechSynthesis.speaking)return;
  const u=new SpeechSynthesisUtterance(text);if(v.voice)u.voice=v.voice;u.pitch=v.p;u.rate=v.r;u.volume=S.vvol;speechSynthesis.speak(u);
 }catch(e){}
}
const lastBark={};
// the hero speaks now and then, never back-to-back: at least 15 s between any two lines
function bark(key,text,cd,chance=1){const now=performance.now()/1000;if(now-(lastBark[key]||-99)<cd||now-(lastBark._any||-99)<15||Math.random()>chance)return;lastBark[key]=now;lastBark._any=now;say('hero',text,0);}


/* ---------- procedural music ---------- */
const SCALES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],lyd:[0,2,4,6,7,9,11],dor:[0,2,3,5,7,9,10]};
const TRACKS={
 camp:{bpm:84,root:57,sc:'maj',prog:[0,5,3,4],arp:[0,1,2,1,0,2,1,3],lw:'triangle',lv:.05,dr:0},
 meadow:{bpm:112,root:60,sc:'maj',prog:[0,4,5,3],arp:[0,1,2,3,2,1,2,1],lw:'square',lv:.028,dr:1},
 flats:{bpm:118,root:62,sc:'dor',prog:[0,3,6,4],arp:[0,2,1,2,3,2,1,0],lw:'square',lv:.028,dr:1},
 citadel:{bpm:96,root:57,sc:'min',prog:[0,5,6,4],arp:[0,1,2,1,3,1,2,1],lw:'sawtooth',lv:.02,dr:1},
 expanse:{bpm:100,root:65,sc:'lyd',prog:[0,1,4,0],arp:[0,2,3,1,2,0,3,2],lw:'triangle',lv:.045,dr:1},
 boss1:{bpm:150,root:57,sc:'min',prog:[0,0,5,6],arp:[0,1,2,3,2,1,0,1],lw:'sawtooth',lv:.024,dr:2},
 boss2:{bpm:162,root:59,sc:'min',prog:[0,6,5,4],arp:[0,2,1,3,0,2,3,1],lw:'square',lv:.026,dr:2},
 hexwood:{bpm:92,root:55,sc:'dor',prog:[0,3,5,2],arp:[0,2,1,3,1,2,0,1],lw:'triangle',lv:.04,dr:1},
 ancient:{bpm:88,root:52,sc:'min',prog:[0,5,3,6],arp:[0,1,3,2,0,2,1,3],lw:'sine',lv:.055,dr:1},
 boss3:{bpm:156,root:55,sc:'dor',prog:[0,5,3,4],arp:[0,2,3,1,2,3,1,0],lw:'sawtooth',lv:.022,dr:2},
 boss4:{bpm:170,root:52,sc:'min',prog:[0,6,0,5],arp:[0,1,0,3,0,2,0,3],lw:'sawtooth',lv:.026,dr:2},
 neon:{bpm:124,root:57,sc:'min',prog:[0,5,2,6],arp:[0,2,3,2,1,2,3,0],lw:'square',lv:.026,dr:1},
 boss5:{bpm:174,root:57,sc:'min',prog:[0,0,6,5],arp:[0,3,1,3,0,3,2,3],lw:'square',lv:.026,dr:2},
 dungeon:{bpm:140,root:53,sc:'dor',prog:[0,6,5,6],arp:[0,2,1,3,2,1,3,0],lw:'sawtooth',lv:.022,dr:2}
};
let musTrack=null,musWant='camp',musNextT=0,musStep=0;
const mf=n=>440*Math.pow(2,(n-69)/12);
function mtone(f,t,dur,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+dur+.05);}
function mnoise(t,dur,vol,freq){if(!noiseBuf)return;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=freq;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(musBus);s.start(t,Math.random()*.5);s.stop(t+dur+.02);}
function chordTones(T,deg){const sc=SCALES[T.sc],n=sc.length,out=[];for(const k of [0,2,4]){const i=deg+k;out.push(T.root+sc[i%n]+12*Math.floor(i/n));}return out;}
function musSchedule(T,step,t){
 const sd=60/T.bpm/4,i=step%16,ch=chordTones(T,T.prog[(step>>4)%T.prog.length]);
 if(i===0)for(const n of ch)mtone(mf(n-12),t,sd*15,'sine',.035);
 if(i===0||i===6||i===8||i===14)mtone(mf(ch[0]-24),t,sd*(T.dr===2?1.6:2.6),T.dr===2?'sawtooth':'triangle',T.dr===2?.05:.07);
 if(i%2===0){const a=T.arp[(i>>1)%T.arp.length],n=a===3?ch[0]+12:ch[a];mtone(mf(n+12),t,sd*1.6,T.lw,T.lv);}
 if(T.dr>=1){if(i===0||i===8||(T.dr===2&&i===10)){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+.17);}
  if(i===4||i===12)mnoise(t,.12,T.dr===2?.12:.07,1200);if(i%2===1&&T.dr===2||i%4===2)mnoise(t,.04,.035,6000);}
}
function musicTick(){
 if(!AC||!musBus||!started)return;
 const now=AC.currentTime,target=S.mus*.6;
 if(musWant!==musTrack){musTrack=musWant;musStep=0;musNextT=now+.6;musBus.gain.cancelScheduledValues(now);musBus.gain.setValueAtTime(musBus.gain.value,now);musBus.gain.linearRampToValueAtTime(0,now+.5);musBus.gain.linearRampToValueAtTime(target,now+1.6);}
 else if(Math.abs(musBus.gain.value-target)>.02&&now>musNextT)musBus.gain.setTargetAtTime(target,now,.2);
 if(musNextT<now)musNextT=now+.05;
 const T=TRACKS[musTrack];if(!T)return;
 if(!noiseBuf)noise(.001,0);
 while(musNextT<now+.18){musSchedule(T,musStep,musNextT);musNextT+=60/T.bpm/4;musStep++;}
}
;
/* ===== world.js ===== */
'use strict';
/* ================= THREE SETUP ================= */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,IS_TOUCH?1.15:1.5));
renderer.shadowMap.enabled=!IS_TOUCH; // phones: no shadows, smoother frame rate
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#cfe6f7');scene.fog=new THREE.Fog('#cfe6f7',IS_TOUCH?60:80,IS_TOUCH?190:265);
const camera=new THREE.PerspectiveCamera(68,1,.1,IS_TOUCH?215:290); // nothing past the fog is drawn
scene.add(new THREE.HemisphereLight('#ffffff','#b9ad92',.8));
const sun=new THREE.DirectionalLight('#fff4dc',.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:220});sun.shadow.bias=-.0006;scene.add(sun,sun.target);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const lineMat=new THREE.LineBasicMaterial({color:'#16161d'});
const edgeCache=new Map(), matCache=new Map();
function inked(mesh,th=20){const g=mesh.geometry;let e=edgeCache.get(g);if(!e){e=new THREE.EdgesGeometry(g,th);edgeCache.set(g,e);}mesh.add(new THREE.LineSegments(e,lineMat));return mesh;}
function mat(col,opt){const k=col+(opt?JSON.stringify(opt):'');if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.85,flatShading:true},opt||{})));return matCache.get(k);}
function mesh(geo,m,par,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;if(par)par.add(o);return o;}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function textMat(text,o={}){const w=o.w||512,h=o.h||96;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.font=`${o.size||44}px 'Permanent Marker', Nunito, sans-serif`;const tw=Math.min(w-12,g.measureText(text).width+40);if(o.bg!==false){g.fillStyle=o.bg||'rgba(246,243,234,.93)';rr(g,(w-tw)/2,8,tw,h-16,18);g.fill();g.lineWidth=5;g.strokeStyle='#16161d';g.stroke();}g.fillStyle=o.col||'#16161d';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+3);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false});}
function sprite(m,sc){const s=new THREE.Sprite(m);s.scale.set(sc,sc*96/512,1);return s;}

const OB=[], decor=[];
/* ---------- ground & zones ---------- */
function paperTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#f6f3ea';g.fillRect(0,0,512,512);g.strokeStyle='rgba(110,165,220,.45)';g.lineWidth=2;for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke();}g.strokeStyle='rgba(80,135,200,.6)';g.lineWidth=4;g.strokeRect(0,0,512,512);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.04})`;g.fillRect(Math.random()*512,Math.random()*512,2,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(52,52);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
/* terrain: hills, an ink river, a canyon, folded peaks in the south */
function riverX(z){return 72+24*Math.sin(z*.032)+10*Math.sin(z*.011+1.7);}
function riverD(x,z){return Math.abs(z)>200?99:Math.abs(x-riverX(z));}
function canyonD(x,z){if(x<-175||x>-85)return 99;return Math.abs(z-(20+6*Math.sin(x*.05)));}
function terrainH(x,z){
 const r=Math.hypot(x,z);
 let h=Math.sin(x*.031)*Math.cos(z*.027)*3.2+Math.sin((x+z)*.017+1.3)*2.4+Math.cos(x*.07-z*.05)*.8;
 if(r>200)h+=Math.abs(Math.sin(x*.06)*Math.sin(z*.06))*6*smooth(200,215,r)*(1-smooth(250,262,r)*.75);
 if(r>255)h+=Math.sin(x*.045+.7)*Math.sin(z*.04)*3.5*smooth(255,270,r)+(r>325?Math.abs(Math.sin(x*.025)+Math.cos(z*.03))*2.2*smooth(325,340,r):0);
 if(x>INST_X)return 0; // dungeons and the arena have flat floors
 if(r>395){const k=smooth(395,410,r);h=h*(1-k)+k*(Math.round(Math.sin(x*.05)*Math.cos(z*.05)*2)*.4);}
 let f=smooth(28,42,r)*smooth(26,40,Math.hypot(x-ARENA5.x,z-ARENA5.z))*smooth(26,40,Math.hypot(x-ARENA.x,z-ARENA.z))*smooth(24,38,Math.hypot(x-ARENA2.x,z-ARENA2.z))*smooth(26,40,Math.hypot(x-ARENA3.x,z-ARENA3.z))*smooth(26,40,Math.hypot(x-ARENA4.x,z-ARENA4.z));
 h*=f;
 const rd=riverD(x,z);if(rd<10){const k=1-rd/10;h-=k*k*3.2*smooth(185,165,Math.abs(z));}
 const cd=canyonD(x,z);if(cd<16){const k=1-cd/16,tap=smooth(-175,-160,x)*smooth(-85,-100,x);h-=Math.min(1,k*1.6)*7*tap;}
 return h;
}
const gy=terrainH;
function paperTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,512,512);g.strokeStyle='rgba(110,165,220,.45)';g.lineWidth=2;for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.stroke();}g.strokeStyle='rgba(80,135,200,.6)';g.lineWidth=4;g.strokeRect(0,0,512,512);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.04})`;g.fillRect(Math.random()*512,Math.random()*512,2,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.round((WR+90)/5),Math.round((WR+90)/5));t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
{
 const SZ=2*(WR+90),SEG=IS_TOUCH?250:320,geo=new THREE.PlaneGeometry(SZ,SZ,SEG,SEG);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,cols=new Float32Array(pos.count*3),c=new THREE.Color(),tint=new THREE.Color();
 const ZC=['#fff6d6','#f6f3ea','#fbe3e8','#e4dcf2','#e2eefb','#b5d6a7','#e8cf98','#cfe3f5','#e9ecef'];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,terrainH(x,z));
  const r=Math.hypot(x,z);c.set(ZC[zoneAt(x,z)]);
  if(r<200&&r>140)c.lerp(tint.set(ZC[3]),0);
  const rd=riverD(x,z);if(rd<9)c.lerp(tint.set('#9fb3d9'),(1-rd/9)*.8);
  const cd=canyonD(x,z);if(cd<16)c.lerp(tint.set('#e9d4b0'),(1-cd/16)*.7*smooth(-175,-160,x)*smooth(-85,-100,x));
  if(Math.hypot(x-ARENA.x,z-ARENA.z)<24)c.lerp(tint.set('#c9bde6'),.7);
  if(Math.hypot(x-ARENA2.x,z-ARENA2.z)<24)c.lerp(tint.set('#bfe9f2'),.7);
  if(Math.hypot(x-ARENA3.x,z-ARENA3.z)<24)c.lerp(tint.set('#d0bfff'),.7);
  if(Math.hypot(x-ARENA4.x,z-ARENA4.z)<24)c.lerp(tint.set('#ffc9c9'),.7);
  if(Math.hypot(x-ARENA5.x,z-ARENA5.z)<24)c.lerp(tint.set('#99e9f2'),.7);
  cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b;}
 geo.setAttribute('color',new THREE.BufferAttribute(cols,3));geo.computeVertexNormals();
 const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:paperTex(),roughness:1,vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
 // ink river ribbon
 const rp=[],ri=[];let n=0;for(let z=-182;z<=182;z+=3){const cx=riverX(z),y=terrainH(cx,z)+1.25;rp.push(cx-6.5,y,z,cx+6.5,y,z);if(n>0){const b=n*2;ri.push(b-2,b-1,b,b-1,b+1,b);}n++;}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rg.setIndex(ri);rg.computeVertexNormals();
 const water=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:'#1d2b6b',roughness:.15,metalness:.35,transparent:true,opacity:.82,side:THREE.DoubleSide}));scene.add(water);decor.push({water});
}
/* ---------- scenery ---------- */
let seed=1337;const srand=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const sr=(a,b)=>a+srand()*(b-a);
const CHEST_SPOTS=[[-130,19,2],[225,-60,5],[-215,90,5],[180,170,5],[-230,-40,5],[120,-215,5],[-150,195,5],[18,40,1],[-45,30,1],[48,-25,1],[-30,-60,1],[70,55,1],[-75,-10,1],[5,-80,1],[110,20,2],[-100,60,2],[40,125,2],[-120,-40,2],[95,-95,2],[-60,120,2],[170,40,3],[-160,-70,3],[60,-170,3],[-80,-165,3],[150,-110,3],[290,60,5],[-270,140,5],[60,-300,5],[-150,-260,5],[200,230,5],[310,-180,5],[-340,180,5],[120,360,5],[-200,-310,5],[365,90,5]];
function freeSpot(x,z,r){if(Math.hypot(x,z)<31)return false;if(nearArena(x,z,30)||riverD(x,z)<9)return false;for(const o of OB)if(Math.hypot(x-o.x,z-o.z)<o.r+r+1.5)return false;for(const c of CHEST_SPOTS)if(Math.hypot(x-c[0],z-c[1])<5)return false;return true;}
const G={
 pBody:new THREE.CylinderGeometry(.4,.4,5,6),pWood:new THREE.ConeGeometry(.4,1.1,6),pLead:new THREE.ConeGeometry(.15,.42,6),pEr:new THREE.CylinderGeometry(.4,.4,.6,6),pBand:new THREE.CylinderGeometry(.43,.43,.35,6),
 trunk:new THREE.CylinderGeometry(.22,.32,2.4,6),canopy:new THREE.IcosahedronGeometry(1.8,0),canopy2:new THREE.IcosahedronGeometry(1.1,0),
 eraser:new THREE.BoxGeometry(2.4,1.2,1.4),sleeve:new THREE.BoxGeometry(1.1,1.26,1.46),ball:new THREE.IcosahedronGeometry(.9,1),crystal:new THREE.OctahedronGeometry(1.2,0),
 cube:new THREE.BoxGeometry(1,1,1),plane:new THREE.PlaneGeometry(1,1)
};
const PENCOL=['#f5c542','#ff6b6b','#4dabf7','#51cf66','#cc5de8'];
function pencilTree(x,z,s){const g=new THREE.Group();inked(mesh(G.pEr,mat('#f7a6b8'),g,0,.3,0));mesh(G.pBand,mat('#adb5bd',{metalness:.5,roughness:.4}),g,0,.775,0);inked(mesh(G.pBody,mat(PENCOL[Math.floor(srand()*5)]),g,0,3.45,0));inked(mesh(G.pWood,mat('#f1cfa3'),g,0,6.5,0));mesh(G.pLead,mat('#343a40'),g,0,6.85,0);g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.set(sr(-.08,.08),sr(0,TAU),sr(-.08,.08));scene.add(g);OB.push({x,z,r:.5*s});}
function doodleTree(x,z,s){const g=new THREE.Group();inked(mesh(G.trunk,mat('#8d6748'),g,0,1.2,0));inked(mesh(G.canopy,mat(srand()<.5?'#8ed081':'#a9e34b'),g,0,3.5,0),25);inked(mesh(G.canopy2,mat('#74c69d'),g,.9,4.4,.3),25);g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:.45*s});}
function eraserRock(x,z,s){const g=new THREE.Group();inked(mesh(G.eraser,mat('#f7a6b8'),g,0,.6,0));inked(mesh(G.sleeve,mat('#4dabf7'),g,.5,.6,0));g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:1.2*s});}
function paperBall(x,z,s){const m=inked(mesh(G.ball,mat('#fbfbf8'),null,x,gy(x,z)+.6*s,z),25);m.scale.setScalar(s);m.rotation.set(sr(0,3),sr(0,3),0);scene.add(m);OB.push({x,z,r:.8*s});}
function crystal(x,z,s){const m=inked(mesh(G.crystal,mat('#5b3fa8',{emissive:'#21123f'}),null,x,gy(x,z)+1.3*s*1.8,z));m.scale.set(s,s*1.8,s);m.rotation.y=sr(0,TAU);scene.add(m);OB.push({x,z,r:.9*s});}
const peakG=new THREE.ConeGeometry(1.4,3.2,3),craneG=new THREE.TetrahedronGeometry(1,0);
function origamiPeak(x,z,s){const g=new THREE.Group();inked(mesh(peakG,mat(srand()<.5?'#e7f5ff':'#f3d9fa'),g,0,1.5,0));if(srand()<.4){const c=inked(mesh(craneG,mat('#fff'),g,1.2,.6,.4));c.scale.set(.8,.5,1.4);}g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:1.1*s});}
function scatter(n,rmin,rmax,fn,smin,smax,rad){let made=0,tries=0;while(made<n&&tries<n*30){tries++;const a=sr(0,TAU),r=sr(rmin,rmax),x=Math.cos(a)*r,z=Math.sin(a)*r,s=sr(smin,smax);if(!freeSpot(x,z,rad*s))continue;fn(x,z,s);made++;}}
scatter(45,32,148,pencilTree,.8,1.3,.5);scatter(55,32,148,doodleTree,.8,1.4,.5);scatter(34,50,150,eraserRock,.7,1.4,1.2);scatter(30,32,190,paperBall,.6,1.5,.8);scatter(42,152,196,crystal,.8,1.8,.9);scatter(46,206,247,origamiPeak,.9,1.9,1.1);for(let x=-168;x<-92;x+=7){for(const s of [-1,1]){const z=20+6*Math.sin(x*.05)+s*sr(13,16);if(srand()<.7)paperBall(x,z,sr(.9,1.7));}}
{const N=170,wm=new THREE.InstancedMesh(G.cube,mat('#2a1f4d',{emissive:'#120a24'}),N),o=new THREE.Object3D();
 for(let i=0;i<N;i++){const a=i/N*TAU,h=sr(8,16),x=Math.cos(a)*(WR+6),z=Math.sin(a)*(WR+6);o.position.set(x,h/2+gy(x,z)-1,z);o.scale.set(16,h,7);o.rotation.set(0,-a+Math.PI/2,0);o.updateMatrix();wm.setMatrixAt(i,o.matrix);}
 scene.add(wm);}
/* ---------- Hexwood Hollow ---------- */
const hexTrunkG=new THREE.CylinderGeometry(.18,.42,3.2,5),hexCapG=new THREE.ConeGeometry(1.6,2.4,6),shroomStemG=new THREE.CylinderGeometry(.18,.26,.9,6),shroomCapG=new THREE.SphereGeometry(.7,10,6,0,TAU,0,Math.PI/2);
function hexTree(x,z,s){const g=new THREE.Group();const t=inked(mesh(hexTrunkG,mat('#3b2a3f'),g,0,1.6,0));t.rotation.z=sr(-.2,.2);inked(mesh(hexCapG,mat(srand()<.5?'#2b8a3e':'#5f3dc4'),g,0,3.9,0));const c2=inked(mesh(hexCapG,mat('#1b4332'),g,.3,5.1,.1));c2.scale.setScalar(.6);g.position.set(x,gy(x,z)-.15,z);g.scale.setScalar(s);g.rotation.y=sr(0,TAU);scene.add(g);OB.push({x,z,r:.5*s});}
function shroom(x,z,s){const g=new THREE.Group();inked(mesh(shroomStemG,mat('#f8f0e3'),g,0,.45,0));inked(mesh(shroomCapG,mat(srand()<.6?'#e03131':'#9c36b5'),g,0,.85,0));g.position.set(x,gy(x,z),z);g.scale.setScalar(s);scene.add(g);OB.push({x,z,r:.55*s});}
function cauldronProp(x,z,s){const g=new THREE.Group();inked(mesh(new THREE.CylinderGeometry(.9,.7,1.1,10),mat('#212529'),g,0,.55,0));const l=mesh(new THREE.CircleGeometry(.82,12),new THREE.MeshBasicMaterial({color:'#69db7c'}),g,0,1.08,0,false);l.rotation.x=-Math.PI/2;g.position.set(x,gy(x,z),z);g.scale.setScalar(s);scene.add(g);OB.push({x,z,r:.9*s});}
/* ---------- The Ancient Ruins ---------- */
const pillarG=new THREE.BoxGeometry(1.4,1,1.4),capG=new THREE.BoxGeometry(2,.5,2),obelG=new THREE.ConeGeometry(1,1,4);
function pillar(x,z,s){const g=new THREE.Group(),h=srand()<.4?sr(1.5,3):sr(5,8);const p=inked(mesh(pillarG,mat('#d8c7a4'),g,0,h/2,0));p.scale.y=h;if(h>4)inked(mesh(capG,mat('#c9b48a'),g,0,h+.25,0));g.position.set(x,gy(x,z)-.2,z);g.scale.setScalar(s);g.rotation.set(sr(-.05,.05),sr(0,TAU),sr(-.05,.05));scene.add(g);OB.push({x,z,r:1*s});}
function obelisk(x,z,s){const m=inked(mesh(obelG,mat('#a68a64',{emissive:'#1a1208'}),null,x,gy(x,z)+3*s,z));m.scale.set(s,6*s,s);m.rotation.y=Math.PI/4;scene.add(m);OB.push({x,z,r:.9*s});}
function rubble(x,z,s){const m=inked(mesh(G.cube,mat('#c9b48a'),null,x,gy(x,z)+.4*s,z));m.scale.set(1.6*s,.8*s,1.1*s);m.rotation.set(sr(-.3,.3),sr(0,3),sr(-.3,.3));scene.add(m);OB.push({x,z,r:.8*s});}
scatter(150,262,320,hexTree,.9,1.6,.5);scatter(80,260,322,shroom,.8,2,.55);scatter(14,265,318,cauldronProp,.9,1.3,.9);
scatter(70,332,388,pillar,.8,1.3,1);scatter(22,335,385,obelisk,.8,1.4,.9);scatter(70,330,390,rubble,.7,1.6,.8);
// Elder Wizard's rune circle (opening faces the middle of the world)
for(let i=0;i<24;i++){const a=i/24*TAU;const da=Math.abs(((a-Math.PI+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.45)continue;const x=ARENA3.x+Math.cos(a)*25,z=ARENA3.z+Math.sin(a)*25,h=sr(6,9);const m=inked(mesh(G.cube,mat('#d8c7a4'),null,x,gy(x,z)+h/2,z));m.scale.set(2.2,h,2.2);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:1.5});
 const rn=mesh(G.plane,new THREE.MeshBasicMaterial({color:'#9775fa'}),m,0,.1,0,false);rn.scale.set(.5,.12,1);rn.position.set(-.51,.1,0);rn.rotation.y=-Math.PI/2;}
for(let i=0;i<6;i++){const m=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#b197fc',emissive:'#3b2a6b',roughness:.3,flatShading:true}),null,ARENA3.x+sr(-28,28),sr(18,30),ARENA3.z+sr(-28,28),false));m.scale.setScalar(sr(1.5,3.5));scene.add(m);decor.push({m,s:sr(.2,.6),b:m.position.y,ph:sr(0,6)});}
// Dragon's lair: a ring of scorched crags
for(let i=0;i<28;i++){const a=i/28*TAU;const da=Math.abs(((a+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.42)continue;const x=ARENA4.x+Math.cos(a)*25,z=ARENA4.z+Math.sin(a)*25;const m=inked(mesh(peakG,mat(srand()<.5?'#495057':'#862e2e',{emissive:'#200606'}),null,x,gy(x,z)+3,z));m.scale.set(2.2,2.2,2.2);m.rotation.y=sr(0,TAU);scene.add(m);OB.push({x,z,r:2.4});}
{const lm=new THREE.MeshBasicMaterial({color:'#ff6b00',transparent:true,opacity:.55,depthWrite:false});for(let i=0;i<9;i++){const x=ARENA4.x+sr(-20,20),z=ARENA4.z+sr(-20,20),m=new THREE.Mesh(new THREE.CircleGeometry(sr(1.2,2.6),10),lm);m.rotation.x=-Math.PI/2;m.position.set(x,gy(x,z)+.08,z);scene.add(m);}}
// citadel walls
for(let i=0;i<30;i++){const a=i/30*TAU;if(Math.abs(lerpAngle(a,Math.PI/2,1)-a)<.001)continue;const da=Math.abs(((a-Math.PI/2+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.42)continue;const x=ARENA.x+Math.cos(a)*25,z=ARENA.z+Math.sin(a)*25,h=sr(5,8);const m=inked(mesh(G.cube,mat('#3b2a6b',{emissive:'#150b2c'}),null,x,h/2,z));m.scale.set(4.6,h,4.6);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:2.7});}
for(let i=0;i<7;i++){const m=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#7b5cff',emissive:'#2a1660',roughness:.3,flatShading:true}),null,ARENA.x+sr(-30,30),sr(18,32),ARENA.z+sr(-25,15),false));m.scale.setScalar(sr(2,5));scene.add(m);decor.push({m,s:sr(.2,.6),b:m.position.y,ph:sr(0,6)});}
// tesseract arena
for(let i=0;i<26;i++){const a=i/26*TAU;const da=Math.abs(((a+Math.PI/2+Math.PI)%TAU+TAU)%TAU-Math.PI);if(da<.45)continue;const x=ARENA2.x+Math.cos(a)*24,z=ARENA2.z+Math.sin(a)*24;const m=inked(mesh(peakG,mat('#d0ebff',{emissive:'#0b3a4a'}),null,x,2.6,z));m.scale.set(1.8,1.7,1.8);m.rotation.y=-a;scene.add(m);OB.push({x,z,r:2.2});}
for(let i=0;i<6;i++){const m=new THREE.LineSegments(new THREE.EdgesGeometry(G.cube),new THREE.LineBasicMaterial({color:'#15aabf'}));m.position.set(ARENA2.x+sr(-28,28),sr(16,28),ARENA2.z+sr(-10,28));m.scale.setScalar(sr(2.5,5));scene.add(m);decor.push({m,s:sr(.3,.7),b:m.position.y,ph:sr(0,6)});}
// camp
function rulerTex(){const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#ffd86b';g.fillRect(0,0,512,64);g.fillStyle='#16161d';g.font='bold 14px Nunito,sans-serif';for(let i=0;i<=100;i++){const x=6+i*5,h=i%10===0?30:i%5===0?20:11;g.fillRect(x,0,1.5,h);if(i%10===0&&i<100)g.fillText(String(i/10),x+3,50);}return new THREE.CanvasTexture(c);}
{const rm=new THREE.MeshStandardMaterial({map:rulerTex(),roughness:.7});const rg=new THREE.BoxGeometry(3.2,1,.14);
 for(let i=0;i<48;i++){const a=(i+.5)/48*TAU;let gate=false;for(const ga of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const d=Math.abs(((a-ga+Math.PI)%TAU+TAU)%TAU-Math.PI);if(d<.13)gate=true;}if(gate)continue;
  const x=Math.cos(a)*25,z=Math.sin(a)*25;const m=inked(mesh(rg,rm,null,x,.7,z));m.rotation.y=-a-Math.PI/2;scene.add(m);
  const tx=-Math.sin(a),tz=Math.cos(a);for(const o of [-1.1,0,1.1])OB.push({x:x+tx*o,z:z+tz*o,r:.6});}
 const tentG=new THREE.ConeGeometry(2.6,3.2,4);[['#ff6b6b',.785],['#4dabf7',2.356],['#51cf66',3.927],['#cc5de8',5.498]].forEach(([c,a])=>{const x=Math.cos(a)*16,z=Math.sin(a)*16;const t=inked(mesh(tentG,mat(c),null,x,1.6,z));t.rotation.y=a;scene.add(t);OB.push({x,z,r:2.2});});
 const fire=new THREE.Group();const logG=new THREE.CylinderGeometry(.16,.16,1.8,6);for(let i=0;i<3;i++){const l=inked(mesh(logG,mat('#8d6748'),fire,0,.18,0));l.rotation.set(Math.PI/2,0,i*1.05);}
 const fl=mesh(new THREE.ConeGeometry(.55,1.5,7),new THREE.MeshBasicMaterial({color:'#ff922b'}),fire,0,.9,0,false);const fl2=mesh(new THREE.ConeGeometry(.3,.9,7),new THREE.MeshBasicMaterial({color:'#ffe066'}),fire,0,.75,0,false);
 scene.add(fire);OB.push({x:0,z:0,r:1.1});decor.push({fire:fl,fire2:fl2});
 const pl=new THREE.PointLight('#ffa94d',1.1,22);pl.position.set(0,2,0);scene.add(pl);decor.push({light:pl});
 const crateG=new THREE.BoxGeometry(1.2,1.2,1.2);[[11,-7],[12.3,-6.2],[11.6,-6.7,1.2]].forEach(([x,z,y])=>{const c=inked(mesh(crateG,mat('#c98b4e'),null,x,(y||0)+.6,z));c.rotation.y=sr(0,1);scene.add(c);if(!y)OB.push({x,z,r:.8});});
 const sg=sprite(textMat('Margin Camp · Safe Zone',{size:40}),7);sg.position.set(0,6.5,0);scene.add(sg);
 const poleG=new THREE.CylinderGeometry(.08,.08,6,6),flagG=new THREE.PlaneGeometry(1.8,1.1);[[0,-27],[27,0],[0,27],[-27,0]].forEach(([x,z],i)=>{for(const s of [-1,1]){const ox=z?s*3.6:0,oz=x?s*3.6:0;mesh(poleG,INK(),scene,x+ox,3,z+oz);const f=mesh(flagG,new THREE.MeshStandardMaterial({color:PENCOL[i+1],side:THREE.DoubleSide}),scene,x+ox+.9,5.3,z+oz,false);f.rotation.y=x?Math.PI/2:0;if(x)f.position.set(x+ox,5.3,z+oz+.9);decor.push({flag:f,ph:i+s});}});
}
function INK(){return mat('#16161d',{flatShading:false,roughness:.55});}

/* ---------- stickmen ---------- */
const limbG=new THREE.CylinderGeometry(.07,.07,1,6);limbG.translate(0,-.5,0);
const headG=new THREE.SphereGeometry(.3,16,12),eyeG=new THREE.SphereGeometry(.055,8,6),bandG=new THREE.TorusGeometry(.3,.05,6,20),scarfG=new THREE.BoxGeometry(.34,.12,.3),tailG=new THREE.BoxGeometry(.1,.35,.06);
const gripG=new THREE.BoxGeometry(.1,.22,.12),barrelG=new THREE.CylinderGeometry(.045,.045,.28,8);barrelG.rotateX(Math.PI/2);
const EYE=new THREE.MeshBasicMaterial({color:'#ffffff'}), gunGeo={};
function makeStick(col,hat){
 const g=new THREE.Group(),ink=INK();
 mesh(limbG,ink,g,0,1.52,0).scale.set(1.2,.58,1.2);
 const head=mesh(headG,ink,g,0,1.84,0);
 mesh(eyeG,EYE,head,.1,.04,.26,false);mesh(eyeG,EYE,head,-.1,.04,.26,false);
 const band=mesh(bandG,mat(col),head,0,.08,0);band.rotation.x=Math.PI/2;
 mesh(scarfG,mat(col),g,0,1.5,0);const tail=mesh(tailG,mat(col),g,.08,1.36,-.2);tail.rotation.x=.5;
 const limb=(x,y,len)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);mesh(limbG,ink,p).scale.y=len;return p;};
 const armR=limb(-.19,1.45,.66),armL=limb(.19,1.45,.66),legR=limb(-.13,.95,.95),legL=limb(.13,.95,.95);
 if(hat==='cone')mesh(new THREE.ConeGeometry(.34,.62,8),mat('#ffb020'),head,0,.43,0);
 if(hat==='beanie'){mesh(new THREE.SphereGeometry(.33,12,8,0,TAU,0,Math.PI/2),mat('#e03131'),head,0,.08,0);mesh(new THREE.SphereGeometry(.09,8,6),mat('#fff'),head,0,.43,0);}
 if(hat==='crown'){const cr=mesh(new THREE.CylinderGeometry(.3,.27,.22,5,1,true),mat('#f5c542',{metalness:.6,roughness:.3,side:THREE.DoubleSide}),head,0,.36,0);for(let k=0;k<5;k++){const a=k/5*TAU;mesh(new THREE.ConeGeometry(.06,.16,4),mat('#f5c542',{metalness:.6,roughness:.3}),head,Math.cos(a)*.28,.53,Math.sin(a)*.28);}}
 if(hat==='tophat'){mesh(new THREE.CylinderGeometry(.42,.42,.04,16),INK(),head,0,.27,0);mesh(new THREE.CylinderGeometry(.25,.27,.5,14),INK(),head,0,.52,0);mesh(new THREE.CylinderGeometry(.272,.272,.08,14),mat('#e03131'),head,0,.33,0);}
 if(hat==='horns'){for(const s of [-1,1]){const h=mesh(new THREE.ConeGeometry(.07,.32,5),mat('#22b8cf',{emissive:'#0b3a4a'}),head,s*.2,.32,0);h.rotation.z=-s*.5;}}
 if(hat==='cap'){mesh(new THREE.CylinderGeometry(.33,.33,.16,12),mat('#2f3b8f'),head,0,.27,0);mesh(new THREE.BoxGeometry(.4,.04,.26),mat('#2f3b8f'),head,0,.2,.3);}
 scene.add(g);
 return {g,head,armR,armL,legR,legL,gun:null,gunLen:.5,phase:Math.random()*6};
}
function setGun(st,key){
 if(st.gun)st.armR.remove(st.gun);const W=WEAPONS[key];
 if(!gunGeo[key])gunGeo[key]=new THREE.BoxGeometry(.14,.18,W.len);
 const gg=new THREE.Group();inked(mesh(gunGeo[key],mat(W.col),gg,0,0,W.len/2-.12));mesh(gripG,INK(),gg,0,-.14,0);mesh(barrelG,INK(),gg,0,.01,W.len-.12+.12);
 if(key==='launcher')mesh(new THREE.CylinderGeometry(.16,.16,.3,10),mat('#16161d'),gg,0,.12,.1).rotation.x=Math.PI/2;
 gg.rotation.x=Math.PI/2;gg.position.y=-.62;st.armR.add(gg);st.gun=gg;st.gunLen=W.len+.12;
}
function animStick(st,spd,dt,aim,pitch=0,air=false){
 const k=Math.min(1,spd/6);if(k>.05)st.phase+=dt*(4+spd*1.3);
 const sw=Math.sin(st.phase)*.85*k;
 if(air){st.legR.rotation.x=-.6;st.legL.rotation.x=.4;}else{st.legR.rotation.x=sw;st.legL.rotation.x=-sw;}
 if(aim){st.armR.rotation.set(-Math.PI/2-pitch,0,.12);st.armL.rotation.set(-Math.PI/2-pitch+.05,0,-.42);}
 else{st.armR.rotation.set(-sw*.8,0,.12);st.armL.rotation.set(sw*.8,0,-.12);}
 st.head.position.y=1.84+Math.abs(Math.sin(st.phase))*.05*k;
}
const muzzleOf=st=>{st.g.updateMatrixWorld(true);return st.gun.localToWorld(new V3(0,.01,st.gunLen));};

/* ---------- player ---------- */
const player={pos:new V3(0,0,-7),vel:new V3(),yaw:0,pitch:-.08,onGround:true,stick:makeStick('#ff4d6d')};player.stick.g.rotation.order='YXZ';
function recolorPlayer(){const old=player.stick;scene.remove(old.g);player.stick=makeStick(safeColP(P.cos.col),P.cos.hat);player.stick.g.rotation.order='YXZ';const w=P.weapons[P.cur];setGun(player.stick,w?w.key:'pencil');}
const safeColP=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:'#ff4d6d';
const PE={pos:player.pos,isPlayer:true};
let started=false,dead=false,deadT=0,invuln=0;
const alive=ent=>ent===PE?(started&&!dead&&P.hp>0):!ent.dead;
const inCampPos=q=>q.x*q.x+q.z*q.z<26*26, inCamp=()=>inCampPos(player.pos);
const distToPlayer=v=>Math.hypot(v.x-player.pos.x,v.z-player.pos.z);

/* ---------- NPCs ---------- */
const npcs=[];
function makeNPC(kind,name,col,hat,x,z,tag){const st=makeStick(col,hat);st.g.position.set(x,0,z);st.g.rotation.y=Math.atan2(-x,-z);animStick(st,0,0,false);const lb=sprite(textMat(name,{size:34}),3.4);lb.position.y=2.7;st.g.add(lb);let mk=null;if(tag){mk=sprite(textMat(tag,{size:58,bg:'#ffd43b',w:128,h:96}),1.2);mk.scale.set(.9,.68,1);mk.position.y=3.4;st.g.add(mk);}npcs.push({kind,st,pos:new V3(x,0,z),mk});}
makeNPC('shop','Quartermaster Nib · Shop','#ffb020','cone',9,-4,'$');
makeNPC('quest','Captain Ink · Quests','#4dabf7','cap',-9,-4,'!');
makeNPC('gate','Gatekeeper Quill · Dungeons','#e64980','horns',0,10,'⚔');


/* ---------- pet models ---------- */
const petG={body:new THREE.IcosahedronGeometry(.3,1),ear:new THREE.ConeGeometry(.09,.24,5),flop:new THREE.BoxGeometry(.08,.22,.14),long:new THREE.BoxGeometry(.07,.38,.05),shell:new THREE.SphereGeometry(.36,10,6,0,TAU,0,Math.PI/2),wing:new THREE.PlaneGeometry(.55,.26),glow:new THREE.SphereGeometry(.16,10,8),eye:new THREE.SphereGeometry(.05,8,6),beye:new THREE.SphereGeometry(.1,10,8),tail:new THREE.ConeGeometry(.09,.4,5)};
const petWhite=new THREE.MeshBasicMaterial({color:'#ffffff'});
function makePet(key){
 const d=PETS[key],g=new THREE.Group(),c=mat(d.col),ink=INK(),root=new THREE.Group();g.add(root);
 const body=inked(mesh(petG.body,c,root),30);
 const wingM=new THREE.MeshStandardMaterial({color:d.col,side:THREE.DoubleSide,transparent:true,opacity:.85});const wings=[];
 const E=(x,y,z,big)=>{if(big){mesh(petG.beye,petWhite,root,x,y,z,false);mesh(petG.eye,ink,root,x,y,z+.07,false);}else mesh(petG.eye,ink,root,x,y,z,false);};
 if(key==='pup'){E(.1,.08,.26);E(-.1,.08,.26);const a=mesh(petG.flop,mat('#a0673a'),root,.24,.14,0);a.rotation.z=-.4;const b=mesh(petG.flop,mat('#a0673a'),root,-.24,.14,0);b.rotation.z=.4;const t=mesh(petG.tail,c,root,0,.1,-.32);t.rotation.x=-1;}
 if(key==='turtle'){body.scale.set(1,.65,1.1);inked(mesh(petG.shell,mat('#2b8a3e'),root,0,.05,0),30);E(.08,.02,.3);E(-.08,.02,.3);}
 if(key==='fox'){E(.1,.07,.26);E(-.1,.07,.26);mesh(petG.ear,c,root,.13,.32,0);mesh(petG.ear,c,root,-.13,.32,0);const t=mesh(petG.tail,mat('#fff4e6'),root,0,.08,-.36);t.rotation.x=-1.3;t.scale.setScalar(1.4);}
 if(key==='bunny'){E(.1,.06,.26);E(-.1,.06,.26);const a=mesh(petG.long,c,root,.09,.42,0);a.rotation.z=-.15;const b=mesh(petG.long,c,root,-.09,.42,0);b.rotation.z=.15;}
 if(key==='firefly'){body.scale.setScalar(.6);E(.06,.05,.16);E(-.06,.05,.16);const gl=mesh(petG.glow,new THREE.MeshBasicMaterial({color:'#f4fce3'}),root,0,-.05,-.2,false);gl.scale.set(1,1,1.4);}
 if(key==='owl'){E(.11,.06,.22,true);E(-.11,.06,.22,true);mesh(petG.ear,c,root,.15,.3,0);mesh(petG.ear,c,root,-.15,.3,0);}
 if(key==='dragon'){E(.1,.08,.26);E(-.1,.08,.26);mesh(petG.ear,mat('#f5c542'),root,.1,.32,.05);mesh(petG.ear,mat('#f5c542'),root,-.1,.32,.05);const t=mesh(petG.tail,c,root,0,0,-.38);t.rotation.x=-1.4;}
 if(d.fly||key==='owl'){for(const s of [1,-1]){const w=new THREE.Mesh(petG.wing,wingM);w.position.set(s*.32,.05,-.05);w.rotation.y=s*.2;root.add(w);wings.push({w,s});}}
 scene.add(g);return {g,root,wings,key,fly:!!d.fly,ph:Math.random()*6};
}
function disposePet(o){if(o)scene.remove(o.g);}
;
/* ===== fx.js ===== */
'use strict';
/* ================= PROJECTILES & FX ================= */
const ebul=[],rockets=[],tracers=[],debris=[],rings=[],flashes=[];
const bulG=new THREE.BoxGeometry(.42,.42,.42);
for(let i=0;i<90;i++){const m=new THREE.Mesh(bulG,new THREE.MeshBasicMaterial({color:'#7b5cff'}));m.visible=false;scene.add(m);ebul.push({m,v:new V3(),life:0,on:false,dmg:0,src:null});}
const ECOL=['#7b5cff','#ff3b5c','#e64980','#22b8cf','#ffd43b'];
function shootE(o,v,dmg,col,src,vis,noNet){const b=ebul.find(b=>!b.on);if(!b)return;b.on=true;b.m.visible=true;b.m.position.copy(o);b.v.copy(v);b.life=3.2;b.dmg=dmg;b.src=src;b.vis=!!vis;b.m.material.color.set(col);if(isHost&&!vis&&!noNet&&netActive())netEv(['b',Math.round(o.x*10),Math.round(o.y*10),Math.round(o.z*10),Math.round(v.x*10),Math.round(v.y*10),Math.round(v.z*10),ECOL.indexOf(col)]);}
const rocketG=new THREE.SphereGeometry(.28,10,8);
for(let i=0;i<8;i++){const m=new THREE.Mesh(rocketG,new THREE.MeshBasicMaterial({color:'#16161d'}));m.visible=false;scene.add(m);rockets.push({m,v:new V3(),life:0,on:false,dmg:0,rad:6});}
function spawnRocket(o,dir,dmg,rad){const r=rockets.find(r=>!r.on);if(!r)return;r.on=true;r.m.visible=true;r.m.position.copy(o);r.v.copy(dir).multiplyScalar(50);r.life=3;r.dmg=dmg;r.rad=rad;}
function explode(pos,dmg,rad){
 burst(pos,'#7b5cff',22,10,.3);burst(pos,'#16161d',12,8,.22);ring(pos,rad,'#7b5cff',.4);flash(pos,rad*.6,'#b197fc');
 const d=distToPlayer(pos);if(d<50){SFX.boom(.4);shake=Math.max(shake,.25*(1-d/50));}
 for(const e of enemies){if(!e.alive)continue;const c=enemyCenter(e),dd=c.distanceTo(pos)-e.t.s*.5;if(dd<rad){const crit=Math.random()<D.crit;const kd=c.clone().sub(pos).setY(0).normalize();hitEnemy(e,Math.round(dmg*(1-Math.max(0,dd)/rad*.6)*(crit?1.8:1)),PE,crit,c,kd,5);}}
 pvpSplash(pos,dmg,rad);
}
const trG=new THREE.CylinderGeometry(.035,.035,1,5);trG.rotateX(Math.PI/2);trG.translate(0,0,.5);
for(let i=0;i<48;i++){const m=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({color:'#16161d',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);tracers.push({m,life:0});}
let trI=0;
function tracer(a,b,col,w=1,dur=.08){const t=tracers[trI=(trI+1)%tracers.length];t.m.visible=true;t.m.position.copy(a);t.m.lookAt(b);t.m.scale.set(w,w,Math.max(.01,a.distanceTo(b)));t.m.material.color.set(col);t.m.material.opacity=.9;t.life=t.max=dur;}
for(let i=0;i<180;i++){const m=new THREE.Mesh(G.cube,mat('#ffffff'));m.visible=false;m.castShadow=false;scene.add(m);debris.push({m,v:new V3(),life:0,sp:new V3(),s:1});}
let dbI=0;
function burst(pos,col,n,spd=8,size=.3){const mt=mat(col,{roughness:.45});for(let i=0;i<n;i++){const d=debris[dbI=(dbI+1)%debris.length];d.m.material=mt;d.m.visible=true;d.m.position.copy(pos);d.v.set(rand(-1,1),rand(.3,1.4),rand(-1,1)).normalize().multiplyScalar(spd*rand(.4,1));d.life=rand(.6,1.2);d.s=size*rand(.6,1.3);d.m.scale.setScalar(d.s);d.sp.set(rand(-8,8),rand(-8,8),0);}}
const ringG=new THREE.RingGeometry(.85,1,48);
for(let i=0;i<10;i++){const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);rings.push({m,life:0,dur:1,rad:1});}
function ring(pos,rad,col,dur){const r=rings.find(r=>r.life<=0)||rings[0];r.m.visible=true;r.m.position.set(pos.x,gy(pos.x,pos.z)+.12,pos.z);r.m.material.color.set(col);r.life=r.dur=dur;r.rad=rad;}
const flG=new THREE.SphereGeometry(1,14,10);
for(let i=0;i<6;i++){const m=new THREE.Mesh(flG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);flashes.push({m,life:0,rad:1});}
function flash(pos,rad,col){const f=flashes.find(f=>f.life<=0)||flashes[0];f.m.visible=true;f.m.position.copy(pos);f.m.material.color.set(col);f.life=.25;f.rad=rad;}
const muzM=new THREE.Mesh(new THREE.OctahedronGeometry(.2,0),new THREE.MeshBasicMaterial({color:'#ffe066'}));muzM.visible=false;scene.add(muzM);
let muzT=0,hitSnd=0,shake=0;


/* ink splats (kill decals) */
const splatTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';for(let i=0;i<14;i++){const a=Math.random()*TAU,d=Math.random()*38,r=8+Math.random()*22;g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,r,0,TAU);g.fill();}for(let i=0;i<10;i++){const a=Math.random()*TAU,d=44+Math.random()*16;g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,2+Math.random()*4,0,TAU);g.fill();}return new THREE.CanvasTexture(c);})();
const splats=[];const splatG=new THREE.PlaneGeometry(1,1);splatG.rotateX(-Math.PI/2);
for(let i=0;i<50;i++){const m=new THREE.Mesh(splatG,new THREE.MeshBasicMaterial({map:splatTex,color:'#16161d',transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;scene.add(m);splats.push({m,life:0});}
let spI=0;
function splat(x,z,size,col){const s=splats[spI=(spI+1)%splats.length];s.m.visible=true;s.m.position.set(x,gy(x,z)+.06,z);s.m.rotation.y=Math.random()*TAU;s.m.scale.setScalar(size);s.m.material.color.set(Math.random()<.5?'#16161d':col);s.m.material.opacity=.6;s.life=25;}
/* cosmetic trails */
const trails=[];const trailG=new THREE.OctahedronGeometry(.09,0);
for(let i=0;i<90;i++){const m=new THREE.Mesh(trailG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);trails.push({m,life:0,vy:0});}
let tlI=0;const TRAILCOL={ink:()=> '#16161d',sparkle:()=>Math.random()<.5?'#fff3bf':'#ffffff',rainbow:()=>'hsl('+((performance.now()/6)%360|0)+',90%,60%)',flame:()=>Math.random()<.5?'#ff922b':'#ffd43b',snow:()=>Math.random()<.5?'#e7f5ff':'#ffffff'};
function trailPuff(pos,kind){const f=TRAILCOL[kind];if(!f)return;const t=trails[tlI=(tlI+1)%trails.length];t.m.visible=true;t.m.position.set(pos.x+rand(-.25,.25),pos.y+rand(.1,.6),pos.z+rand(-.25,.25));t.m.material.color.set(f());t.m.material.opacity=.9;t.life=.8;t.vy=kind==='ink'?-1.5:kind==='flame'?1.6:.6;t.m.scale.setScalar(kind==='flame'?1.5:1);}
/* lancer laser lines + warden shields */
const laserM=new THREE.LineBasicMaterial({color:'#ff2d55',transparent:true,opacity:.8});
function setLaser(e,on,to){if(!e.laser){if(!on)return;const g=new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]);e.laser=new THREE.Line(g,laserM);e.laser.frustumCulled=false;scene.add(e.laser);}
 e.laser.visible=on;if(on){const p=e.laser.geometry.attributes.position,o=enemyCenter(e);p.setXYZ(0,o.x,o.y,o.z);p.setXYZ(1,to.x,to.y,to.z);p.needsUpdate=true;}}
const shieldG=new THREE.SphereGeometry(1,16,12),shieldM=new THREE.MeshBasicMaterial({color:'#4dabf7',transparent:true,opacity:.22,depthWrite:false});
function setShield(e,on){if(!e.shieldM){if(!on)return;e.shieldM=new THREE.Mesh(shieldG,shieldM);e.shieldM.scale.setScalar(e.t.s*.95+.4);e.cube.parent.add(e.shieldM);}e.shieldM.visible=on;if(on)e.shieldM.position.y=e.cube.position.y;}
function updFx(dt){
 for(const b of ebul){if(!b.on)continue;b.life-=dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*8;b.m.rotation.y+=dt*6;const q=b.m.position;let kill=b.life<=0||q.y<gy(q.x,q.z)+.05||(q.x*q.x+q.z*q.z<25*25);
  if(!kill&&!b.vis){const chk=ent=>{if(!alive(ent))return false;const dx=q.x-ent.pos.x,dz=q.z-ent.pos.z,dy=q.y-ent.pos.y;return dx*dx+dz*dz<.6&&dy>-.2&&dy<2.2;};if(chk(PE)){hurt(PE,b.dmg,b.src);kill=true;}else for(const a of remoteEnts())if(chk(a)){hurt(a,b.dmg,b.src);kill=true;break;}}
  if(kill){b.on=false;b.m.visible=false;}}
 for(const r of rockets){if(!r.on)continue;r.life-=dt;r.v.y-=4*dt;r.m.position.addScaledVector(r.v,dt);const q=r.m.position;let boom=r.life<=0||q.y<gy(q.x,q.z)+.15;if(!boom)for(const e of enemies){if(e.alive&&enemyCenter(e).distanceTo(q)<e.t.s*.72+.35){boom=true;break;}}if(!boom&&pvpOn)for(const o of others.values())if(canPvp(o)&&o.st.g.position.distanceTo(q)<1.6){boom=true;break;}if(Math.random()<.6)burst(q,'#7b5cff',1,1,.12);if(boom){r.on=false;r.m.visible=false;explode(q.clone(),r.dmg,r.rad);}}
 for(const t of tracers)if(t.life>0){t.life-=dt;t.m.material.opacity=Math.max(0,t.life/t.max)*.9;if(t.life<=0)t.m.visible=false;}
 for(const d of debris)if(d.life>0){d.life-=dt;d.v.y-=20*dt;d.m.position.addScaledVector(d.v,dt);const fl=gy(d.m.position.x,d.m.position.z)+d.s/2;if(d.m.position.y<fl){d.m.position.y=fl;d.v.y*=-.35;d.v.x*=.7;d.v.z*=.7;}d.m.rotation.x+=d.sp.x*dt;d.m.rotation.y+=d.sp.y*dt;if(d.life<.3)d.m.scale.setScalar(Math.max(.001,d.s*d.life/.3));if(d.life<=0)d.m.visible=false;}
 for(const r of rings)if(r.life>0){r.life-=dt;const k=1-r.life/r.dur;r.m.scale.setScalar(.3+k*r.rad);r.m.material.opacity=(1-k)*.8;if(r.life<=0)r.m.visible=false;}
 for(const f of flashes)if(f.life>0){f.life-=dt;const k=1-f.life/.25;f.m.scale.setScalar(.2+k*f.rad);f.m.material.opacity=(1-k)*.7;if(f.life<=0)f.m.visible=false;}
 for(const s of splats)if(s.life>0){s.life-=dt;if(s.life<5)s.m.material.opacity=.6*s.life/5;if(s.life<=0)s.m.visible=false;}
 for(const t of trails)if(t.life>0){t.life-=dt;t.m.position.y+=t.vy*dt;t.m.material.opacity=t.life/.8*.9;if(t.life<=0)t.m.visible=false;}
}
;
/* ===== enemies.js ===== */
'use strict';
/* ================= ENEMIES ================= */
let enemies=[],eidN=1;
const fillG=new THREE.PlaneGeometry(1,1);fillG.translate(.5,0,0);
const barBgM=new THREE.MeshBasicMaterial({color:'#16161d',depthWrite:false}),barFgM=new THREE.MeshBasicMaterial({color:'#ff4d6d',depthWrite:false});
const slitM=new THREE.MeshBasicMaterial({color:'#fff6a8'}),bossSlitM=new THREE.MeshBasicMaterial({color:'#ff3b5c'});
const labelCache=new Map();
function enemyLabel(type,lvl){const hard=lvl>P.lvl+2;const k=type+lvl+hard;if(!labelCache.has(k))labelCache.set(k,textMat(ET[type].boss?ET[type].n:`Lv${lvl} ${ET[type].n}`,{size:36,col:hard?'#e03131':'#16161d'}));return labelCache.get(k);}
function spawnEnemy(type,x,z,lvl,zone,id){
 const t=ET[type],s=t.s,g=new THREE.Group();
 const tess=type==='tesseract';
 const m=new THREE.MeshStandardMaterial({color:t.col,roughness:.35,metalness:.08,flatShading:true,transparent:tess,opacity:tess?.3:1,depthWrite:!tess});
 const baseEm=new THREE.Color(type==='golden'?'#6b4f00':type==='monolith'?'#160c2e':tess?'#0b3a4a':'#000000');m.emissive.copy(baseEm);
 const cube=inked(mesh(G.cube,m,g,0,s/2,0));cube.scale.setScalar(s);cube.rotation.order='YXZ';
 if(t.flat)cube.scale.set(s,s*.28,s);
 let inner=null;
 if(tess){inner=inked(mesh(G.cube,new THREE.MeshStandardMaterial({color:'#0b7285',emissive:'#063c47',roughness:.3,flatShading:true}),cube));inner.scale.setScalar(.48);}
 else{const slit=mesh(G.plane,t.boss?bossSlitM:slitM,cube,0,.12,.505,false);slit.scale.set(t.boss?.7:.55,t.boss?.12:.16,1);}
 const bar=new THREE.Group();mesh(G.plane,barBgM,bar,0,0,0,false).scale.set(1.75,.24,1);const fill=mesh(fillG,barFgM,bar,-.8,0,.01,false);fill.scale.set(1.6,.14,1);bar.position.y=s+.85;bar.visible=false;g.add(bar);
 const label=new THREE.Sprite(enemyLabel(type,lvl));label.scale.set(2.6,2.6*96/512,1);label.position.y=s+1.35;label.visible=false;g.add(label);
 g.position.set(x,gy(x,z),z);scene.add(g);
 const boss=!!t.boss;
 const e={id:id||eidN++,type,t,lvl,zone,g,cube,inner,mat:m,baseEm,bar,fill,label,alive:true,hp:boss?t.hp:Math.round(t.hp*(1+(lvl-1)*.28)),dmg:boss?t.dmg:t.dmg*(1+(lvl-1)*.16),home:new V3(x,0,z),wander:new V3(x,0,z),wt:0,think:Math.random()*.4,cd:rand(.5,1.5),flash:0,anim:Math.random()*6,target:null,threat:null,tag:false,windup:0,strafe:Math.random()<.5?1:-1,spMul:rand(.9,1.1),life:type==='golden'?90:null,kb:new V3(),shieldT:0,aimT:0,aimAt:new V3()};
 if(t.fly){e.altC=t.fly;e.dive=0;e.wings=[];const wm=new THREE.MeshLambertMaterial({color:t.col,side:THREE.DoubleSide});
  for(const sd of [-1,1]){const w=new THREE.Mesh(G.plane,wm);w.scale.set(1.5,.7,1);w.position.set(sd*.95,.15,0);w.rotation.x=-Math.PI/2;const piv=new THREE.Group();piv.add(w);piv.userData.sd=sd;cube.add(piv);e.wings.push(piv);}}
 e.maxhp=e.hp;if(boss){e.label.scale.set(6,6*96/512,1);e.label.position.y=s+4;}
 decorate(e);
 enemies.push(e);return e;
}
const enemyCenter=e=>new V3(e.g.position.x,e.g.position.y+e.cube.position.y,e.g.position.z);
function removeEnemy(e){e.alive=false;scene.remove(e.g);e.mat.dispose();if(e.laser){scene.remove(e.laser);e.laser.geometry.dispose();}if(e===petS.mark)petS.mark=null;}
function findTarget(p,r){let best=null,bd=r*r;const c=ent=>{if(!alive(ent))return;const q=ent.pos;if(inCampPos(q))return;const dx=q.x-p.x,dz=q.z-p.z,d2=(dx*dx+dz*dz)*tauntMul(ent)*tauntMul(ent);if(d2<bd){bd=d2;best=ent;}};c(PE);for(const a of remoteEnts())c(a);return best;}
function collide(p,rad,camp){
 for(const o of OB){const dx=p.x-o.x,dz=p.z-o.z,rr2=o.r+rad;if(Math.abs(dx)<rr2&&Math.abs(dz)<rr2){const d2=dx*dx+dz*dz;if(d2<rr2*rr2){const d=Math.sqrt(d2)||.01;p.x=o.x+dx/d*rr2;p.z=o.z+dz/d*rr2;}}}
 if(p.x>INST_X){clampInst(p,rad);return;}
 const r=Math.hypot(p.x,p.z);if(r>WR-1.5){p.x*=(WR-1.5)/r;p.z*=(WR-1.5)/r;}
 if(camp&&r<27.5){const k=27.5/(r||.01);p.x*=k;p.z*=k;}
}
function newWander(e){for(let i=0;i<6;i++){const x=e.home.x+rand(-18,18),z=e.home.z+rand(-18,18);if(Math.hypot(x,z)>30&&Math.hypot(x,z)<WR-4){e.wander.set(x,0,z);return;}}e.wander.copy(e.home);}
function hurtAround(p,rad,dmg,src){const hit=ent=>{if(alive(ent)&&Math.hypot(ent.pos.x-p.x,ent.pos.z-p.z)<rad)hurt(ent,dmg,src);};hit(PE);for(const a of remoteEnts())hit(a);}
function shootRing(x,y,z,n,off,spd,dmg,col,arc,src){
 arc=arc||TAU;for(let i=0;i<n;i++){const a=off+(arc===TAU?i/n*TAU:(i/(n-1)-.5)*arc),dx=Math.cos(a),dz=Math.sin(a);shootE(new V3(x+dx*1.5,y,z+dz*1.5),new V3(dx*spd,0,dz*spd),dmg,col,src,false,true);}
 if(netActive())netEv(['r',Math.round(x*10),Math.round(z*10),n,Math.round(off*100),Math.round(spd*10),ECOL.indexOf(col),Math.round(y*10),Math.round(arc*100)]);
 if(distToPlayer({x,z})<60)SFX.bolt();
}
function updEnemy(e,dt){
 const t=e.t,p=e.g.position,c=e.cube,s=t.s;
 e.anim+=dt;e.think-=dt;e.cd-=dt;
 if(e.flash>0){e.flash-=dt;e.mat.emissive.setRGB(.9,.9,.9);}else e.mat.emissive.copy(e.baseEm);
 const near=distToPlayer(p);
 const show=near<38&&(e.hp<e.maxhp||e.target||near<20);
 e.label.visible=show;e.bar.visible=show&&!t.boss;
 if(e.bar.visible){e.fill.scale.x=Math.max(.001,e.hp/e.maxhp)*1.6;e.bar.quaternion.copy(camera.quaternion);}
 if(e.shieldT>0)e.shieldT-=dt;setShield(e,e.shieldT>0);
 if(t.ai==='boss')return updBoss(e,dt);
 if(t.ai==='boss2')return updBoss2(e,dt);
 if(t.ai==='elder')return updElder(e,dt);
 if(t.ai==='dragon')return updDragon(e,dt);
 if(t.ai==='mecha')return updMecha(e,dt);
 if(e.rotors)for(const r of e.rotors)r.rotation.y+=dt*30*r.userData.spin;
 if(e.spin)e.spin.rotation.z+=dt*2;
 if(e.life!=null){e.life-=dt;if(e.life<=0){removeEnemy(e);toast('The Golden Cube slipped away…');return;}}
 if(e.target&&(!alive(e.target)||inCampPos(e.target.pos)))e.target=null;
 if(e.think<=0){e.think=.35+Math.random()*.2;
  if(t.ai==='flee')e.threat=findTarget(p,22);
  else{if(e.target&&Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>(e.tag?60:t.ai==='sniper'?48:36))e.target=null;if(!e.target)e.target=findTarget(p,e.tag?40:t.ai==='sniper'?38:24);}
  if(t.ai==='support')for(const o of enemies)if(o!==e&&o.alive&&!o.t.boss&&o.g.position.distanceTo(p)<9)o.shieldT=.8;}
 let mvx=0,mvz=0,face=null,sp=t.sp*e.spMul;
 if(Math.hypot(p.x-e.home.x,p.z-e.home.z)>75){e.target=null;e.tag=false;e.wander.copy(e.home);}
 if(t.ai!=='sniper'||e.aimT<=0)setLaser(e,false);
 if(e.windup>0){e.windup-=dt;sp=0;if(e.windup<=0){ring(p,5.5,'#ff9f1c',.45);burst(new V3(p.x,p.y+.3,p.z),'#c9b79c',12,7,.25);hurtAround(p,5.5,e.dmg,e);if(t.slamFx==='poison'){statusAround(p,5.5,'poison',5,e.dmg*.18);burst(new V3(p.x,p.y+.5,p.z),'#40c057',14,6,.2);}if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),55]);const d=near;if(d<30){shake=Math.max(shake,.45*(1-d/30));SFX.boom(.25);}}}
 else if(e.target&&t.ai!=='flee'){
  const tp=e.target.pos,dx=tp.x-p.x,dz=tp.z-p.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;face=Math.atan2(nx,nz);
  if(t.ai==='melee'||t.ai==='glitch'){if(t.ai==='glitch')aiGlitch(e,dt,tp,d);if(d>t.rng+s*.45){mvx=nx;mvz=nz;}else if(e.cd<=0){e.cd=t.cd;hurt(e.target,e.dmg,e);e.lunge=.2;}}
  else if(t.ai==='turret')aiTurret(e,dt,tp,d);
  else if(t.ai==='ranged'||t.ai==='support'){const far=t.ai==='support'?18:19,close=t.ai==='support'?12:11;if(d>far){mvx=nx;mvz=nz;}else if(d<close){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.6;mvz=nx*e.strafe*.6;if(Math.random()<dt*.4)e.strafe*=-1;}
   if(e.cd<=0&&d<32){e.cd=t.cd*rand(.8,1.25);const o=enemyCenter(e);const aim=new V3(tp.x+rand(-.8,.8),tp.y+1.2+rand(-.4,.4),tp.z+rand(-.8,.8));shootE(o,aim.sub(o).normalize().multiplyScalar(21),e.dmg,t.ai==='support'?'#22b8cf':'#7b5cff',e);if(near<40)SFX.bolt();}}
  else if(t.ai==='sniper'){
   if(e.aimT>0){e.aimT-=dt;sp=0;e.aimAt.set(tp.x,tp.y+1.2,tp.z);setLaser(e,true,e.aimAt);
    if(e.aimT<=0){setLaser(e,false);const o=enemyCenter(e);shootE(o,e.aimAt.clone().sub(o).normalize().multiplyScalar(70),e.dmg,'#e64980',e);if(near<50)tone(1200,.12,'sawtooth',.06,.3);e.cd=t.cd*rand(.8,1.2);}}
   else{if(d>30){mvx=nx;mvz=nz;}else if(d<20){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.4;mvz=nx*e.strafe*.4;if(Math.random()<dt*.3)e.strafe*=-1;}
    if(e.cd<=0&&d<42){e.aimT=1.15;if(near<45)tone(880,.5,'sine',.035,1.6);}}}
  else if(t.ai==='swoop'){ // circle overhead, then dive at the target
   if(e.dive>0){e.dive-=dt;mvx=nx;mvz=nz;sp=t.sp*2.3;if(d<t.rng&&!e.hitDone&&e.altC<3){e.hitDone=true;hurt(e.target,e.dmg,e);e.dive=Math.min(e.dive,.3);}}
   else{if(d>10){mvx=nx;mvz=nz;}else{mvx=-nz*e.strafe;mvz=nx*e.strafe;if(Math.random()<dt*.3)e.strafe*=-1;}
    if(e.cd<=0&&d<16){e.dive=1.15;e.cd=t.cd*rand(.85,1.2);e.hitDone=false;if(near<40)tone(520,.35,'sawtooth',.04,.2);}}}
  else if(t.ai==='slam'){if(d>t.rng){mvx=nx;mvz=nz;}else if(e.cd<=0){e.windup=.75;e.cd=t.cd;}}
  else if(t.ai==='witch'||t.ai==='drake'){if(d>19){mvx=nx;mvz=nz;}else if(d<11){mvx=-nx;mvz=-nz;}else{mvx=-nz*e.strafe*.6;mvz=nx*e.strafe*.6;if(Math.random()<dt*.4)e.strafe*=-1;}
   if(e.cd<=0&&d<26){e.cd=t.cd*rand(.85,1.25);if(t.ai==='witch')witchThrow(e,e.target);else{const o=enemyCenter(e),aim=new V3(tp.x+rand(-.6,.6),tp.y+1.1,tp.z+rand(-.6,.6));shootE(o,aim.sub(o).normalize().multiplyScalar(23),e.dmg,'#fd7e14',e);if(near<40)noise(.25,.1,700,.6);}}}
  else if(t.ai==='broom'){if(d>13){mvx=nx;mvz=nz;}else{mvx=-nz*e.strafe;mvz=nx*e.strafe;if(Math.random()<dt*.3)e.strafe*=-1;}
   if(e.cd<=0&&d<22){e.cd=t.cd*rand(.85,1.2);witchThrow(e,e.target);}}
 }else if(t.ai==='flee'&&e.threat){const dx=p.x-e.threat.pos.x,dz=p.z-e.threat.pos.z,d=Math.hypot(dx,dz)||1;mvx=dx/d;mvz=dz/d;face=Math.atan2(mvx,mvz);}
 else{e.wt-=dt;const dx=e.wander.x-p.x,dz=e.wander.z-p.z,d=Math.hypot(dx,dz);if(d<1.5||e.wt<=0){e.wt=rand(3,8);newWander(e);}else{mvx=dx/d*.45;mvz=dz/d*.45;face=Math.atan2(dx,dz);}}
 for(const o of enemies){if(o===e||!o.alive)continue;const dx=p.x-o.g.position.x,dz=p.z-o.g.position.z,r2=(s+o.t.s)*.55,d2=dx*dx+dz*dz;if(d2<r2*r2&&d2>1e-4){const d=Math.sqrt(d2),pu=(r2-d)/r2*1.5;mvx+=dx/d*pu;mvz+=dz/d*pu;}}
 if(riverD(p.x,p.z)<5)sp*=.6;
 const step=sp*dt;p.x+=mvx*step+e.kb.x*dt;p.z+=mvz*step+e.kb.z*dt;e.kb.multiplyScalar(Math.max(0,1-dt*5));collide(p,s*.5,true);p.y=gy(p.x,p.z);
 if(t.fly){const want=e.dive>0?1.1:t.fly;e.altC+=(want-e.altC)*Math.min(1,dt*(e.dive>0?3.2:1.4));}
 const moved=Math.hypot(mvx,mvz)*step;
 if(face!=null)c.rotation.y=lerpAngle(c.rotation.y,face,Math.min(1,dt*6));
 animEnemy(e,dt,moved);
}
function flap(e){if(!e.wings)return;const a=Math.sin(e.anim*(e.dive>0?6:10))*.55;for(const w of e.wings)w.rotation.z=a*w.userData.sd;}
function animEnemy(e,dt,moved){
 const c=e.cube,s=e.t.s;
 if(e.t.fly){c.position.y=s/2+e.altC+Math.sin(e.anim*2.2)*.35;c.rotation.x=e.dive>0?.5:Math.sin(e.anim*1.3)*.08;flap(e);return;}
 if(e.type==='cubelet'){c.position.y=s/2+(moved>.001?Math.abs(Math.sin(e.anim*10))*.8:0);c.rotation.x+=moved*2.2;}
 else if(e.type==='blocker'||e.type==='warden')c.position.y=s/2+.7+Math.sin(e.anim*2.2)*.3;
 else if(e.type==='lancer'){c.position.y=s/2+1.2+Math.sin(e.anim*3)*.2;c.rotation.z=Math.sin(e.anim*2)*.2;}
 else if(e.type==='brick'){if(e.windup>0)c.position.y=s/2+(.75-e.windup)/.75*2.6;else{c.position.y+=(s/2-c.position.y)*Math.min(1,dt*20);c.rotation.x+=moved/(s*.5);}}
 else if(e.type==='splitter'||e.type==='tiler'){const k=1+Math.sin(e.anim*6)*.07;c.scale.set(s*k,s/k,s*k);c.position.y=s/2/k;}
 else if(e.type==='tile'){c.position.y=s*.16+(moved>.001?Math.abs(Math.sin(e.anim*12))*.35:0);c.rotation.y+=dt*6;}
 else if(e.type==='golden'){c.rotation.y+=dt*4;c.position.y=s/2+.6+Math.sin(e.anim*4)*.3;if(Math.random()<dt*6)burst(enemyCenter(e),'#ffe066',1,2,.12);}
 if(e.lunge>0){e.lunge-=dt;c.scale.setScalar(s*(1+e.lunge*.6));if(e.t.flat)c.scale.y=s*.28;}else if(!['splitter','tiler','tile'].includes(e.type)&&!e.t.boss)c.scale.setScalar(s);
}
/* ---------- bosses ---------- */
let bossE=null,bossT=0,bossOb=null,boss2E=null,boss2T=0;
function spawnBoss(){bossE=spawnEnemy('monolith',ARENA.x,ARENA.z,15,-2);Object.assign(bossE,{ringT:3,volT:2,sumT:10,awake:false,enraged:false});bossOb={x:ARENA.x,z:ARENA.z,r:5.6};OB.push(bossOb);}
function spawnBoss2(){boss2E=spawnEnemy('tesseract',ARENA2.x,ARENA2.z,22,-2);Object.assign(boss2E,{blinkT:6,spirT:2,spirA:0,sumT:12,awake:false,enraged:false});}
function bossLine(key,who,prio){say(who,VL[key],prio);if(netActive())netEv(['v',key]);}
function updBoss(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s;
 c.position.y=s/2+2.5+Math.sin(e.anim*1.2)*.6;c.rotation.y+=dt*(e.enraged?.6:.25);
 if(e.target&&(!alive(e.target)||Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>60))e.target=null;
 if(e.think<=0){e.think=.5;if(!e.target)e.target=findTarget(p,48);}
 if(e.target){
  if(!e.awake){e.awake=true;bossLine('mono_dare','mono',2);}
  const k=e.enraged?.6:1;e.ringT-=dt;e.volT-=dt;e.sumT-=dt;
  if(e.ringT<=0){e.ringT=4.5*k;shootRing(p.x,p.y+1.1,p.z,e.enraged?24:16,e.anim,13,e.dmg*.8,'#ff3b5c',TAU,e);}
  if(e.volT<=0){e.volT=1.9*k;const o=new V3(p.x,p.y+c.position.y,p.z),tp=e.target.pos;for(let i=0;i<3;i++){const aim=new V3(tp.x+rand(-1.5,1.5),tp.y+1.1,tp.z+rand(-1.5,1.5));shootE(o.clone(),aim.sub(o).normalize().multiplyScalar(24),e.dmg,'#7b5cff',e);}}
  if(e.sumT<=0){e.sumT=15*k;if(distToPlayer(p)<70)bossLine('mono_rise','mono',1);for(let i=0;i<3;i++){const a=rand(0,TAU),n=spawnEnemy('cubelet',p.x+Math.cos(a)*9,p.z+Math.sin(a)*9,12,-1);n.home.copy(e.arena||ARENA);n.target=e.target;dunTag(n,e);}}
  if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;e.mat.color.set('#4a1f6d');bossLine('mono_six','mono',2);}
 }else bossIdle(e,dt);
}
function updBoss2(e,dt){
 const p=e.g.position,c=e.cube,s=e.t.s;
 c.position.y=s/2+2+Math.sin(e.anim*1.6)*.5;c.rotation.x+=dt*.3;c.rotation.y+=dt*(e.enraged?.9:.45);if(e.inner){e.inner.rotation.x-=dt*1.2;e.inner.rotation.z+=dt*.9;}
 if(e.target&&(!alive(e.target)||Math.hypot(e.target.pos.x-p.x,e.target.pos.z-p.z)>60))e.target=null;
 if(e.think<=0){e.think=.5;if(!e.target)e.target=findTarget(p,46);}
 if(e.target){
  if(!e.awake){e.awake=true;bossLine('tess_dare','tess',2);}
  const k=e.enraged?.62:1;e.spirT-=dt;e.blinkT-=dt;e.sumT-=dt;
  if(e.spirT<=0){e.spirT=.6*k;shootRing(p.x,p.y+1.2,p.z,e.enraged?8:6,e.spirA,15,e.dmg*.55,'#22b8cf',TAU/3,e);e.spirA+=.9;}
  if(e.blinkT<=0){e.blinkT=6.5*k;ring(p,6,'#22b8cf',.6);burst(enemyCenter(e),'#22b8cf',18,10,.3);if(netActive())netEv(['w',Math.round(p.x*10),Math.round(p.z*10),60]);
   const A2=e.arena||ARENA2;let nx=A2.x,nz=A2.z;for(let i=0;i<8;i++){nx=A2.x+rand(-15,15);nz=A2.z+rand(-15,15);if(Math.hypot(nx-e.target.pos.x,nz-e.target.pos.z)>8)break;}
   p.set(nx,gy(nx,nz),nz);ring(p,6,'#22b8cf',.6);burst(enemyCenter(e),'#22b8cf',18,10,.3);if(netActive())netEv(['w',Math.round(nx*10),Math.round(nz*10),60]);
   shootRing(p.x,p.y+1.2,p.z,e.enraged?28:20,e.anim,12,e.dmg*.7,'#22b8cf',TAU,e);if(Math.random()<.4&&distToPlayer(p)<70)bossLine('tess_blink','tess',1);}
  if(e.sumT<=0){e.sumT=14*k;for(let i=0;i<4;i++){const a=i/4*TAU,n=spawnEnemy('tile',p.x+Math.cos(a)*8,p.z+Math.sin(a)*8,20,-1);n.home.copy(e.arena||ARENA2);n.target=e.target;dunTag(n,e);}}
  if(!e.enraged&&e.hp<e.maxhp*.5){e.enraged=true;if(e.inner)e.inner.material.color.set('#e03131');bossLine('tess_rage','tess',2);}
 }else bossIdle(e,dt);
}
function bossDown(type,pos,credit){
 const mono=type==='monolith';
 if(mono)say('mono',VL.mono_imp,2);else say('tess',VL.tess_die,2);
 setTimeout(()=>{say('margin',mono?VL.mg_fallen:VL.mg_tfallen,1);toast(`A legendary chest awaits in ${mono?'the Citadel':'the Folded Expanse'}!`,'legendary');},3600);
 const col=mono?'#7b5cff':'#22b8cf';burst(new V3(pos.x,pos.y+6,pos.z),col,60,16,.7);ring(pos,16,col,1.2);splat(pos.x,pos.z,14,col);if(distToPlayer(pos)<80){shake=1;SFX.boom(.6);hitStop=.12;}
 if(credit||distToPlayer(pos)<90){const A=mono?ARENA:ARENA2;chests.push(makeChest(A.x,A.z+(mono?4:-4),4,true));}
}
function hitEnemy(e,dmg,src,crit,pt,kd,kf){
 if(!e.alive)return;
 if(src===PE&&e===petS.mark)dmg=Math.round(dmg*1.3);
 if(e.shieldT>0)dmg=Math.max(1,Math.round(dmg*.5));
 e.flash=.07;e.lastHitAt=performance.now();
 if(src===PE){
  e.tag=true;myTags.add(e.id);
  dmgNum(pt||enemyCenter(e),String(dmg),crit?'crit':e.shieldT>0?'shield':'');if(D.life>0&&!hexed())P.hp=Math.min(D.maxhp,P.hp+dmg*D.life);if(hitSnd<=0){SFX.hit();hitSnd=.03;}
  if(crit)hitStop=Math.max(hitStop,.045);goalEvent('dmg',null,dmg);
  if(!isHost){e.hp=Math.max(1,e.hp-dmg);e.myHitAt=performance.now();queueHit(e.id,dmg,kd,kf);return;}
  if(e.type!=='golden'&&!inCamp())e.target=PE;
 }else if(src&&src.remote&&!e.target&&e.type!=='golden')e.target=src;
 if(kd&&kf&&!e.t.boss){const k=kf/Math.max(1,e.t.s*.6);e.kb.x+=kd.x*k;e.kb.z+=kd.z*k;}
 e.hp-=dmg;
 if(e.hp<=0)killEnemy(e);
}
function addLoot(k,n){if(addItem(k,n,null,true))chat('',`Looted ${ITEMS[k].name} ×${n}`,'sys');}
function deathFx(type,c,gp){
 const t=ET[type];if(!t.boss){burst(c,t.col,Math.round(8+t.s*5),t.s*3+5,.15+t.s*.12);splat(gp.x,gp.z,t.s*2.2+1,t.col);}
 const d=distToPlayer(gp);if(d<60){SFX.kill();SFX.pop();if(t.s>=2.4&&d<30){hitStop=Math.max(hitStop,.06);shake=Math.max(shake,.15);}}
}
function killEnemy(e){
 if(!e.alive)return;e.alive=false;
 const c=enemyCenter(e),gp=e.g.position.clone(),t=e.t;
 deathFx(e.type,c,gp);
 if(e.type==='splitter')for(let i=0;i<2;i++){const n=spawnEnemy('cubelet',gp.x+rand(-1.5,1.5),gp.z+rand(-1.5,1.5),e.lvl,-1);n.home.copy(e.home);n.target=e.target;}
 if(e.type==='tiler')for(let i=0;i<4;i++){const a=i/4*TAU,n=spawnEnemy('tile',gp.x+Math.cos(a)*1.6,gp.z+Math.sin(a)*1.6,e.lvl,-1);n.home.copy(e.home);n.target=e.target;n.kb.set(Math.cos(a)*8,0,Math.sin(a)*8);}
 if(netActive())netEv(['k',e.id,ETK.indexOf(e.type),e.lvl,Math.round(gp.x*10),Math.round(gp.z*10),e.zone]);
 if(e===bossE){bossE=null;bossT=180;const i=OB.indexOf(bossOb);if(i>=0)OB.splice(i,1);}
 if(e===boss2E){boss2E=null;boss2T=240;}
 {const nb=nbOf(e);if(nb){nb.e=null;nb.t=nb.resp;}}
 evOnKill(e);
 if(e.prime){}else if(NB[e.type])nbDown(e.type,gp,e.tag);else if(t.boss)bossDown(e.type,gp,e.tag);
 if(e.type==='golden'){say('margin',VL.mg_goldx,1);if(netActive())netEv(['v','mg_goldx']);}
 if(e.tag)rewardKill(e.type,e.lvl,e.zone,c);
 removeEnemy(e);
}
function rewardKill(type,lvl,zone,c){if(ET[type]&&ET[type].fly)P.st.fly=(P.st.fly||0)+1;
 const t=ET[type],boss=!!t.boss;
 gainXP(Math.round(t.xp*(boss?1:1+(lvl-1)*.22)*evXpMul(zone)));
 const coins=Math.round(randi(t.coin[0],t.coin[1])*(boss?1:1+(lvl-1)*.12)*D.coin);P.coins+=coins;dmgNum(c.clone().add(new V3(0,1,0)),'+'+coins+' coins','coin');
 if(Math.random()<.55)addLoot('shard',randi(1,2));
 if((type==='brick'||type==='splitter'||type==='tiler'||zone>=2)&&Math.random()<.3)addLoot('core',1);
 if(Math.random()<.06)addLoot('potion_s',1);
 if(isWinter()&&(boss||Math.random()<.18))addLoot('snowflake',boss?5:1);
 if(type==='golden'){addLoot('gold_bit',randi(1,3));P.st.golden++;goalEvent('golden');}
 if(type==='monolith'){P.st.mono++;goalEvent('boss');}
 if(type==='tesseract'){P.st.tess++;goalEvent('boss');}
 if(NB[type]){P.st[type]=(P.st[type]||0)+1;goalEvent('boss');}
 if(others.size)P.st.coop++;
 P.kills++;wkAdd('kills');if(boss)wkAdd('boss');petGainXP(Math.round(2+t.xp/25));if(zone===7&&Math.random()<.3)addLoot('circuit',1);questEvent('kill',type);goalEvent('kill',type);if(!boss)bark('kill',pick(KILL_LINES),30,.2);
}
let spawnT=0;
function trySpawn(z,initial){const Z=ZONES[z];for(let k=0;k<10;k++){const a=rand(0,TAU),r=rand(Z.r[0]+4,Z.r[1]-4),x=Math.cos(a)*r,y=Math.sin(a)*r;if(!initial&&Math.hypot(x-player.pos.x,y-player.pos.z)<26)continue;if(nearArena(x,y,32))continue;let bad=false;for(const o of OB)if(Math.hypot(x-o.x,y-o.z)<o.r+2){bad=true;break;}if(bad)continue;spawnEnemy(pick(Z.types),x,y,lvlAt(r),z);return;}}
function fillWorld(){for(let z=1;z<ZONES.length;z++)for(let i=0;i<ZONES[z].cap;i++)trySpawn(z,true);if(!bossE)spawnBoss();if(!boss2E)spawnBoss2();for(const k in NB)if(!NB[k].e)spawnNB(k);}
function clearEnemies(){for(const e of enemies)removeEnemy(e);enemies=[];bossE=null;boss2E=null;for(const k in NB)NB[k].e=null;const i=OB.indexOf(bossOb);if(i>=0)OB.splice(i,1);for(const b of ebul){b.on=false;b.m.visible=false;}}

/* ---------- chests ---------- */
const chests=[];
const chestBaseG=new THREE.BoxGeometry(1.5,.8,1),chestLidG=new THREE.BoxGeometry(1.5,.38,1),chestBandG=new THREE.BoxGeometry(.26,.86,1.04),beamG=new THREE.CylinderGeometry(.3,.3,10,8,1,true),glowG=new THREE.RingGeometry(1.1,1.5,32);
const TIERC=['','#f5c542','#3fa9ff','#a764ff','#ff922b','#e599f7'],TIERN=['','Wooden','Silver','Royal','Titan','Origami'];
function makeChest(x,z,tier,once){
 const g=new THREE.Group();inked(mesh(chestBaseG,mat('#a0673a'),g,0,.4,0));mesh(chestBandG,mat(TIERC[tier],{metalness:.4,roughness:.4}),g,0,.4,0);
 const lp=new THREE.Group();lp.position.set(0,.8,-.5);g.add(lp);inked(mesh(chestLidG,mat('#8a5530'),lp,0,.19,.5));
 const gm=new THREE.MeshBasicMaterial({color:TIERC[tier],transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
 const glow=new THREE.Mesh(glowG,gm);glow.rotation.x=-Math.PI/2;glow.position.y=.04;g.add(glow);
 const beam=new THREE.Mesh(beamG,new THREE.MeshBasicMaterial({color:TIERC[tier],transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=5;g.add(beam);
 g.position.set(x,gy(x,z),z);g.rotation.y=Math.atan2(-x,-z);scene.add(g);const ob={x,z,r:.9};OB.push(ob);
 return {g,lp,glow,beam,open:false,t:0,tier,once,pos:new V3(x,gy(x,z),z),ob};
}
for(const [x,z,t] of CHEST_SPOTS)chests.push(makeChest(x,z,t,false));
const RW={1:{common:70,rare:25,epic:5,legendary:0},2:{common:38,rare:42,epic:17,legendary:3},3:{common:12,rare:40,epic:35,legendary:13},4:{common:0,rare:0,epic:30,legendary:70},5:{common:5,rare:30,epic:45,legendary:20}};
function rollRarity(t){const w=RW[t];let s=Math.random()*100;for(const k in w){s-=w[k];if(s<=0)return k;}return 'common';}
function openChest(ch){
 ch.open=true;ch.t=150;SFX.chest();P.chests++;ring(ch.pos,2.5,TIERC[ch.tier],.6);burst(ch.pos.clone().setY(ch.pos.y+1),TIERC[ch.tier],14,6,.2);
 const coins=Math.round(randi(15,40)*Math.min(ch.tier,4)*(ch.tier===4?6:1)*D.coin);P.coins+=coins;
 if(Math.random()<[0,.55,.8,1,1,1][ch.tier]){const r=rollRarity(ch.tier);const a=pick(ARTS.filter(a=>a.r===r));const fresh=!P.codex[a.k];P.codex[a.k]=1;
  if(addItem(a.k,1)){toast(`${RAR[r].n} artifact: ${a.n}${fresh?' (new!)':''}`,r);if(r==='legendary')say('margin',VL.mg_leg,1);else bark('chest',VL.hero_chest,6);}}
 if(Math.random()<.5){addLoot(ch.tier>=3?'potion_l':'potion_s',1);}
 if(Math.random()<[0,.03,.07,.12,.35,.2][ch.tier])addLoot('egg',1);
 toast(`+${coins} Ink Coins`,'good');questEvent('chest');goalEvent('chest');save();hbDirty=true;
}
;
/* ===== combat.js ===== */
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
function buyCos(id){const c=COS.find(c=>c.id===id);if(!c||cosOwned(c)||!(c.price||c.snow))return;if(!shopGate())return;
 if(c.snow){if(countItem('snowflake')<c.snow){toast(`Needs ${c.snow} Snowflakes`,'bad');SFX.err();return;}takeItems('snowflake',c.snow);P.owned[c.id]=1;SFX.buy();toast(`Unlocked ${c.n}`,'good');wearCos(id);return;}
if(P.coins<c.price){toast('Not enough Ink Coins','bad');SFX.err();return;}P.coins-=c.price;P.owned[c.id]=1;SFX.buy();toast(`Unlocked ${c.n}`,'good');wearCos(id);}
function wearCos(id){const c=COS.find(c=>c.id===id);if(!c||!cosOwned(c))return;P.cos[c.k]=c.v;recolorPlayer();save();}
;
/* ===== arcane.js ===== */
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
;
/* ===== future.js ===== */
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
;
/* ===== progress.js ===== */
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
;
/* ===== coop.js ===== */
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
;
/* ===== polish.js ===== */
'use strict';
/* ================= POLISH: graphics quality, controllers, tutorial, extra sounds ================= */

/* ---------- graphics quality ---------- */
const GFX={
 low:{n:'Low',pr:.8,sh:false,fn:45,ff:165,far:180},
 med:{n:'Medium',pr:1,sh:false,fn:65,ff:220,far:235},
 high:{n:'High',pr:1.5,sh:true,fn:80,ff:265,far:290}
};
const gfxKey=()=>GFX[S.gfx]?S.gfx:(IS_TOUCH?'med':'high');
let gfxApplied='';
function applyGfx(){
 const k=gfxKey(),g=GFX[k];if(gfxApplied===k)return;const first=!gfxApplied;gfxApplied=k;
 renderer.setPixelRatio(Math.min(devicePixelRatio,g.pr));resize();
 scene.fog.near=g.fn;scene.fog.far=g.ff;camera.far=g.far;camera.updateProjectionMatrix();
 if(renderer.shadowMap.enabled!==g.sh){renderer.shadowMap.enabled=g.sh;sun.castShadow=g.sh;if(!first)scene.traverse(o=>{if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.needsUpdate=true);else o.material.needsUpdate=true;}});}
}

/* ---------- game controllers (Xbox / PlayStation style) ---------- */
// Left stick move · right stick aim · RT shoot · LT special · A jump · B dodge · X reload · Y potion
// LB/RB switch weapon · D-pad up interact · D-pad down ride · Back map · Start menu
let padPrev=[],padOn=false;
function padTick(dt){
 const pads=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const p of pads)if(p&&p.connected){gp=p;break;}
 if(!gp){if(padOn){padOn=false;joy.x=joy.y=0;}return;}
 const b=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5)),down=i=>b(i)&&!padPrev[i];
 const dz=v=>Math.abs(v)<.18?0:v;
 if(!padOn){padOn=true;if(started)toast('Controller connected. Start opens the menu.','good');}
 if(!started){if(down(0)||down(9)){const g=$('#go');if(g)g.click();}padPrev=gp.buttons.map((x,i)=>b(i));return;}
 if(panelOpen){if(down(1)||down(9))closePanel();
  if(down(4)||down(5)){const i=TABS.findIndex(t=>t[0]===curTab),n=(i+(down(5)?1:-1)+TABS.length)%TABS.length;curTab=TABS[n][0];renderPanel();}
  padPrev=gp.buttons.map((x,i)=>b(i));return;}
 if(pauseVis){if(down(0)||down(9))hidePause();padPrev=gp.buttons.map((x,i)=>b(i));return;}
 const lx=dz(gp.axes[0]||0),ly=dz(gp.axes[1]||0),rx=dz(gp.axes[2]||0),ry=dz(gp.axes[3]||0);
 joy.x=lx;joy.y=-ly;
 if(rx||ry)look(rx*Math.abs(rx)*900*dt*S.sens,ry*Math.abs(ry)*600*dt*S.sens);
 mouseDown=b(7);if(!b(7))trigHeld=false;
 if(down(0))jumpReq=true;touchJumpHeld=b(0);
 if(down(1))tryDodge();if(down(2))startReload();if(down(3))quickPotion();if(down(6))useSpecial();
 if(down(4))cycleWeapon(-1);if(down(5))cycleWeapon(1);if(down(12))interact();if(down(13))toggleRide();if(down(8))bigMap=!bigMap;
 if(down(9))togglePanel('inv');
 // sprint: click the left stick
 keys.shift=b(10);
 padPrev=gp.buttons.map((x,i)=>b(i));
}
addEventListener('gamepadconnected',()=>{if(lockSupported)wantLock=false;});

/* ---------- tutorial for brand-new heroes ---------- */
const TUT=[
 {t:()=>'Welcome to the Notebook, recruit! The Cubes have invaded and we need every stickman. Let’s learn the basics.',done:s=>s.age>6},
 {t:()=>isTouch?'Move with the stick on the left.':'Move with W A S D.',done:s=>s.moved>6},
 {t:()=>isTouch?'Drag on the right side of the screen to look around.':padOn?'Aim with the right stick.':'Move the mouse to look around.',done:s=>s.turned>1.2},
 {t:()=>isTouch?'Tap FIRE to shoot.':padOn?'Pull RT to shoot.':'Click to shoot.',done:s=>myShot-s.shot0>=3},
 {t:()=>'Head out of camp into Doodle Meadows and defeat a cube.',done:s=>P.kills>s.k0},
 {t:()=>isTouch?'Tap DODGE to roll out of danger.':padOn?'Press B to dodge-roll.':'Tap Shift to dodge-roll out of danger.',done:s=>P.st.dodges>s.dodge0},
 {t:()=>isTouch?'Tap SPECIAL for your weapon’s special move.':padOn?'Pull LT for your weapon special.':'Press F for your weapon’s special move.',done:s=>P.st.specials>s.spec0},
 {t:()=>`When you’re hurt, drink a potion (${isTouch?'POTION button':padOn?'Y':'Q'}). Potions share a 12-second cooldown.`,done:s=>s.age>7},
 {t:()=>`Pick a class: open the menu (${isTouch?'BAG button':'Tab'}), go to Class and choose Vanguard, Medic, Marksman or Brawler.`,done:s=>!!P.cls||s.age>30},
 {t:()=>`Talk to Captain Ink (${isTouch?'USE':padOn?'D-pad up':'E'}) for your first quest. Good luck, recruit!`,done:s=>s.age>8||(panelOpen&&curTab==='quests')}
];
let tutS=null;
function tutTick(dt){
 const box=$('#tut');if(!box)return;
 if(!started||dead||P.tut>=TUT.length){box.style.display='none';if(started&&P.tut<99&&P.tut>=TUT.length){P.tut=99;save();}return;}
 if(!tutS||tutS.i!==P.tut)tutS={i:P.tut,age:0,k0:P.kills,moved:0,turned:0,shot0:myShot,dodge0:P.st.dodges,spec0:P.st.specials,lp:player.pos.clone(),ly:player.yaw};
 tutS.age+=dt;tutS.moved+=Math.hypot(player.pos.x-tutS.lp.x,player.pos.z-tutS.lp.z);tutS.lp.copy(player.pos);tutS.turned+=Math.abs(player.yaw-tutS.ly);tutS.ly=player.yaw;
 const step=TUT[P.tut],txt=`<b>Tutorial ${P.tut+1}/${TUT.length}</b> ${esc(step.t())} <button class="btn sm alt" id="tutskip">Skip</button>`;
 if(box.dataset.t!==txt){box.dataset.t=txt;box.innerHTML=txt;}box.style.display=panelOpen&&!(P.tut===8&&curTab==='cls')?'none':'block';
 if(step.done(tutS)){P.tut++;SFX.chime();}
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='tutskip'){P.tut=99;save();$('#tut').style.display='none';}});
/* one-time tips the first time something new happens */
function tip(id,text){S.tips=S.tips&&typeof S.tips==='object'?S.tips:{};if(S.tips[id])return;S.tips[id]=1;toast(text,'rare');save();}
function tipTick(){
 if(!started)return;
 if(ST.poison.t>0)tip('poison','Poisoned! It hurts over time but can’t finish you off. A Hex Breaker brew (Workbench) cures it.');
 if(ST.hex.t>0)tip('hex','Heal block! Potions, regen and healing don’t work until it wears off.');
 if(ST.burn.t>0)tip('burn','Burning! Keep moving, and craft a Fireproof Brew at the Workbench for dragon fights.');
 if(ST.slow.t>0)tip('slow','Slowed! You move slower for a few seconds.');
 if(P.lvl>=5&&!P.cls)tip('cls','You can pick a class now: open the Class tab at Margin Camp.');
 if(P.lvl>=10)tip('dun','Dungeons are open! Talk to Gatekeeper Quill at Margin Camp.');
}

/* ---------- extra sounds for the new monsters ---------- */
Object.assign(SFX,{
 roar:()=>{noise(1.1,.22,260,.6);tone(110,1,'sawtooth',.08,.5);},
 spell:()=>[880,1175,1568].forEach((f,i)=>tone(f,.14,'sine',.04,1.2,i*.05)),
 robo:()=>{tone(440,.06,'square',.05);tone(660,.06,'square',.05,1,.07);},
 slash:()=>noise(.12,.18,2600,1.4),
 smash:()=>{tone(1500,.1,'triangle',.05,.5);noise(.14,.12,3200,1.2);}
});
/* ---------- Snow Cube Season: falling snow all December ---------- */
let snowPts=null;
function snowTick(dt){
 const on=isWinter()&&gfxKey()!=='low'&&started;
 if(!on){if(snowPts)snowPts.visible=false;return;}
 if(!snowPts){const n=700,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rand(-40,40);pos[i*3+1]=rand(0,30);pos[i*3+2]=rand(-40,40);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  snowPts=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffffff',size:.18,transparent:true,opacity:.85,depthWrite:false}));snowPts.frustumCulled=false;scene.add(snowPts);}
 snowPts.visible=true;snowPts.position.set(camera.position.x,0,camera.position.z);
 const a=snowPts.geometry.attributes.position,t=performance.now()/1000;
 for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(1.6+(i%5)*.25);if(y<-2)y+=32;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.3);}
 a.needsUpdate=true;
}
/* ---------- "What's new" after an update (veterans only; brand-new heroes get the tutorial) ---------- */
const NEWS=['Snow Cube Season! All December, cubes drop Snowflakes. Trade them for the Frost scarf and the Snowfall trail in Style.','Brand-new heroes now get a longer tutorial: first cube, class pick and more.','The game loads faster now.'];
let newsChecked=false;
function newsTick(){
 if(newsChecked||!started)return;newsChecked=true;
 if(S.seenVer===GAME_VER)return;S.seenVer=GAME_VER;save();
 if(P.tut<99)return;
 const d=document.createElement('div');d.id='news';d.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(22,22,29,.55);z-index:40';
 d.innerHTML=`<div class="card" style="max-width:min(460px,92vw);padding:18px 22px;background:#fffdf5;border:3px solid #16161d;border-radius:14px;box-shadow:6px 6px 0 #16161d"><h2 style="margin:0 0 8px">What's new in ${esc(GAME_VER)}</h2><ul style="margin:0 0 14px;padding-left:20px;line-height:1.5">${NEWS.map(n=>'<li>'+esc(n)+'</li>').join('')}</ul><button class="btn" id="newsok">Let's go!</button></div>`;
 document.body.appendChild(d);if(document.pointerLockElement)document.exitPointerLock();
 d.querySelector('#newsok').addEventListener('click',()=>{d.remove();relock();});
 if(isWinter())setTimeout(()=>toast('Snow Cube Season is here! Collect Snowflakes ❄','rare'),400);
}
function polishTick(dt){applyGfx();padTick(dt);tutTick(dt);tipTick();snowTick(dt);newsTick();}
;
/* ===== ground.js ===== */
'use strict';
/* ================= ITEMS ON THE GROUND =================
   Dropped items never vanish. They float above the ground where they fell, are saved with the
   hero, and go back into the bag when you walk over them (if there's room). Items that don't fit
   in a full bag land here too instead of being lost. Each hero's ground items are their own. */
const GROUND_MAX=80;
const groundMeshes=new Map(); // item object -> mesh
const gGeo=new THREE.OctahedronGeometry(.38,0);
let groundFullT=0;

function groundList(){if(!Array.isArray(P.ground))P.ground=[];return P.ground;}
function sanitizeGround(){
 P.ground=(Array.isArray(P.ground)?P.ground:[]).filter(g=>g&&ITEMS[g.key]&&Number.isFinite(g.x)&&Number.isFinite(g.z)).slice(0,GROUND_MAX).map(g=>{
  const o={key:g.key,qty:Math.max(1,Math.min(99,Math.round(g.qty)||1)),x:Math.max(-260,Math.min(260,g.x)),z:Math.max(-260,Math.min(260,g.z)),t:Number(g.t)||Date.now()};
  if(Number.isFinite(g.up))o.up=Math.max(0,Math.min(10,Math.round(g.up)));return o;});
}
function groundMesh(g){
 const d=ITEMS[g.key],col=(RAR[d.r]||RAR.common).c;
 const grp=new THREE.Group();
 const gem=new THREE.Mesh(gGeo,new THREE.MeshLambertMaterial({color:d.color||col,emissive:new THREE.Color(col).multiplyScalar(.35)}));
 const ring=new THREE.Mesh(new THREE.RingGeometry(.45,.6,20),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;
 const lbl=sprite(textMat(`${d.short||d.name}${g.qty>1?' ×'+g.qty:''}`,{size:40,col}),1.9);lbl.position.y=1.55;
 grp.add(gem,ring,lbl);grp.userData={gem,ring,lbl,phase:Math.random()*6};
 grp.position.set(g.x,gy(g.x,g.z),g.z);scene.add(grp);return grp;
}
function groundSpawn(g){groundList().push(g);groundMeshes.set(g,groundMesh(g));}
function groundRemove(g){const l=groundList(),i=l.indexOf(g);if(i>=0)l.splice(i,1);const m=groundMeshes.get(g);if(m){scene.remove(m);m.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});groundMeshes.delete(g);}}
function groundRebuild(){for(const m of groundMeshes.values())scene.remove(m);groundMeshes.clear();sanitizeGround();for(const g of P.ground)groundMeshes.set(g,groundMesh(g));}

/* Put an item on the ground near the player. armed=false: the player must step away first,
   so a dropped item isn't picked straight back up. */
function groundDrop(item,armed){
 if(groundList().length>=GROUND_MAX){toast('Too many items on the ground here. Pick some up first.','bad');return false;}
 const a=player.yaw+rand(-.6,.6),r=armed?rand(1.6,2.6):1.8;
 const x=player.pos.x-Math.sin(a)*r,z=player.pos.z-Math.cos(a)*r;
 const g={key:item.key,qty:Math.max(1,item.qty|0||1),x,z,t:Date.now()};if(Number.isFinite(item.up))g.up=item.up;
 groundSpawn(g);if(!armed)g._wait=true;save();return true;
}
function canTake(g){const d=ITEMS[g.key];return (d.stack&&P.bag.some(b=>b.key===g.key&&b.qty+g.qty<=99))||P.bag.length<P.bagSize;}
function groundPick(g){
 const d=ITEMS[g.key];
 if(d.stack){const s=P.bag.find(b=>b.key===g.key&&b.qty+g.qty<=99);if(s)s.qty+=g.qty;else P.bag.push({key:g.key,qty:g.qty});}
 else{const it={key:g.key,qty:1};if(Number.isFinite(g.up))it.up=g.up;P.bag.push(it);}
 groundRemove(g);SFX.pick&&SFX.pick();chat('',`Picked up ${d.name}${g.qty>1?' ×'+g.qty:''}`,'sys');hbDirty=true;save();
 if(panelOpen)renderPanel();
}
function updGround(dt,t){
 if(!started||dead)return;const p=player.pos;
 for(const g of [...groundList()]){
  const m=groundMeshes.get(g);if(!m)continue;const u=m.userData,dx=g.x-p.x,dz=g.z-p.z,dist=Math.hypot(dx,dz);
  m.visible=dist<120;if(!m.visible)continue;
  u.gem.position.y=.75+Math.sin(t*2.2+u.phase)*.16;u.gem.rotation.y+=dt*1.6;
  if(g._wait){if(dist>2.6)delete g._wait;continue;}
  if(dist<1.5){if(canTake(g))groundPick(g);else if(t-groundFullT>4){groundFullT=t;toast(`Bag full: ${ITEMS[g.key].name} stays on the ground until you make room.`,'bad');}}
 }
}
;
/* ===== rides.js ===== */
'use strict';
/* ================= RIDES =================
   Press X (or RIDE on phones) to hop on your ride and cross the open world fast.
   Firing, dodging or getting hit knocks you off. Rides are bought from Nib and saved with the hero. */
const RIDES={
 board:{n:'Doodle Board',sp:1.9,price:0,lvl:1,col:'#ffd43b',desc:'A hovering sketchpad. Floats over the ink river.',hover:true},
 bike:{n:'Ink Bike',sp:2.45,price:1200,lvl:6,col:'#e03131',desc:'Fast on land. Slows down in the river.'},
 glider:{n:'Paper Glider',sp:2.85,price:3500,lvl:12,col:'#74c0fc',desc:'The fastest ride. Hold JUMP to glide through the air.',hover:true,glide:true}
};
let riding=false,rideCd=0;
function rideMesh(key){
 const r=RIDES[key],g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c});
 const ink=new THREE.MeshBasicMaterial({color:'#16161d'});
 if(key==='bike'){
  const wheelG=new THREE.TorusGeometry(.42,.09,8,18);
  for(const z of [-.7,.7]){const w=new THREE.Mesh(wheelG,ink);w.rotation.y=Math.PI/2;w.position.set(0,.42,z);g.add(w);}
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,1.5),M(r.col));frame.position.set(0,.72,0);g.add(frame);
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.8,.08,.08),ink);bar.position.set(0,1.15,.62);g.add(bar);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.42),ink);seat.position.set(0,.86,-.3);g.add(seat);
 }else if(key==='glider'){
  const wing=new THREE.Shape();wing.moveTo(0,1.1);wing.lineTo(1.35,-.75);wing.lineTo(0,-.35);wing.lineTo(-1.35,-.75);wing.lineTo(0,1.1);
  const w=new THREE.Mesh(new THREE.ShapeGeometry(wing),new THREE.MeshLambertMaterial({color:r.col,side:THREE.DoubleSide}));w.rotation.x=-Math.PI/2;w.position.y=.25;g.add(w);
  const keel=new THREE.Mesh(new THREE.BoxGeometry(.06,.22,1.6),ink);keel.position.set(0,.16,.1);g.add(keel);
 }else{
  const deck=new THREE.Mesh(new THREE.BoxGeometry(.85,.12,1.7),M(r.col));deck.position.y=.32;g.add(deck);
  const line=new THREE.Mesh(new THREE.BoxGeometry(.87,.03,1.72),ink);line.position.y=.39;g.add(line);
  const glow=new THREE.Mesh(new THREE.RingGeometry(.35,.6,18),new THREE.MeshBasicMaterial({color:'#7b5cff',transparent:true,opacity:.45,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.08;g.add(glow);
 }
 g.userData.key=key;return g;
}
function setRideVisual(st,key){
 if(st.ride){st.g.remove(st.ride);st.ride.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});st.ride=null;}
 if(key&&RIDES[key]){st.ride=rideMesh(key);st.g.add(st.ride);}
}
function rideKey(){return P.ride&&RIDES[P.ride]&&(P.rides||[]).includes(P.ride)?P.ride:null;}
function toggleRide(force){
 if(!started||dead)return;
 const want=force===undefined?!riding:force;
 if(want){
  const k=rideKey();if(!k){toast('You have no ride yet. Nib sells them in the shop.');return;}
  if(rideCd>0){toast(`Your ride needs ${Math.ceil(rideCd)}s to recover.`);return;}
  riding=true;setRideVisual(player.stick,k);SFX.whoosh&&SFX.whoosh();
 }else{riding=false;setRideVisual(player.stick,null);}
 presT=0;hbDirty=true;
}
function knockOffRide(){if(!riding)return;toggleRide(false);rideCd=2;toast('Knocked off your ride!','bad');}
function rideSpeedMul(pos){
 if(!riding)return 1;const r=RIDES[rideKey()]||RIDES.board;
 const inRiver=riverD(pos.x,pos.z)<5;
 return r.sp*(1+.06*rideLv(rideKey()))*(inRiver&&!r.hover?.55:1)/(inRiver&&r.hover?.65:1); // hovering rides ignore the river slowdown
}
function updRide(dt){
 if(rideCd>0)rideCd-=dt;
 if(riding&&!rideKey())toggleRide(false);
 const st=player.stick;if(st.ride){const t=performance.now()/1000;st.ride.rotation.x=Math.sin(t*3)*.03;st.ride.position.y=(RIDES[st.ride.userData.key].hover?.12+Math.sin(t*4)*.05:0)-.05;}
}
function buyRide(k){
 const r=RIDES[k];if(!r||(P.rides||[]).includes(k))return;
 if(!inCamp()){toast('Visit Nib in Margin Camp to buy rides.');return;}
 if(P.lvl<r.lvl){toast(`Reach level ${r.lvl} first.`);return;}
 if(P.coins<r.price){toast('Not enough Ink Coins.','bad');SFX.err();return;}
 P.coins-=r.price;P.rides.push(k);P.ride=k;SFX.buy();toast(`New ride: ${r.n}! Press ${isTouch?'RIDE':'X'} to hop on.`,'good');if(riding)setRideVisual(player.stick,k);save();
}
function sanitizeRides(){
 P.rides=(Array.isArray(P.rides)?P.rides:[]).filter(k=>RIDES[k]);if(!P.rides.includes('board'))P.rides.unshift('board');
 if(!RIDES[P.ride]||!P.rides.includes(P.ride))P.ride='board';
}
;
/* ===== online.js ===== */
'use strict';
/* ===== Inkbound Online =====
   On its own website the game has no Claude room, so this file provides the same room
   features through the Inkbound game server. On a Claude page it does nothing. */
const INK_SERVER = (window.INK_CONFIG && window.INK_CONFIG.server) || '';
(function(){
 if(!window.INK_CONFIG)return; // the Claude version: Claude provides the room
 if(!INK_SERVER){window.claude={use:()=>Promise.resolve(null)};return;}
 let ws=null,me=null,connected=false,closed=false,retry=0,timer=0;
 let mine={},pending=null,sendT=0;
 const peersMap=new Map(); // peer -> frozen Peer
 const peerL=[],connL=[];
 const mk=(peer,presence,at)=>Object.freeze({peer,by:null,isMe:peer===me,sameTab:peer===me,kind:'viewer',guest:false,presence:Object.freeze(presence||{}),updatedAt:at||Date.now()});
 let snap=Object.freeze([]);
 const rebuild=()=>{snap=Object.freeze([...peersMap.values()]);};
 function emitPeers(joined,left,updated){rebuild();const ch={peers:snap,joined,left,updated};for(const f of peerL){try{f(ch);}catch(e){}}}
 function setConn(c){if(c===connected)return;connected=c;for(const f of connL){try{f(c);}catch(e){}}}
 function connect(){
  clearTimeout(timer);
  try{ws=new WebSocket(INK_SERVER.replace(/^http/,'ws').replace(/\/$/,'')+'/ws');}catch(e){schedule();return;}
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data);}catch(e){return;}if(!m||typeof m!=='object')return;
   if(m.t==='hello'){me=String(m.you);retry=0;const left=[...peersMap.values()];peersMap.clear();const joined=[];
    for(const r of Array.isArray(m.peers)?m.peers:[]){if(!Array.isArray(r))continue;const p=mk(String(r[0]),r[1],r[2]);peersMap.set(p.peer,p);joined.push(p);}
    setConn(true);emitPeers(joined,left,[]);flush(true);return;}
   if(m.t==='join'){const p=mk(String(m.peer),m.presence,m.at);peersMap.set(p.peer,p);emitPeers([p],[],[]);return;}
   if(m.t==='left'){const p=peersMap.get(String(m.peer));if(p){peersMap.delete(p.peer);emitPeers([],[p],[]);}return;}
   if(m.t==='up'){const ups=[];for(const r of Array.isArray(m.up)?m.up:[]){if(!Array.isArray(r))continue;const id=String(r[0]);if(id===me)continue;const p=mk(id,r[1],r[2]);const had=peersMap.has(id);peersMap.set(id,p);ups.push([p,had]);}
    if(ups.length)emitPeers(ups.filter(x=>!x[1]).map(x=>x[0]),[],ups.filter(x=>x[1]).map(x=>x[0]));}
  };
  ws.onclose=()=>{setConn(false);ws=null;if(!closed)schedule();};
  ws.onerror=()=>{};
 }
 function schedule(){retry=Math.min(retry+1,8);timer=setTimeout(connect,Math.min(30000,1000*2**(retry-1))+Math.random()*500);}
 function flush(force){
  if(!ws||ws.readyState!==1||!pending&&!force)return;
  const d=force?Object.assign({},mine):pending;pending=null;
  try{ws.send(JSON.stringify({t:'p',d}));}catch(e){}
  if(me){peersMap.set(me,mk(me,Object.assign({},mine),Date.now()));rebuild();}
 }
 setInterval(()=>flush(false),70);
 const room=Object.freeze({
  presence(patch){if(!patch||typeof patch!=='object')return Promise.reject({code:'invalid_argument'});
   // the game always sends its whole state, so anything missing from it is cleared on the server too
   // (otherwise old fields pile up and the state grows past the size limit)
   const out=Object.assign({},patch);for(const k of Object.keys(mine))if(!(k in patch))out[k]=null;
   for(const k of Object.keys(out)){if(out[k]===null)delete mine[k];else mine[k]=out[k];}
   pending=Object.assign(pending||{},out);return Promise.resolve();},
  onPeers(fn){peerL.push(fn);if(snap.length)Promise.resolve().then(()=>fn({peers:snap,joined:snap,left:[],updated:[]}));return()=>{const i=peerL.indexOf(fn);if(i>=0)peerL.splice(i,1);};},
  peers(){return snap;},
  connected(){return connected;},
  onConnection(fn){connL.push(fn);Promise.resolve().then(()=>fn(connected));return()=>{const i=connL.indexOf(fn);if(i>=0)connL.splice(i,1);};},
  emit(){return Promise.resolve();},on(){return()=>{};}
 });
 window.claude={use:name=>Promise.resolve(name==='room'?room:null)};
 connect();
 addEventListener('pagehide',()=>{closed=true;try{ws&&ws.close();}catch(e){}});
})();
;
/* ===== net.js ===== */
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
;
/* ===== social.js ===== */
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
;
/* ===== ui.js ===== */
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
  const how=own?(on?'<span class="price">Wearing</span>':`<button class="btn sm" data-act="wear" data-k="${c.id}">Wear</button>`):c.price?`<button class="btn sm" data-act="buycos" data-k="${c.id}" ${inCamp()&&P.coins>=c.price?'':'disabled'}>${c.price} c</button>`:c.snow?`<button class="btn sm" data-act="buycos" data-k="${c.id}" ${inCamp()&&countItem('snowflake')>=c.snow?'':'disabled'}>${c.snow} ❄</button>`:`<span class="fine">Achievement: ${esc((ACH.find(a=>a[0]===c.ach)||['','?'])[1])}</span>`;
  return `<div class="shopitem" style="${on?'background:#fff3c4':''}${own?'':';opacity:.75'}">${sw}<div class="nm">${esc(c.n)}</div>${how}</div>`;}).join('');
 return `${inCamp()?'':'<div class="banner">Buying styles works inside Margin Camp; you can wear what you own anywhere.</div>'}<div class="two"><div><h3>${COSN.col}</h3>${grp('col')}</div><div><h3>${COSN.hat}</h3>${grp('hat')}<h3 style="margin-top:12px">${COSN.trail}</h3>${grp('trail')}<p class="fine">Friends see your style when you play together.${isWinter()?` Snowflakes: ${countItem('snowflake')} ❄ (they drop from cubes all December).`:''}</p></div></div>`;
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
;
/* ===== account.js ===== */
'use strict';
/* ================= SAVES THAT TRAVEL: backup files and (on the website) cloud accounts =================
   Golden rule: nothing here ever deletes a hero from this browser. Merging only ADDS heroes, or moves a
   hero forward to a newer copy of the same hero. Before any merge the current list is copied aside. */
const ACCT_BASE=typeof INK_SERVER==='string'&&INK_SERVER?INK_SERVER.replace(/^ws/,'http').replace(/\/$/,''):'';
const AKEY='inkbound_account',PREVKEY='inkbound_heroes_before_merge';

/* ---------- merging heroes from anywhere (backup file, link, cloud) ---------- */
function mergeHeroes(src,opt={}){
 loadRoster();
 try{lsSet(PREVKEY,JSON.stringify(roster));}catch(e){}
 let added=0,updated=0;
 for(const [id,hh] of Object.entries(src||{}).slice(0,40)){
  if(!/^h[a-z0-9]{4,30}$/.test(id)||!hh||!hh.P||typeof hh.P.name!=='string')continue;
  if(opt.skip&&opt.skip===id)continue; // never touch the hero being played right now
  const m=migrate({v:hh.v,P:hh.P,S:{}});if(!m)continue;const cur=roster.heroes[id],t=Number(hh.t)||0;
  if(!cur){roster.heroes[id]={v:SAVE_VER,P:m.P,t:t||Date.now()};added++;}
  else if(t>(cur.t||0)+1000){roster.heroes[id]={v:SAVE_VER,P:m.P,t};updated++;}
 }
 if(added||updated)lsSet(RKEY,JSON.stringify(roster));
 return {added,updated};
}

/* ---------- backup file ---------- */
function backupData(){loadRoster();if(started)save();loadRoster();return {format:'inkbound-backup',ver:SAVE_VER,at:Date.now(),heroes:roster.heroes};}
function downloadBackup(){
 const txt=JSON.stringify(backupData()),name=`inkbound-heroes-${new Date().toISOString().slice(0,10)}.json`;
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);toast('Backup downloaded. Keep the file somewhere safe.','good');}
 catch(e){copyBackupCode();}
}
function copyBackupCode(){ // for places that block downloads: a code you can paste on another device
 const code=btoa(unescape(encodeURIComponent(JSON.stringify(backupData()))));
 const done=()=>toast('Backup code copied. Paste it with “Load backup” on any device.','good');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(done,()=>showCode(code));else showCode(code);
}
function showCode(code){const t=$('#bkcode');if(t){t.value=code;t.style.display='block';t.select();toast('Copy the backup code from the box.');}}
function readBackupText(txt){
 txt=String(txt||'').trim();let data=null;
 try{data=JSON.parse(txt);}catch(e){try{data=JSON.parse(decodeURIComponent(escape(atob(txt.replace(/\s/g,'')))));}catch(e2){}}
 if(!data||typeof data!=='object'||!data.heroes||typeof data.heroes!=='object'){toast('That isn’t an Inkbound backup.','bad');return;}
 const r=mergeHeroes(data.heroes,{skip:started?heroId:null});
 toast(r.added||r.updated?`Backup loaded: ${r.added} hero${r.added===1?'':'es'} added, ${r.updated} updated. Nothing was deleted.`:'Those heroes are already here (up to date).','good');
 if(!started)renderHeroes();
}
function pickBackupFile(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;if(f.size>2e6){toast('That file is too big to be a backup.','bad');return;}f.text().then(readBackupText);};i.click();}

/* ---------- cloud accounts (website only) ---------- */
let acct=null;try{acct=JSON.parse(localStorage.getItem(AKEY)||'null');if(!acct||typeof acct.u!=='string'||typeof acct.tok!=='string')acct=null;}catch(e){acct=null;}
let syncAgain=null,srvAwake=false,syncBusy=false,syncDirty=false,cloudT=0,startAt=performance.now(),lastSyncMsg='';
async function acctApi(method,path,body,timeout=65000){
 if(!ACCT_BASE)throw new Error('no server');
 const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),timeout);
 try{const r=await fetch(ACCT_BASE+path,{method,signal:ctl.signal,headers:Object.assign({'Content-Type':'application/json'},acct?{Authorization:'Bearer '+acct.tok}:{}),body:body?JSON.stringify(body):undefined});
  srvAwake=true;const j=await r.json().catch(()=>({}));if(r.status===401&&acct){acct=null;lsSet(AKEY,'null');renderAcct();}
  if(!r.ok)throw new Error(j.error||('server said '+r.status));return j;}
 catch(e){if(e.name==='AbortError')throw new Error('the server took too long');throw e;}
 finally{clearTimeout(tm);}
}
const validUser=u=>/^[A-Za-z0-9_]{3,16}$/.test(u);
async function acctAuth(kind){
 const u=($('#ac-u')||{}).value||'',p=($('#ac-p')||{}).value||'';
 if(!validUser(u)){acctMsg('Username: 3–16 letters, numbers or _');return;}
 if(p.length<6){acctMsg('Password: at least 6 characters');return;}
 acctMsg(srvAwake?'Working…':'Waking up the game server (can take up to a minute)…');
 try{const j=await acctApi('POST','/api/'+kind,{u,p});acct={u:j.u,tok:j.tok};lsSet(AKEY,JSON.stringify(acct));acctMsg('');$('#ac-p').value='';
  toast(kind==='register'?`Account created! Your heroes are being saved to the cloud.`:`Logged in as ${acct.u}`,'good');await cloudSync(true);renderAcct();}
 catch(e){acctMsg(e.message);}
}
function acctLogout(){acct=null;lsSet(AKEY,'null');renderAcct();toast('Logged out. Your heroes stay on this device too.');}
/* two-way sync: download heroes this device doesn't have (or older copies), upload the rest */
async function cloudSync(full){
 if(!acct)return;if(syncBusy){syncAgain=syncAgain==='full'||full?'full':'part';return;}syncBusy=true;syncDirty=false;
 try{
  if(full){const j=await acctApi('GET','/api/heroes');const r=mergeHeroes(j.heroes||{},{skip:started?heroId:null});
   if(r.added||r.updated){toast(`From the cloud: ${r.added} hero${r.added===1?'':'es'} added, ${r.updated} updated.`,'good');if(!started)renderHeroes();}
   loadRoster();const cloud=j.heroes||{};
   for(const [id,h] of Object.entries(roster.heroes))if(!cloud[id]||(h.t||0)>(Number(cloud[id].t)||0)+1000)await acctApi('PUT','/api/heroes/'+id,{v:h.v||SAVE_VER,t:h.t||Date.now(),P:h.P});}
  else if(started&&heroId){loadRoster();const h=roster.heroes[heroId];if(h)await acctApi('PUT','/api/heroes/'+heroId,{v:h.v||SAVE_VER,t:h.t||Date.now(),P:h.P});}
  lastSyncMsg='Saved to the cloud '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 }catch(e){lastSyncMsg='Cloud save failed: '+e.message+' (your hero is still saved on this device)';syncDirty=true;}
 finally{syncBusy=false;if(panelOpen&&curTab==='settings')renderPanel();if(syncAgain){const f=syncAgain==='full';syncAgain=null;setTimeout(()=>cloudSync(f),200);}}
}
function cloudTick(dt){if(!acct)return;cloudT-=dt;if(cloudT<=0){cloudT=45;if(started)cloudSync(false);}}
function cloudDelete(id){if(acct)acctApi('DELETE','/api/heroes/'+id).catch(()=>{});}
function acctMsg(m){const e=$('#ac-msg');if(e)e.textContent=m;}

/* ---------- the account box on the title screen and in Settings ---------- */
function acctBox(){
 const bk=`<button class="btn sm alt" data-ac="dl">Download backup</button><button class="btn sm alt" data-ac="load">Load backup file</button><button class="btn sm alt" data-ac="code">Copy backup code</button><button class="btn sm alt" data-ac="paste">Paste backup code</button><textarea id="bkcode" rows="3" style="display:none;width:100%" placeholder="Paste a backup code here, then press Load backup" aria-label="Backup code"></textarea>`;
 if(!ACCT_BASE)return `<div class="fine" style="width:100%">Back up your heroes or move them to another device:</div>${bk}`;
 if(cloudOn===false&&!acct)return `<div class="fine" style="width:100%">☁ Cloud save (play your heroes on any device) is coming soon. Until then, back up your heroes or move them to another device:</div>${bk}`;
 if(acct)return `<div class="fine" style="width:100%">☁ Logged in as <b>${esc(acct.u)}</b>. Your heroes save to the cloud automatically. ${esc(lastSyncMsg)}</div><button class="btn sm" data-ac="sync">Sync now</button><button class="btn sm alt" data-ac="out">Log out</button>${bk}`;
 return `<div class="fine" style="width:100%">☁ <b>Cloud save</b>: play your heroes on any device. Just a game username and password (no email).</div>
  <input id="ac-u" type="text" maxlength="16" placeholder="Username" autocomplete="username" style="width:130px"><input id="ac-p" type="password" maxlength="64" placeholder="Password" autocomplete="current-password" style="width:130px">
  <button class="btn sm" data-ac="login">Log in</button><button class="btn sm alt" data-ac="register">Create account</button><span class="fine" id="ac-msg" style="width:100%"></span>${bk}`;
}
function renderAcct(){const b=$('#acct');if(b)b.innerHTML=acctBox();if(panelOpen&&curTab==='settings')renderPanel();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ac]');if(!b)return;const k=b.dataset.ac;
 if(k==='login'||k==='register')acctAuth(k);else if(k==='out')acctLogout();else if(k==='sync'){lastSyncMsg='Syncing…';cloudSync(true);}
 else if(k==='dl')downloadBackup();else if(k==='code')copyBackupCode();
 else if(k==='load')pickBackupFile();
 else if(k==='paste'){const t=$('#bkcode');if(!t)return;if(t.style.display==='block'&&t.value.trim())readBackupText(t.value);else{t.style.display='block';t.value='';t.focus();b.textContent='Load pasted code';}}});
// last upload when the page closes (keepalive lets it finish after the tab is gone)
addEventListener('pagehide',()=>{if(!acct||!started||!heroId||!ACCT_BASE)return;try{loadRoster();const h=roster.heroes[heroId];if(!h)return;const body=JSON.stringify({v:h.v||SAVE_VER,t:h.t||Date.now(),P:h.P});if(body.length<60000)fetch(ACCT_BASE+'/api/heroes/'+heroId,{method:'PUT',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+acct.tok},body});}catch(e){}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&(e.target.id==='ac-p'||e.target.id==='ac-u')){e.preventDefault();e.stopPropagation();acctAuth('login');}},true);
// wake the server early so login and multiplayer are quick
let cloudOn=null; // null = not known yet, false = the server has no database yet
if(ACCT_BASE&&typeof fetch==='function')fetch(ACCT_BASE+'/health').then(r=>r.json()).then(j=>{srvAwake=true;cloudOn=!!j.cloud;renderAcct();}).catch(()=>{});
;
/* ===== main.js ===== */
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
const GAME_VER='4.1';$('#gver').textContent='Version '+GAME_VER+' · updates arrive automatically';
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
;

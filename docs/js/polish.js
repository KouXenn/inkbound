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
function polishTick(dt){applyGfx();padTick(dt);tutTick(dt);tipTick();}

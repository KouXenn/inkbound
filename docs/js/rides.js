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

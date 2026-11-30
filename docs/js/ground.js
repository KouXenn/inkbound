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

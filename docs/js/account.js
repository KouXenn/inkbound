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

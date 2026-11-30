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

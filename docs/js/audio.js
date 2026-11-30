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

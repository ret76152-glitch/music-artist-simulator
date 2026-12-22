/* ===================== ЗВУК: процедурная музыка для каждого трека ===================== */
const AU={c:null,on:null,t:0,step:0,iv:null};
const BPM={rap:92,trap:140,drill:142,pop:118,hiphop:88,rnb:76,electro:126,poprock:124,alt:108,phonk:130};
const KICK={rap:'x..x..x...x.....',trap:'x......x..x.....',drill:'x..x......x..x..',pop:'x...x...x...x...',hiphop:'x..x....x.x.....',rnb:'x......xx.......',electro:'x...x...x...x...',poprock:'x.....x.x.x.....',alt:'x..x....x.......',phonk:'x..x..x.x..x..x.'};
const SNR={trap:'........x.......',drill:'......x......x..',d:'....x.......x...'};
const MINOR=[0,2,3,5,7,8,10],MAJOR=[0,2,4,5,7,9,11];
function seedR(s){return()=>{s=(s*16807+7)%2147483647;return s/2147483647}}
function actx(){if(!AU.c){const X=window.AudioContext||window.webkitAudioContext;if(!X)return null;AU.c=new X();AU.m=AU.c.createGain();AU.m.gain.value=.5;const k=AU.c.createDynamicsCompressor();AU.m.connect(k);k.connect(AU.c.destination);const b=AU.c.createBuffer(1,AU.c.sampleRate*.4,AU.c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.n=b}if(AU.c.state==='suspended')AU.c.resume();return AU.c}
function tone(f,t,len,type,vol,cut,f2){const c=AU.c,o=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len*.6);l.type='lowpass';l.frequency.value=cut||4000;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(l);l.connect(g);g.connect(AU.m);o.start(t);o.stop(t+len+.02)}
function noise(t,len,vol,hp){const c=AU.c,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=AU.n;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f);f.connect(g);g.connect(AU.m);s.start(t);s.stop(t+len)}
function song(tr){const r=seedR(tr.seed*31+7),mi=!['party','love','motiv'].includes(tr.mood),sc=mi?MINOR:MAJOR,root=43+Math.floor(r()*9);
  const prog=(mi?[[0,5,2,6],[0,3,5,4],[0,6,5,6],[0,2,5,4]]:[[0,4,5,3],[0,3,4,3],[5,3,0,4],[0,5,3,4]])[Math.floor(r()*4)];
  const mel=Array.from({length:32},(_,i)=>r()<(i%4===0?.75:i%2===0?.45:.16)?Math.floor(r()*7):null);
  const n=(d,o=0)=>440*Math.pow(2,(root+sc[((d%7)+7)%7]+12*(o+Math.floor(d/7))-69)/12);return{prog,mel,n,g:tr.genre,half:['trap','drill'].includes(tr.genre)}}
function tick16(G,s,t,sp){const st=s%16,bar=Math.floor(s/16)%8,ch=G.prog[Math.floor(s/16)%4],g=G.g,intro=s<32;
  if(!intro){if(KICK[g][st]==='x')tone(150,t,.28,'sine',.75,900,42);if((SNR[g]||SNR.d)[st]==='x'){noise(t,.17,.32,1400);tone(190,t,.09,'triangle',.18)}
    const roll=G.half&&(bar%2)&&st>=12;if(st%2===0||roll)noise(t,.035,.1+(st%4===0?.05:0),7500);if(roll)noise(t+sp/2,.03,.08,8000);if(g==='phonk'&&[0,3,6,10,13].includes(st))tone(560+(st%5)*70,t,.09,'square',.07,2600);if(g==='electro'&&st%4===2)noise(t,.09,.14,6000)}
  const bs=G.half?[0,10].includes(st):g==='electro'||g==='phonk'?st%4===2:st===0||st===6||st===11;if(bs)tone(G.n(ch,0),t,G.half?.8:.26,G.half?'sine':'sawtooth',G.half?.55:.24,G.half?800:520);
  if(st===0)[0,2,4].forEach(k=>tone(G.n(ch+k,1),t,sp*15,g==='alt'||g==='poprock'?'sawtooth':'triangle',.075,1500));
  const m=G.mel[s%32];if(m!=null&&(bar<6||s%2===0))tone(G.n(m+(bar>3?1:0),2),t,sp*2.6,g==='rnb'||g==='pop'?'triangle':g==='alt'||g==='poprock'?'sawtooth':'square',.075,g==='phonk'?1500:2400)}
function playTrack(t){if(!S.set.sound){toast('Звук выключен в настройках','bad');return}if(AU.on===t.id){stopTrack();return}stopTrack(1);if(!actx()){toast('Браузер не поддерживает звук','bad');return}
  const G=song(t),sp=60/BPM[t.genre]/4;AU.on=t.id;AU.step=0;AU.t=AU.c.currentTime+.06;AU.iv=setInterval(()=>{if(AU.t<AU.c.currentTime-.5)AU.t=AU.c.currentTime+.05;while(AU.t<AU.c.currentTime+.18){tick16(G,AU.step++,AU.t,sp);AU.t+=sp}},40);renderPlayer();render()}
function stopTrack(q){clearInterval(AU.iv);AU.iv=null;AU.on=null;if(!q){renderPlayer();render()}}
function sfx(k){if(!S||!S.set.sound||!AU.c)return;const t=AU.c.currentTime;({ok:[[660,0],[880,.07]],big:[[523,0],[659,.09],[784,.18],[1046,.28]],bad:[[220,0],[165,.1]],coin:[[1200,0],[1600,.05]]}[k]||[]).forEach(([f,d])=>tone(f,t+d,.2,'triangle',.16))}

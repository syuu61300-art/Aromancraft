// ============================================================================
//  Sound — every sound in the game is synthesised live with Web Audio
//  (no audio files). Buses: music / ambient / effects / UI, a world reverb,
//  a music reverb, 3D panning, and a low-pass that muffles the world underwater.
// ============================================================================
const AU={ctx:null,ready:false,master:null,muff:null,bus:{},revW:null,revM:null,buf:{},loops:{},
  lx:0,ly:0,lz:0,env:{outdoor:0,cave:0,water:0,lava:0,leafy:0,grassy:0,fires:[],lavaAt:null,alt:0,biome:0},envT:0,
  t:{bird:2,cricket:1.5,drip:3,eerie:70,lava:1,crack:0.2,bubble:1,frog:20,owl:40},mus:{active:false,mood:null,nextT:0,endT:0,restUntil:8,beat:0,prog:null,mel:0,drone:0}};
function makeNoise(C,kind){
  const len=C.sampleRate*2,b=C.createBuffer(1,len,C.sampleRate),d=b.getChannelData(0);
  let l=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;
    if(kind==='white')d[i]=w*0.5;
    else if(kind==='brown'){l=(l+0.02*w)/1.02;d[i]=l*3.5;}
    else{b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;b2=0.969*b2+w*0.153852;b3=0.8665*b3+w*0.3104856;b4=0.55*b4+w*0.5329522;b5=-0.7616*b5-w*0.016898;
      d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11;b6=w*0.115926;}}
  return b;
}
function makeImpulse(C,sec,decay){
  const len=Math.floor(C.sampleRate*sec),b=C.createBuffer(2,len,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}
  return b;
}
function initAudio(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return;}
  let C;try{C=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AU.ctx=null;return;}
  const G=v=>{const g=C.createGain();g.gain.value=v;return g;};
  const comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=0.004;comp.release.value=0.2;comp.connect(C.destination);
  AU.master=G(1);AU.master.connect(comp);
  AU.muff=C.createBiquadFilter();AU.muff.type='lowpass';AU.muff.frequency.value=20000;AU.muff.Q.value=0.5;AU.muff.connect(AU.master);
  AU.bus.music=G(1);AU.bus.music.connect(AU.master);
  AU.bus.amb=G(1);AU.bus.amb.connect(AU.muff);
  AU.bus.fx=G(1);AU.bus.fx.connect(AU.muff);
  AU.bus.ui=G(1);AU.bus.ui.connect(AU.master);
  AU.revW=C.createConvolver();AU.revW.buffer=makeImpulse(C,2.2,3);const rw=G(0.55);AU.revW.connect(rw);rw.connect(AU.muff);
  AU.revM=C.createConvolver();AU.revM.buffer=makeImpulse(C,4.8,2.2);const rm=G(0.7);AU.revM.connect(rm);rm.connect(AU.bus.music);
  for(const k of['white','pink','brown'])AU.buf[k]=makeNoise(C,k);
  AU.buf.swDown=makeSwitch(C,1);AU.buf.swUp=makeSwitch(C,0);
  applyVolumes();startLoops();AU.ready=true;
  if(C.state==='suspended')C.resume().catch(()=>{});
}
function applyVolumes(){
  if(!AU.ctx)return;const t=AU.ctx.currentTime,s=(g,v)=>g.gain.setTargetAtTime(v,t,0.05);
  s(AU.master,settings.vol/100);s(AU.bus.music,settings.music/100*1.1);s(AU.bus.amb,settings.amb/100*1.6);s(AU.bus.fx,settings.fx/100*1.6);s(AU.bus.ui,settings.ui/100*1.8);
}
const aNow=()=>AU.ctx.currentTime;
function hear(pos,max){if(!AU.ready)return false;if(!pos)return true;return Math.hypot(pos[0]-AU.lx,pos[1]-AU.ly,pos[2]-AU.lz)<(max||40);}
// destination for one sound: optional 3D panner + reverb send
function outNode(bus,pos,wet,vol,ref){
  const C=AU.ctx,g=C.createGain();g.gain.value=vol===undefined?1:vol;let tail=g;
  if(pos){const p=C.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=ref||2;p.maxDistance=80;p.rolloffFactor=1.1;
    if(p.positionX){p.positionX.value=pos[0];p.positionY.value=pos[1];p.positionZ.value=pos[2];}else p.setPosition(pos[0],pos[1],pos[2]);
    g.connect(p);tail=p;}
  tail.connect(bus);
  if(wet){const s=C.createGain();s.gain.value=wet;tail.connect(s);s.connect(bus===AU.bus.music?AU.revM:AU.revW);}
  return g;
}
function envG(g,t,a,peak,dur){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(Math.max(0.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(dur,a+0.01));}
// a small mechanical switch, sampled once: sharp contact transient, a few plastic resonances and a short low body knock
function makeSwitch(C,down){
  const sr=C.sampleRate,n=Math.floor(sr*0.05),b=C.createBuffer(1,n,sr),d=b.getChannelData(0);
  const modes=down?[[2350,0.0042,0.55],[3900,0.0028,0.4],[6100,0.0016,0.3],[1180,0.006,0.22]]:[[2900,0.0032,0.42],[4700,0.0022,0.34],[7300,0.0012,0.25],[1500,0.004,0.12]];
  const body=down?[190,0.009,0.5]:[260,0.006,0.22];let seed=down?7:11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647*2-1;};
  for(let i=0;i<n;i++){const t=i/sr;let v=rnd()*Math.exp(-t/0.0007)*0.9;
    for(const[f,tau,a]of modes)v+=Math.sin(2*Math.PI*f*t)*Math.exp(-t/tau)*a;
    v+=Math.sin(2*Math.PI*body[0]*t)*Math.exp(-t/body[1])*body[2]*Math.min(1,t/0.0006);
    d[i]=v*0.55;}
  return b;
}
function playBuf(dst,name,g,rate){const C=AU.ctx,s=C.createBufferSource();s.buffer=AU.buf[name];s.playbackRate.value=rate||1;const G=C.createGain();G.gain.value=g;s.connect(G);G.connect(dst);s.start(aNow());}
function nzb(dst,o){
  const C=AU.ctx,t=o.t||aNow(),s=C.createBufferSource();s.buffer=AU.buf[o.buf||'white'];s.playbackRate.value=o.rate||1;
  const f=C.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.dur);f.Q.value=o.q===undefined?1:o.q;
  const g=C.createGain();envG(g,t,o.a||0.004,o.g||0.3,o.dur);
  s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*1.5);s.stop(t+o.dur+0.08);
}
function osc(dst,o){
  const C=AU.ctx,t=o.t||aNow(),s=C.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);
  if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.glide||o.dur));if(o.det)s.detune.value=o.det;
  if(o.vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=o.vib;lg.gain.value=o.vibd||o.f*0.03;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+o.dur+0.08);}
  const g=C.createGain();envG(g,t,o.a||0.004,o.g||0.2,o.dur);let n=s;
  if(o.bp){const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=o.bp;f.Q.value=o.q||2;s.connect(f);n=f;}
  else if(o.lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);n=f;}
  n.connect(g);g.connect(dst);s.start(t);s.stop(t+o.dur+0.08);
}
// ---- materials -------------------------------------------------------------
const MATP={
  grass:{buf:'pink',f:1500,q:0.9,len:0.16,g:0.8},
  stone:{buf:'white',f:2400,q:1.2,len:0.08,g:0.42,tone:[300,0.05,0.25]},
  wood:{buf:'pink',f:1000,q:2.2,len:0.1,g:0.4,tone:[200,0.13,0.4]},
  sand:{buf:'white',f:3200,q:0.6,len:0.15,g:0.38,grains:2},
  gravel:{buf:'white',f:1800,q:0.8,len:0.13,g:0.42,grains:3},
  glass:{buf:'white',f:4800,q:2.5,len:0.07,g:0.3,tone:[2400,0.18,0.12]},
  snow:{buf:'pink',f:2400,q:0.7,len:0.18,g:0.36,grains:1},
  cloth:{buf:'brown',f:650,q:0.6,len:0.14,g:0.5},
  metal:{buf:'white',f:3600,q:5,len:0.08,g:0.25,tone:[540,0.4,0.18],ring:true},
  leaves:{buf:'white',f:4000,q:0.5,len:0.2,g:0.4,grains:1},
  water:{buf:'white',f:900,q:0.7,len:0.3,g:0.3},
  lava:{buf:'brown',f:300,q:0.7,len:0.3,g:0.4},
};
function refineSounds(){
  const set=(ids,s)=>ids.forEach(id=>{if(BLOCKS[id])BLOCKS[id].sound=s;});
  set([B.IRON_BLOCK,B.GOLD_BLOCK,B.DIAMOND_BLOCK,B.COPPER_BLOCK,B.COAL_BLOCK],'metal');
  set([B.LEAVES,B.BIRCH_LEAVES,B.SPRUCE_LEAVES,B.MOSS],'leaves');
  set([B.GRAVEL],'gravel');set([B.LAVA],'lava');set([B.ICE,B.LAMP],'glass');set([B.CACTUS],'cloth');
  for(const b of BLOCKS)if(b&&b.base!==b.id&&BLOCKS[b.base])b.sound=BLOCKS[b.base].sound;
}
function matSound(id,kind,pos,vol){
  if(!hear(pos,40))return;
  const b=BLOCKS[id],m=MATP[(b&&b.sound)||'stone']||MATP.stone,t=aNow();
  const k={step:[0.6,0.3],hit:[0.55,0.45],brk:[1.7,0.85],place:[0.85,0.7]}[kind];
  const dst=outNode(AU.bus.fx,pos,kind==='brk'?0.15:0.05,vol===undefined?1:vol);
  const pv=0.85+Math.random()*0.3;
  nzb(dst,{buf:m.buf,f:m.f*pv,q:m.q,dur:m.len*k[0],g:m.g*k[1],t});
  if(m.grains)for(let i=1;i<=m.grains;i++)nzb(dst,{buf:m.buf,f:m.f*(0.8+Math.random()*0.5),q:m.q,dur:m.len*0.5,g:m.g*k[1]*0.5,t:t+i*0.03*k[0]});
  if(m.tone&&kind!=='step')osc(dst,{f:m.tone[0]*pv,f2:m.tone[0]*pv*0.7,dur:m.tone[1]*k[0],g:m.tone[2]*k[1],t,type:'triangle'});
  if(m.ring&&kind!=='step')for(const r of[1,2.76,5.4])osc(dst,{f:m.tone[0]*r*pv,dur:0.35*k[0],g:0.05*k[1]/r,t});
  if(kind==='place')osc(dst,{f:140,f2:80,dur:0.08,g:0.1,t});
  if(kind==='brk'){
    if(b&&b.sound==='glass'){for(let i=0;i<6;i++)osc(dst,{f:2000+Math.random()*3500,dur:0.1+Math.random()*0.25,g:0.07,t:t+Math.random()*0.16});}
    else nzb(dst,{buf:'brown',type:'lowpass',f:500,q:0.5,dur:0.12,g:0.25,t});
    for(let i=0;i<3;i++)nzb(dst,{buf:m.buf,f:m.f*(0.6+Math.random()),q:1.2,dur:0.04,g:m.g*0.25,t:t+0.08+Math.random()*0.2});
  }
  if(kind==='step'&&m===MATP.stone)osc(dst,{f:120,f2:90,dur:0.05,g:0.08,t});
  if(kind==='step'&&m===MATP.wood)osc(dst,{f:170*pv,f2:140,dur:0.06,g:0.1,t,type:'triangle'});
}
// ---- the effect library ------------------------------------------------------
const UI=()=>outNode(AU.bus.ui,null,0,1);
const FX=(pos,wet,vol,ref)=>outNode(AU.bus.fx,pos,wet||0,vol===undefined?1:vol,ref);
const sfx={
  dig(id,pos){matSound(id,'brk',pos);},
  hit(id,pos){matSound(id,'hit',pos);},
  place(id,pos){matSound(id,'place',pos);},
  step(id,pos,vol){matSound(id,'step',pos,vol);},
  // player
  jump(id){if(!AU.ready)return;const d=FX();nzb(d,{buf:'pink',f:500,f2:900,q:0.8,dur:0.12,g:0.07});if(id)matSound(id,'step',null,0.6);},
  land(h,id){if(!AU.ready)return;const d=FX(),k=clamp(h/6,0.15,1);osc(d,{f:110,f2:48,dur:0.14+k*0.1,g:0.1+k*0.18});nzb(d,{buf:'brown',type:'lowpass',f:700,dur:0.12,g:0.15*k+0.05});if(id)matSound(id,'step',null,1+k);},
  hurt(){if(!AU.ready)return;const d=FX(null,0.05);const p=0.9+Math.random()*0.2;
    osc(d,{type:'sawtooth',f:230*p,f2:150*p,dur:0.2,g:0.22,bp:900,q:1.6});osc(d,{type:'sawtooth',f:460*p,f2:300*p,dur:0.15,g:0.06,bp:1800,q:2});
    osc(d,{f:95,f2:55,dur:0.12,g:0.18});nzb(d,{buf:'pink',f:700,dur:0.08,g:0.12});},
  death(){if(!AU.ready)return;const d=FX(null,0.2);osc(d,{type:'sawtooth',f:240,f2:70,dur:0.9,g:0.22,bp:800,q:1.4,a:0.02});osc(d,{f:80,f2:30,dur:0.6,g:0.4,t:aNow()+0.35});nzb(d,{buf:'brown',type:'lowpass',f:500,dur:0.4,g:0.3,t:aNow()+0.35});},
  respawn(){if(!AU.ready)return;const d=UI(),t=aNow();[523,659,784,1046].forEach((f,i)=>osc(d,{f,dur:0.5,g:0.08,t:t+i*0.09,type:'triangle'}));},
  splash(big,pos){if(!hear(pos))return;const d=FX(pos,0.15),k=big?1:0.45;nzb(d,{buf:'white',type:'lowpass',f:3000,f2:300,q:0.6,dur:0.55*k+0.15,g:0.45*k});
    for(let i=0;i<5*k;i++)osc(d,{f:300+Math.random()*400,f2:900+Math.random()*500,dur:0.06,g:0.05,t:aNow()+0.05+Math.random()*0.35});},
  swim(){if(!AU.ready)return;const d=FX();nzb(d,{buf:'white',f:700,f2:400,q:0.8,dur:0.3,g:0.12,a:0.04});},
  bubble(){if(!AU.ready)return;const d=FX();const f=300+Math.random()*500;osc(d,{f,f2:f*1.8,dur:0.07,g:0.05});},
  sizzle(pos){if(!hear(pos))return;const d=FX(pos,0.05);nzb(d,{buf:'white',type:'highpass',f:3000,q:0.7,dur:0.45,g:0.18});for(let i=0;i<5;i++)nzb(d,{buf:'white',f:2500+Math.random()*3000,q:3,dur:0.02,g:0.12,t:aNow()+Math.random()*0.4});},
  eat(stew){if(!AU.ready)return;const d=FX(),t=aNow();
    if(stew)nzb(d,{buf:'pink',f:500,f2:1800,q:2,dur:0.4,g:0.18,a:0.05});
    else for(let i=0;i<4;i++)nzb(d,{buf:'white',f:1600+Math.random()*900,q:1.4,dur:0.06,g:0.28,t:t+i*0.13});
    osc(d,{f:330,f2:170,dur:0.12,g:0.1,t:t+0.55,lp:1200});},
  munch(stew){if(!AU.ready)return;const d=FX(),t=aNow();
    if(stew){nzb(d,{buf:'pink',f:420+Math.random()*200,f2:1400,q:2.2,dur:0.16,g:0.13,a:0.03});return;}
    nzb(d,{buf:'white',f:1500+Math.random()*1100,q:1.3,dur:0.05,g:0.22});nzb(d,{buf:'pink',f:700+Math.random()*300,q:1.6,dur:0.04,g:0.12,t:t+0.03});},
  modOn(){if(!AU.ready)return;const d=UI(),t=aNow();[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{osc(d,{type:'triangle',f,dur:0.5,g:0.09,t:t+i*0.07});osc(d,{f:f*2,dur:0.3,g:0.025,t:t+i*0.07});});nzb(d,{buf:'white',type:'highpass',f:5000,q:0.5,dur:0.8,g:0.03,a:0.2,t});},
  deny(){if(!AU.ready)return;const d=UI(),t=aNow();osc(d,{type:'square',f:196,dur:0.12,g:0.05,lp:900,t});osc(d,{type:'square',f:147,dur:0.2,g:0.05,lp:900,t:t+0.13});},
  // ---- weapons
  bowDraw(){if(!AU.ready)return;const d=FX(),t=aNow();osc(d,{type:'sawtooth',f:62,f2:118,glide:0.9,dur:0.9,g:0.045,lp:420,t});nzb(d,{buf:'brown',type:'lowpass',f:380,f2:900,dur:0.85,g:0.05,a:0.25,t});
    for(let i=0;i<3;i++)nzb(d,{buf:'white',f:1400+i*300,q:6,dur:0.03,g:0.03,t:t+0.15+i*0.22});},
  bowShoot(p,pos){if(!AU.ready)return;const d=FX(pos),t=aNow(),k=0.5+(p===undefined?1:p)*0.5;
    osc(d,{type:'triangle',f:210,f2:78,dur:0.24,g:0.2*k,t});osc(d,{f:104,f2:58,dur:0.2,g:0.12*k,t});nzb(d,{buf:'pink',f:2800,f2:640,q:0.9,dur:0.28,g:0.1*k,t});},
  arrowLand(pos,id){if(!AU.ready)return;const d=FX(pos);osc(d,{type:'triangle',f:250,f2:118,dur:0.08,g:0.15});nzb(d,{buf:'white',f:1800,q:1.2,dur:0.05,g:0.1});if(id)matSound(id,'hit',pos,0.5);},
  arrowHit(pos){if(!AU.ready)return;const d=FX(pos);osc(d,{f:180,f2:86,dur:0.1,g:0.16});nzb(d,{buf:'pink',f:900,q:1,dur:0.07,g:0.13});},
  xbLoad(st){if(!AU.ready)return;const d=FX(),t=aNow();playBuf(d,'swDown',0.22,0.68+st*0.12);osc(d,{type:'sawtooth',f:88+st*30,f2:140+st*40,dur:0.32,g:0.04,lp:700,t});nzb(d,{buf:'brown',type:'lowpass',f:500,dur:0.3,g:0.05,t});},
  xbLoaded(){if(!AU.ready)return;const d=FX();playBuf(d,'swDown',0.45,0.55);setTimeout(()=>{if(AU.ready)playBuf(FX(),'swUp',0.4,0.5);},70);},
  xbShoot(){if(!AU.ready)return;const d=FX(),t=aNow();playBuf(d,'swDown',0.45,0.48);osc(d,{type:'triangle',f:280,f2:86,dur:0.2,g:0.22,t});nzb(d,{buf:'white',f:3400,f2:800,q:0.8,dur:0.22,g:0.13,t});},
  tridentReady(){if(!AU.ready)return;const d=FX(),t=aNow();nzb(d,{buf:'white',type:'highpass',f:3500,dur:0.35,g:0.035,a:0.15,t});osc(d,{type:'triangle',f:880,f2:990,dur:0.4,g:0.02,t});},
  tridentThrow(pos){if(!AU.ready)return;const d=FX(pos),t=aNow();nzb(d,{buf:'pink',f:900,f2:300,q:0.8,dur:0.35,g:0.16,t});osc(d,{type:'triangle',f:660,f2:520,dur:0.3,g:0.04,t});},
  tridentHit(pos){if(!AU.ready)return;const d=FX(pos,0.2),t=aNow();for(const[f,g,dur]of[[520,0.12,0.5],[1312,0.05,0.35],[2090,0.03,0.25]])osc(d,{type:'triangle',f,dur,g,t});nzb(d,{buf:'white',f:2400,q:1,dur:0.06,g:0.12,t});osc(d,{f:140,f2:70,dur:0.12,g:0.14,t});},
  tridentHitBlock(pos){if(!AU.ready)return;const d=FX(pos,0.2),t=aNow();osc(d,{f:160,f2:80,dur:0.12,g:0.18,t});osc(d,{type:'triangle',f:480,dur:0.35,g:0.06,t});nzb(d,{buf:'white',f:1500,q:1,dur:0.06,g:0.12,t});},
  tridentReturn(){if(!AU.ready)return;const d=FX(null,0.4),t=aNow();[1568,1319,1175,988].forEach((f,i)=>osc(d,{type:'sine',f,dur:0.5,g:0.04,t:t+i*0.08}));},
  tridentCatch(){if(!AU.ready)return;const d=FX(null,0.3),t=aNow();osc(d,{type:'triangle',f:1175,dur:0.3,g:0.06,t});osc(d,{type:'triangle',f:1760,dur:0.25,g:0.03,t:t+0.04});},
  windThrow(pos){if(!AU.ready)return;const d=FX(pos),t=aNow();nzb(d,{buf:'pink',type:'bandpass',f:600,f2:2400,q:0.7,dur:0.4,g:0.14,a:0.06,t});},
  windBurst(pos){if(!AU.ready)return;const d=FX(pos,0.25),t=aNow();osc(d,{f:96,f2:38,dur:0.45,g:0.26,t});nzb(d,{buf:'brown',type:'lowpass',f:900,f2:200,dur:0.5,g:0.28,t});
    nzb(d,{buf:'white',type:'bandpass',f:2600,f2:500,q:0.6,dur:0.7,g:0.12,a:0.02,t});},
  maceHit(pos){if(!AU.ready)return;const d=FX(pos),t=aNow();osc(d,{f:120,f2:60,dur:0.16,g:0.22,t});nzb(d,{buf:'brown',type:'lowpass',f:700,dur:0.12,g:0.2,t});},
  maceSmash(pos,f){if(!AU.ready)return;const d=FX(pos,0.3),t=aNow(),k=clamp(f/8,0.4,1);osc(d,{f:72,f2:26,dur:0.6,g:0.35*k,t});osc(d,{type:'triangle',f:150,f2:60,dur:0.3,g:0.2*k,t});
    nzb(d,{buf:'brown',type:'lowpass',f:1200,f2:180,dur:0.6,g:0.35*k,t});nzb(d,{buf:'white',f:2200,q:0.8,dur:0.12,g:0.18*k,t});[0.05,0.11,0.19].forEach(o=>nzb(d,{buf:'white',f:900+o*4000,q:2,dur:0.05,g:0.08,t:t+o+0.04}));},
  spear(){if(!AU.ready)return;const d=FX();nzb(d,{buf:'pink',f:3000,f2:1400,q:1.3,dur:0.1,g:0.08});},
  spearLunge(){if(!AU.ready)return;const d=FX(),t=aNow();nzb(d,{buf:'pink',f:2600,f2:700,q:1,dur:0.22,g:0.14,t});osc(d,{f:140,f2:80,dur:0.12,g:0.1,t:t+0.06});},
  pop(){if(!AU.ready)return;const d=FX(),f=600+Math.random()*450;osc(d,{f,f2:f*1.9,dur:0.07,g:0.13});},
  toss(){if(!AU.ready)return;const d=FX();nzb(d,{buf:'pink',f:1400,f2:500,q:1,dur:0.18,g:0.12});},
  breakTool(){if(!AU.ready)return;const d=FX(null,0.1);nzb(d,{buf:'white',f:3000,q:1,dur:0.08,g:0.35});osc(d,{type:'square',f:1200,f2:300,dur:0.25,g:0.08});osc(d,{f:2100,dur:0.5,g:0.05});},
  swing(){if(!AU.ready)return;const d=FX();nzb(d,{buf:'pink',f:2200,f2:600,q:1.2,dur:0.14,g:0.07});},
  punch(pos){if(!hear(pos))return;const d=FX(pos,0.05);nzb(d,{buf:'brown',type:'lowpass',f:900,dur:0.07,g:0.3});osc(d,{f:150,f2:80,dur:0.07,g:0.2});},
  // mobs
  mob(m){if(!hear(m.pos,24))return;const d=FX([m.pos[0],m.pos[1]+0.8,m.pos[2]],0.08),t=aNow(),p=0.9+Math.random()*0.2;
    if(m.type==='pig'){for(let i=0;i<2;i++)osc(d,{type:'sawtooth',f:175*p,f2:130*p,dur:0.12,g:0.22,bp:720,q:3,vib:38,vibd:18,t:t+i*0.17});}
    else{osc(d,{type:'sawtooth',f:96*p,f2:78*p,dur:1.3,g:0.2,bp:520,q:1.4,a:0.15,vib:5,vibd:5});nzb(d,{buf:'pink',type:'lowpass',f:700,dur:1.2,g:0.05,a:0.2});}},
  mobHurt(m){if(!hear(m.pos,32))return;const d=FX([m.pos[0],m.pos[1]+0.8,m.pos[2]],0.08),t=aNow();
    if(m.type==='pig'){osc(d,{type:'sawtooth',f:520,f2:880,dur:0.1,g:0.2,bp:1300,q:2.5,t});osc(d,{type:'sawtooth',f:880,f2:470,dur:0.16,g:0.2,bp:1200,q:2.5,t:t+0.1});}
    else{osc(d,{type:'sawtooth',f:150,f2:90,dur:0.32,g:0.24,bp:700,q:1.6});nzb(d,{buf:'brown',type:'lowpass',f:800,dur:0.25,g:0.12});}
    sfx.punch(m.pos);},
  mobDie(m){if(!hear(m.pos,32))return;const d=FX([m.pos[0],m.pos[1]+0.6,m.pos[2]],0.15),t=aNow();
    if(m.type==='pig')osc(d,{type:'sawtooth',f:720,f2:240,dur:0.6,g:0.2,bp:1100,q:2,t:t+0.05});
    else{osc(d,{type:'sawtooth',f:125,f2:44,dur:1.1,g:0.24,bp:520,q:1.4});nzb(d,{buf:'white',f:900,q:0.6,dur:0.5,g:0.12,t:t+0.6});}
    nzb(d,{buf:'pink',f:900,f2:300,dur:0.3,g:0.12,t:t+0.65});},
  mobStep(m){const id=world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-0.2),Math.floor(m.pos[2]));if(id)matSound(id,'step',m.pos,m.type==='pig'?0.45:0.7);},
  // TNT
  fuse(pos,dur){if(!hear(pos,40))return;const d=FX(pos,0.05,1,3),t=aNow();dur=Math.max(0.3,dur||3);
    const C=AU.ctx,s=C.createBufferSource();s.buffer=AU.buf.white;s.loop=true;const f=C.createBiquadFilter();f.type='highpass';f.frequency.value=4200;
    const g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.14,t+0.05);g.gain.setValueAtTime(0.14,t+dur-0.05);g.gain.linearRampToValueAtTime(0.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(d);s.start(t);s.stop(t+dur+0.05);
    for(let i=0;i<dur*12;i++)nzb(d,{buf:'white',f:3000+Math.random()*3000,q:4,dur:0.015,g:0.15,t:t+Math.random()*dur});},
  boom(pos){if(!AU.ready)return;const dist=pos?Math.hypot(pos[0]-AU.lx,pos[1]-AU.ly,pos[2]-AU.lz):0;if(dist>140)return;
    const d=FX(pos,0.5,clamp(0.6-dist/160,0.1,0.55),14),t=aNow(),lp=clamp(2400-dist*25,300,2400);
    nzb(d,{buf:'brown',type:'lowpass',f:lp,f2:40,q:0.7,dur:2.4,g:1.3});osc(d,{f:62,f2:24,dur:1.5,g:0.9});
    nzb(d,{buf:'white',type:'bandpass',f:lp,f2:300,q:0.5,dur:0.5,g:0.45});
    for(let i=0;i<10;i++)nzb(d,{buf:'white',f:700+Math.random()*1800,q:1.5,dur:0.05,g:0.12,t:t+0.2+Math.random()*1.2});},
  // blocks with UIs
  chestOpen(pos){if(!AU.ready)return;const d=FX(pos,0.1),t=aNow();osc(d,{type:'sawtooth',f:130,f2:240,dur:0.4,g:0.07,bp:900,q:6});osc(d,{f:210,f2:150,dur:0.1,g:0.25,type:'triangle',t:t+0.32});},
  chestClose(pos){if(!AU.ready)return;const d=FX(pos,0.1),t=aNow();osc(d,{type:'sawtooth',f:230,f2:140,dur:0.25,g:0.06,bp:900,q:6});osc(d,{f:180,f2:110,dur:0.12,g:0.32,type:'triangle',t:t+0.2});nzb(d,{buf:'brown',type:'lowpass',f:600,dur:0.1,g:0.25,t:t+0.2});},
  furnaceOpen(pos){if(!AU.ready)return;const d=FX(pos,0.1);nzb(d,{buf:'white',f:1100,q:1.5,dur:0.22,g:0.2});osc(d,{f:120,f2:90,dur:0.1,g:0.15});},
  furnaceLit(pos){if(!hear(pos,24))return;const d=FX(pos,0.1);nzb(d,{buf:'brown',type:'lowpass',f:200,f2:1400,q:0.8,dur:0.7,g:0.35,a:0.08});},
  tableOpen(pos){if(!AU.ready)return;const d=FX(pos,0.05),t=aNow();osc(d,{f:210,f2:170,dur:0.08,g:0.22,type:'triangle'});osc(d,{f:240,f2:190,dur:0.08,g:0.18,type:'triangle',t:t+0.1});},
  invOpen(){if(!AU.ready)return;nzb(UI(),{buf:'pink',f:1500,q:0.8,dur:0.14,g:0.12,a:0.02});},
  invClose(){if(!AU.ready)return;nzb(UI(),{buf:'pink',f:1000,q:0.8,dur:0.12,g:0.1,a:0.02});},
  slot(down){if(!AU.ready)return;const d=UI();osc(d,{type:'square',f:down?1100:1700,dur:0.02,g:0.05});nzb(d,{buf:'white',f:3500,q:2,dur:0.02,g:0.06});},
  craft(){if(!AU.ready)return;const d=UI(),t=aNow();osc(d,{f:230,dur:0.07,g:0.2,type:'triangle'});osc(d,{f:260,dur:0.07,g:0.2,type:'triangle',t:t+0.08});osc(d,{f:1320,dur:0.35,g:0.05,t:t+0.12});},
  grow(pos){if(!hear(pos,24))return;const d=FX(pos,0.3),t=aNow();for(let i=0;i<5;i++)osc(d,{f:1800+Math.random()*2400,dur:0.25,g:0.04,t:t+i*0.06});nzb(d,{buf:'white',f:4000,q:0.6,dur:0.3,g:0.1});},
  // UI
  // 'カチッ': press and release of a switch
  click(){if(!AU.ready)return;this.press();setTimeout(()=>this.release(),55);},
  press(){if(!AU.ready)return;playBuf(UI(),'swDown',0.42,0.97+Math.random()*0.06);},
  release(){if(!AU.ready)return;playBuf(UI(),'swUp',0.32,0.97+Math.random()*0.06);},
  tick(){if(!AU.ready)return;osc(UI(),{f:2400,dur:0.015,g:0.035});},
  chat(){if(!AU.ready)return;const d=UI(),t=aNow();osc(d,{f:880,dur:0.12,g:0.07,t});osc(d,{f:1320,dur:0.16,g:0.07,t:t+0.09});},
  join(){if(!AU.ready)return;const d=UI(),t=aNow();[660,880,1100].forEach((f,i)=>osc(d,{f,dur:0.25,g:0.07,t:t+i*0.08,type:'triangle'}));},
  leave(){if(!AU.ready)return;const d=UI(),t=aNow();[880,700,560].forEach((f,i)=>osc(d,{f,dur:0.25,g:0.06,t:t+i*0.08,type:'triangle'}));},
  fly(on){if(!AU.ready)return;nzb(FX(),{buf:'pink',f:on?400:1600,f2:on?1600:400,q:1,dur:0.35,g:0.12,a:0.05});},
  cam(){sfx.tick();},
  // ambience voices
  bird(pos,k){const d=FX(pos,0.25,0.5,4),t=aNow(),base=2400+k*1800,n=2+((Math.random()*4)|0),pat=Math.random();
    for(let i=0;i<n;i++){const st=t+i*(0.09+pat*0.08),f=base*(0.9+Math.random()*0.3);osc(d,{f,f2:pat<0.5?f*1.35:f*0.75,dur:0.06+pat*0.06,g:0.07,t:st});}},
  cricket(pos){const d=FX(pos,0.15,0.4,4),t=aNow(),f=4300+Math.random()*600;for(let r=0;r<2+(Math.random()*2|0);r++)for(let i=0;i<4;i++)osc(d,{f,dur:0.018,g:0.05,t:t+r*0.32+i*0.028});},
  frog(pos){const d=FX(pos,0.2,0.6,4),t=aNow();for(let i=0;i<2;i++)osc(d,{type:'sawtooth',f:190,f2:150,dur:0.13,g:0.12,bp:600,q:4,vib:28,vibd:30,t:t+i*0.22});},
  owl(pos){const d=FX(pos,0.4,0.6,6),t=aNow();osc(d,{f:420,f2:380,dur:0.35,g:0.07,a:0.06,t});osc(d,{f:400,f2:340,dur:0.6,g:0.07,a:0.08,t:t+0.55});},
  drip(pos){const d=FX(pos,0.8,0.7,3),f=900+Math.random()*900;osc(d,{f,f2:f*0.45,dur:0.07,g:0.12});},
  eerie(){const d=outNode(AU.bus.amb,null,0.9,1),t=aNow(),f=55+Math.random()*30;
    osc(d,{type:'triangle',f,f2:f*(Math.random()<0.5?0.94:1.06),dur:6,g:0.12,a:2.5});osc(d,{type:'triangle',f:f*1.5,det:12,dur:5,g:0.06,a:3,t:t+0.8});
    nzb(d,{buf:'pink',f:400,f2:180,q:3,dur:5,g:0.08,a:2});},
  lavaPop(pos){if(!hear(pos,20))return;const d=FX(pos,0.1,0.7);osc(d,{f:220,f2:70,dur:0.09,g:0.18});nzb(d,{buf:'brown',type:'lowpass',f:500,dur:0.08,g:0.2});},
  crackle(pos){if(!hear(pos,14))return;const d=FX(pos,0.05,0.6);nzb(d,{buf:'white',f:1800+Math.random()*2500,q:3,dur:0.015+Math.random()*0.02,g:0.18});},
};
// ---- looping beds --------------------------------------------------------------
function startLoops(){
  const C=AU.ctx;
  const loop=(buf,type,f,q,rate)=>{const s=C.createBufferSource();s.buffer=AU.buf[buf];s.loop=true;s.playbackRate.value=rate||1;
    const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();g.gain.value=0;
    s.connect(fl);fl.connect(g);g.connect(AU.bus.amb);s.start(0,Math.random()*1.5);return{s,f:fl,g};};
  AU.loops.wind=loop('brown','bandpass',420,0.6,0.7);
  AU.loops.wind2=loop('pink','bandpass',1400,1.5,0.5);
  AU.loops.water=loop('white','bandpass',1100,0.5,0.8);
  AU.loops.under=loop('brown','lowpass',320,0.7,0.6);
  AU.loops.cave=loop('brown','lowpass',110,0.8,0.5);
  AU.loops.lava=loop('brown','lowpass',220,1.0,0.7);
  AU.loops.fire=loop('white','highpass',3500,0.7,0.6);
}
function computeEnv(){
  const e=AU.env,ex=Math.floor(eye[0]),ey=Math.floor(eye[1]),ez=Math.floor(eye[2]);
  const sky=world.skyAt(ex,ey,ez);
  let water=0,lava=0,leafy=0,grassy=0,lavaAt=null;
  for(let dy=-4;dy<=4;dy++)for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++){
    const id=world.getBlock(ex+dx,ey+dy,ez+dz);if(!id)continue;
    if(id===B.WATER)water++;else if(id===B.LAVA){lava++;if(!lavaAt||Math.random()<0.1)lavaAt=[ex+dx+0.5,ey+dy+1,ez+dz+0.5];}
    else if(TREE_LEAF.includes(id))leafy++;else if(id===B.GRASS||id===B.TALLGRASS)grassy++;
  }
  const fires=[];for(const t of world.tiles.values())if(t.type==='furnace'&&t.burn>0&&Math.abs(t.x-ex)<12&&Math.abs(t.z-ez)<12&&Math.abs(t.y-ey)<8)fires.push([t.x+0.5,t.y+0.5,t.z+0.5]);
  world.column(ex,ez);
  const surface=world._h,dim=typeof curDim!=='undefined'?curDim:0;
  Object.assign(e,{dim,outdoor:dim?0:sky,cave:dim===1?1:(dim===0&&sky<0.25&&ey<surface-3)?1:0,water,lava,leafy,grassy,lavaAt,fires,alt:dim?0:clamp((ey-72)/40,0,1),biome:dim?-1:world.biomeAt(ex,ez)});
}
function rndAround(r0,r1,dy){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0);return[AU.lx+Math.cos(a)*r,AU.ly+(dy||0)+Math.random()*4,AU.lz+Math.sin(a)*r];}
function audioUpdate(dt,sky){
  if(!AU.ready||!world)return;
  const C=AU.ctx,t=C.currentTime,L=C.listener;
  AU.lx=eye[0];AU.ly=eye[1];AU.lz=eye[2];
  if(L.positionX){L.positionX.value=eye[0];L.positionY.value=eye[1];L.positionZ.value=eye[2];L.forwardX.value=fw[0];L.forwardY.value=fw[1];L.forwardZ.value=fw[2];L.upX.value=up[0];L.upY.value=up[1];L.upZ.value=up[2];}
  else{L.setPosition(eye[0],eye[1],eye[2]);L.setOrientation(fw[0],fw[1],fw[2],up[0],up[1],up[2]);}
  const inGame=state!=='title'&&state!=='loading'&&state!=='connecting';
  const under=inGame&&player.headWater&&camMode===0,inLava=inGame&&player.inLava;
  AU.muff.frequency.setTargetAtTime(under?650:inLava?350:20000,t,0.08);
  AU.envT-=dt;if(AU.envT<=0){AU.envT=0.3;computeEnv();}
  const e=AU.env,lp=(n,v)=>AU.loops[n].g.gain.setTargetAtTime(v,t,0.7);
  const gust=0.5+0.5*Math.sin(t*0.13)*Math.sin(t*0.051+1);
  const outd=e.outdoor>0.9?1:e.outdoor*0.5;
  lp('wind',under?0:outd*(0.03+0.06*gust)+e.alt*0.12);AU.loops.wind.f.frequency.setTargetAtTime(280+gust*320,t,1);
  lp('wind2',under?0:(e.alt*0.04+outd*0.008)*gust);
  lp('water',under?0:Math.min(0.16,e.water*0.0035));
  lp('under',under?0.4:0);
  lp('cave',e.cave*(e.dim===1?0.32:0.2));
  lp('lava',Math.min(0.3,e.lava*0.025));
  lp('fire',Math.min(0.06,e.fires.length*0.03));
  const T=AU.t,day=sky.day>0.55,night=sky.day<0.3;
  for(const k in T)T[k]-=dt;
  if(T.bird<=0){T.bird=1.2+Math.random()*4.5;if(day&&e.outdoor>0.8&&!under&&(e.leafy>3||e.grassy>8)&&e.biome!==1&&e.biome!==3)sfx.bird(rndAround(6,22,3),Math.random());}
  if(T.cricket<=0){T.cricket=0.8+Math.random()*2.5;if(night&&e.outdoor>0.8&&!under&&e.grassy>4&&e.biome!==2)sfx.cricket(rndAround(5,16,-1));}
  if(T.frog<=0){T.frog=15+Math.random()*30;if(night&&e.water>10&&!under&&e.dim===0)sfx.frog(rndAround(6,16,-2));}
  if(T.owl<=0){T.owl=40+Math.random()*60;if(night&&e.leafy>4&&!under&&e.dim===0)sfx.owl(rndAround(12,26,6));}
  if(T.drip<=0){T.drip=1.5+Math.random()*5;if(e.cave&&e.dim===0)sfx.drip(rndAround(2,10,0));}
  T.moan=(T.moan||8)-dt;if(T.moan<=0){T.moan=7+Math.random()*14;if(e.dim===1)sfx.netherMoan&&sfx.netherMoan(rndAround(10,30,4));else if(e.dim===2)sfx.endHum&&sfx.endHum();}
  if(T.eerie<=0){T.eerie=60+Math.random()*120;if(e.cave&&Math.random()<0.7)sfx.eerie();}
  if(T.lava<=0){T.lava=0.4+Math.random()*1.5;if(e.lavaAt)sfx.lavaPop(e.lavaAt);}
  if(T.crack<=0){T.crack=0.06+Math.random()*0.25;for(const f of e.fires)if(Math.random()<0.6)sfx.crackle(f);}
  if(T.bubble<=0){T.bubble=0.3+Math.random()*1.2;if(under){sfx.bubble();if(player.air<5&&Math.random()<0.5)sfx.bubble();}}
  musicTick(sky,inGame);
}
// ---- generative music (original, composed on the fly) --------------------------
const MOODS={
  title:{root:48,scale:[0,2,4,7,9],tempo:66,pad:true,voice:'piano',density:0.55,bass:true},
  day:{root:53,scale:[0,2,4,6,7,9,11],tempo:72,pad:false,voice:'piano',density:0.5,bass:true},
  night:{root:45,scale:[0,3,5,7,10],tempo:56,pad:true,voice:'bell',density:0.38,bass:false},
  cave:{root:38,scale:[0,1,5,7,8],tempo:46,pad:false,drone:true,voice:'piano',density:0.22,bass:false},
  under:{root:43,scale:[0,2,3,7,9],tempo:50,pad:true,voice:'bell',density:0.3,bass:false},
};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function vPiano(f,t,dur,vel){
  const C=AU.ctx,g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vel,t+0.012);g.gain.exponentialRampToValueAtTime(vel*0.3,t+0.35);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+1.6);
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(800,t+dur+1.2);
  for(const[m,a,type]of[[1,1,'triangle'],[2,0.32,'sine'],[3,0.1,'sine'],[4,0.04,'sine']]){const o=C.createOscillator();o.type=type;o.frequency.value=f*m;o.detune.value=(Math.random()-0.5)*7;
    const og=C.createGain();og.gain.value=a;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+1.7);}
  lp.connect(g);g.connect(AU.bus.music);const s=C.createGain();s.gain.value=0.5;g.connect(s);s.connect(AU.revM);
}
function vBell(f,t,dur,vel){
  const C=AU.ctx,g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vel,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+2.6+dur*0.5);
  for(const[m,a]of[[1,1],[2.76,0.35],[5.4,0.12],[8.93,0.04]]){const o=C.createOscillator();o.frequency.value=f*m;const og=C.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+3+dur);}
  g.connect(AU.bus.music);const s=C.createGain();s.gain.value=0.7;g.connect(s);s.connect(AU.revM);
}
function vPad(fs,t,dur,vel){
  const C=AU.ctx,g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vel,t+1.6);g.gain.setValueAtTime(vel,t+dur);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+2.5);
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=0.4;lp.connect(g);
  for(const f of fs)for(const d of[-7,7]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+dur+2.6);}
  g.connect(AU.bus.music);const s=C.createGain();s.gain.value=0.8;g.connect(s);s.connect(AU.revM);
}
function vDrone(f,t,dur,vel){
  const C=AU.ctx,g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vel,t+3);g.gain.setValueAtTime(vel,t+dur-2);g.gain.linearRampToValueAtTime(0.0001,t+dur+2);
  for(const[m,d]of[[1,0],[1.5,5],[2,-4]]){const o=C.createOscillator();o.type='triangle';o.frequency.value=f*m;o.detune.value=d;o.connect(g);o.start(t);o.stop(t+dur+2.1);}
  g.connect(AU.bus.music);const s=C.createGain();s.gain.value=0.9;g.connect(s);s.connect(AU.revM);
}
const PROGS=[[0,5,3,4],[0,3,4,0],[5,3,0,4],[0,4,5,3],[3,4,0,0],[0,2,3,4]];
function startPiece(mood){
  const M=AU.mus,t=aNow();
  Object.assign(M,{active:true,mood,nextT:t+0.4,endT:t+(mood==='title'?1e9:50+Math.random()*40),beat:0,prog:PROGS[(Math.random()*PROGS.length)|0],mel:4+((Math.random()*3)|0),drone:0});
}
function scaleNote(md,deg){const n=md.scale.length,o=Math.floor(deg/n);return md.root+md.scale[((deg%n)+n)%n]+12*o;}
function scheduleBeat(t){
  const M=AU.mus,md=MOODS[M.mood],spb=60/md.tempo,bar=Math.floor(M.beat/4),inBar=M.beat%4;
  const fade=Math.min(1,(M.endT-t)/8);
  if(inBar===0){
    if(bar%4===0&&M.beat>0&&Math.random()<0.4)M.prog=PROGS[(Math.random()*PROGS.length)|0];
    const ch=M.prog[bar%4];
    if(md.pad)vPad([0,2,4].map(i=>mtof(scaleNote(md,ch+i)+12)),t,spb*4,0.022*fade);
    if(md.bass)vPiano(mtof(scaleNote(md,ch)),t,spb*3,0.07*fade);
    if(md.drone&&bar%2===0)vDrone(mtof(md.root-12+(Math.random()<0.3?7:0)),t,spb*8,0.05*fade);
  }
  if(Math.random()<md.density){
    const step=[-2,-1,-1,1,1,2,0,3,-3][(Math.random()*9)|0];M.mel=clamp(M.mel+step,2,md.scale.length*2+2);
    const off=Math.random()<0.3?spb/2:0,dur=spb*(Math.random()<0.3?2:1),vel=(0.06+Math.random()*0.04)*fade;
    const f=mtof(scaleNote(md,M.mel)+12);
    (md.voice==='bell'?vBell:vPiano)(f,t+off,dur,md.voice==='bell'?vel*0.7:vel);
    if(Math.random()<0.12)vPiano(mtof(scaleNote(md,M.mel+2)+12),t+off+spb*0.5,dur,vel*0.7);
  }
}
function musicTick(sky,inGame){
  const M=AU.mus,t=aNow();
  const menu=!inGame;
  let want='day';
  if(menu)want='title';else if(player.headWater)want='under';else if(AU.env.cave)want='cave';else if(sky.day<0.35)want='night';
  if(menu){if(!M.active||M.mood!=='title')startPiece('title');}
  else{
    if(M.active&&M.mood==='title'){M.active=false;M.restUntil=t+6+Math.random()*10;}
    if(!M.active&&t>M.restUntil&&settings.music>0)startPiece(want);
  }
  if(!M.active)return;
  const spb=60/MOODS[M.mood].tempo;
  while(M.nextT<t+0.35){scheduleBeat(M.nextT);M.nextT+=spb;M.beat++;}
  if(M.nextT>M.endT){M.active=false;M.restUntil=t+45+Math.random()*90;}
}
// unlock audio on the first interaction anywhere, and click sounds for every button
['pointerdown','keydown','touchstart'].forEach(ev=>window.addEventListener(ev,()=>initAudio(),{capture:true,passive:true}));
// buttons click like a switch: down on press, up on release (keyboard activation plays both)
let swBtn=null;const btnOf=e=>{const b=e.target&&e.target.closest&&e.target.closest('button,.clicky');return b&&!b.disabled?b:null;};
document.addEventListener('pointerdown',e=>{const b=btnOf(e);if(b){swBtn=b;sfx.press();}},true);
document.addEventListener('pointerup',e=>{if(swBtn){swBtn=null;sfx.release();}},true);
document.addEventListener('pointercancel',()=>{if(swBtn){swBtn=null;sfx.release();}},true);
document.addEventListener('click',e=>{const b=btnOf(e);if(b&&e.detail===0)sfx.click();},true);

// ================================================================ ボイスチャット — an original take on the classic "proximity voice chat" mod
// In multiplayer, your microphone is sent in short slices (8 kHz, μ-law) through the same connection as chat,
// and played back from where the speaker stands: louder when close, silent past 48 blocks, from the right direction.
// One press of V (PC) or the mic button (phone and PC) turns voice chat on, the next press turns it off. While it is on,
// your voice is sent whenever you speak (a short pause keeps it going), and the microphone is let go when it is turned off.
XMOD_LIST.push(['voice','ボイスチャット','マルチプレイで声が届く。近いほど大きく、方向もわかる（Vキー／[[mic]]を1回押すとオン、もう1回でオフ）']);
const VC={mic:null,src:null,proc:null,sink:null,open:false,buf:new Uint8Array(4096),bn:0,phase:0,acc:0,accN:0,
  seq:0,lastSend:0,level:0,quietT:0,spk:new Map(),btn:null,hud:null,err:'',req:false,RATE:8000,CHUNK:1280};
function vcOn(){return xmodOn('voice')&&typeof MP!=='undefined'&&MP.active;}
function vcTalking(){return VC.open&&VC.quietT>0;}
// ---- μ-law (telephone) coding: 1 byte per sample
function muEnc(s){let x=Math.round(clamp(s,-1,1)*32767);const sign=x<0?0x80:0;if(x<0)x=-x;if(x>32635)x=32635;x+=0x84;
  let e=7;for(let m=0x4000;(x&m)===0&&e>0;e--,m>>=1);const man=(x>>(e+3))&0x0f;return(~(sign|(e<<4)|man))&0xff;}
const MU_DEC=new Float32Array(256);for(let i=0;i<256;i++){const u=~i&0xff,sign=u&0x80,e=(u>>4)&7,man=u&0x0f;let x=((man<<3)+0x84)<<e;x-=0x84;MU_DEC[i]=(sign?-x:x)/32768;}
function b64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);}
function unb64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
// ---- microphone
async function vcStartMic(){
  if(VC.mic||VC.req)return!!VC.mic;VC.req=true;
  try{
    initAudio();const C=AU.ctx;if(!C)throw new Error('audio');
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('nomic');
    VC.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
    VC.src=C.createMediaStreamSource(VC.mic);VC.proc=C.createScriptProcessor(2048,1,1);VC.sink=C.createGain();VC.sink.gain.value=0;
    VC.src.connect(VC.proc);VC.proc.connect(VC.sink);VC.sink.connect(C.destination);
    VC.proc.onaudioprocess=e=>vcCapture(e.inputBuffer.getChannelData(0),C.sampleRate);
    toast('マイクの準備ができました');return true;
  }catch(e){VC.mic=null;VC.err=e&&e.name==='NotAllowedError'?'マイクの使用が許可されていません（ブラウザの設定を確認してください）':'この画面ではマイクを使えません（claude.ai の中で使えない場合は HTML を自分で開いてください）';
    toast(VC.err);return false;}
  finally{VC.req=false;}
}
function vcCapture(inp,rate){
  // level meter for the open mic
  let pk=0;for(let i=0;i<inp.length;i+=4)pk=Math.max(pk,Math.abs(inp[i]));VC.level=pk;
  if(VC.open){if(pk>0.035)VC.quietT=1.0;}
  if(!vcOn()||!vcTalking()){VC.bn=0;return;}
  const step=rate/VC.RATE;
  for(let i=0;i<inp.length;i++){VC.acc+=inp[i];VC.accN++;VC.phase+=1;
    if(VC.phase>=step){VC.phase-=step;VC.buf[VC.bn++]=muEnc(VC.acc/VC.accN*1.4);VC.acc=0;VC.accN=0;
      if(VC.bn>=VC.CHUNK){vcSend(VC.buf.slice(0,VC.bn));VC.bn=0;}}}
}
function vcSend(u8){
  const net=mpNet();if(!net||typeof net.voice!=='function')return;
  const p=player.pos;net.voice({n:myName(),p:[Math.round(p[0]*10)/10,Math.round((p[1]+1.6)*10)/10,Math.round(p[2]*10)/10],dim:curDim,s:VC.seq++,d:b64(u8)});
  VC.lastSend=performance.now();
}
// ---- playback, from where the speaker stands
function vcHear(m){
  if(!xmodOn('voice')||!m||typeof m.d!=='string'||m.d.length>12000||!Array.isArray(m.p)||m.p.length!==3||!m.p.every(Number.isFinite))return;
  if((m.dim|0)!==curDim||!AU.ready)return;
  const dist=Math.hypot(m.p[0]-player.pos[0],m.p[1]-player.pos[1]-1.6,m.p[2]-player.pos[2]);if(dist>52)return;
  const C=AU.ctx,name=cleanName(m.n||'?');let sp=VC.spk.get(name);
  if(!sp){const g=C.createGain(),p=C.createPanner();p.panningModel='HRTF';p.distanceModel='linear';p.refDistance=3;p.maxDistance=48;p.rolloffFactor=1;
    g.connect(p);p.connect(AU.master);sp={g,p,next:0,shown:0};VC.spk.set(name,sp);}
  const P=sp.p;if(P.positionX){P.positionX.value=m.p[0];P.positionY.value=m.p[1];P.positionZ.value=m.p[2];}else P.setPosition(m.p[0],m.p[1],m.p[2]);
  sp.g.gain.value=(settings.voiceVol===undefined?1:settings.voiceVol)*1.6;
  const u=unb64(m.d),f=new Float32Array(u.length);for(let i=0;i<u.length;i++)f[i]=MU_DEC[u[i]];
  let buf;try{buf=C.createBuffer(1,f.length,VC.RATE);}catch(e){return;}buf.getChannelData(0).set(f);
  const s=C.createBufferSource();s.buffer=buf;s.connect(sp.g);
  const t=C.currentTime;if(sp.next<t+0.05||sp.next>t+1.2)sp.next=t+0.15;   // small jitter buffer; resync if we fell behind or drifted
  s.start(sp.next);sp.next+=buf.duration;sp.shown=performance.now()+buf.duration*1000+400;
}
// ---- hook the two network transports (direct P2P rooms, and claude.ai shared rooms)
(function(){
  if(typeof Online!=='undefined'){
    const hr=Online._hostRecv,gr=Online._guestRecv;
    Online._hostRecv=function(c,m){if(m&&m.t==='vc'){const p=this.players[c.peer];if(!p||typeof m.d!=='string'||m.d.length>12000)return;
        const msg={t:'vc',n:p.name,p:m.p,dim:m.dim|0,d:m.d};this._bcast(msg,c.peer);vcHear(msg);return;}return hr.call(this,c,m);};
    Online._guestRecv=function(m){if(m&&m.t==='vc'){vcHear(m);return;}return gr.call(this,m);};
    Online.voice=function(m){if(this.isHost)this._bcast(Object.assign({t:'vc'},m));else this._toHost(Object.assign({t:'vc'},m));};
  }
  if(typeof RoomNet!=='undefined'){
    const op=RoomNet._open;
    RoomNet._open=async function(code,name){const r=await op.call(this,code,name);
      try{this.room.on('voice',m=>{if(m.sameTab)return;vcHear(m.data||{});});}catch(e){}return r;};
    RoomNet.voice=function(m){if(this.room)this.room.emit('voice',m).catch(e=>{if(!VC.warned){VC.warned=true;toast(e&&e.code==='not_permitted'?'この共有ルームでは声を送る権限がありません':'声を送れませんでした');}});};
  }
})();
// ---- controls: press once = on, press again = off (V on a keyboard, the mic button on a phone or with the mouse)
function vcStopMic(){if(VC.mic){try{VC.mic.getTracks().forEach(t=>t.stop());}catch(e){}VC.mic=null;}try{VC.proc&&VC.proc.disconnect();VC.src&&VC.src.disconnect();}catch(e){}VC.proc=VC.src=null;VC.bn=0;}
async function vcToggle(){
  if(VC.open){VC.open=false;VC.quietT=0;vcStopMic();toast('ボイスチャット オフ');return;}
  VC.open=true;VC.quietT=0;
  const ok=await vcStartMic();if(!ok){VC.open=false;return;}
  if(VC.open)toast('ボイスチャット オン（話すと届きます。もう一度押すとオフ）');else vcStopMic();}
window.addEventListener('keydown',e=>{if(e.code==='KeyV'&&state==='play'&&vcOn()&&!e.repeat&&!(e.target&&e.target.tagName==='INPUT'))vcToggle();});
function vcButton(){
  if(VC.btn)return;const b=addTopButton('t-voice','mic','ボイスチャット（1回押すとオン、もう1回でオフ）',()=>{});if(!b)return;VC.btn=b;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();vcToggle();});
}
XMOD_TICK.push(dt=>{
  const on=vcOn()&&state!=='title';
  if(on)vcButton();if(VC.btn)VC.btn.style.display=on?'':'none';
  if(VC.quietT>0)VC.quietT-=dt;
  if(VC.btn){const live=vcTalking()&&VC.mic;{const k=live?'rec':VC.open&&VC.mic?'micOpen':'mic';if(VC.btn._k!==k){VC.btn._k=k;VC.btn.innerHTML=ico(k);}}VC.btn.style.background=live?'rgba(200,40,40,0.75)':VC.open&&VC.mic?'rgba(60,140,80,0.7)':'';}
  // who is talking
  if(!VC.hud){if(!on)return;const h=document.createElement('div');h.id='vc-hud';h.style.cssText='position:absolute;left:10px;top:184px;z-index:3;pointer-events:none;font-size:13px;color:#fff;text-shadow:1px 1px 0 #000';document.body.appendChild(h);VC.hud=h;}
  const now=performance.now(),names=[];for(const[n,sp]of VC.spk)if(sp.shown>now)names.push(n);
  if(vcTalking()&&VC.mic&&on)names.unshift(myName()+'（あなた）');
  if(VC.open&&VC.mic&&on)names.unshift('[[mic]] ボイスチャット オン（'+(document.body.classList.contains('touch')?'[[mic]]':'V')+' でオフ）');
  const txt=on?names.map(n=>n.startsWith('[[mic]]')?n:'[[speaker]] '+n).join('\n'):'';if(VC.hud._t!==txt){VC.hud._t=txt;VC.hud.style.whiteSpace='pre';VC.hud.innerHTML=icoHTML(txt);}
  if(!on&&(VC.mic||VC.open)&&!(typeof MP!=='undefined'&&MP.active)){VC.open=false;vcStopMic();}   // left the world: voice chat goes off
});

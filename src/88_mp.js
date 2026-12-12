// ============================================================================
//  ONLINE MODULE — adapted for this game from the user's online.js
//  (PeerJS / P2P, the host relays everything: host-authoritative room codes)
//  Messages:  guest→host  join, pos, blk, boom, chat
//             host→guest  welcome, lobby, joined, left, world, sync, syncdone, s(state), blk, boom, chat, full
// ============================================================================
const num=(v,d)=>(isFinite(+v)?+v:(d||0));
function sanitizeState(s){
  if(!s||typeof s!=='object'||!Array.isArray(s.p)||s.p.length!==3)return null;
  const p=s.p.map(Number);if(!p.every(isFinite))return null;
  return{p:[clamp(p[0],-3e6,3e6),clamp(p[1],-64,512),clamp(p[2],-3e6,3e6)],y:num(s.y),x:clamp(num(s.x),-1.6,1.6),h:validItem(s.h|0)?s.h|0:0,k:clamp(s.k|0,0,5),a:s.a|0,d:clamp(s.d|0,0,2),
    u:typeof s.u==='string'&&/^[A-Za-z0-9]{1,20}$/.test(s.u)?s.u:'',fc:typeof s.fc==='string'&&/^\d{6}$/.test(s.fc)?s.fc:'',
    vi:clamp(s.vi|0,0,32),cs:typeof s.cs==='string'&&/^s[a-z0-9]{4,14}$/.test(s.cs)?s.cs:'',sd:typeof s.sd==='string'&&s.sd.length<=6000&&/^[A-Za-z0-9+/=]+$/.test(s.sd)?s.sd:'',
    dz:s.dz?1:0,hp:clamp(s.hp|0,0,40),rd:clamp(s.rd|0,0,1e7),dd:s.dd?1:0,sp:clamp(s.sp|0,0,2),kb:typeof s.kb==='string'&&s.kb.length<=64?s.kb:'',lf:clamp(s.lf|0,0,1e7),ms:sanitizeMS(s.ms)};
}
// the host's match state (1v1 / 個人戦): phase, round, map, who is in, who is still up, scores, time left
function sanitizeMS(m){if(!m||typeof m!=='object')return null;const S=v=>typeof v==='string'&&v.length<=64?v:'',L=a=>Array.isArray(a)?a.slice(0,16).map(S).filter(Boolean):[];
  return{m:m.m==='f'?'f':'d',ph:clamp(m.ph|0,0,4),r:clamp(m.r|0,0,1e7),r0:clamp(m.r0|0,0,1e7),tl:clamp(m.tl|0,0,36000),am:clamp(m.am|0,0,31),ro:L(m.ro),al:L(m.al),w:S(m.w),mi:clamp(m.mi|0,0,1e7),
    kt:clamp(m.kt|0,0,999),rs:m.rs?1:0,mr:m.mr===0?0:1,
    sc:Array.isArray(m.sc)?m.sc.slice(0,32).filter(e=>Array.isArray(e)&&S(e[0])).map(e=>[S(e[0]),clamp(e[1]|0,0,9999),clamp(e[2]|0,0,99999),cleanName(String(e[3]||''),true).slice(0,16),clamp(e[4]|0,0,99999)]):[]};}
function sanitizeEdits(e){
  const out=[];if(!Array.isArray(e))return out;
  for(let i=0;i+3<e.length&&out.length<200000;i+=4){const x=e[i],y=e[i+1],z=e[i+2],id=e[i+3];
    if(Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&Number.isInteger(id)&&y>=0&&y<3*H&&Math.abs(x)<3e6&&Math.abs(z)<3e6&&(id===0||(isBlockId(id)&&BLOCKS[id]))&&id!==B.BEDROCK)out.push(x,y,z,id);}
  return out;
}
const PROJ_KINDS=['arrow','trident','wind','pearl','snow'];
function sanitizeProj(m){if(!m||!PROJ_KINDS.includes(m.k))return null;const f=v=>Number.isFinite(+v)?+v:NaN;const p=[f(m.x),f(m.y),f(m.z)],v=Array.isArray(m.v)?m.v.slice(0,3).map(f):[];
  if(p.some(isNaN)||v.length!==3||v.some(isNaN)||Math.abs(p[0])>3e6||Math.abs(p[2])>3e6||p[1]<-64||p[1]>2600)return null;return{k:m.k,x:p[0],y:p[1],z:p[2],v:v.map(a=>clamp(a,-90,90))};}
function sanitizeBoom(m){const x=m.x,y=m.y,z=m.z;return[x,y,z].every(Number.isInteger)&&y>=0&&y<3*H&&Math.abs(x)<3e6&&Math.abs(z)<3e6?{x,y,z}:null;}

function peerErr(e){const t=e&&e.type||'';if(['network','socket-error','socket-closed','server-error','browser-incompatible','webrtc'].includes(t))return'PeerJS のサーバーにつながりません（'+t+'）。claude.ai の中では使えないので「claude.ai 共有ルーム」を選ぶか、HTML を自分のサイトに置いて開いてください';return'通信エラー: '+t;}
const Online=(function(){
  const PREFIX='aromancraft-',SEND_MS=60,JOIN_TIMEOUT=9000;
  const O={
    peer:null,isHost:false,myId:null,name:'Player',code:null,maxP:8,
    conns:{},hostConn:null,players:{},_h:{},_pos:null,_bcT:null,
    on(ev,fn){(this._h[ev]=this._h[ev]||[]).push(fn);return this;},
    _emit(ev,d){(this._h[ev]||[]).forEach(f=>{try{f(d);}catch(e){console.error(e);}});},
    _send(c,m){try{c&&c.open&&c.send(m);}catch(e){}},
    _bcast(m,except){Object.entries(this.conns).forEach(([id,c])=>{if(id!==except)this._send(c,m);});},
    _toHost(m){this._send(this.hostConn,m);},
    genCode(){return String(100+Math.floor(Math.random()*900));},   // room codes are 3 digits
    _needPeer(){if(!window.Peer)throw new Error('PeerJS を読み込めませんでした（オフラインか、この表示では外部スクリプトが使えません）');},
    /* ════════════════ ホスト ════════════════ */
    host(code,name,opt){
      opt=opt||{};this._needPeer();
      this.isHost=true;this.myId='host';this.code=(code||this.genCode()).toUpperCase();this.name=cleanName(name);this.maxP=opt.maxP||8;
      this.players={host:{id:'host',name:this.name,st:null}};
      return new Promise((ok,ng)=>{
        let done=false;const fail=msg=>{this._emit('error',msg);if(!done){done=true;ng(new Error(msg));}};
        let p;try{p=this.peer=new Peer(PREFIX+this.code);}catch(e){fail('PeerJS を開始できません: '+e.message);return;}
        p.on('open',()=>{if(done)return;done=true;this._startHostLoop();this._emitLobby();ok(this.code);});
        p.on('error',e=>fail(e.type==='unavailable-id'?'このコードは使用中です':peerErr(e)));
        p.on('connection',c=>{
          c.on('data',m=>this._hostRecv(c,m));
          c.on('close',()=>this._dropGuest(c.peer));
          c.on('error',()=>this._dropGuest(c.peer));
        });
        p.on('disconnected',()=>{try{p.reconnect();}catch(e){}});
        setTimeout(()=>{if(!done)fail('サーバーにつながりません（タイムアウト）');},JOIN_TIMEOUT);
      });
    },
    _dropGuest(id){
      if(!this.conns[id])return;const n=this.players[id]&&this.players[id].name;
      delete this.conns[id];delete this.players[id];
      this._bcast({t:'left',id,name:n});this._emit('left',{id,name:n});this._emitLobby();
    },
    _hostRecv(c,m){
      if(!m||typeof m!=='object')return;
      const id=c.peer,p=this.players[id];
      if(m.t==='join'){
        if(Object.keys(this.players).length>=this.maxP){this._send(c,{t:'full'});setTimeout(()=>c.close(),300);return;}
        this.players[id]={id,name:cleanName(m.name),st:null};this.conns[id]=c;
        this._send(c,{t:'welcome',id,max:this.maxP});
        this._emit('join',{id,name:this.players[id].name,send:msg=>this._send(c,msg)});
        this._bcast({t:'joined',id,name:this.players[id].name},id);
        this._emitLobby();return;
      }
      if(!p)return;
      switch(m.t){
        case'pos':p.st=sanitizeState(m.s);break;
        case'blk':{const e=sanitizeEdits(m.e);if(e.length){this._bcast({t:'blk',e},id);this._emit('blk',e);}break;}
        case'boom':{const b=sanitizeBoom(m)||sanitizeProj(m);if(b){this._bcast(Object.assign({t:'boom'},b),id);this._emit('boom',b);}break;}
        case'chat':{const text=cleanChat(m.text);if(text){const msg={t:'chat',from:id,name:p.name,text};this._bcast(msg,id);this._emit('chat',msg);}break;}
      }
    },
    _emitLobby(){const list=Object.values(this.players).map(p=>({id:p.id,name:p.name}));if(this.isHost)this._bcast({t:'lobby',l:list,max:this.maxP});this._emit('lobby',list);},
    _startHostLoop(){
      clearInterval(this._bcT);
      this._bcT=setInterval(()=>{
        const me=this.players.host;me.st=this._pos;me.name=this.name;
        const p=Object.values(this.players).filter(q=>q.st).map(q=>({id:q.id,n:q.name,s:q.st}));
        this._bcast({t:'s',p});this._emit('state',p.filter(q=>q.id!=='host'));
      },SEND_MS);
    },
    /* ════════════════ ゲスト ════════════════ */
    join(code,name){
      this._needPeer();
      this.isHost=false;this.code=String(code).toUpperCase();this.name=cleanName(name);
      return new Promise((ok,ng)=>{
        let done=false;const fail=msg=>{if(done)return;done=true;this._emit('error',msg);ng(new Error(msg));};
        let p;try{p=this.peer=new Peer();}catch(e){fail('PeerJS を開始できません: '+e.message);return;}
        p.on('error',e=>fail(e.type==='peer-unavailable'?'ルームが見つかりません':peerErr(e)));
        p.on('open',id=>{
          this.myId=id;
          const c=this.hostConn=p.connect(PREFIX+this.code,{serialization:'json',reliable:true});
          c.on('open',()=>this._toHost({t:'join',name:this.name}));
          c.on('data',m=>{
            if(m&&m.t==='welcome'&&!done){done=true;this._startGuestLoop();ok(m);}
            if(m&&m.t==='full')fail('ルームが満員です');
            this._guestRecv(m);
          });
          c.on('close',()=>{this._emit('hostLeft');});
        });
        setTimeout(()=>fail('ルームが見つかりません（タイムアウト）'),JOIN_TIMEOUT);
      });
    },
    _guestRecv(m){
      if(!m||typeof m!=='object')return;
      switch(m.t){
        case'welcome':this.maxP=m.max|0||8;break;
        case'lobby':this.players={};(Array.isArray(m.l)?m.l:[]).forEach(q=>{if(q&&q.id)this.players[String(q.id)]={id:String(q.id),name:cleanName(q.name)};});this._emit('lobby',m.l);break;
        case'joined':this._emit('joined',{id:String(m.id),name:cleanName(m.name)});break;
        case'left':delete this.players[m.id];this._emit('left',{id:String(m.id),name:cleanName(m.name)});break;
        case'world':this._emit('world',m);break;
        case'sync':this._emit('sync',sanitizeEdits(m.e));break;
        case'syncdone':this._emit('syncdone');break;
        case's':if(Array.isArray(m.p))this._emit('state',m.p.filter(q=>q&&q.id!==this.myId).map(q=>({id:String(q.id),n:cleanName(q.n),s:sanitizeState(q.s)})).filter(q=>q.s));break;
        case'blk':{const e=sanitizeEdits(m.e);if(e.length)this._emit('blk',e);break;}
        case'boom':{const b=sanitizeBoom(m)||sanitizeProj(m);if(b)this._emit('boom',b);break;}
        case'chat':{const text=cleanChat(m.text);if(text)this._emit('chat',{name:cleanName(m.name),text});break;}
      }
    },
    _startGuestLoop(){clearInterval(this._bcT);this._bcT=setInterval(()=>{if(this._pos)this._toHost({t:'pos',s:this._pos});},SEND_MS);},
    /* ════════════════ 共通 API ════════════════ */
    sendPos(st){this._pos=st;},
    sendEdits(e){if(!e.length)return;if(this.isHost)this._bcast({t:'blk',e});else this._toHost({t:'blk',e});},
    boom(x,y,z){const m={t:'boom',x,y,z};if(this.isHost)this._bcast(m);else this._toHost(m);},
    proj(q){const m=Object.assign({t:'boom'},q);if(this.isHost)this._bcast(m);else this._toHost(m);},
    chat(text){if(this.isHost)this._bcast({t:'chat',from:'host',name:this.name,text});else this._toHost({t:'chat',text});},
    count(){return Math.max(1,Object.keys(this.players).length);},
    leave(){clearInterval(this._bcT);try{this.peer&&this.peer.destroy();}catch(e){}this.peer=null;this.conns={};this.hostConn=null;this.players={};this._h={};}
  };
  return O;
})();

// ============================================================================
//  claude.ai shared room transport (same events as Online). Works where WebRTC is blocked.
//  Player state + recent block edits travel in presence; late-join sync, chat and explosions are events.
// ============================================================================
const RoomNet={
  ns:null,room:null,isHost:false,code:'',name:'',myPeer:null,ring:[],seq:0,lastSeen:new Map(),names:new Map(),_h:{},_pos:null,_t:null,q:[],
  on(ev,fn){(this._h[ev]=this._h[ev]||[]).push(fn);return this;},
  _emit(ev,d){(this._h[ev]||[]).forEach(f=>{try{f(d);}catch(e){console.error(e);}});},
  async available(){
    if(this.ns)return this.ns;if(!window.claude||typeof window.claude.use!=='function')return null;
    try{this.ns=await window.claude.use('room');}catch(e){this.ns=null;}return this.ns;
  },
  roomName(code){return'vc-'+String(code).toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,40);},
  async _open(code,name){
    const ns=await this.available();if(!ns)throw new Error('この表示では共有ルームが使えません（claude.ai で開いて、サインインしてください）');
    this.code=String(code).toUpperCase();this.name=cleanName(name);this.ring=[];this.seq=0;this.lastSeen.clear();this.q=[];
    this.room=await ns.join(this.roomName(this.code));
    const r=this.room;
    r.onPeers(ch=>{
      for(const p of ch.joined)if(p.sameTab)this.myPeer=p.peer;
      for(const p of ch.left){if(p.sameTab)continue;this.lastSeen.delete(p.peer);this._emit('left',{id:p.peer,name:this.names.get(p.peer)||''});}
      for(const p of ch.joined){if(!p.sameTab&&p.presence&&p.presence.n)this._emit('joined',{id:p.peer,name:cleanName(p.presence.n)});}
      this._peers(ch.peers);
    });
    r.on('hello',m=>{if(this.isHost&&!m.sameTab)this._queueSync(m.peer);});
    r.on('sync',m=>{if(this.isHost||m.sameTab)return;const d=m.data||{};if(d.to!==this.myPeer)return;const e=sanitizeEdits(d.e);if(e.length)this._emit('sync',e);if(d.done)this._emit('syncdone');});
    r.on('chat',m=>{if(m.sameTab)return;const d=m.data||{},t=cleanChat(d.t);if(t)this._emit('chat',{name:cleanName(d.n),text:t});});
    r.on('boom',m=>{if(m.sameTab)return;const b=sanitizeBoom(m.data||{})||sanitizeProj(m.data||{});if(b)this._emit('boom',b);});
    clearInterval(this._t);
    this._t=setInterval(()=>this._tick(),70);
  },
  _peers(peers){
    const list=[];
    for(const p of peers){
      if(p.sameTab)continue;const pr=p.presence||{};
      if(pr.n)this.names.set(p.peer,cleanName(pr.n));
      if(Array.isArray(pr.e)){
        const last=this.lastSeen.has(p.peer)?this.lastSeen.get(p.peer):-1;let mx=last;const out=[];
        for(const ed of pr.e){if(!Array.isArray(ed)||ed.length!==5)continue;const s=ed[0]|0;if(s>last){out.push(ed[1],ed[2],ed[3],ed[4]);if(s>mx)mx=s;}}
        this.lastSeen.set(p.peer,mx);const e=sanitizeEdits(out);if(e.length)this._emit('blk',e);
      }
      const st=sanitizeState(pr.st);if(st)list.push({id:p.peer,n:this.names.get(p.peer)||'',s:st});
      if(!this.isHost&&pr.host===1&&Number.isInteger(pr.seed)&&pr.wv!==undefined&&typeof MPX!=='undefined'&&MP.active&&!MP.waitingWorld&&MPX.wv!==undefined&&pr.wv!==MPX.wv&&!MPX.busy)
        this._emit('world',{seed:pr.seed,time:pr.tm,mode:pr.md,spawn:st?st.p:null,wn:typeof pr.wn==='string'?pr.wn:'',hn:typeof pr.n==='string'?pr.n:'',ar:pr.ar|0,ws:pr.ws,wv:pr.wv});
    }
    this._emit('state',list);
  },
  _tick(){
    if(!this.room)return;
    const pr={n:this.name,st:this._pos,e:this.ring};
    if(this.isHost&&world){const cw=curWorld();Object.assign(pr,{host:1,seed:world.seed,tm:Math.round(dayTime*1000)/1000,md:mode,wn:cw?String(cw.name).slice(0,24):(typeof mpxWorldName==='function'?mpxWorldName():''),ar:world.arena?1+(world.arenaMap|0):0});
      if(typeof mpxSpecCached==='function'){pr.ws=mpxSpecCached();pr.wv=MPX.wv;}}
    this.room.presence(pr).catch(()=>{});
    const m=this.q.shift();if(m)this.room.emit('sync',m).catch(e=>{if(e&&e.code==='not_permitted'){this.q.length=0;}});
  },
  _queueSync(peer){
    const all=allEdits();const N=600;
    if(!all.length){this.q.push({to:peer,e:[],done:true});return;}
    for(let i=0;i<all.length;i+=N)this.q.push({to:peer,e:all.slice(i,i+N),done:i+N>=all.length});
  },
  _findHost(){for(const p of this.room.peers())if(!p.sameTab&&p.presence&&p.presence.host===1&&Number.isInteger(p.presence.seed))return p;return null;},
  _close(){clearInterval(this._t);this._t=null;try{this.room&&this.room.leave();}catch(e){}this.room=null;this.q=[];},
  async host(code,name){this.isHost=true;await this._open(code,name);await new Promise(r=>setTimeout(r,650));if(this._findHost()){this._close();throw new Error('このコードは使用中です');}return this.code;},
  async join(code,name){
    this.isHost=false;await this._open(code,name);
    return new Promise((ok,ng)=>{const t0=Date.now();
      const chk=()=>{if(!this.room)return ng(new Error('切断されました'));const h=this._findHost();
        if(h){const pr=h.presence,st=sanitizeState(pr.st);ok();this._emit('world',{seed:pr.seed,time:pr.tm,mode:pr.md,spawn:st?st.p:null,wn:typeof pr.wn==='string'?pr.wn:'',hn:typeof pr.n==='string'?pr.n:'',ar:pr.ar|0,ws:pr.ws,wv:pr.wv});
          this.room.emit('hello',{}).catch(()=>{this._emit('error','ホストにワールドの同期を頼めませんでした（閲覧のみの権限かもしれません）');});return;}
        if(Date.now()-t0>10000){this.leave();ng(new Error('このコードのルームにホストがいません'));return;}setTimeout(chk,300);};
      chk();});
  },
  sendPos(st){this._pos=st;},
  sendEdits(e){for(let i=0;i+3<e.length;i+=4)this.ring.push([++this.seq,e[i],e[i+1],e[i+2],e[i+3]]);while(this.ring.length>40)this.ring.shift();},
  boom(x,y,z){if(this.room)this.room.emit('boom',{x,y,z}).catch(()=>{});},
  proj(q){if(this.room)this.room.emit('boom',q).catch(()=>{});},
  chat(text){if(this.room)this.room.emit('chat',{n:this.name,t:text}).catch(e=>{addChat('',e&&e.code==='not_permitted'?'チャットを送る権限がありません':'チャットを送れませんでした',true);});},
  count(){return this.room?Math.max(1,this.room.peers().length):1;},
  leave(){clearInterval(this._t);this._t=null;try{this.room&&this.room.leave();}catch(e){}this.room=null;this._h={};this.q=[];}
};

// ============================================================================
//  game glue
// ============================================================================
const MP={active:false,kind:'peer',isHost:false,code:'',remotes:new Map(),pending:[],waitingWorld:false};
const mpNet=()=>MP.kind==='room'?RoomNet:Online;
function allEdits(){
  const out=[];
  for(let d=0;d<3;d++){const w=d===curDim?world:worlds[d];if(!w)continue;
    for(const[k,m]of w.edits){const[cx,cz]=keyToC(k);for(const[i,id]of m)out.push(cx*16+(i&15),(i>>8)+d*H,cz*16+((i>>4)&15),id);}}
  return out;
}
function editWorld(y){const d=Math.floor(y/H);return d===curDim?world:dimWorld(d);}
function applyEdits(e){for(let i=0;i+3<e.length;i+=4){const y=e[i+1],w=editWorld(y);w.setBlock(e[i],y%H,e[i+2],e[i+3],true,true);}}
function applyEditsLive(e){let n=0;for(let i=0;i+3<e.length;i+=4){const x=e[i],y=e[i+1]%H,z=e[i+2],id=e[i+3];if(Math.floor(e[i+1]/H)!==curDim){editWorld(e[i+1]).setBlock(x,y,z,id,true,true);continue;}const old=world.getBlock(x,y,z);
  if(world.setBlock(x,y,z,id,true,true)&&n<6&&e.length<200){const p=[x+0.5,y+0.5,z+0.5];if(hear(p,32)){n++;if(id&&BASE[id]!==BASE[old])sfx.place(id,p);else if(!id&&old)sfx.dig(old,p);}}}}
function removeRemote(id){const r=MP.remotes.get(id);if(r&&r.el)r.el.remove();MP.remotes.delete(id);}
function wireNet(net){
  net._h={};
  net.on('state',list=>{
    const now=performance.now();
    for(const q of list){
      let r=MP.remotes.get(q.id);
      if(!r){r={id:q.id,name:'',pos:q.s.p.slice(),tgt:q.s.p.slice(),yaw:q.s.y,tyaw:q.s.y,pitch:q.s.x,bodyYaw:q.s.y,walk:0,amp:0,swing:0,sneak:false,held:0,skin:0,ready:true,el:null,last:now};MP.remotes.set(q.id,r);}
      if(q.n)r.name=q.n;r.d=q.s.d|0;if(r.holdT>0)r.pend=q.s.p;else r.tgt=q.s.p;r.tyaw=q.s.y;r.pitch=q.s.x;r.held=q.s.h;r.skin=q.s.k;r.vi=q.s.vi|0;r.dz=q.s.dz|0;r.uid=q.s.u||'';r.frc=q.s.fc||'';r.cs=q.s.cs||'';if(q.s.cs&&q.s.sd&&typeof cskRemember==='function')cskRemember(q.s.cs,q.s.sd);r.hp=q.s.hp;r.rd=q.s.rd;r.dd=q.s.dd;r.sp=q.s.sp;r.kb=q.s.kb;r.lf=q.s.lf|0;r.ms=q.s.ms;
      {const P=q.s.p,o=r.rxP;if(!o||o[0]!==P[0]||o[1]!==P[1]||o[2]!==P[2]||now-r.rxT>300){if(o){const g=Math.max(0.04,(now-r.rxT)/1000),v=[(P[0]-o[0])/g,(P[1]-o[1])/g,(P[2]-o[2])/g];r.vel=Math.hypot(v[0],v[2])>24?[0,0,0]:v;}r.rxP=P.slice();r.rxT=now;}}r.sneak=!!(q.s.a&2);r.eat=!!(q.s.a&4);r.aim=!!(q.s.a&8);r.raise=!!(q.s.a&16);r.swimT=(q.s.a&32)?1:(q.s.a&64)?0.55:0;if((q.s.a&1)&&r.swing<=0)r.swing=1;{const hb=!!(q.s.a&128);if(hb&&!r.hb&&!(r.hurtT>0.12)&&typeof remoteHurtFx==='function')remoteHurtFx(r);r.hb=hb;}r.last=now;
    }
  });
  net.on('left',({id,name})=>{removeRemote(id);if(name){addChat('',name+' が退出しました',true);sfx.leave();}});
  net.on('joined',({name})=>{if(name){addChat('',name+' が参加しました',true);sfx.join();}});
  net.on('join',({name,send})=>{
    const cw=curWorld();
    send(typeof mpxWorldMsg==='function'?mpxWorldMsg():{t:'world',seed:world.seed,time:dayTime,mode,spawn:player.pos.map(v=>Math.round(v*100)/100),wn:cw?cw.name:'',hn:myName(),ar:world.arena?1+(world.arenaMap|0):0});
    const all=allEdits();for(let i=0;i<all.length;i+=8000)send({t:'sync',e:all.slice(i,i+8000)});send({t:'syncdone'});
    addChat('',name+' が参加しました',true);sfx.join();
  });
  net.on('blk',applyEditsLive);net.on('sync',applyEdits);
  net.on('syncdone',()=>{});
  net.on('boom',b=>{if(b.k){const d=Math.floor((b.y+100)/1000);if(d!==curDim)return;b.y-=d*1000;remoteProj(b);}else{const d=Math.floor(b.y/H);if(d!==curDim)return;explode({x:b.x,y:b.y%H,z:b.z},true);}});
  net.on('chat',m=>{addChat(m.name||'?',m.text);sfx.chat();});
  net.on('world',onWorldInfo);
  net.on('error',msg=>{$('mp-status').textContent=msg;if(MP.active&&state!=='title')addChat('',msg,true);});
  net.on('hostLeft',()=>{if(!MP.active)return;addChat('','ホストとの接続が切れました。ひとりで続けます（このワールドは保存されません）',true);mpLeave(true);});
}
function onWorldInfo(m){
  if(!MP.waitingWorld){if(typeof mpxFollow==='function')mpxFollow(m);return;}MP.waitingWorld=false;
  if(typeof mpxEnter==='function'&&mpxEnter(m))return;
  newWorld(m.seed|0);mode=m.mode==='survival'?'survival':'creative';resetPlayer();
  if(m.ar){world.arena=true;world.arenaMap=typeof AR_MAPS!=='undefined'?Math.max(0,Math.min(AR_MAPS.length-1,(m.ar|0)-1)):0;curWorldId=null;if(typeof duelSetup==='function')duelSetup(false,m.ws&&m.ws.dm==='ffa'?'ffa':'duel');beginLoading('アリーナを読み込み中…');return;}
  rememberFriendWorld({wn:typeof m.wn==='string'?m.wn:'',hn:typeof m.hn==='string'?m.hn:'',seed:m.seed|0,mode});
  const sp=Array.isArray(m.spawn)&&m.spawn.length===3&&m.spawn.every(isFinite)?m.spawn.map(Number):spawnPoint;
  player.pos=[sp[0]+0.8,sp[1]+0.5,sp[2]+0.8];spawnPoint=player.pos.slice();dayTime=isFinite(m.time)?(((+m.time)%1)+1)%1:0.1;
  beginLoading('ホストのワールドを読み込み中…');
}
function mpOnLocalEdit(x,y,z,id){if(MP.active)MP.pending.push(x,y+curDim*H,z,id);}
function mpEmitBoom(x,y,z){if(MP.active)mpNet().boom(x,y+curDim*H,z);}
const r2=v=>Math.round(v*100)/100;
function mpEmitProj(k,p,v){if(MP.active)mpNet().proj({k,x:r2(p[0]),y:r2(p[1]+curDim*1000),z:r2(p[2]),v:v.map(r2)});}
// a friend's arrow, trident or wind charge: drawn here, and a wind burst still pushes you
function remoteProj(b){const d=Math.hypot(b.v[0],b.v[1],b.v[2])||1;
  if(b.k==='pearl'||b.k==='snow'){const id=b.k==='pearl'?I.SHADOW_PEARL:I.SNOWBALL;if(id===undefined)return;if(projs.length>120)projs.shift();
    projs.push({kind:'thrown',kind2:'vis',item:id,tile:iconTile(id),pos:[b.x,b.y,b.z],vel:b.v.slice(),dir:[b.v[0]/d,b.v[1]/d,b.v[2]/d],age:0,stuck:false,ret:false,hit:new Set(),stuckT:0,remote:true,dmg:0,g:20,drag:0.1});return;}const o={arrow:{g:20,drag:0.2},trident:{g:16,drag:0.1},wind:{g:0,drag:0}}[b.k];
  const q={kind:b.k,pos:[b.x,b.y,b.z],vel:b.v.slice(),dir:[b.v[0]/d,b.v[1]/d,b.v[2]/d],age:0,stuck:false,ret:false,hit:new Set(),stuckT:0,remote:true,dmg:0,g:o.g,drag:o.drag};
  if(projs.length>120)projs.shift();projs.push(q);if(b.k==='wind')sfx.windThrow([b.x,b.y,b.z]);else if(b.k==='trident')sfx.tridentThrow([b.x,b.y,b.z]);else sfx.bowShoot(0.8,[b.x,b.y,b.z]);}
function mpChat(t){if(MP.active)mpNet().chat(t);}
function mpTick(dt){
  if(!MP.active)return;const net=mpNet();
  net.sendPos({dz:player.dead?1:0,u:typeof myIdRaw==='function'?myIdRaw():'',fc:typeof frD==='function'?frD().code:'',p:player.pos.map(v=>Math.round(v*100)/100),y:Math.round(player.yaw*1000)/1000,x:Math.round(player.pitch*1000)/1000,h:heldId(),k:settings.skin,a:(swingP<0.7?1:0)|(player.sneak?2:0)|(eating.on?4:0)|(((charge.on&&kindOf(charge.id)!=='trident')||slotLoaded(inv[sel]))?8:0)|(charge.on&&kindOf(charge.id)==='trident'?16:0)|((player.swimAmt||0)>0.8?32:(player.swimAmt||0)>0.3?64:0)|(player.hurtT>0?128:0),d:curDim,vi:typeof vipWire==='function'?vipWire():0,cs:typeof cskWire==='function'?cskWire().cs:'',sd:typeof cskWire==='function'?cskWire().sd:'',...(typeof mpStateExtra==='function'?mpStateExtra():null)});
  if(MP.pending.length){const e=MP.pending;MP.pending=[];for(let i=0;i<e.length;i+=8000)net.sendEdits(e.slice(i,i+8000));}
  const now=performance.now(),k=1-Math.exp(-18*dt);
  for(const r of MP.remotes.values()){
    if(now-r.last>6000){removeRemote(r.id);continue;}
    const ox=r.pos[0],oz=r.pos[2];
    let tg=r.tgt;if(r.vel&&!(r.holdT>0)&&r.rxT){const age=Math.min(0.2,(now-r.rxT)/1000),ex=[r.tgt[0]+r.vel[0]*age,r.tgt[1],r.tgt[2]+r.vel[2]*age];
      if(!SOLID[world.getBlock(Math.floor(ex[0]),Math.floor(ex[1]+0.2),Math.floor(ex[2]))]&&!SOLID[world.getBlock(Math.floor(ex[0]),Math.floor(ex[1]+1.2),Math.floor(ex[2]))])tg=ex;}
    if(Math.hypot(tg[0]-r.pos[0],tg[1]-r.pos[1],tg[2]-r.pos[2])>12)r.pos=tg.slice();
    else for(let a=0;a<3;a++)r.pos[a]=lerp(r.pos[a],tg[a],k);
    const hs=dt>0?Math.hypot(r.pos[0]-ox,r.pos[2]-oz)/dt:0;
    const vy=dt>0?(r.pos[1]-(r.py===undefined?r.pos[1]:r.py))/dt:0;r.py=r.pos[1];
    r.amp=lerp(r.amp,Math.min(1,hs/4.4),1-Math.exp(-8*dt));r.walk+=hs*dt*1.2;r.run=lerp(r.run||0,clamp((hs-4.7)/1.0,0,1),1-Math.exp(-6*dt));r.air=lerp(r.air||0,Math.abs(vy)>1.5?1:0,1-Math.exp(-8*dt));
    r.stepD=(r.stepD||0)+hs*dt;if(r.stepD>2.1){r.stepD=0;const sid=world.getBlock(Math.floor(r.pos[0]),Math.floor(r.pos[1]-0.2),Math.floor(r.pos[2]));if(sid&&hs<9)sfx.step(sid,r.pos,0.8);}
    let d=r.tyaw-r.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));r.yaw+=d*k;
    let b=r.yaw-r.bodyYaw;b=Math.atan2(Math.sin(b),Math.cos(b));if(hs>0.5||Math.abs(b)>0.9)r.bodyYaw+=b*Math.min(1,dt*8);
    r.swing=Math.max(0,r.swing-dt*4);r.swim=lerp(r.swim||0,r.swimT||0,1-Math.exp(-6*dt));
  }
}
function updateNameplates(){
  if(!MP.active||state==='title'){return;}
  const box=$('nameplates');
  for(const r of MP.remotes.values()){
    if(!r.el){r.el=document.createElement('div');r.el.className='np';box.appendChild(r.el);}
    const nm=r.name||'プレイヤー';if(!r.el._k&&r.el.textContent!==nm)r.el.textContent=nm;   // (89zt_names.js writes it with the @ID)
    const s=project(r.pos[0],r.pos[1]+(r.sneak?1.85:2.05),r.pos[2]);
    const far=Math.hypot(r.pos[0]-eye[0],r.pos[2]-eye[2])>64||(r.d|0)!==curDim;
    if(!s||far){r.el.style.display='none';continue;}
    r.el.style.display='';r.el.style.left=s[0]+'px';r.el.style.top=s[1]+'px';r.el.style.opacity=r.sneak?'0.45':'1';
  }
}
function mpLeave(keepWorld){
  if(!MP.active)return;
  try{mpNet().leave();}catch(e){}
  MP.active=false;MP.isHost=false;MP.waitingWorld=false;MP.pending=[];
  for(const id of[...MP.remotes.keys()])removeRemote(id);
  $('nameplates').innerHTML='';
  if(state!=='title')addChat('','マルチプレイを終了しました',true);
}
// ---- UI
const PEER_NOTE='インターネット越しにルームコードでつなぎます（PeerJS）。claude.ai の中では通信が止められているため、ダウンロードした HTML を自分のサイト（GitHub Pages など）に置いて開いてください。';
const ROOM_NOTE='claude.ai でこのページを開いている人同士でつながります。ページを相手に共有し、相手も claude.ai にサインインして開いてください。';
function insideClaude(){return!!(window.claude&&typeof window.claude.use==='function');}
function setKind(k){MP.kind=k;$('mp-k-peer').classList.toggle('on',k==='peer');$('mp-k-room').classList.toggle('on',k==='room');$('mp-k-note').textContent=k==='peer'?PEER_NOTE:ROOM_NOTE;}
function openMulti(){
  $('mp-name').value=myName();$('mp-status').textContent='';
  setKind(insideClaude()?'room':'peer');showScreen('multi');
}
$('mp-k-peer').onclick=()=>setKind('peer');$('mp-k-room').onclick=()=>setKind('room');
$('mp-back').onclick=()=>showScreen('title');
$('mp-name').oninput=()=>{settings.name=cleanName($('mp-name').value,true);saveSettings();};
async function startHosting(fromPause){
  const net=mpNet();wireNet(net);
  // a world keeps its room code, so friends can come back to the same world from マイワールド
  const cw=curWorld();let code=(cw&&/^\d{3}$/.test(cw.code||'')&&!cw.friend)?cw.code:Online.genCode();
  try{code=await mpHostRetry(net,code,myName());}
  catch(e){const msg=(e&&e.message)||'接続できませんでした';$('mp-status').textContent=msg;if(fromPause)$('pause-note').textContent=msg+(MP.kind==='peer'&&insideClaude()?'（claude.ai の中では「claude.ai 共有ルーム」を使ってください）':'');try{net.leave();}catch(_){ }return false;}
  MP.active=true;MP.isHost=true;MP.code=code;markWorldOnline(code);
  return true;
}
// open a room, and if its code is taken (or the first try fails), try other codes
async function mpHostRetry(net,code,name,opt){let err=null;
  for(let i=0;i<6;i++){try{const c=await net.host(code,name,opt);return typeof c==='string'&&c?c:code;}
    catch(e){err=e;try{net.leave();}catch(_){ }wireNet(net);code=Online.genCode();if(i>0&&!/使用中/.test((e&&e.message)||''))break;}}
  throw err||new Error('接続できませんでした');}
$('mp-host').onclick=async()=>{
  initAudio();settings.name=cleanName($('mp-name').value);saveSettings();
  $('mp-status').textContent='ルームを準備中…';$('mp-host').disabled=true;
  const w=worldsList().find(v=>!v.friend),s=w?readJSON(WD_KEY+w.id):null;
  if(w)curWorldId=w.id;
  if(s)loadSaveInto(s);else{if(w)newWorld(w.seed|0);else{newWorld(seedFromString(''));createWorldEntry(nextWorldName(),world.seed,'survival');}mode=w&&w.mode==='creative'?'creative':'survival';resetPlayer();player.pos=spawnPoint.slice();dayTime=0.03;}
  const ok=await startHosting(false);$('mp-host').disabled=false;
  if(!ok)return;
  beginLoading('ルーム '+MP.code+' を開きました。ワールドを準備中…');
  addChat('','ルームコード: '+MP.code+'（友だちに伝えてください）',true);
};
$('mp-join').onclick=async()=>{
  initAudio();settings.name=cleanName($('mp-name').value);saveSettings();
  const code=$('mp-code').value.normalize('NFKC').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length<3){$('mp-status').textContent='ルームコード（数字3けた）を入れてください';return;}
  const net=mpNet();wireNet(net);MP.waitingWorld=true;
  $('mp-status').textContent='接続中…';$('mp-join').disabled=true;
  try{await net.join(code,myName());}
  catch(e){MP.waitingWorld=false;$('mp-status').textContent=(e&&e.message)||'参加できませんでした';$('mp-join').disabled=false;try{net.leave();}catch(_){ }return;}
  $('mp-join').disabled=false;MP.active=true;MP.isHost=false;MP.code=code;
  if(MP.waitingWorld){state='connecting';showScreen('loading');$('ltext').textContent='ホストからワールドを受け取っています…';$('lbar').style.width='10%';}
};
$('mp-code').addEventListener('keydown',e=>{if(e.key==='Enter')$('mp-join').click();});
function updatePauseMP(){
  $('btn-open-mp').textContent=MP.active?'マルチプレイを終了':'マルチプレイに公開';
  if(MP.active)$('pause-note').textContent=(MP.isHost?'ルームコード: ':'参加中のルーム: ')+MP.code+' ・ '+mpNet().count()+'人'+(MP.kind==='room'?'（claude.ai 共有ルーム）':'（PeerJS）');
}
async function pauseMPButton(){
  if(MP.active){mpLeave(true);updatePauseMP();$('pause-note').textContent='';return;}
  setKind(insideClaude()?'room':'peer');
  $('pause-note').textContent='ルームを準備中…';
  if(await startHosting(true)){updatePauseMP();addChat('','ルームコード: '+MP.code+'（友だちに伝えてください）',true);}
}

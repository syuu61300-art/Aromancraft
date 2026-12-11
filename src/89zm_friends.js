// ================================================================ フレンド
// Everyone has a 6-digit friend code. Send yours to a friend; they send a request (申請) with it, you approve (承認), and
// from then on each of you sees whether the other is online and which world they are playing, and can go in with one
// tap — no room to make: the friend's game opens its world by itself when you come (if they let friends in), and the
// pause menu takes you out again. Who is online travels in the presence of the shared room's lobby (everyone who has
// this page open on claude.ai); so do requests, answers and "I want to come" (both people must have the page open).
// The list is kept in this browser and, for viewers who may write the page's data store, in their own private path
// there (data/users/<id>/friends): open the same link on another device and the friends are still there.
const FR_KEY='aro_friends';
const FRN={d:null,ns:null,ref:null,dbOn:false,dbBusy:false,dbAgain:false,dbLast:'',peers:new Map(),pubT:0,pubKey:'',pubAt:0,want:null,ok:new Map(),hostT:-1e9,hosting:false,
  thumb:'',thumbT:0,noImg:false,screen:false,from:'title',rT:0,status:''};
const frCode=v=>{const s=String(v==null?'':v).normalize('NFKC').replace(/\D/g,'');return/^\d{6}$/.test(s)?s:'';};
function frD(){if(FRN.d)return FRN.d;let d=null;try{d=JSON.parse(localStorage.getItem(FR_KEY)||'null');}catch(e){}
  if(!d||typeof d!=='object')d={};if(!frCode(d.code))d.code=String(100000+Math.floor(Math.random()*900000));
  for(const k of['list','out','ign','rm'])if(!Array.isArray(d[k]))d[k]=[];if(d.open===undefined)d.open=true;
  d.list=d.list.filter(f=>f&&frCode(f.c)&&f.c!==d.code);FRN.d=d;frSaveLocal();return d;}
function frSaveLocal(){try{localStorage.setItem(FR_KEY,JSON.stringify(FRN.d));}catch(e){}}
function frSave(){frSaveLocal();frDbSave();frPublish(true);frRenderSoon();}
function frIsF(c){return frD().list.some(f=>f.c===c);}
function frAddFriend(c,n,k){const d=frD();c=frCode(c);if(!c||c===d.code)return false;let f=d.list.find(x=>x.c===c);
  if(!f){f={c,n:cleanName(n),k:clamp(k|0,0,5),at:Date.now()};d.list.push(f);}d.out=d.out.filter(o=>o.c!==c);d.ign=d.ign.filter(x=>x!==c);d.rm=d.rm.filter(r=>r.c!==c);frSave();return true;}
function frRemove(c){const d=frD();d.list=d.list.filter(f=>f.c!==c);d.rm=d.rm.filter(r=>r.c!==c);d.rm.push({c,at:Date.now()});if(d.rm.length>200)d.rm.splice(0,d.rm.length-200);frSave();}

// ---- the list in the page's data store (the same link on another device keeps it)
async function frDbInit(){
  try{if(!window.claude||typeof window.claude.use!=='function')return;const u=await window.claude.use('user'),db=await window.claude.use('db');if(!u||!db)return;
    const id=await u.id();if(!id)return;FRN.ref=db.doc('data/users/'+id+'/friends');
    FRN.unsub=FRN.ref.onSnapshot(snap=>frDbMerge(snap),()=>{FRN.dbOn=false;});}
  catch(e){FRN.ref=null;}}
function frDbMerge(snap){const d=frD();FRN.dbOn=true;
  if(!snap.exists){frDbSave();return;}
  const o=snap.data()||{};let ch=false;
  const c=frCode(o.code);if(c&&c!==d.code){d.code=c;ch=true;d.list=d.list.filter(f=>f.c!==c);}   // the code kept in the store is the same on every device
  for(const r of Array.isArray(o.rm)?o.rm:[]){const rc=frCode(r&&r.c),at=+(r&&r.at)||0;if(!rc)continue;const mine=d.rm.find(x=>x.c===rc);if(!mine){d.rm.push({c:rc,at});ch=true;}else if(at>mine.at){mine.at=at;ch=true;}}
  for(const f of Array.isArray(o.list)?o.list:[]){const fc=frCode(f&&f.c),at=+(f&&f.at)||0;if(!fc||fc===d.code)continue;
    const gone=d.rm.find(r=>r.c===fc);if(gone&&gone.at>=at)continue;
    if(!d.list.some(x=>x.c===fc)){d.list.push({c:fc,n:cleanName(f.n),k:clamp(f.k|0,0,5),at:at||Date.now()});ch=true;}}
  // a friend removed on another device goes here too
  const before=d.list.length;d.list=d.list.filter(f=>{const g=d.rm.find(r=>r.c===f.c);return!(g&&g.at>=(f.at||0));});if(d.list.length!==before)ch=true;
  if(o.open!==undefined&&!!o.open!==!!d.open&&+o.t>(d.openT||0)){d.open=!!o.open;ch=true;}
  if(ch){frSaveLocal();frPublish(true);frRenderSoon();}
  if(frDbBody()!==JSON.stringify(frDbStrip(o)))frDbSave();}
function frDbStrip(o){return{v:1,code:o.code,list:o.list,rm:o.rm,open:o.open};}
function frDbBody(){const d=frD();return JSON.stringify({v:1,code:d.code,list:d.list.slice(0,100).map(f=>({c:f.c,n:f.n,k:f.k,at:f.at})),rm:d.rm.slice(-100),open:!!d.open});}
async function frDbSave(){if(!FRN.ref||!FRN.dbOn||FRN.dbRO)return;if(FRN.dbBusy){FRN.dbAgain=true;return;}
  const body=frDbBody();if(body===FRN.dbLast)return;FRN.dbBusy=true;
  try{await FRN.ref.set(Object.assign(JSON.parse(body),{t:Date.now()}));FRN.dbLast=body;}
  catch(e){if(e&&e.code==='invalid_argument')FRN.dbRO=true;}   // a viewer who may not write: the list stays in this browser
  FRN.dbBusy=false;if(FRN.dbAgain){FRN.dbAgain=false;frDbSave();}}

// ---- the lobby: who is here, what they play, requests, answers, "I want to come"
function frClean(pr){if(!pr||pr.g!=='aro')return null;const c=frCode(pr.c);if(!c)return null;const w=pr.w&&typeof pr.w==='object'?pr.w:null;
  return{c,n:cleanName(pr.n),k:clamp(pr.k|0,0,5),s:pr.s==='p'?'p':'t',
    w:w?{n:String(w.n||'').slice(0,40),d:String(w.d||'').slice(0,60),i:/^[a-zA-Z]{1,12}$/.test(w.i||'')?w.i:'cube'}:null,
    r:/^[A-Z0-9]{3,8}$/.test(pr.r||'')?pr.r:'',rk:pr.rk==='peer'?'peer':'room',j:!!pr.j,p:clamp(pr.p|0,0,99),
    img:typeof pr.img==='string'&&pr.img.length<=2400&&/^[A-Za-z0-9+/=]*$/.test(pr.img)?pr.img:'',
    rq:Array.isArray(pr.rq)?pr.rq.slice(0,30).map(frCode).filter(Boolean):[],ok:Array.isArray(pr.ok)?pr.ok.slice(0,30).map(frCode).filter(Boolean):[],
    jw:frCode(pr.jw),jt:+pr.jt||0,cs:frSkinIn(pr),vi:clamp(pr.vi|0,0,32)};}
// a painted skin in someone's presence: remember its pixels (the hash must match them)
function frSkinIn(pr){const h=typeof pr.cs==='string'&&/^s[a-z0-9]{4,14}$/.test(pr.cs)?pr.cs:'';if(h&&typeof pr.sd==='string'&&pr.sd.length<=6000&&typeof cskRemember==='function')cskRemember(h,pr.sd);return h;}
function frPeer(c){let best=null;for(const p of FRN.peers.values())if(p&&p.c===c&&(!best||(p.s==='p'&&best.s!=='p')||(p.r&&!best.r)))best=p;return best;}
// Both ways of meeting run at once: claude.ai's shared room (everyone with this page open on claude.ai) AND PeerJS
// (anyone anywhere — the downloaded file, another site, claude.ai too). Before, a page used only one of them, so a
// friend on claude.ai and a friend with the downloaded file never saw each other: requests never arrived, nothing
// could be approved, and nobody could go into the other's world. Everyone is now heard on whichever way reaches them
// (the same person heard on both counts once), my presence goes out on both, and going into a world uses the way that
// world was opened on.
async function frLobbyInit(){if(FRN.starting||FRN.ns)return;FRN.starting=true;FRN.nets=[];
  FRN.ns={presence(o){return Promise.all(FRN.nets.map(([,n])=>Promise.resolve(n.presence(o)).catch(()=>{if(o.img){FRN.noImg=true;FRN.thumb='';}else if(o.sd)FRN.noSkin=true;FRN.pubKey='';})));}};
  const add=(t,n)=>{if(!n||typeof n.presence!=='function'||typeof n.onPeers!=='function')return;FRN.nets.push([t,n]);
    if(t==='r')FRN.hasRoom=true;else FRN.hasPeer=true;FRN.peerLobby=!FRN.hasRoom&&FRN.hasPeer;
    try{n.onPeers(ch=>{
      for(const p of ch.left||[])if(!p.sameTab)FRN.peers.delete(t+':'+p.peer);
      for(const p of ch.peers||[]){if(p.sameTab)continue;const q=frClean(p.presence);if(q){q.via=t;FRN.peers.set(t+':'+p.peer,q);}else FRN.peers.delete(t+':'+p.peer);}
      frOnPeers();});}catch(e){}
    FRN.pubKey='';frPublish(true);frRenderSoon();};
  const a=RoomNet.available().then(n=>add('r',n)).catch(()=>{}),b=flpStart().then(n=>add('p',n)).catch(()=>{});
  await Promise.all([a,b]);FRN.starting=false;frRenderSoon();}
// which way a friend's world can be reached from here
function frCanReach(rk){return rk==='peer'?typeof Peer==='function':!!FRN.hasRoom;}
function frWorldInfo(){const w=(typeof worlds!=='undefined'&&worlds[0])||world,cm=mode==='creative'?'クリエイティブ':'サバイバル';
  if(MP.active&&!MP.isHost)return{n:MPX.hostWn||'フレンドのワールド',d:(MPX.hostHn?MPX.hostHn+' のワールドで遊んでいます':'フレンドのワールドで遊んでいます'),i:'users'};
  if(w.arena)return{n:mpxWorldName(),d:typeof DUEL!=='undefined'&&DUEL.mode==='ffa'?'個人戦（飛び入りOK）':DUEL.on&&DUEL.phase==='wait'?'対戦相手を待っています':'1v1で対戦中',i:'target'};
  if(typeof ST!=='undefined'&&ST.on&&w.story){const S=stStoryOf(ST.sid),C=ST.C;return{n:'ストーリー『'+S.title+'』',d:'第'+ST.ch+'章 '+(C?C.name:''),i:'book'};}
  if(typeof PK!=='undefined'&&PK.on&&PK.M)return{n:'アスレ '+PK.M.name,d:'アスレMOD',i:PK.M.icon||'flag'};
  if(typeof ATH!=='undefined'&&ATH.on)return{n:'アスレ 150レベル',d:'レベル '+(ATH.lv|0),i:'list'};
  const cw=curWorld(),T=w.wtype&&typeof WP!=='undefined'&&WP.by[w.wtype];
  return{n:cw?cw.name:'ワールド',d:cm+(T?' ・ '+T.name:'')+(curDim===1?' ・ ネザー':curDim===2?' ・ エンド':''),i:T?'globe':'cube'};}
function frInWorld(){return!!(world&&state!=='title'&&state!=='loading'&&state!=='connecting');}
function frJoinable(){if(!frInWorld())return false;
  if(typeof DUEL!=='undefined'&&DUEL.on)return DUEL.mode==='ffa'?(!MP.active||MP.isHost):DUEL.phase==='wait'&&MP.active&&MP.isHost&&MP.remotes.size===0;   // 個人戦: anyone, any time; a 1v1 waiting for its opponent
  if(MP.active&&!MP.isHost)return MP.kind==='room';   // you can come into the same room as me (a PeerJS guest can't pass anyone in)
  return!!frD().open;}
function frMine(){const d=frD(),inW=frInWorld(),now=Date.now();
  for(const[c,t]of FRN.ok)if(now-t>15*60e3)FRN.ok.delete(c);
  d.out=d.out.filter(o=>now-o.at<14*864e5);
  return{g:'aro',c:d.code,n:myName(),k:settings.skin|0,s:inW?'p':'t',w:inW?frWorldInfo():null,
    r:MP.active&&MP.code?String(MP.code):'',rk:MP.active&&MP.kind==='peer'?'peer':'room',j:frJoinable()?1:0,p:MP.active?mpNet().count():1,
    img:inW&&!FRN.noImg?FRN.thumb:'',vi:typeof vipWire==='function'?vipWire():0,cs:typeof CSK!=='undefined'&&!(typeof vipWearing==='function'&&vipWearing())?CSK.ownHash:'',sd:typeof CSK!=='undefined'&&CSK.ownHash&&!FRN.noSkin&&!(typeof vipWearing==='function'&&vipWearing())?CSK.ownData:'',rq:d.out.map(o=>o.c),ok:[...FRN.ok.keys()],jw:FRN.want?FRN.want.c:'',jt:FRN.want?FRN.want.t:0};}
function frPublish(force){if(!FRN.ns)return;const now=performance.now();if(!force&&now-FRN.pubT<1500)return;
  const o=frMine(),key=JSON.stringify(o);if(key===FRN.pubKey&&now-FRN.pubT<30000)return;
  FRN.pubT=now;FRN.pubKey=key;FRN.ns.presence(o).catch(()=>{if(o.img){FRN.noImg=true;FRN.thumb='';}else if(o.sd)FRN.noSkin=true;FRN.pubKey='';});}
function frOnPeers(){const d=frD(),now=Date.now();let ch=false;
  for(const p of FRN.peers.values()){if(!p||p.c===d.code)continue;
    const f=d.list.find(x=>x.c===p.c),asked=d.out.some(o=>o.c===p.c);
    // they approved my request, or we both asked each other: friends
    if(!f&&asked&&(p.ok.includes(d.code)||p.rq.includes(d.code))){d.list.push({c:p.c,n:p.n,k:p.k,at:now});d.out=d.out.filter(o=>o.c!==p.c);d.rm=d.rm.filter(r=>r.c!==p.c);
      if(p.rq.includes(d.code))FRN.ok.set(p.c,now);ch=true;toast(p.n+' さんとフレンドになりました');frSetStatus('');try{sfx.join();}catch(e){}}
    else if(f&&(f.n!==p.n||f.k!==p.k)){f.n=p.n;f.k=p.k;ch=true;}
    // a new request to me: say so wherever I am (once per person per page)
    if(!f&&p.rq.includes(d.code)&&!d.ign.includes(p.c)&&!asked){FRN.told=FRN.told||new Set();if(!FRN.told.has(p.c)){FRN.told.add(p.c);
      toast(p.n+' さんからフレンド申請が届きました（「フレンド」で承認できます）');try{sfx.join();}catch(e){}}}
    // a friend wants to come into my world: open it for them
    if(f&&p.jw===d.code&&now-p.jt<30000)frHostFor(p);}
  if(ch){frSaveLocal();frDbSave();frPublish(true);}
  frBadge();frRenderSoon();frWantCheck();}
// my world opens by itself for a friend who wants to come
function frHostCheck(){if(!FRN.ns||MP.active||FRN.hosting)return;const d=frD(),now=Date.now();
  for(const p of FRN.peers.values()){if(!p||p.c===d.code)continue;if(p.jw===d.code&&now-p.jt<30000&&d.list.some(x=>x.c===p.c)){frHostFor(p);return;}}}
setInterval(()=>{try{frHostCheck();}catch(e){}},1000);
function frHostFor(p){if(MP.active||FRN.hosting||!frJoinable()||performance.now()-FRN.hostT<12000)return;
  FRN.hostT=performance.now();FRN.hosting=true;MP.kind=p.via==='r'&&FRN.hasRoom?'room':'peer';   // open it the way they hear me
  startHosting(false).then(ok=>{FRN.hosting=false;if(ok){addChat('',p.n+' さんがあなたのワールドに来ます（ルーム '+MP.code+'）',true);frPublish(true);}}).catch(()=>{FRN.hosting=false;});}

// ---- going into a friend's world, and out again (the pause menu)
const frSleep=ms=>new Promise(r=>setTimeout(r,ms));
function frSetStatus(t){FRN.status=t||'';const e=document.getElementById('fr-status');if(e)e.textContent=FRN.status;}
async function frJoin(c){const p=frPeer(c);
  if(!p){frSetStatus('オフラインです');return;}
  if(!p.r&&!p.j){frSetStatus(p.s==='p'?'いまは入れません（相手が「フレンドが自分のワールドに入れる」をオフにしているか、1v1の対戦中です）':'相手はタイトル画面にいます');return;}
  if(p.r&&!frCanReach(p.rk)){frSetStatus(p.rk==='room'?'相手は claude.ai の共有ルームでワールドを開いています。claude.ai で同じページを開いて参加してください':'相手のワールドにつなげません（PeerJS が読み込めていません）');return;}
  if(MP.active&&MP.code===p.r){frSetStatus('もう同じワールドにいます');return;}
  if(state!=='title'){quitToTitle();await frSleep(150);openFriends();}
  if(p.r){frGo(p.r,p.n,p.rk);return;}
  FRN.want={c,t:Date.now()};frPublish(true);frSetStatus('「'+p.n+'」さんのワールドを開いてもらっています…');}
function frWantCheck(){const W=FRN.want;if(!W)return;const p=frPeer(W.c);
  if(p&&p.r&&frCanReach(p.rk)){FRN.want=null;frPublish(true);frGo(p.r,p.n,p.rk);return;}
  if(Date.now()-W.t>16000){FRN.want=null;frPublish(true);frSetStatus('応答がありません。相手がワールドで遊んでいるか確かめて、もう一度ためしてください');}}
setInterval(()=>{if(FRN.want)frWantCheck();},500);
async function frGo(code,name,kind){frSetStatus('「'+(name||'フレンド')+'」さんのワールドに入っています…');
  try{settings.name=cleanName(myName());await mpxJoin(code,kind==='peer'?'peer':'room',{friend:true,text:'フレンドのワールドに入っています…'});frSetStatus('');}
  catch(e){frSetStatus((e&&e.message)||'参加できませんでした');if(state==='connecting'||state==='loading'){state='title';showScreen('friends');}}}

// ---- the picture of the world a friend is playing: 48×27, 8-bit colour (rgb 332), taken right after a frame
const FR_TW=48,FR_TH=27;
function frThumbDue(){return frInWorld()&&state==='play'&&FRN.ns&&!FRN.noImg&&performance.now()-FRN.thumbT>(FRN.thumb?45000:3000);}
function frCaptureThumb(){FRN.thumbT=performance.now();
  try{const c=frCaptureThumb.c||(frCaptureThumb.c=document.createElement('canvas'));c.width=FR_TW;c.height=FR_TH;const g=c.getContext('2d');
    const sw=canvas.width,sh=canvas.height,r=Math.min(sw/16,sh/9),w=r*16,h=r*9;g.imageSmoothingEnabled=true;g.drawImage(canvas,(sw-w)/2,(sh-h)/2,w,h,0,0,FR_TW,FR_TH);
    const px=g.getImageData(0,0,FR_TW,FR_TH).data,b=new Uint8Array(FR_TW*FR_TH);let lit=0;
    for(let i=0;i<b.length;i++){const R=px[i*4],G=px[i*4+1],B=px[i*4+2];lit+=R+G+B;b[i]=(Math.min(7,(R+16)>>5)<<5)|(Math.min(7,(G+16)>>5)<<2)|Math.min(3,(B+32)>>6);}
    if(lit<b.length*6)return;   // a blank read (the frame was already gone): try again later
    let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);FRN.thumb=btoa(s);frPublish(true);}catch(e){}}
{const _tw=thumbWanted;thumbWanted=function(){if(frThumbDue())frCaptureThumb();return _tw.apply(this,arguments);};}
function frDrawThumb(cv,img){const g=cv.getContext('2d');cv.width=FR_TW;cv.height=FR_TH;
  try{const s=atob(img);if(s.length!==FR_TW*FR_TH)return false;const im=g.createImageData(FR_TW,FR_TH),d=im.data;
    for(let i=0;i<s.length;i++){const v=s.charCodeAt(i);d[i*4]=((v>>5)&7)*255/7;d[i*4+1]=((v>>2)&7)*255/7;d[i*4+2]=(v&3)*255/3;d[i*4+3]=255;}
    g.putImageData(im,0,0);return true;}catch(e){return false;}}
// no picture: a small made-up landscape in the colours of the kind of world
function frDrawScene(cv,icon,seed){const g=cv.getContext('2d');cv.width=FR_TW;cv.height=FR_TH;
  const P={book:[[255,196,140],[120,90,160],[70,140,90]],target:[[255,170,110],[120,70,60],[60,50,50]],list:[[150,210,255],[90,170,90],[70,120,70]],flag:[[150,210,255],[200,170,90],[120,110,80]],
    users:[[160,210,255],[96,170,90],[70,120,60]],globe:[[120,190,255],[230,230,240],[140,170,200]],cube:[[130,200,255],[100,180,80],[110,90,60]]}[icon]||[[130,200,255],[100,180,80],[110,90,60]];
  const rr=mulberry32((seed|0)+7);const sky=g.createLinearGradient(0,0,0,FR_TH);sky.addColorStop(0,`rgb(${P[0].map(v=>v*0.7|0)})`);sky.addColorStop(1,`rgb(${P[0]})`);g.fillStyle=sky;g.fillRect(0,0,FR_TW,FR_TH);
  let h=16+rr()*4;for(let x=0;x<FR_TW;x++){h+=(rr()-0.5)*2.2;h=Math.max(11,Math.min(21,h));g.fillStyle=`rgb(${P[1]})`;g.fillRect(x,h|0,1,2);g.fillStyle=`rgb(${P[2]})`;g.fillRect(x,(h|0)+2,1,FR_TH);}}
function frDrawSkin(cv,k,cs,vi){const g=cv.getContext('2d');cv.width=16;cv.height=16;g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);
  // the special skin: its head and shoulders, drawn from its tiles
  if(vi>0&&typeof vipRemote==='function'){const st=SKIN_TILES[vipRemote(vi-1)];cv.width=cv.height=32;const d=(t,x,y,w,h)=>{g.drawImage(atlasCanvas,(t%TPR)*16,Math.floor(t/TPR)*16,16,16,x,y,w,h);};
    g.imageSmoothingEnabled=false;d(st.neck,14,14,4,3);d(st.bodyF,8,16,16,16);d(st.armRF,3,17,5,15);d(st.armLF,24,17,5,15);d(st.headF,9,1,14,14);return;}
  // a painted skin: the top half of its front picture (head, shoulders, arms)
  const c=cs&&typeof CSK!=='undefined'?(cs===CSK.ownHash&&CSK.own?{V:cskViews('c',CSK.own)}:CSK.cache.get(cs)):null;
  if(c&&c.V){for(let y=0;y<16;y++)for(let x=0;x<16;x++){const p=cskGet(c.V,'F',x,y);if(!p)continue;g.fillStyle=`rgb(${p[0]},${p[1]},${p[2]})`;g.fillRect(x,y,1,1);}return;}
  try{const st=SKIN_TILES[clamp(k|0,0,5)],dr=(t,x,y,w,h)=>{const[sx,sy]=tileSrc(t);g.drawImage(atlasCanvas,sx,sy,16,16,x,y,w,h);};
    dr(st.bodyF,4,8,8,12);dr(st.armS,0,8,4,12);dr(st.armS,12,8,4,12);dr(st.headF,4,0,8,8);}catch(e){}}

// ---- the screen
function frScreen(){let el=document.getElementById('friends');if(el)return el;
  el=document.createElement('div');el.id='friends';el.className='screen dim hidden';
  el.innerHTML=`<div class="dialog frd"><h2>${ico('users')} フレンド</h2>
    <div class="fr-me"><span>あなたのフレンドコード</span><b id="fr-mycode">------</b><button id="fr-copy" class="small">${ico('copy')} コピー</button></div>
    <div class="row"><input id="fr-code" type="text" maxlength="9" inputmode="numeric" autocomplete="off" placeholder="相手のフレンドコード（数字6けた）" style="flex:2"><button id="fr-add" class="small">${ico('userAdd')} 申請</button></div>
    <p class="note" id="fr-status"></p>
    <div id="fr-reqs"></div>
    <div class="fr-h">フレンド</div><div id="fr-list" class="fr-list"></div>
    <div class="fr-h" id="fr-near-h">このページを開いている人</div><div id="fr-near" class="fr-list"></div>
    <div class="setrow2"><span>フレンドが自分のワールドに入れる<small style="display:block;color:#9ab;font-size:11px;line-height:1.35;margin-top:2px">オンにしておくと、ルームを作らなくてもフレンドが遊びに来られます</small></span><div class="seg"><button id="fr-open-on" class="small">オン</button><button id="fr-open-off" class="small">オフ</button></div></div>
    <p class="note" id="fr-note" style="text-align:left"></p>
    <div class="actions"><button id="fr-back">戻る</button></div></div>`;
  document.body.appendChild(el);SCREENS.push('friends');
  const st=document.createElement('style');st.textContent=`
.frd{max-width:640px}
.fr-me{display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap;margin:4px 0 10px;font-size:13px;color:#cde}
.fr-me b{font-size:26px;letter-spacing:.12em;color:#ffe6a8;font-variant-numeric:tabular-nums}
.fr-h{font-size:12px;color:#9ab;text-align:left;margin:12px 0 4px}
.fr-list{display:flex;flex-direction:column;gap:8px}
.fr-row{display:flex;gap:8px;align-items:stretch;text-align:left}
.fr-l{flex:0 0 calc(25% - 6px);position:relative;background:rgba(0,0,0,.28);border-radius:8px;padding:6px 4px 5px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
.fr-l canvas{width:min(64px,80%);aspect-ratio:1;image-rendering:pixelated;display:block}
.fr-nm{font-size:12px;margin-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fr-st{font-size:10px;color:#9ab;display:flex;align-items:center;gap:4px}
.fr-st i{width:7px;height:7px;border-radius:50%;background:#667;display:inline-block}
.fr-row.on .fr-st i{background:#5fe08a;box-shadow:0 0 6px #5fe08a}
.fr-r{flex:0 0 75%;position:relative;overflow:hidden;border-radius:8px;min-height:96px;padding:0;text-align:left;border:1px solid rgba(255,255,255,.14);background:#1c2630;cursor:pointer}
.fr-r canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;object-fit:cover}
.fr-r .fr-wi{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 7px;background:linear-gradient(transparent,rgba(0,0,0,.78));color:#fff}
.fr-r .fr-wi b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fr-r .fr-wi small{display:block;font-size:11px;color:#d6e2ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fr-r .fr-go{position:absolute;right:8px;top:8px;font-size:12px;background:rgba(40,160,90,.92);color:#fff;border-radius:5px;padding:3px 9px}
.fr-r.off{cursor:default;filter:grayscale(.85) brightness(.75)}
.fr-r.off .fr-go{background:rgba(90,90,100,.9)}
.fr-x{position:absolute;top:2px;right:2px;width:20px;height:20px;padding:0;font-size:11px;line-height:18px;min-height:0;border-radius:4px;opacity:.65}
.fr-req,.fr-near{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.25);border-radius:8px;padding:6px 8px;text-align:left}
.fr-req canvas,.fr-near canvas{width:34px;height:34px;image-rendering:pixelated;flex:0 0 auto}
.fr-req .fr-t,.fr-near .fr-t{flex:1;min-width:0;font-size:13px}
.fr-req .fr-t small,.fr-near .fr-t small{display:block;color:#9ab;font-size:11px}
.fr-req{border:1px solid rgba(255,214,90,.55)}
.fr-empty{font-size:12px;color:#9ab;text-align:left;padding:4px 2px}
#btn-friends .frb{display:inline-block;min-width:18px;padding:0 5px;margin-left:6px;border-radius:9px;background:#e8493f;color:#fff;font-size:12px;line-height:18px}
@media (max-width:560px){.fr-r{min-height:78px}.fr-r .fr-wi b{font-size:13px}}`;
  document.head.appendChild(st);
  $('fr-back').onclick=()=>{FRN.screen=false;if(FRN.from==='pause'&&state!=='title'){showScreen('pause');}else showScreen('title');};
  $('fr-copy').onclick=()=>{const t='アロマンクラフトのフレンドコード：'+frD().code;try{navigator.clipboard.writeText(t).then(()=>frSetStatus('コピーしました'),()=>frSetStatus(t));}catch(e){frSetStatus(t);}};
  $('fr-add').onclick=()=>{const c=frCode($('fr-code').value),d=frD();
    if(!c){frSetStatus('フレンドコード（数字6けた）を入れてください');return;}if(c===d.code){frSetStatus('自分のコードです');return;}
    if(frIsF(c)){frSetStatus('もうフレンドです');return;}frRequest(c);$('fr-code').value='';};
  $('fr-code').addEventListener('keydown',e=>{if(e.key==='Enter')$('fr-add').click();});
  $('fr-open-on').onclick=()=>{const d=frD();d.open=true;d.openT=Date.now();frSave();};
  $('fr-open-off').onclick=()=>{const d=frD();d.open=false;d.openT=Date.now();frSave();};
  return el;}
function frRequest(c,n){const d=frD();d.ign=d.ign.filter(x=>x!==c);d.rm=d.rm.filter(r=>r.c!==c);
  const p=frPeer(c);
  // they already asked me: that is a yes at once
  if(p&&p.rq.includes(d.code)){FRN.ok.set(c,Date.now());frAddFriend(c,p.n,p.k);toast(p.n+' さんとフレンドになりました');frSetStatus('');return;}
  if(!d.out.some(o=>o.c===c))d.out.push({c,at:Date.now()});frSave();
  frSetStatus((p?'「'+p.n+'」さん':'コード '+c)+' に申請しました。相手が承認するとフレンドになります'+(p?'':'（相手がこのページを開いたときに届きます）'));}
function openFriends(from){frD();frScreen();FRN.from=from||(state==='title'?'title':'pause');FRN.screen=true;frSetStatus(FRN.status);frRender();showScreen('friends');
  if(!FRN.ns)frLobbyInit();}
function frRenderSoon(){if(!FRN.screen)return;clearTimeout(FRN.rT);FRN.rT=setTimeout(frRender,200);}
function frRender(){if(!document.getElementById('friends'))return;const d=frD();
  {const h=document.getElementById('fr-near-h');if(h)h.textContent=FRN.peerLobby?'つながっている人（申請してくれた人など）':'このページを開いている人';}
  $('fr-mycode').textContent=d.code;
  $('fr-open-on').classList.toggle('on',!!d.open);$('fr-open-off').classList.toggle('on',!d.open);
  $('fr-note').textContent=!(FRN.nets&&FRN.nets.length)?'いまはフレンドとつながれません（インターネットにつながっているか確かめてください。つながるとすぐに届きます）。フレンドの一覧はこの端末に保存されています。'
    :FRN.dbOn&&!FRN.dbRO?'フレンドは claude.ai のこのリンクに保存されます。同じリンクを開けば、ほかの端末でも同じフレンドが出ます。'
    :'フレンドはこの端末のブラウザに保存されています（このリンクの権限が「閲覧のみ」のときは、claude.ai 側には保存できません）。';
  // requests to me
  const R=$('fr-reqs');R.textContent='';const seen=new Set();
  for(const p of FRN.peers.values()){if(!p||seen.has(p.c)||!p.rq.includes(d.code)||frIsF(p.c)||d.ign.includes(p.c))continue;seen.add(p.c);
    const row=document.createElement('div');row.className='fr-req';const cv=document.createElement('canvas');frDrawSkin(cv,p.k,p.cs,p.vi);
    const t=document.createElement('div');t.className='fr-t';t.textContent=p.n;const sm=document.createElement('small');sm.textContent='フレンド申請が届いています（コード '+p.c+'）';t.appendChild(sm);
    const a=document.createElement('button');a.className='small';a.innerHTML=ico('check')+' 承認';a.onclick=()=>{FRN.ok.set(p.c,Date.now());frAddFriend(p.c,p.n,p.k);toast(p.n+' さんとフレンドになりました');try{sfx.join();}catch(e){}};
    const x=document.createElement('button');x.className='small';x.textContent='拒否';x.onclick=()=>{d.ign.push(p.c);frSave();};
    row.append(cv,t,a,x);R.appendChild(row);}
  // friends: the skin on the left (25%), the world they are playing on the right (75%)
  const L=$('fr-list');L.textContent='';
  if(!d.list.length){const e=document.createElement('div');e.className='fr-empty';e.textContent='まだフレンドがいません。フレンドコードを教え合うか、下の「このページを開いている人」から申請しましょう。';L.appendChild(e);}
  const rows=d.list.map(f=>({f,p:frPeer(f.c)})).sort((a,b)=>(!!b.p-!!a.p)||((b.p&&b.p.s==='p')-(a.p&&a.p.s==='p'))||(b.f.at-a.f.at));
  for(const{f,p}of rows){const on=!!p,row=document.createElement('div');row.className='fr-row'+(on?' on':'');
    const l=document.createElement('div');l.className='fr-l';const cv=document.createElement('canvas');frDrawSkin(cv,p?p.k:f.k,p&&p.cs,p&&p.vi);
    const nm=document.createElement('div');nm.className='fr-nm';nm.textContent=(p?p.n:f.n)||'フレンド';
    const stt=document.createElement('div');stt.className='fr-st';stt.innerHTML='<i></i>';stt.appendChild(document.createTextNode(on?(p.s==='p'?'プレイ中':'オンライン'):'オフライン'));
    const x=document.createElement('button');x.className='fr-x small';x.title='フレンドから外す';x.textContent='×';
    x.onclick=e=>{e.stopPropagation();if(x.dataset.sure){frRemove(f.c);return;}x.dataset.sure='1';x.textContent='外す';x.style.width='auto';x.style.padding='0 6px';setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent='×';x.style.width='';x.style.padding='';}},2500);};
    l.append(cv,nm,stt,x);
    const r=document.createElement('button');r.className='fr-r';const tc=document.createElement('canvas');
    const wi=document.createElement('div');wi.className='fr-wi';const b=document.createElement('b'),sm=document.createElement('small');wi.append(b,sm);const go=document.createElement('span');go.className='fr-go';
    if(on&&p.s==='p'&&p.w){if(!(p.img&&frDrawThumb(tc,p.img)))frDrawScene(tc,p.w.i,+p.c);b.innerHTML=ico(p.w.i)+' ';b.appendChild(document.createTextNode(p.w.n));
      sm.textContent=p.w.d+(p.p>1?' ・ '+p.p+'人':'');const can=p.j||p.r;go.innerHTML=can?ico('play')+' 入る':ico('lock')+' 入れません';if(!can)r.classList.add('off');
      if(MP.active&&p.r&&MP.code===p.r){go.textContent='いっしょに遊んでいます';}
      r.onclick=()=>{if(can)frJoin(f.c);else frSetStatus('いまは入れません（相手が「フレンドが自分のワールドに入れる」をオフにしているか、1v1の対戦中です）');};}
    else{frDrawScene(tc,'cube',+f.c);r.classList.add('off');b.textContent=on?'タイトル画面にいます':'オフライン';sm.textContent=on?'ワールドに入ると、ここに表示されます':'このページを開くと、遊んでいるワールドが出ます';go.textContent=on?'待っています':'';if(!on)go.style.display='none';
      r.onclick=()=>frSetStatus(on?'相手がワールドに入ると参加できます':'相手はオフラインです');}
    r.append(tc,wi,go);row.append(l,r);L.appendChild(row);}
  // everyone else with the page open
  const N=$('fr-near');N.textContent='';const ns=new Set();let n=0;
  for(const p of FRN.peers.values()){if(!p||ns.has(p.c)||p.c===d.code||frIsF(p.c)||(p.rq.includes(d.code)&&!d.ign.includes(p.c)))continue;ns.add(p.c);n++;
    const row=document.createElement('div');row.className='fr-near';const cv=document.createElement('canvas');frDrawSkin(cv,p.k,p.cs,p.vi);
    const t=document.createElement('div');t.className='fr-t';t.textContent=p.n;const sm=document.createElement('small');sm.textContent=(p.s==='p'&&p.w?p.w.n:'タイトル画面')+' ・ コード '+p.c;t.appendChild(sm);
    const a=document.createElement('button');a.className='small';const asked=d.out.some(o=>o.c===p.c);a.innerHTML=asked?'申請中':ico('userAdd')+' 申請';a.disabled=asked;a.onclick=()=>frRequest(p.c,p.n);
    row.append(cv,t,a);N.appendChild(row);}
  if(!n){const e=document.createElement('div');e.className='fr-empty';e.textContent=FRN.nets&&FRN.nets.length?'いまはほかにだれもいません':'claude.ai でこのページを開いているときに表示されます';N.appendChild(e);}}
function frBadge(){const b=document.getElementById('btn-friends');if(!b)return;const d=frD();let req=0,on=0;const seen=new Set();
  for(const p of FRN.peers.values()){if(!p||seen.has(p.c))continue;seen.add(p.c);if(p.rq.includes(d.code)&&!frIsF(p.c)&&!d.ign.includes(p.c))req++;if(frIsF(p.c)&&p.s==='p')on++;}
  const t=req?String(req):on?'':'' ;let e=b.querySelector('.frb');if(!req){if(e)e.remove();}else{if(!e){e=document.createElement('span');e.className='frb';b.appendChild(e);}e.textContent=t;}
  b.title=on?on+'人のフレンドが遊んでいます':'';}

// ---- the buttons: under マルチプレイ on the title, and in the pause menu
(function(){const m=document.getElementById('btn-multi');if(m&&!document.getElementById('btn-friends')){const b=document.createElement('button');b.id='btn-friends';b.innerHTML=ico('users')+' フレンド';m.parentNode.insertBefore(b,m.nextSibling);b.onclick=()=>{initAudio();openFriends('title');};}
  const pm=document.getElementById('btn-open-mp');if(pm&&!document.getElementById('btn-pause-friends')){const b=document.createElement('button');b.id='btn-pause-friends';b.innerHTML=ico('users')+' フレンド';pm.parentNode.insertBefore(b,pm.nextSibling);b.onclick=()=>openFriends('pause');}})();
// keep the lobby up to date; start it a moment after the page opens (claude.use answers later, never at once)
setTimeout(()=>{frD();frLobbyInit();frDbInit();},600);
XMOD_TICK.push(()=>{if(FRN.ns)frPublish(false);});

// ================================================================ friends over PeerJS (when claude.ai's shared room isn't there)
// Each player is reachable at "aromancraft-fr-<friend code>". We open a direct link to every friend (and to anyone we
// sent a request to), and others open one to us; over each link both sides send their presence — the same thing the
// shared room carries (name, skin, where they play, requests, approvals, "let me in"). A friend is online while a link
// to them is up. Links are tried again every few seconds.
const FLP={peer:null,conns:new Map(),cb:null,me:null,tryT:new Map(),own:true};
const flpId=c=>'aromancraft-fr-'+c;
function flpStart(){if(typeof Peer!=='function')return Promise.resolve(null);
  return new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v);}};
    const mk=id=>{let p;try{p=id?new Peer(id):new Peer();}catch(e){fin(null);return;}FLP.peer=p;
      p.on('open',()=>{fin(FLP_NS);flpTick();});
      p.on('connection',c=>flpWire(c));
      p.on('error',e=>{const t=e&&e.type;
        if(t==='unavailable-id'&&FLP.own){FLP.own=false;try{p.destroy();}catch(_){ }mk(null);return;}   // this code is open in another tab: reach out from here only
        if(t==='peer-unavailable')return;   // a friend who isn't on
        if(!done&&(t==='network'||t==='server-error'||t==='socket-error'||t==='browser-incompatible'||t==='ssl-unavailable'))fin(null);});
      p.on('disconnected',()=>{setTimeout(()=>{try{if(FLP.peer===p&&!p.destroyed)p.reconnect();}catch(_){ }},2000);});};
    mk(flpId(frD().code));setTimeout(()=>fin(null),15000);});}
function flpWire(c){
  c.on('open',()=>{const old=FLP.conns.get(c.peer);if(old&&old!==c&&old.open){try{c.close();}catch(_){ }return;}FLP.conns.set(c.peer,c);if(FLP.me)try{c.send({t:'pr',o:FLP.me});}catch(_){ }});
  c.on('data',m=>{if(!m||m.t!=='pr'||!m.o||typeof m.o!=='object')return;if(!FLP.conns.has(c.peer))FLP.conns.set(c.peer,c);
    if(FLP.cb)FLP.cb({peers:[{peer:c.peer,sameTab:false,presence:m.o}],left:[]});});
  const gone=()=>{if(FLP.conns.get(c.peer)!==c)return;FLP.conns.delete(c.peer);if(FLP.cb)FLP.cb({peers:[],left:[{peer:c.peer}]});};
  c.on('close',gone);c.on('error',gone);}
const FLP_NS={presence(o){FLP.me=o;for(const c of FLP.conns.values())if(c.open)try{c.send({t:'pr',o});}catch(_){ }return Promise.resolve();},onPeers(cb){FLP.cb=cb;}};
function flpTick(){if(!FLP.peer||FLP.peer.destroyed||FLP.peer.disconnected)return;const d=frD(),now=Date.now();
  const want=new Set([...d.list.map(f=>f.c),...d.out.map(o=>o.c),...(FRN.want?[FRN.want.c]:[])]);want.delete(d.code);
  for(const c of want){const id=flpId(c);if(FLP.conns.has(id))continue;if(now-(FLP.tryT.get(id)||0)<(FRN.screen?6000:15000))continue;FLP.tryT.set(id,now);
    try{flpWire(FLP.peer.connect(id,{reliable:true}));}catch(_){ }}}
setInterval(()=>{try{flpTick();}catch(_){ }},3000);

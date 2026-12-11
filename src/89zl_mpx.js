// ================================================================ マルチプレイをどこでも
// A room can be opened in any world now: a saved world (world-pack types too), a story chapter, any athletic mode, the
// 150 levels, from 「ルームを作る」 or from the pause menu. Whoever joins gets the same world built the same way
// (mpxSpec → mpxEnter), with the host's MODs for as long as they are in (mpxModApply): a friend without the MOD plays
// the MOD world too, and their own settings come back when they leave (none of it is saved to their settings).
// When the host goes on to another world without leaving (the next chapter of a story...), the guests follow (wv).
const MPX={wv:(Math.random()*1e6)|0,ws:null,wsT:0,wsV:-1,saved:null,keep:false,busy:false,seed:null,lastW:null,fromFriend:false};
const MPX_SHARED_X=['timber','dungeons','animals','spirits','bosses'];   // MODs that change the world or the game (the rest are each person's own look and tools)
const mpxClone=o=>JSON.parse(JSON.stringify(o===undefined?null:o));
function mpxGuest(){return MPX.busy||MPX.guestWorld||MP.waitingWorld||(MP.active&&!MP.isHost);}   // guestWorld: still in a friend's world (it ends at the title)
// a seed for a course that is made anew every time (endless run, maze): the guest takes the host's
function mpxSeedOr(d){if(MPX.seed!=null){const s=MPX.seed;MPX.seed=null;return s;}return d;}

// ---- what the world is
function mpxWorldName(){if(!world)return'';
  if(world.arena)return(typeof DUEL!=='undefined'&&DUEL.mode==='ffa'?'個人戦 ':'1v1 ')+(typeof arenaMapOf==='function'?arenaMapOf(world).name:'アリーナ');
  if(typeof ST!=='undefined'&&ST.on&&world.story){const S=stStoryOf(ST.sid);return S.title+' 第'+ST.ch+'章';}
  if(typeof PK!=='undefined'&&PK.on&&PK.M)return'アスレ '+PK.M.name;
  if(typeof ATH!=='undefined'&&ATH.on)return'アスレ 150レベル';
  const cw=curWorld();return cw?cw.name:'ワールド';}
function mpxSpec(){const w=(typeof worlds!=='undefined'&&worlds[0])||world;if(!w)return null;
  const s={k:'w',seed:w.seed|0,md:mode,mods:mpxModSnap()};
  if(w.wtype){s.wt=w.wtype;s.wo=w.wopt||null;}
  if(w.arena){s.k='ar';s.am=w.arenaMap|0;s.dm=typeof DUEL!=='undefined'&&DUEL.mode==='ffa'?'ffa':'duel';}
  else if(typeof ST!=='undefined'&&ST.on&&w.story){s.k='st';s.st={s:ST.sid,c:ST.ch};}
  else if(typeof PK!=='undefined'&&PK.on&&w.pk){const S=PK.st||{};s.k='pk';s.pk={id:PK.id,k:S.k|0,s:S.s|0,sd:Number.isFinite(S.seed)?S.seed:null};}
  else if(typeof ATH!=='undefined'&&ATH.on){s.k='ath';s.lv=ATH.lv|0;}
  return s;}
function mpxSpecCached(){const now=performance.now();if(!MPX.ws||MPX.wsV!==MPX.wv||now-MPX.wsT>2500){MPX.ws=mpxSpec();MPX.wsT=now;MPX.wsV=MPX.wv;}return MPX.ws;}
function mpxWorldMsg(){const cw=curWorld();return{t:'world',seed:world.seed,time:dayTime,mode,spawn:player.pos.map(v=>Math.round(v*100)/100),wn:cw?cw.name:mpxWorldName(),hn:myName(),ar:world.arena?1+(world.arenaMap|0):0,ws:mpxSpec(),wv:MPX.wv};}

// ---- the MODs: the host's travel with the world; a guest takes them on until they leave
function mpxModSnap(){const M=settings.mod||{},u=!!M.unlocked,x={};for(const k of MPX_SHARED_X)x[k]=u&&!(M.x&&M.x[k]===false);
  return{u,x,wp:{on:u&&!!wpS().on,m:mpxClone(wpS().m)},st:{on:u&&!!stS().on},pk:{on:u&&!!pkS().on,m:mpxClone(pkS().m)}};}
function mpxModApply(s){if(!s||typeof s!=='object')return;
  if(!MPX.saved)MPX.saved={mod:JSON.stringify(settings.mod===undefined?null:settings.mod),wp:JSON.stringify(settings.wp===undefined?null:settings.wp),st:JSON.stringify(settings.st===undefined?null:settings.st),pk:JSON.stringify(settings.pk===undefined?null:settings.pk)};
  const orig=JSON.parse(MPX.saved.mod)||{},M=settings.mod=Object.assign({},orig);M.x=Object.assign({},orig.x||{});
  if(s.u&&!orig.unlocked){M.unlocked=true;M.on=false;for(const e of XMOD_LIST)if(!MPX_SHARED_X.includes(e[0]))M.x[e[0]]=false;}   // a guest without MODs keeps their own look and tools
  for(const k of MPX_SHARED_X)M.x[k]=!!(s.u&&s.x&&s.x[k]);
  const ow=JSON.parse(MPX.saved.wp)||{},os=JSON.parse(MPX.saved.st)||{},op=JSON.parse(MPX.saved.pk)||{};
  settings.wp=Object.assign({},ow,{on:!!(s.wp&&s.wp.on),m:mpxClone(s.wp&&s.wp.m&&typeof s.wp.m==='object'?s.wp.m:{})||{}});
  settings.st=Object.assign({},os,{on:!!(s.st&&s.st.on)});
  settings.pk=Object.assign({},op,{on:!!(s.pk&&s.pk.on),m:mpxClone(s.pk&&s.pk.m&&typeof s.pk.m==='object'?s.pk.m:{})||{}});}
function mpxModRestore(){if(!MPX.saved)return;for(const k of['mod','wp','st','pk']){const v=JSON.parse(MPX.saved[k]);if(v===null)delete settings[k];else settings[k]=v;}MPX.saved=null;}
// while a guest has the host's MODs on, their own settings are what gets saved
{const _ss=saveSettings;saveSettings=function(){if(!MPX.saved)return _ss.apply(this,arguments);const keep={};
  for(const k of['mod','wp','st','pk']){keep[k]=settings[k];const v=JSON.parse(MPX.saved[k]);if(v===null)delete settings[k];else settings[k]=v;}
  try{return _ss.apply(this,arguments);}finally{for(const k in keep){if(keep[k]===undefined)delete settings[k];else settings[k]=keep[k];}}};}

// ---- a guest goes into the host's world
function mpxEnter(m){const s=m&&m.ws&&typeof m.ws==='object'?m.ws:null;if(!s)return false;
  MPX.wv=m.wv;MPX.busy=true;MPX.keep=true;MPX.guestWorld=true;MPX.hostWn=typeof m.wn==='string'?m.wn.slice(0,40):'';MPX.hostHn=typeof m.hn==='string'?cleanName(m.hn):'';
  try{
    mpxModApply(s.mods);
    const sp=Array.isArray(m.spawn)&&m.spawn.length===3&&m.spawn.every(v=>Number.isFinite(+v))?m.spawn.map(Number):null;
    const near=txt=>{if(sp){player.pos=[sp[0]+1.4,sp[1]+0.5,sp[2]+1.4];player.vel=[0,0,0];player.fall=0;}beginLoading(txt);};
    if(s.k==='ar'){newWorld(s.seed|0);mode='survival';resetPlayer();world.arena=true;world.arenaMap=typeof AR_MAPS!=='undefined'?clamp(s.am|0,0,AR_MAPS.length-1):0;curWorldId=null;
      if(typeof duelSetup==='function')duelSetup(false,s.dm==='ffa'?'ffa':'duel');beginLoading('アリーナを読み込み中…');return true;}
    if(s.k==='st'&&s.st&&typeof STORIES!=='undefined'&&STORIES[s.st.s]){const S=STORIES[s.st.s];stEnter(clamp(s.st.c|0,1,S.chs.length),false,s.st.s);near('ホストの物語に入ります…');return true;}
    if(s.k==='ath'&&typeof athStart==='function'){athStart();near('ホストのアスレに入ります…');return true;}
    if(s.k==='pk'&&s.pk&&typeof PK!=='undefined'&&PK.by[s.pk.id]){const q=s.pk;MPX.seed=Number.isFinite(q.sd)?q.sd:null;
      if(q.id==='ta')taStart(q.k|0);else if(q.id==='race')raceStart();else if(q.id==='run')rnStart();else if(q.id==='tower')twStart(q.s|0);else if(q.id==='maze')mzStart();else PK.by[q.id].play(null);
      MPX.seed=null;if(q.id==='tower')near('ホストの塔に入ります…');return true;}
    // a world of the world list (a world-pack type too)
    if(s.wt&&typeof WP!=='undefined'&&WP.by[s.wt]){WPX.next=s.wt;WPX.nextOpt=s.wo&&typeof s.wo==='object'?s.wo:null;}
    newWorld(s.seed|0);mode=s.md==='survival'?'survival':'creative';resetPlayer();
    rememberFriendWorld({wn:typeof m.wn==='string'?m.wn:'',hn:typeof m.hn==='string'?m.hn:'',seed:s.seed|0,mode});
    const p=sp||spawnPoint;player.pos=[p[0]+1.4,p[1]+0.5,p[2]+1.4];spawnPoint=player.pos.slice();dayTime=isFinite(m.time)?(((+m.time)%1)+1)%1:0.1;
    beginLoading('ホストのワールドを読み込み中…');return true;
  }catch(e){console.error(e);return false;}
  finally{MPX.keep=false;MPX.busy=false;}}
// the host went on to another world while we were in: go along
function mpxFollow(m){
  if(!MP.active||MP.isHost||!m||m.wv===undefined||m.wv===MPX.wv||MPX.busy)return;
  if(!m.ws){MPX.wv=m.wv;return;}
  addChat('','ホストが別の場所へ移動しました。いっしょに移動します',true);
  MPX.busy=true;MPX.keep=true;
  try{if(typeof ST!=='undefined'&&ST.on)stCleanup(true);if(typeof PK!=='undefined'&&PK.on)pkCleanup(true);if(typeof ATH!=='undefined'&&ATH.on&&typeof athCleanup==='function')athCleanup();}
  catch(e){console.warn(e);}finally{MPX.keep=false;MPX.busy=false;}
  particles.length=0;items.length=0;mobs.length=0;
  mpxEnter(m);
  if(MP.kind==='room'&&RoomNet.room)RoomNet.room.emit('hello',{}).catch(()=>{});}
// the host: a new world while the room is open → tell the guests (the shared room's presence carries it; PeerJS sends it)
function mpxBroadcastWorld(){
  if(MP.kind==='room'){RoomNet.ring=[];MPX.ws=null;return;}
  if(typeof Online!=='undefined'&&Online.isHost){Online._bcast(mpxWorldMsg());const all=allEdits();for(let i=0;i<all.length;i+=8000)Online._bcast({t:'sync',e:all.slice(i,i+8000)});Online._bcast({t:'syncdone'});}}
XMOD_TICK.push(()=>{const w0=(typeof worlds!=='undefined'&&worlds[0])||world;
  if(!MP.active||!MP.isHost||!w0){MPX.lastW=w0;return;}
  if(MPX.lastW!==w0){MPX.lastW=w0;MPX.wv++;MPX.ws=null;mpxBroadcastWorld();}});

// ---- the room stays open while the host goes from one chapter or course to the next
{const _ml=mpLeave;mpLeave=function(){if(MPX.keep)return;const r=_ml.apply(this,arguments);if(state==='title')mpxModRestore();return r;};}
{const _qt=quitToTitle;quitToTitle=function(){const r=_qt.apply(this,arguments);mpxModRestore();MPX.guestWorld=false;return r;};}
{const _se=stEnter;stEnter=function(){const k=MPX.keep;if(MP.active&&MP.isHost)MPX.keep=true;try{return _se.apply(this,arguments);}finally{MPX.keep=k;}};}
{const _pe=pkEnter;pkEnter=function(){const k=MPX.keep;if(MP.active&&MP.isHost)MPX.keep=true;try{return _pe.apply(this,arguments);}finally{MPX.keep=k;}};}
{const _as=athStart;athStart=function(){const k=MPX.keep;if(MP.active&&MP.isHost)MPX.keep=true;try{return _as.apply(this,arguments);}finally{MPX.keep=k;}};}
// a guest's play in someone else's story or park is not saved over their own progress
{const _sp=stPut;stPut=function(){if(mpxGuest())return;return _sp.apply(this,arguments);};}
{const _ap=athSaveP;athSaveP=function(){if(mpxGuest())return;return _ap.apply(this,arguments);};}
// special worlds (a chapter, a course, the arena) are not added to マイワールド as rooms
{const _mw=markWorldOnline;markWorldOnline=function(code){const w=(typeof worlds!=='undefined'&&worlds[0])||world;if(w&&(w.story||w.pk||w.parkour||w.arena))return;return _mw.apply(this,arguments);};}
{const _rf=rememberFriendWorld;rememberFriendWorld=function(info){const w=(typeof worlds!=='undefined'&&worlds[0])||world;if(w&&(w.story||w.pk||w.parkour||w.arena))return;return _rf.apply(this,arguments);};}
// the pause menu of a guest: leave the world (back to the title, or to the friends list when you came from there)
{const _u=updatePauseMP;updatePauseMP=function(){const r=_u.apply(this,arguments);if(MP.active&&!MP.isHost)$('btn-open-mp').textContent='ワールドから出る';return r;};}
{const _pb=pauseMPButton;pauseMPButton=async function(){if(MP.active&&!MP.isHost){const fr=MPX.fromFriend;MPX.fromFriend=false;quitToTitle();if(fr&&typeof openFriends==='function')setTimeout(openFriends,80);return;}return _pb.apply(this,arguments);};}

// ---- joining a room by its code (the 「参加」 button, and the friends list)
async function mpxJoin(code,kind,opt){opt=opt||{};
  initAudio();if(kind)MP.kind=kind;const net=mpNet();wireNet(net);MP.waitingWorld=true;
  try{await net.join(code,myName());}
  catch(e){MP.waitingWorld=false;try{net.leave();}catch(_){ }throw e;}
  MP.active=true;MP.isHost=false;MP.code=code;MPX.fromFriend=!!opt.friend;
  if(MP.waitingWorld){state='connecting';showScreen('loading');$('ltext').textContent=opt.text||'ホストからワールドを受け取っています…';$('lbar').style.width='10%';}
  return true;}

// ---- 「ルームを作る」: choose where to play first
function mpxHostScreen(){
  let el=document.getElementById('mphost');
  if(!el){el=document.createElement('div');el.id='mphost';el.className='screen dim hidden';
    el.innerHTML='<div class="dialog"><h2>どこで遊ぶ？</h2><p class="note" style="text-align:left">選んだ場所を公開して、数字3けたのルームコードを出します。参加した人は、MODを持っていなくても同じワールド・同じMODで遊べます。</p><div id="mph-list" class="mph-list"></div><p class="note" id="mph-status"></p><div class="actions"><button id="mph-back">戻る</button></div></div>';
    document.body.appendChild(el);SCREENS.push('mphost');
    const st=document.createElement('style');st.textContent='.mph-list{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto;text-align:left;margin:6px 0}.mph-h{font-size:12px;color:#9ab;margin:8px 0 2px}.mph-it{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 12px}.mph-it small{display:block;color:#9ab;font-size:11px;margin-top:2px}.mph-it .ic{flex:0 0 auto}';document.head.appendChild(st);
    $('mph-back').onclick=()=>showScreen('multi');}
  const L=$('mph-list');L.innerHTML='';$('mph-status').textContent='';
  const head=t=>{const h=document.createElement('div');h.className='mph-h';h.textContent=t;L.appendChild(h);};
  const item=(icon,name,sub,go)=>{const b=document.createElement('button');b.className='mph-it';b.innerHTML=ico(icon)+'<span></span>';const sp=b.querySelector('span');sp.textContent=name;const sm=document.createElement('small');sm.textContent=sub;sp.appendChild(sm);b.onclick=()=>mpxHostAt(go);L.appendChild(b);};
  const W=worldsList().filter(w=>!w.friend);
  head('マイワールド');
  for(const w of W){const T=w.wtype&&typeof WP!=='undefined'&&WP.by[w.wtype];item(T?'globe':'cube',w.name,(w.mode==='creative'?'クリエイティブ':'サバイバル')+(T?' ・ '+T.name:'')+(w.played?' ・ '+fmtPlayed(w.played):''),{k:'world',id:w.id});}
  item('plus','新しいワールド','新しく作って公開します',{k:'new'});
  if(typeof stOn==='function'&&stOn()&&typeof ST_ORDER!=='undefined'){head('ストーリー（MOD）');
    for(const sid of ST_ORDER){const S=STORIES[sid],P=stLoad(sid),ch=clamp(P.ch|0||1,1,S.chs.length);item('book',S.title,'第'+ch+'章 '+S.chs[ch-1].name+' から',{k:'st',sid,ch,cont:P.ch===ch});}}
  if(typeof pkOn==='function'&&pkOn()&&typeof PK!=='undefined'){head('アスレ（MOD）');
    for(const M of PK.list){item(M.icon||'flag',M.name,M.id==='ta'?'コース1':M.id==='l150'?'続きから':'',{k:'pk',id:M.id});}}
  showScreen('mphost');}
async function mpxHostAt(o){
  initAudio();settings.name=cleanName($('mp-name').value);saveSettings();$('mph-status').textContent='ルームを準備中…';
  try{
    if(o.k==='world'){playWorld(o.id);}
    else if(o.k==='new'){newWorld(seedFromString(''));createWorldEntry(nextWorldName(),world.seed,'survival');mode='survival';resetPlayer();player.pos=spawnPoint.slice();dayTime=0.03;beginLoading('新しいワールドを準備中…');}
    else if(o.k==='st'){stEnter(o.ch,o.cont,o.sid);}
    else if(o.k==='pk'){const M=PK.by[o.id];M.play(o.id==='l150'||o.id==='tower'?0:o.id==='ta'?0:null);}
  }catch(e){console.error(e);$('mph-status').textContent='はじめられませんでした';return;}
  const ok=await startHosting(false);
  if(ok)addChat('','ルームコード: '+MP.code+'（友だちに伝えてください）',true);
  else addChat('','ルームを開けませんでした：'+($('mp-status').textContent||''),true);}
$('mp-host').onclick=()=>{settings.name=cleanName($('mp-name').value);saveSettings();mpxHostScreen();};

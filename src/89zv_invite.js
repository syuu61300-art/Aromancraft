// ================================================================ フレンドを招待（the invite screen）
// From the pause menu (or the friend screen) while you are in a world: a list of your friends with an 招待 button.
// An invite rides on your presence (iv: the friends invited, ivt: when) for 3 minutes. The friend sees a card,
// wherever they are: 「〇〇さんがワールドに招待しています」 [参加する] [あとで]. 参加する goes in the usual friend way
// (frJoin). Inviting opens your world for them even when 「フレンドが自分のワールドに入れる」 is off.
const FIV={sent:new Map(),seen:new Set(),card:null,cur:null,TTL:180000};
function fivLive(){const now=Date.now();for(const[c,t]of FIV.sent)if(now-t>FIV.TTL)FIV.sent.delete(c);return FIV.sent;}
function fivName(c,p){const f=frD().list.find(x=>x.c===c);return(f&&f.a)||(p&&p.n)||(f&&f.n)||'フレンド';}
function fivId(c,p){const f=frD().list.find(x=>x.c===c);const i=(p&&p.i)||(f&&f.i)||'';return i?'@'+i:'';}
// ---- presence: what I send, what I read
{const _m=frMine;frMine=function(){const o=_m.apply(this,arguments);const L=fivLive();
  if(L.size&&frInWorld()){o.iv=[...L.keys()].slice(0,30);o.ivt=Math.max(...L.values());}return o;};}
{const _c=frClean;frClean=function(pr){const o=_c.apply(this,arguments);if(o&&pr){o.iv=Array.isArray(pr.iv)?pr.iv.slice(0,30).map(frCode).filter(Boolean):[];o.ivt=+pr.ivt||0;}return o;};}
// ---- inviting opens my world for them (as a friend's 入れて would), even with 「入れる」 off
function fivHostFor(p){if(MP.active||FRN.hosting||!frInWorld()||performance.now()-FRN.hostT<12000)return;
  if(typeof DUEL!=='undefined'&&DUEL.on&&DUEL.mode!=='ffa'&&!(DUEL.phase==='wait'&&MP.remotes.size===0))return;
  FRN.hostT=performance.now();FRN.hosting=true;MP.kind=p&&p.via==='r'&&FRN.hasRoom?'room':(typeof Peer==='function'?'peer':'room');
  startHosting(false).then(ok=>{FRN.hosting=false;if(ok)frPublish(true);}).catch(()=>{FRN.hosting=false;});}
{const _h=frHostFor;frHostFor=function(p){if(p&&fivLive().has(p.c)&&!frJoinable())return fivHostFor(p);return _h.apply(this,arguments);};}
function fivInvite(c){const p=frPeer(c);if(!p){toast('オフラインのフレンドは招待できません');return;}
  if(!frInWorld()){toast('ワールドに入ってから招待してください');return;}
  FIV.sent.set(c,Date.now());fivHostFor(p);FRN.pubKey='';frPublish(true);try{sfx.click&&sfx.click();}catch(e){}
  toast(fivName(c,p)+' さんを招待しました');fivRender();}
function fivCancel(c){FIV.sent.delete(c);FRN.pubKey='';frPublish(true);fivRender();}
// ---- the invite screen
function fivScreen(){let el=document.getElementById('frinvite');if(el)return el;
  el=document.createElement('div');el.id='frinvite';el.className='screen dim hidden';
  el.innerHTML=`<div class="dialog" style="max-width:520px;width:min(520px,94vw)"><h2>${ico('mail')} フレンドを招待</h2>
    <p class="note" id="fiv-world" style="text-align:left"></p>
    <div id="fiv-list" style="max-height:min(52vh,420px);overflow:auto;display:flex;flex-direction:column;gap:6px;margin:8px 0"></div>
    <p class="note" id="fiv-note" style="text-align:left;font-size:12px"></p>
    <div class="row" style="display:flex;gap:8px;justify-content:flex-end"><button id="fiv-friends" class="small">${ico('users')} フレンド画面</button><button id="fiv-back">戻る</button></div></div>`;
  document.body.appendChild(el);SCREENS.push('frinvite');
  $('fiv-back').onclick=()=>showScreen(FIV.from||'pause');
  $('fiv-friends').onclick=()=>openFriends(FIV.from||'pause');
  return el;}
// styles for the screen and the card (the card can come before the screen was ever opened)
{const st=document.createElement('style');st.textContent=`
    .fiv-row{display:flex;align-items:center;gap:10px;padding:6px 8px;border:2px solid #3a4258;border-radius:6px;background:rgba(0,0,0,.25);text-align:left}
    .fiv-row.off{opacity:.5}.fiv-row canvas{width:36px;height:36px;image-rendering:pixelated;flex:none}
    .fiv-row .fiv-t{flex:1;min-width:0}.fiv-row .fiv-t b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .fiv-row .fiv-t small{display:block;color:#9ab;font-size:11px}.fiv-row button{flex:none;min-width:96px}
    .fiv-row.sent{border-color:#5c9a5c}
    #fiv-card{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:60;width:min(420px,94vw);box-sizing:border-box;padding:10px 12px;
      background:rgba(20,26,40,.94);border:2px solid #8fc8ff;border-radius:8px;color:#fff;display:flex;gap:10px;align-items:center;font-family:var(--ui-font);box-shadow:0 4px 14px rgba(0,0,0,.5)}
    #fiv-card canvas{width:40px;height:40px;image-rendering:pixelated;flex:none}#fiv-card .fiv-t{flex:1;min-width:0;font-size:14px;line-height:1.35}
    #fiv-card .fiv-t small{display:block;color:#9ab;font-size:11px}#fiv-card .fiv-b{display:flex;flex-direction:column;gap:4px}#fiv-card button{min-width:86px;padding:4px 8px;font-size:13px}`;
  document.head.appendChild(st);}
function openInvite(from){fivScreen();FIV.from=from||(state==='title'?'title':'pause');FIV.rk='';showScreen('frinvite');fivRender();}
function fivRender(){const el=document.getElementById('frinvite');if(!el||el.classList.contains('hidden')&&!FIV.forceRender)return;
  const d=frD(),L=$('fiv-list'),live=fivLive();
  const wi=frInWorld()?frWorldInfo():null;
  // redraw only when something shown changed (so a button doesn't move under the finger)
  const key=JSON.stringify([wi,MP.active&&MP.code,[...live.keys()],d.list.map(f=>{const p=frPeer(f.c);return[f.c,f.a,f.n,p&&[p.n,p.i,p.s,p.w&&p.w.n,p.r,p.k,p.cs]];})]);
  if(key===FIV.rk&&L.childNodes.length)return;FIV.rk=key;L.textContent='';
  $('fiv-world').textContent=wi?'招待するワールド：'+wi.n+'（'+wi.d+'）':'ワールドに入ると、フレンドを招待できます。';
  if(!d.list.length){const e=document.createElement('div');e.className='fr-empty';e.textContent='まだフレンドがいません。「フレンド画面」でフレンドコードを申請しましょう。';L.appendChild(e);}
  const rows=d.list.map(f=>({f,p:frPeer(f.c)})).sort((a,b)=>(!!b.p-!!a.p)||(b.f.at-a.f.at));
  for(const{f,p}of rows){const on=!!p,row=document.createElement('div');row.className='fiv-row'+(on?'':' off')+(live.has(f.c)?' sent':'');
    const cv=document.createElement('canvas');frDrawSkin(cv,p?p.k:f.k,p&&p.cs,p&&p.vi);
    const t=document.createElement('div');t.className='fiv-t';const b=document.createElement('b');b.textContent=fivName(f.c,p);
    const id=document.createElement('span');id.className='uid';id.textContent=fivId(f.c,p);
    const sm=document.createElement('small');
    const together=on&&MP.active&&p.r&&p.r===MP.code;
    sm.textContent=!on?'オフライン':together?'いっしょに遊んでいます':p.s==='p'&&p.w?'プレイ中：'+p.w.n:'タイトル画面にいます';
    t.append(b,id,sm);
    const bt=document.createElement('button');bt.className='small';
    if(!on){bt.textContent='オフライン';bt.disabled=true;}
    else if(together){bt.textContent='参加中';bt.disabled=true;}
    else if(live.has(f.c)){bt.innerHTML=ico('check')+' 招待中';bt.title='もう一度押すと取り消します';bt.onclick=()=>fivCancel(f.c);}
    else{bt.innerHTML=ico('mail')+' 招待';bt.disabled=!wi;bt.onclick=()=>fivInvite(f.c);}
    row.append(cv,t,bt);L.appendChild(row);}
  $('fiv-note').textContent='招待は3分間とどきます。相手の画面に「参加する」が出て、押すとこのワールドに来ます。「フレンドが自分のワールドに入れる」がオフでも、招待した人は入れます。';}
setInterval(()=>{const el=document.getElementById('frinvite');if(el&&!el.classList.contains('hidden'))fivRender();},1500);
// ---- the card a friend sees
function fivCardHide(){if(FIV.card){FIV.card.remove();FIV.card=null;}FIV.cur=null;}
function fivCardShow(p){fivCardHide();const c=document.createElement('div');c.id='fiv-card';
  const cv=document.createElement('canvas');frDrawSkin(cv,p.k,p.cs,p.vi);
  const t=document.createElement('div');t.className='fiv-t';const b=document.createElement('b');b.textContent=fivName(p.c,p);
  const id=document.createElement('span');id.className='uid';id.textContent=fivId(p.c,p);
  const tx=document.createElement('div');tx.textContent='さんがワールドに招待しています';
  const sm=document.createElement('small');sm.textContent=(p.w?p.w.n+'（'+p.w.d+'）':'')+(frInWorld()?' ・ 参加すると今のワールドから出ます（セーブされます）':'');
  t.append(b,id,tx,sm);
  const bx=document.createElement('div');bx.className='fiv-b';
  const go=document.createElement('button');go.innerHTML=ico('play')+' 参加する';
  const no=document.createElement('button');no.className='small';no.textContent='あとで';
  go.onclick=e=>{e.stopPropagation();const cc=p.c;fivCardHide();if(state==='title'||!frInWorld()){openFriends('title');}frJoin(cc);};
  no.onclick=e=>{e.stopPropagation();fivCardHide();};
  bx.append(go,no);c.append(cv,t,bx);document.body.appendChild(c);FIV.card=c;FIV.cur={c:p.c,t:p.ivt,at:Date.now()};
  try{sfx.join();}catch(e){}
  if(state==='play'&&!document.body.classList.contains('touch')){const h=document.createElement('small');h.textContent='PC は Esc を押してから「参加する」';h.style.color='#ffd76a';t.appendChild(h);}}
function fivCheck(){const d=frD(),now=Date.now();
  if(FIV.cur){const p=frPeer(FIV.cur.c);if(!p||!p.iv||!p.iv.includes(d.code)||now-FIV.cur.at>FIV.TTL)fivCardHide();}
  if(FIV.cur)return;
  for(const p of FRN.peers.values()){if(!p||!p.iv||!p.iv.includes(d.code)||!d.list.some(f=>f.c===p.c))continue;
    if(MP.active&&p.r&&p.r===MP.code)continue;     // already together
    const k=p.c+':'+p.ivt;if(FIV.seen.has(k))continue;FIV.seen.add(k);fivCardShow(p);return;}}
setInterval(()=>{try{fivCheck();}catch(e){}},700);
// ---- the buttons: pause menu, and the friend screen while in a world
(function(){const pf=document.getElementById('btn-pause-friends'),pm=document.getElementById('btn-open-mp'),at=pf||pm;
  if(at&&!document.getElementById('btn-pause-invite')){const b=document.createElement('button');b.id='btn-pause-invite';b.innerHTML=ico('mail')+' フレンドを招待';
    at.parentNode.insertBefore(b,at.nextSibling);b.onclick=()=>needName(()=>openInvite('pause'),'pause');}
  frScreen();const h=document.querySelector('#friends h2');
  if(h&&!document.getElementById('fr-invite-btn')){const b=document.createElement('button');b.id='fr-invite-btn';b.className='small';b.innerHTML=ico('mail')+' 招待する';
    b.style.cssText='position:absolute;right:14px;top:12px';const dlg=h.parentNode;if(getComputedStyle(dlg).position==='static')dlg.style.position='relative';dlg.appendChild(b);
    b.onclick=()=>openInvite(FRN.from||'pause');}})();
{const _r=frRender;frRender=function(){const r=_r.apply(this,arguments);const b=document.getElementById('fr-invite-btn');if(b)b.style.display=frInWorld()?'':'none';return r;};}

// ================================================================ 個人戦: coming back, watching, and the rules
// (the match itself is in 89i_duel.js)
//  - Coming back (復活): after going down you come back a few seconds later at the spot on the ring farthest from the
//    others, with new gear, falling in from a little above and safe for a moment. Someone who comes in during a match
//    joins it the same way.
//  - Watching: after going down (or while waiting to come in, or between rounds without 復活) you choose:
//      自由に動く   fly anywhere inside the arena, through walls and players, touching nothing (the spectator movement);
//      プレイヤー観戦 follow one of the players from just behind them (◀ ▶ to change who).
//    Choosing either stops the automatic return: you come back when you press 復活する.
//    On a computer: 1 / 2 choose, R comes back, Q / E (or ← → or a click) change who you follow.
//  - The rules belong to the one who made the room: the kill target (5 / 10 / 15 / 20 / 30), whether people come back,
//    whether the map changes every 2–3 matches. They are set in the multiplayer menu before making the room and in the
//    settings during the match; the others see them but can't change them.

// ---- coming back
function dmRespawnSpot(){const others=[];
  if(typeof MP!=='undefined'&&MP.active)for(const r of MP.remotes.values())if(r.ready&&(r.d|0)===curDim&&r.sp!==1&&!r.dd)others.push(r.pos);
  let best=null,bs=-1;
  for(let i=0;i<12;i++){const s=dmSpawn(i,12,0);let m=1e9;for(const o of others)m=Math.min(m,Math.hypot(o[0]-s.pos[0],o[2]-s.pos[2]));m+=Math.random()*4;if(m>bs){bs=m;best=s;}}
  return{pos:[best.pos[0],AR.G+10,best.pos[2]],yaw:best.yaw};}
function dmCanRespawn(){const ms=DUEL.ms;return DUEL.on&&!!ms&&ms.ph===2&&ffaRespawnOn()&&DUEL.spec&&(DUEL.dead||DUEL.joinWait);}
function dmRespawn(){if(!dmCanRespawn())return false;
  const s=dmRespawnSpot();DUEL.spawn=s.pos;DUEL.yaw=s.yaw;dmSpecOff();resetPlayer();
  player.pos=s.pos.slice();player.yaw=s.yaw;player.pitch=-0.2;player.vel=[0,0,0];
  DUEL.dead=false;DUEL.deadBy='';DUEL.lastHitBy='';DUEL.joinWait=false;DUEL.rsT=0;DUEL.wantBack=false;duelLoadout();DUEL.lastN=0;DUEL.phase='fall';
  player.invuln=2.5;renderStats();sfx.click&&sfx.click();if(typeof tpSparks==='function')tpSparks(player.pos);return true;}

// ---- watching
function dmWatchables(){const out=[];if(typeof MP==='undefined'||!MP.active)return out;const ms=DUEL.ms;
  for(const r of MP.remotes.values()){if(!r.ready||(r.d|0)!==curDim||r.sp===1||r.dd)continue;if(ms&&ms.ph===2&&ms.al.length&&!ms.al.includes(r.id))continue;out.push(r);}
  return out.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);}
function dmSpecMode(m){if(!DUEL.on||!DUEL.spec)return;
  if(m==='follow'){const L=dmWatchables();if(!L.length){message('いま観戦できるプレイヤーがいません',1400);m='free';}
    else if(!L.some(r=>r.id===DUEL.fol))DUEL.fol=L[0].id;}
  DUEL.smode=m;sfx.click&&sfx.click();dmSpecUI(true);}
function dmFollowStep(k){const L=dmWatchables();if(!L.length)return;let i=L.findIndex(r=>r.id===DUEL.fol);i=((i<0?0:i+k)%L.length+L.length)%L.length;DUEL.fol=L[i].id;sfx.click&&sfx.click();dmSpecUI(true);}
// 復活する: now, or (pressed during the countdown) as soon as it ends
function dmTryRespawn(){if(!dmCanRespawn())return;if(DUEL.rsT<=0)dmRespawn();else{DUEL.wantBack=true;dmSpecUI(true);}}
// the camera: following someone (just behind and above them, looking where they look), or free inside the arena
{const _up=updatePlayer;updatePlayer=function(dt){
  if(DUEL.on&&DUEL.spec&&DUEL.smode==='follow'){
    let t=MP.remotes&&MP.remotes.get(DUEL.fol);
    if(!t||!dmWatchables().includes(t)){const L=dmWatchables();t=L[0]||null;DUEL.fol=t?t.id:'';if(!t){DUEL.smode='free';dmSpecUI(true);}}
    if(t){const f=[0,0,0];dirVectors(t.yaw||0,0,f,[0,0,0],[0,0,0]);const eh=player.eyeH||1.62,k=1-Math.exp(-10*dt);
      const want=[t.pos[0]-f[0]*3.6,t.pos[1]+1.62+0.95-eh,t.pos[2]-f[2]*3.6];
      if(Math.hypot(want[0]-player.pos[0],want[1]-player.pos[1],want[2]-player.pos[2])>24)player.pos=want.slice();
      else for(let a=0;a<3;a++)player.pos[a]+=(want[a]-player.pos[a])*k;
      let d=(t.yaw||0)-player.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));player.yaw+=d*k;player.pitch+=(-0.22-player.pitch)*k;
      player.vel=[0,0,0];player.fall=0;player.flying=true;player.invuln=9999;return;}}
  const r=_up.apply(this,arguments);
  if(DUEL.on&&DUEL.spec&&world&&world.arena){const p=player,R=AR.R-0.6,h=Math.hypot(p.pos[0],p.pos[2]);
    if(h>R){p.pos[0]*=R/h;p.pos[2]*=R/h;p.vel[0]*=0.3;p.vel[2]*=0.3;}
    const M=typeof arenaMapOf==='function'?arenaMapOf(world):{},lo=M.voidY!==undefined?M.voidY+1:AR.G-6;
    if(p.pos[1]<lo){p.pos[1]=lo;p.vel[1]=Math.max(0,p.vel[1]);}if(p.pos[1]>AR.G+48){p.pos[1]=AR.G+48;p.vel[1]=Math.min(0,p.vel[1]);}}
  return r;};}
// the panel at the bottom while watching
function dmSpecUI(force){
  const u=DUEL.ui;if(!u)return;let el=u.spec;
  if(!el){el=u.spec=document.createElement('div');el.id='duel-specui';u.root.appendChild(el);
    const st=document.createElement('style');st.textContent=`#duel-specui{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(10,14,22,.8);border:2px solid #556;border-radius:8px;
      padding:8px 12px 10px;text-align:center;pointer-events:auto;font-size:14px;max-width:94vw;width:max-content;display:none;text-shadow:1px 1px 0 #000}
     #duel-specui .t{font-size:15px;color:#ffe6a8;margin-bottom:5px}#duel-specui .rs{margin:4px 0 6px;color:#cdd}
     #duel-specui .seg{display:flex;gap:6px;justify-content:center}#duel-specui button{min-width:0;padding:6px 10px;font-size:13px;margin:0}
     #duel-specui button.on{outline:2px solid #ffd23a}#duel-specui .fo{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:6px}
     #duel-specui .fo span{min-width:7em;max-width:12em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff}
     #duel-specui kbd{font-family:inherit;font-size:11px;color:#9ab;margin-left:4px}#duel-specui .ico{width:14px;height:14px;vertical-align:-2px}
     #duel-specui button.go{background:#3a6b35;color:#fff;font-weight:bold;min-width:9em}
     body.touch #duel-specui{bottom:8px;font-size:13px}body.touch #duel-specui kbd{display:none}
     @media (orientation:portrait){body.touch #duel-specui{bottom:auto;top:53%}}
     body.touch #duel-res h2{font-size:30px}body.touch #duel-res{padding:14px 18px}`;document.head.appendChild(st);
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();const a=b.dataset.a;
      if(a==='free'||a==='follow')dmSpecMode(a);else if(a==='prev')dmFollowStep(-1);else if(a==='next')dmFollowStep(1);else if(a==='go')dmTryRespawn();});
    for(const ev of['touchstart','touchmove','touchend','mousedown'])el.addEventListener(ev,e=>e.stopPropagation(),{passive:true});}
  const ms=DUEL.ms,show=DUEL.on&&DUEL.spec&&!!ms&&ms.ph!==4&&state==='play';
  if(!show){if(el.style.display!=='none')el.style.display='none';el._k='';return;}
  const rsOn=ffaRespawnOn()&&ms.ph===2&&(DUEL.dead||DUEL.joinWait),n=Math.ceil(Math.max(0,DUEL.rsT));
  const fol=DUEL.smode==='follow'?(MP.remotes.get(DUEL.fol)||null):null;
  const key=[DUEL.wantBack,DUEL.dead,DUEL.joinWait,DUEL.deadBy,rsOn,n,DUEL.smode,fol&&fol.id,fol&&fol.name,ms.ph,ms.m].join('|');
  if(!force&&el._k===key)return;el._k=key;el.style.display='block';
  const nm=id=>dmEsc(dmNameMS(ms,id));
  const title=DUEL.joinWait?'試合に参加します':DUEL.dead?(DUEL.deadBy?`${nm(DUEL.deadBy)} に倒されました`:'倒されました'):'観戦中';
  let rs='';const word=DUEL.joinWait?'参加':'復活';
  if(rsOn){if(n>0)rs=`<div class="rs">あと ${n} 秒で${DUEL.smode&&!DUEL.wantBack?word+'できます<kbd>R で予約</kbd>':word+'します'}</div>`;
    else rs=`<div class="rs"><button class="go" data-a="go">${ico('play')} ${word}する<kbd>R</kbd></button></div>`;}
  else if(ms.m==='f'&&ms.ph>0)rs='<div class="rs">次の試合まで観戦</div>';
  const b=(a,ic,t,k)=>`<button class="small${DUEL.smode===a?' on':''}" data-a="${a}">${ico(ic)} ${t}<kbd>${k}</kbd></button>`;
  el.innerHTML=`<div class="t">${title}</div>${rs}<div class="seg">${b('free','fly','自由に動く','1')}${b('follow','eye','プレイヤー観戦','2')}</div>`+
    (DUEL.smode==='follow'?`<div class="fo"><button class="small" data-a="prev">${ico('triL')}<kbd>Q</kbd></button><span>${fol?dmEsc(fol.name||'プレイヤー'):'—'}</span><button class="small" data-a="next"><kbd>E</kbd>${ico('triR')}</button></div>`:'');
}
// keys and clicks while watching (a computer: the pointer stays locked, so the panel is worked with keys)
window.addEventListener('keydown',e=>{if(!DUEL.on||!DUEL.spec||state!=='play'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  const c=e.code,fo=DUEL.smode==='follow';
  if(c==='Digit1')dmSpecMode('free');else if(c==='Digit2')dmSpecMode('follow');else if(c==='KeyR')dmTryRespawn();
  else if(fo&&(c==='KeyE'||c==='ArrowRight'))dmFollowStep(1);else if(fo&&(c==='KeyQ'||c==='ArrowLeft'))dmFollowStep(-1);else return;
  e.preventDefault();e.stopImmediatePropagation();},true);
document.addEventListener('mousedown',e=>{if(DUEL.on&&DUEL.spec&&DUEL.smode==='follow'&&state==='play'&&isLocked())dmFollowStep(e.button===2?-1:1);});
// per frame: the countdown to coming back, the panel
XMOD_TICK.push(dt=>{
  if(!DUEL.on||!world||state==='title'||state==='loading')return;
  if(dmCanRespawn()){DUEL.rsT-=dt;if(DUEL.rsT<=0&&(!DUEL.smode||DUEL.wantBack))dmRespawn();}else DUEL.wantBack=false;
  dmSpecUI(false);
});

// ---- the rules (the room's maker): in the multiplayer menu and, during a match, in the settings
const FFA_RULES=[
  ['ffaKills','勝利キル数',FFA_KILLS.map(k=>[k,k+'キル'])],
  ['ffaRespawn','倒されたら',[[true,'すぐ復活'],[false,'次の試合まで観戦']]],
  ['ffaMapRot','マップ',[[true,'2〜3試合ごとに変える'],[false,'変えない']]]];
function ffaRuleVal(k){if(k==='ffaKills')return ffaKT();return settings[k]!==false;}
// the values in force: a guest sees the host's (they travel in the match state)
function ffaRuleShown(k){const ms=DUEL.on&&!DUEL.host&&DUEL.mode==='ffa'?DUEL.ms:null;
  if(ms){if(k==='ffaKills')return ms.kt||15;if(k==='ffaRespawn')return!!ms.rs;if(k==='ffaMapRot')return ms.mr!==0;}return ffaRuleVal(k);}
function ffaRulesHTML(cls){return FFA_RULES.map(([k,label,opts])=>`<div class="${cls}"><span>${label}</span><div class="seg" style="flex-wrap:wrap">`+
  opts.map(([v,t])=>`<button class="small" data-k="${k}" data-v="${v}">${t}</button>`).join('')+'</div></div>').join('');}
function ffaRulesSync(root){const guest=DUEL.on&&DUEL.mode==='ffa'&&!DUEL.host;
  for(const b of root.querySelectorAll('button[data-k]')){const k=b.dataset.k,v=k==='ffaKills'?+b.dataset.v:b.dataset.v==='true';b.classList.toggle('on',ffaRuleShown(k)===v);b.disabled=guest;b.style.opacity=guest&&ffaRuleShown(k)!==v?'.45':'';}}
function ffaRulesWire(root){for(const b of root.querySelectorAll('button[data-k]'))b.onclick=()=>{if(DUEL.on&&DUEL.mode==='ffa'&&!DUEL.host)return;const k=b.dataset.k;
  settings[k]=k==='ffaKills'?+b.dataset.v:b.dataset.v==='true';saveSettings();for(const r of document.querySelectorAll('.ffa-rules'))ffaRulesSync(r);
  if(DUEL.on&&DUEL.host&&DUEL.mode==='ffa')addChat('',`ルール変更：先に${ffaKT()}キル・倒されたら${ffaRS()?'すぐ復活':'次の試合まで観戦'}・マップ${settings.ffaMapRot===false?'固定':'は2〜3試合ごとに変わる'}`,true);};}
(function(){
  const st=document.createElement('style');st.textContent=`.ffa-rules .rrow{display:grid;grid-template-columns:5.5em 1fr;gap:6px;align-items:center;margin:5px 0;font-size:13px}
    .ffa-rules .seg button{flex:1 0 auto}.ffa-rules button:disabled{cursor:default}
    @media (max-width:560px){.ffa-rules .rrow{grid-template-columns:5.6em 1fr;font-size:11px;gap:4px}.ffa-rules .seg button{font-size:11px;padding-left:4px;padding-right:4px}}`;document.head.appendChild(st);
  // the multiplayer menu: under the map choice
  const anchor=document.getElementById('mp-duel-map')||document.getElementById('mp-ffa');
  if(anchor){const box=document.createElement('div');box.className='ffa-rules';box.id='mp-ffa-rules';box.style.cssText='margin:8px 0 2px;text-align:left';
    box.innerHTML='<div style="font-size:12px;color:#9ab;margin-bottom:2px">個人戦のルール（ルームを作る人が決めます。試合中も設定から変えられます）</div>'+ffaRulesHTML('rrow');
    anchor.after(box);ffaRulesWire(box);ffaRulesSync(box);}
  // the settings: only while in a 個人戦 room
  const set=document.getElementById('settings'),h2=set&&set.querySelector('h2');
  if(h2){const box=document.createElement('div');box.className='ffa-rules';box.id='set-ffa-rules';box.style.cssText='display:none;margin:6px 0 10px;padding:8px 10px;border:2px solid #556;border-radius:6px;background:rgba(0,0,0,.25);text-align:left';
    box.innerHTML='<div style="color:#ffe6a8;font-size:15px;margin-bottom:2px">個人戦のルール</div><div id="set-ffa-note" style="font-size:12px;color:#9ab;margin-bottom:4px"></div>'+ffaRulesHTML('rrow');
    h2.after(box);ffaRulesWire(box);}
  // the menu's description of the 個人戦
  const fb=document.getElementById('mp-ffa'),note=fb&&fb.nextElementSibling;
  if(note&&note.classList.contains('note'))note.textContent='何人でも入れる個人戦。先に15キルした人の勝ち（キル数は変えられます）。倒されても数秒で復活し、試合中に入った人もすぐ参加できます。倒されたあとは、自由に動く観戦かプレイヤー観戦を選べます。マップは2〜3試合ごとに変わります。';
})();
{const _ss=syncSettingsUI;syncSettingsUI=function(){const r=_ss.apply(this,arguments);
  const box=document.getElementById('set-ffa-rules');if(box){const on=DUEL.on&&DUEL.mode==='ffa';box.style.display=on?'block':'none';
    if(on){document.getElementById('set-ffa-note').textContent=DUEL.host?'あなたがルームを作ったので変えられます。すぐに反映されます。':'ルームを作った人だけが変えられます（いまのルール）。';ffaRulesSync(box);}}
  const mb=document.getElementById('mp-ffa-rules');if(mb)ffaRulesSync(mb);
  return r;};}
if(typeof openMulti==='function'){const _om=openMulti;openMulti=function(){const r=_om.apply(this,arguments);const mb=document.getElementById('mp-ffa-rules');if(mb)ffaRulesSync(mb);return r;};}
// the top right says 観戦中 rather than the game mode's name while watching a match
if(typeof MODE_JP!=='undefined'){const sp=MODE_JP.spectator;Object.defineProperty(MODE_JP,'spectator',{get(){return typeof DUEL!=='undefined'&&DUEL.on?'観戦中':sp;},configurable:true});}

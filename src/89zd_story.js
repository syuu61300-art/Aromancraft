// ================================================================ ストーリーMOD — 『星をなくした島』, one long story in five chapters
// One section in the Mod screen, like the other packs: a switch, the story's card (continue, start over, the diary) and
// the five chapters, each of which can be chosen again once reached. Every chapter has a world of its own, made for it
// (never saved as a world): its land, its people to talk to, what you must do next, its puzzles and its boss.
// What is kept is the story itself: the chapter, how far into it you are, what you carry and the diary.
const ST={on:false,sid:'isle',ch:0,C:null,stage:0,S:null,rules:null,hud:null,talk:null,npcs:[],boss:null};
// several stories, each of five chapters; each keeps its own progress, diary and ending
const STORIES={},ST_ORDER=[];
function stStory(o){o.chs=[];STORIES[o.id]=o;ST_ORDER.push(o.id);return o;}
function stStoryOf(sid){return STORIES[sid||ST.sid]||STORIES.isle;}
function stChOf(code){if(!code)return null;const i=String(code).lastIndexOf(':'),T=STORIES[String(code).slice(0,i)];return T?T.chs[(+String(code).slice(i+1))-1]||null:null;}
const STX={next:null};
function stS(){let s=settings.st;if(!s||typeof s!=='object')s=settings.st={on:true};return s;}
function stOn(){const M=settings.mod;return!!(M&&M.unlocked&&stS().on);}
function stDef(o){const T=STORIES[o.story||'isle'];o.story=T.id;T.chs[o.n-1]=o;return o;}
function stKey(sid){const T=stStoryOf(sid);return T.key||('aro_story_'+T.id);}
function stLoad(sid){try{const o=JSON.parse(localStorage.getItem(stKey(sid))||'{}');return o&&typeof o==='object'?o:{};}catch(e){return{};}}
function stPut(fn,sid){const o=stLoad(sid);try{fn(o);localStorage.setItem(stKey(sid),JSON.stringify(o));}catch(e){console.warn(e);}}
function stReached(sid){const P=stLoad(sid);return Math.max(1,Math.min(5,P.reach|0||1));}

// ---------------------------------------------------------------- the people of the story
const SKIN_ST={};
[['jin','灯台守ジン',{skin:[226,190,160],hair:[236,236,240],eye:[60,60,70],shirt:[40,54,100],shirt2:[214,176,64],pants:[58,58,70],shoe:[66,44,30],style:'coat'}],
 ['yura','森の長ユラ',{skin:[230,196,160],hair:[66,118,62],eye:[60,160,90],shirt:[70,130,70],shirt2:[190,226,160],pants:[96,74,52],shoe:[74,52,32],style:'sailor',long:true}],
 ['garo','山小屋のガロ',{skin:[214,170,130],hair:[84,52,32],eye:[50,40,30],shirt:[160,58,44],shirt2:[234,214,184],pants:[62,72,94],shoe:[64,42,30],style:'worker',hat:[128,86,52]}],
 ['mina','ミナ',{skin:[246,214,190],hair:[206,124,64],eye:[70,120,200],shirt:[236,236,246],shirt2:[224,84,104],pants:[84,64,94],shoe:[168,64,74],style:'coat',long:true}],
 ['ren','旅人レン',{skin:[236,200,170],hair:[42,62,96],eye:[80,206,206],shirt:[40,124,134],shirt2:[232,222,192],pants:[52,52,64],shoe:[94,64,42],style:'hoodie'}],
 ['watch','影の見張り',{skin:[40,40,54],hair:[20,20,28],eye:[255,84,84],shirt:[32,30,42],shirt2:[70,24,36],pants:[26,26,34],shoe:[20,20,26],style:'walker'}],
 ['guard','遺跡の番人',{skin:[122,132,112],hair:[72,112,62],eye:[120,255,200],shirt:[112,122,102],shirt2:[84,164,124],pants:[100,110,90],shoe:[82,92,72],style:'robot'}],
].forEach(([k,name,o])=>{SKIN_ST[k]=SKINS.push(Object.assign({name},o))-1;});
// people stand where they are put (the story moves them); they cannot be hurt, and right-click talks to them
MODHOOK.mobs.push(()=>{
  for(const k of['jin','yura','garo','mina','ren'])mdef('st_'+k,SKINS[SKIN_ST[k]].name,{hp:999,hw:0.3,hh:1.85,model:'biped',skin:SKIN_ST[k],move:'none',kind:'passive',spd:0,egg:false,drops:[]});
  mdef('st_watch','影の見張り',{hp:999,hw:0.3,hh:1.95,model:'biped',skin:SKIN_ST.watch,bp:{sc:1.08},move:'none',kind:'passive',spd:0,egg:false,drops:[]});
  mdef('st_guard','遺跡の番人',{hp:56,hw:0.7,hh:2.6,model:'biped',skin:SKIN_ST.guard,bp:{sc:1.4,bw:12,bd:7,lw:5,legL:11,armL:16,golem:1},kind:'hostile',dmg:2.5,spd:0.8,sight:30,egg:false,drops:[],voice:'clank',knock:1.6});
  mdef('st_night','夜喰い',{hp:110,hw:0.9,hh:4.2,spd:0.9,kind:'hostile',dmg:4,move:'walk',sight:60,model:'wp_eater',egg:false,drops:[],voice:'growl'});
});
function stNpc(type,x,y,z,yaw,o){const m=addMob(type,x,y,z,{persist:true});if(!m)return null;m.persist=true;m.invul=true;m.yaw=yaw||0;m.stNpc=Object.assign({type,home:[x,y,z]},o||{});ST.npcs.push(m);return m;}
function stNpcBy(type){return ST.npcs.find(m=>m.type===type&&mobs.includes(m));}
function stFace(m,tx,tz,dt){const d=Math.atan2(tx-m.pos[0],-(tz-m.pos[2]));let a=d-m.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));m.yaw+=a*Math.min(1,(dt||0.016)*6);}
// walking a person somewhere by hand: along the ground, a step at a time
function stGround(x,y,z){const ix=Math.floor(x),iz=Math.floor(z);for(let yy=Math.floor(y)+2;yy>=Math.floor(y)-4;yy--)if(SOLID[world.getBlock(ix,yy-1,iz)]&&!SOLID[world.getBlock(ix,yy,iz)]&&!SOLID[world.getBlock(ix,yy+1,iz)])return yy;return null;}
function stWalk(m,tx,tz,spd,dt,stop){const dx=tx-m.pos[0],dz=tz-m.pos[2],D=Math.hypot(dx,dz);let moving=false;
  if(D>(stop||0.3)){const s=Math.min(D,spd*dt),nx=m.pos[0]+dx/D*s,nz=m.pos[2]+dz/D*s,gy=stGround(nx,m.pos[1],nz);
    if(gy!==null&&Math.abs(gy-m.pos[1])<=1.2){m.pos[0]=nx;m.pos[2]=nz;m.pos[1]+=(gy-m.pos[1])*Math.min(1,dt*12);moving=true;}
    else if(gy===null||gy-m.pos[1]>1.2){m.pos[0]+=dx/D*s;m.pos[2]+=dz/D*s;const g2=stGround(m.pos[0],m.pos[1]+3,m.pos[2]);if(g2!==null)m.pos[1]=g2;moving=true;}
    stFace(m,tx,tz,dt);}
  m.walkAmp=lerp(m.walkAmp||0,moving?1:0,Math.min(1,dt*8));m.walk=(m.walk||0)+(moving?spd*dt*1.6:0);return D;}
{const _im=interactMob;interactMob=function(m){if(ST.on&&m&&m.stNpc){stTalkTo(m);return true;}return _im.apply(this,arguments);};}

// ---------------------------------------------------------------- the world of a chapter
World.prototype.story=null;
{const _nw=newWorld;newWorld=function(seed){const t=STX.next;STX.next=null;World.prototype.story=t;
  try{return _nw.apply(this,arguments);}finally{World.prototype.story=null;if(world)world.story=t;}};}
{const _gen=World.prototype.generate;World.prototype.generate=function(c){const C=stChOf(this.story);if(!C||!C.gen||this.dim!==0)return _gen.apply(this,arguments);
  const BL=c.blocks;BL.fill(0);C.gen(this,c);if(ST.idx)pkPutIdx(c,ST.idx);c.spawns=[];
  const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)BL[i]=id;this.finalize(c);};}
// the biome of the whole chapter (grass colour, and whether the sky drops rain or snow)
{const _bio=World.prototype.biomeAt;World.prototype.biomeAt=function(x,z){if(this.story&&this.dim===0){const C=stChOf(this.story);if(C&&C.biome)return BI[C.biome];}return _bio.apply(this,arguments);};}
// fog of the chapter (blizzard, the dark city, the night sea)
{const _wf=wpFog;wpFog=function(s,e,col,special,under){if(world&&world.story&&!special&&!under){const C=stChOf(world.story);if(C&&C.fog){const r=C.fog(s,e,col.slice());return[r[0],r[1],r[2],r[3]===undefined?1:r[3]];}}return _wf.apply(this,arguments);};}
// helpers for chapter land: a column of ground, and the blocks of the buildings sorted by chunk
function stCol(c,x,z,h,top,fill,sea){const BL=c.blocks;h=Math.max(1,Math.min(H-2,h|0));for(let y=1;y<=h;y++)BL[bidx(x,y,z)]=y===h?top:y>h-4?fill:B.STONE;BL[bidx(x,0,z)]=B.BEDROCK;
  if(sea)for(let y=h+1;y<=sea;y++)BL[bidx(x,y,z)]=B.WATER;}
function stBox(P,x0,y0,z0,x1,y1,z1,id){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)P(x,y,z,id);}
function stShell(P,x0,y0,z0,x1,y1,z1,wall,floor,roof){for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){P(x,y0,z,floor);if(roof)P(x,y1,z,roof);
  for(let y=y0+1;y<(roof?y1:y1+1);y++)P(x,y,z,(x===x0||x===x1||z===z0||z===z1)?wall:0);}}

// ---------------------------------------------------------------- what you carry
function stInvSnap(){return inv.map(s=>s?[s.id,s.n,s.d||0]:null);}
function stInvLoad(a){for(let i=0;i<inv.length;i++){const v=a&&a[i];inv[i]=v&&validItem(v[0])?{id:v[0],n:Math.max(1,v[1]|0),d:v[2]|0}:null;}if(typeof invChanged==='function')invChanged();}
function stCount(ids){ids=[].concat(ids);let n=0;for(const s of inv)if(s&&ids.includes(s.id))n+=s.n;return n;}
function stGive(id,n){const left=addItem(id,n|0||1,0);if(left>0)spawnItem(player.pos[0],player.pos[1]+1,player.pos[2],id,left);if(typeof invChanged==='function')invChanged();toast(itemName(id)+' を手に入れた');}
function stTake(id,n){takeFromInv(id,n);if(typeof invChanged==='function')invChanged();}

// ---------------------------------------------------------------- going in and coming out
function stEnter(ch,cont,sid){sid=sid||ST.sid;const C=stStoryOf(sid).chs[ch-1];if(!C)return;
  if(typeof ATH!=='undefined'&&ATH.on)athCleanup();if(typeof PK!=='undefined'&&PK.on)pkCleanup(true);if(ST.on)stCleanup(true);
  try{if(world&&curWorldId&&state!=='title'&&!(world.arena||world.parkour||world.pk||world.story))saveGame();}catch(e){}
  try{if(typeof MP!=='undefined'&&MP.active&&typeof mpLeave==='function')mpLeave(true);}catch(e){}
  const P=stLoad(sid);let stage=0,invA=null,flags={};if(cont&&P.ch===ch){stage=Math.max(0,Math.min(C.stages.length-1,P.stage|0));invA=P.inv;flags=P.flags||{};}
  ST.on=true;ST.sid=sid;ST.ch=ch;ST.C=C;ST.stage=stage;ST.S={flags,t:0};ST.npcs=[];ST.boss=null;ST.talk=null;ST.shown=false;
  ST.rules=Object.assign({},gameRules);Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:true,keepInventory:true,mobGriefing:false});
  curWorldId=null;STX.next=sid+':'+ch;newWorld(C.seed|0);mode='survival';
  ST.idx=C.build?pkIndex(C.build()):null;   // (after the new world: the buildings follow its land)
  Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:true,keepInventory:true,mobGriefing:false});   // (a new world resets the rules)
  if(typeof weather!=='undefined'){weather.kind='clear';weather.rain=0;weather.thunder=0;}
  resetPlayer();if(invA)stInvLoad(invA);else for(let i=0;i<inv.length;i++)inv[i]=null;if(stage===0&&C.kit)C.kit();if(typeof invChanged==='function')invChanged();
  if(C.setup)C.setup(ST.S);const sg=C.stages[stage];if(sg.start)sg.start(ST.S);
  const pos=(sg.cp||C.cp)(ST.S);player.pos=pos.slice();player.vel=[0,0,0];player.yaw=sg.yaw!==undefined?sg.yaw:(C.yaw||0);player.pitch=0;spawnPoint=pos.slice();dayTime=C.time;
  stPut(o=>{o.ch=ch;o.stage=stage;o.inv=stInvSnap();o.flags=ST.S.flags;o.reach=Math.max(o.reach|0,ch);});
  document.body.classList.add('st-on');stUI();beginLoading('第'+ch+'章　'+C.name);}
function stCleanup(keep){if(!ST.on)return;const C=ST.C;try{if(C&&C.stop)C.stop(ST.S);}catch(e){console.warn(e);}
  try{if(world&&world.story)stPut(o=>{if(o.ch===ST.ch&&o.stage===ST.stage)o.inv=stInvSnap();});}catch(e){}
  ST.on=false;ST.C=null;ST.talk=null;ST.npcs=[];ST.boss=null;ST.idx=null;
  if(ST.rules){Object.assign(gameRules,ST.rules);ST.rules=null;}
  document.body.classList.remove('st-on');if(ST.hud){ST.hud.root.style.display='none';ST.hud.talk.style.display='none';}
  if(state==='overlay'&&(OVL.id==='st-talk'||OVL.id==='st-diary'||OVL.id==='st-end')){state='title';OVL.id=null;}
  if(!keep&&world&&world.story){try{const w=typeof worldsList==='function'&&worldsList().find(v=>!v.friend);newWorld(w?w.seed|0:seedFromString(''));titleCam.x=spawnPoint[0];titleCam.z=spawnPoint[2];titleCam.y=Math.max(spawnPoint[1]+18,SEA+30);}catch(e){console.warn(e);}}
  resetPlayer();mode='survival';}
function stStop(){if(!ST.on)return;if(state==='title'||state==='loading'){stCleanup();showScreen('title');return;}quitToTitle();}
{const _qt=quitToTitle;quitToTitle=function(){const was=ST.on;const r=_qt.apply(this,arguments);if(was)stCleanup();return r;};}
{const _sg=saveGame;saveGame=function(){if(world&&world.story){stPut(o=>{if(o.ch===ST.ch&&o.stage===ST.stage)o.inv=stInvSnap();});return;}return _sg.apply(this,arguments);};}
{const _ec=execCommand;execCommand=function(){if(ST.on){toast('物語の中ではコマンドを使えません');return;}return _ec.apply(this,arguments);};}
function stPlay(ch,cont,sid){if(!stOn()){toast('ストーリーMODをオンにすると遊べます');return;}
  const go=()=>{try{stEnter(ch,cont,sid);}catch(e){console.error(e);toast('はじめられませんでした');}};
  if(state!=='title'&&typeof quitToTitle==='function'){quitToTitle();setTimeout(go,60);}else go();}
// blocks used in the story: pedestals and altars (right-click), levers and buttons
{const _u5=useBlock5;useBlock5=function(x,y,z,id){if(ST.on&&ST.C&&ST.C.use){try{if(ST.C.use(ST.S,x,y,z,id))return true;}catch(e){console.warn(e);}}return _u5.apply(this,arguments);};}
{const _us=useSwitch;useSwitch=function(x,y,z,id){const r=_us.apply(this,arguments);if(ST.on&&ST.C&&ST.C.sw){try{ST.C.sw(ST.S,x,y,z,world.getBlock(x,y,z));}catch(e){console.warn(e);}}return r;};}

// ---------------------------------------------------------------- the steps of a chapter
function stStage(){return ST.C&&ST.C.stages[ST.stage];}
function stAdvance(){const C=ST.C,S=ST.S,sg=C.stages[ST.stage];if(!sg)return;
  if(sg.diary)stDiary(sg.diary);if(sg.done)sg.done(S);
  ST.stage++;if(ST.stage>=C.stages.length){stChapterClear();return;}
  const nx=C.stages[ST.stage];if(nx.start)nx.start(S);if(nx.cp){const p=nx.cp(S);spawnPoint=p.slice();}
  stPut(o=>{o.ch=ST.ch;o.stage=ST.stage;o.inv=stInvSnap();o.flags=S.flags;});
  stObjFlash();try{sfx.pop&&sfx.pop(player.pos.slice());}catch(e){}}
function stDiary(t){stPut(o=>{const d=o.diary=o.diary||{};const a=d[ST.ch]=d[ST.ch]||[];if(!a.includes(t))a.push(t);});}
function stChapterClear(){const ch=ST.ch,C=ST.C;ST.stage=C.stages.length;
  stPut(o=>{o.cleared=o.cleared||[];o.cleared[ch-1]=1;o.reach=Math.max(o.reach|0,Math.min(5,ch+1));if(ch<5){o.ch=ch+1;o.stage=0;o.inv=stInvSnap();o.flags={};}else{o.done=1;}});
  stTelop('第'+ch+'章　完',C.name);try{sfx.pop&&sfx.pop(player.pos.slice());}catch(e){}
  setTimeout(()=>{if(!ST.on||ST.ch!==ch)return;if(ch<5&&stStoryOf().chs[ch])stCard('第'+ch+'章　'+C.name+'　クリア',C.after||'',[['第'+(ch+1)+'章へ進む',()=>stEnter(ch+1,true)],['物語の記録を見る',()=>stDiaryOpen(ST.sid)],['タイトルへ',()=>stStop()]]);
    else stEnding();},2600);}

// ---------------------------------------------------------------- the screen: chapter title, what to do, talking, the boss, the diary
function stFlash(t){if(typeof message==='function')message(String(t).replace(/\[\[[^\]]*\]\]/g,''),1600);}
{const _af=athFlash;athFlash=function(t){if(ST.on&&!PK.on){stFlash(t);return;}return _af.apply(this,arguments);};}
function stUI(){if(ST.hud){if(ST.on)ST.hud.root.style.display='block';return;}
  const st=document.createElement('style');st.textContent=`
#st-root{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:inherit}
#st-obj{position:absolute;left:12px;top:150px;max-width:min(330px,46vw);color:#fff;font-size:13px;line-height:1.5;text-shadow:0 1px 3px rgba(0,0,0,.75);background:rgba(10,14,30,.42);border-left:3px solid #ffd65a;padding:6px 10px;border-radius:0 8px 8px 0}
#st-obj .ch{font-size:11px;color:#ffe3a6;letter-spacing:.1em}#st-obj .go{font-size:14px;font-weight:bold}#st-obj .wp{font-size:12px;color:#bfe6ff}
#st-obj.flash{animation:stFl 1.2s ease-out}@keyframes stFl{0%{background:rgba(255,214,90,.65)}100%{background:rgba(10,14,30,.42)}}
#st-telop{position:absolute;left:50%;top:22%;transform:translateX(-50%);color:#fff;text-align:center;opacity:0;white-space:nowrap;text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 24px rgba(0,0,0,.6)}
#st-telop b{display:block;font-size:clamp(18px,3vw,26px);letter-spacing:.4em;color:#ffe3a6;font-weight:700}
#st-telop span{display:block;font-size:clamp(34px,6.5vw,62px);font-weight:900;letter-spacing:.12em}
#st-telop.go{animation:stTel 4.2s ease forwards}@keyframes stTel{0%{opacity:0;transform:translate(-50%,10px)}15%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
#st-boss{position:absolute;left:50%;top:34px;transform:translateX(-50%);width:min(460px,64vw);display:none;color:#fff;text-align:center;font-size:14px;text-shadow:0 1px 3px #000}
#st-boss .bar{height:10px;margin-top:3px;border:1px solid rgba(255,255,255,.6);background:rgba(0,0,0,.45);border-radius:5px;overflow:hidden}#st-boss .bar i{display:block;height:100%;background:linear-gradient(#ff7a6a,#c8302a)}
#st-talk{position:fixed;left:50%;bottom:12%;transform:translateX(-50%);width:min(720px,92vw);z-index:40;display:none;flex-direction:column;pointer-events:auto;cursor:pointer;
  background:rgba(12,16,30,.9);border:2px solid #d6b24a;border-radius:12px;padding:12px 18px 10px;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#st-talk .nm{display:inline-block;font-size:13px;color:#1b1406;background:#ffd65a;border-radius:4px;padding:1px 10px;margin-bottom:6px;align-self:flex-start;font-weight:bold}
#st-talk .tx{font-size:17px;line-height:1.7;min-height:3.4em;white-space:pre-wrap}#st-talk .nx{align-self:flex-end;font-size:11px;color:#bbb}
#st-card,#st-diary{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}
#st-card>div,#st-diary>div{pointer-events:auto;background:rgba(14,18,34,.94);border:2px solid #d6b24a;border-radius:12px;padding:18px 24px;color:#fff;max-width:min(640px,92vw);max-height:84vh;overflow:auto;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#st-card h2,#st-diary h2{margin:4px 0 8px}#st-card p{line-height:1.8;white-space:pre-wrap;text-align:left}#st-card button,#st-diary button{margin:4px}
#st-diary .dch{text-align:left;margin:10px 0 4px;color:#ffe3a6}#st-diary li{text-align:left;line-height:1.6;font-size:14px}
body.st-on #hint{display:none}body.st-on #wp-season{display:none!important}`;
  document.head.appendChild(st);
  const root=document.createElement('div');root.id='st-root';root.innerHTML='<div id="st-obj"></div><div id="st-telop"></div><div id="st-boss"><div class="nm"></div><div class="bar"><i></i></div></div>';
  document.body.appendChild(root);
  const talk=document.createElement('div');talk.id='st-talk';talk.innerHTML='<span class="nm"></span><div class="tx"></div><div class="nx">クリック／スペースで次へ　Escで飛ばす</div>';document.body.appendChild(talk);
  const card=document.createElement('div');card.id='st-card';card.innerHTML='<div></div>';document.body.appendChild(card);
  const dia=document.createElement('div');dia.id='st-diary';dia.innerHTML='<div></div>';document.body.appendChild(dia);
  root.style.display=ST.on?'block':'none';
  ST.hud={root,obj:root.querySelector('#st-obj'),telop:root.querySelector('#st-telop'),boss:root.querySelector('#st-boss'),talk,card,dia};
  talk.addEventListener('click',()=>stTalkNext());
  window.addEventListener('keydown',e=>{if(!ST.talk||state!=='overlay'||OVL.id!=='st-talk')return;if(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'){e.preventDefault();e.stopPropagation();stTalkNext();}},true);
  const pan=document.querySelector('#pause .panel');if(pan){const a=document.createElement('button');a.id='btn-st-diary';a.textContent='物語の記録';a.onclick=()=>{resumeGame&&resumeGame();setTimeout(()=>stDiaryOpen(ST.sid),80);};
    const b=document.createElement('button');b.id='btn-st-quit';b.textContent='物語を中断してタイトルへ';b.onclick=()=>stStop();const q=document.getElementById('btn-quit');pan.insertBefore(a,q);pan.insertBefore(b,q);}}
function stTelop(a,b){const u=ST.hud;if(!u)return;const e=u.telop;e.classList.remove('go');void e.offsetWidth;e.innerHTML=`<b>${icoHTML(a)}</b><span>${icoHTML(b)}</span>`;e.classList.add('go');}
function stObjFlash(){const e=ST.hud&&ST.hud.obj;if(!e)return;e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');}
// a conversation: lines of [who, what]; the game waits while it is on
function stSay(lines,done){if(!lines||!lines.length){done&&done();return;}stUI();ST.talk={lines,i:0,done,shown:0};
  if(state==='play'){openOverlay('st-talk',()=>{const T=ST.talk;ST.talk=null;ST.hud.talk.style.display='none';if(T&&T.done)T.done();});}
  else{ST.hud.talk.style.display='flex';}
  stTalkShow();}
function stTalkShow(){const T=ST.talk,u=ST.hud;if(!T||!u)return;const[who,txt]=T.lines[T.i];u.talk.querySelector('.nm').textContent=who||'';u.talk.querySelector('.nm').style.display=who?'':'none';
  const tx=u.talk.querySelector('.tx');tx.innerHTML='';T.full=false;let k=0;clearInterval(T.iv);const s=String(txt);
  T.iv=setInterval(()=>{k+=2;tx.innerHTML=icoHTML(s.slice(0,k));if(k>=s.length){clearInterval(T.iv);T.full=true;}},28);T.txt=s;}
function stTalkNext(){const T=ST.talk,u=ST.hud;if(!T)return;if(!T.full){clearInterval(T.iv);u.talk.querySelector('.tx').innerHTML=icoHTML(T.txt);T.full=true;return;}
  T.i++;if(T.i<T.lines.length){try{sfx.click&&sfx.click();}catch(e){}stTalkShow();return;}
  clearInterval(T.iv);if(state==='overlay'&&OVL.id==='st-talk')closeOverlay();else{ST.talk=null;u.talk.style.display='none';T.done&&T.done();}}
function stTalkTo(m){const C=ST.C;if(!C||!C.talk)return;const f=C.talk[m.type];if(!f)return;const r=f(ST.S,m);if(!r)return;
  const lines=Array.isArray(r)?r:r.lines,done=Array.isArray(r)?null:r.done;stSay(lines,done);}
// a card in the middle: chapter cleared, the ending ...
function stCard(title,text,btns){stUI();const u=ST.hud,box=u.card.firstChild;box.innerHTML=`<h2>${icoHTML(title)}</h2>${text?`<p>${icoHTML(text)}</p>`:''}<div>${btns.map((b,i)=>`<button data-i="${i}">${icoHTML(b[0])}</button>`).join('')}</div>`;
  box.querySelectorAll('button').forEach(el=>el.onclick=()=>{const b=btns[+el.dataset.i];if(state==='overlay'&&OVL.id==='st-card'){closeOverlay();}u.card.style.display='none';b[1]();});
  if(state==='play')openOverlay('st-card',null);else u.card.style.display='flex';}
function stDiaryOpen(sid){sid=sid||ST.sid;const T=stStoryOf(sid);stUI();const P=stLoad(sid),u=ST.hud,box=u.dia.firstChild;let h='<h2>'+ico('scroll')+' 物語の記録</h2><div style="color:#bbb;font-size:13px">『'+T.title+'』</div>';
  for(let ch=1;ch<=5;ch++){const C=T.chs[ch-1];if(!C)continue;const a=(P.diary||{})[ch]||[],got=ch<=(P.reach|0||1);
    h+=`<div class="dch">${ico(P.cleared&&P.cleared[ch-1]?'starF':'star')} 第${ch}章　${got?C.name:'？？？'}</div>`;
    if(got)h+='<ul style="margin:0;padding-left:20px">'+(a.length?a.map(t=>`<li>${icoHTML(t)}</li>`).join(''):'<li style="color:#999">まだ何も書かれていない</li>')+'</ul>';}
  h+='<div style="margin-top:12px"><button id="st-dia-close">閉じる</button></div>';box.innerHTML=h;
  box.querySelector('#st-dia-close').onclick=()=>{if(state==='overlay'&&OVL.id==='st-diary')closeOverlay();else u.dia.style.display='none';};
  if(state==='play')openOverlay('st-diary',null);else u.dia.style.display='flex';}
function stBossBar(m){const u=ST.hud;if(!u)return;if(!m||m.deathT>0||!mobs.includes(m)){u.boss.style.display='none';return;}u.boss.style.display='block';u.boss.querySelector('.nm').textContent=m.def.name;
  u.boss.querySelector('i').style.width=Math.max(0,m.hp/m.def.hp*100).toFixed(1)+'%';}
// where the next thing is: an arrow turned the way you have to look, and how far
function stArrow(t){if(!t)return'';const p=player,dx=t[0]-p.pos[0],dz=t[2]-p.pos[2],D=Math.hypot(dx,dz);const ang=Math.atan2(dx,-dz)-p.yaw;
  const k=((Math.round(ang/(Math.PI/4))%8)+8)%8;return`<div class="wp">${ico('dir'+k)} ${D<4?'すぐそこ':Math.round(D)+' m'}${Math.abs(t[1]-p.pos[1])>4?(t[1]>p.pos[1]?'（上）':'（下）'):''}</div>`;}

// ---------------------------------------------------------------- every frame
XMOD_TICK.push(dt=>{const u=ST.hud;
  if(!ST.on){if(u&&!ST.hid){ST.hid=true;for(const id of['btn-st-diary','btn-st-quit']){const b=document.getElementById(id);if(b)b.style.display='none';}}return;}
  ST.hid=false;if(u){u.root.style.display=state!=='title'&&state!=='loading'?'block':'none';for(const id of['btn-st-diary','btn-st-quit']){const b=document.getElementById(id);if(b)b.style.display='';}
    const bm=document.getElementById('btn-open-mp');if(bm)bm.style.display='';}
  if(state!=='play'||!world||!world.story)return;const C=ST.C,S=ST.S;if(!C)return;
  if(!ST.shown){ST.shown=true;stTelop(stStoryOf().title+'　第'+ST.ch+'章',C.name);const sg=C.stages[ST.stage];if(ST.stage===0&&C.intro)setTimeout(()=>{if(ST.on&&state==='play')stSay(C.intro);},2600);}
  S.t+=dt;
  // people turn to look at you when you come near
  for(const m of ST.npcs){if(!mobs.includes(m)||m.stNpc.walking)continue;const d=Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2]);if(d<7)stFace(m,player.pos[0],player.pos[2],dt);m.walkAmp=lerp(m.walkAmp||0,0,Math.min(1,dt*8));}
  if(C.tick)C.tick(S,dt);
  const sg=C.stages[ST.stage];if(sg&&!ST.talk&&sg.check&&sg.check(S,dt))stAdvance();
  stBossBar(ST.boss);
  if(u&&sg){const tgt=sg.at?sg.at(S):null;u.obj.innerHTML=`<div class="ch">第${ST.ch}章　${C.name}</div><div class="go">${icoHTML(sg.t)}</div>${stArrow(tgt)}`;}
});
function stNear(t,r){return t&&Math.hypot(player.pos[0]-t[0],player.pos[2]-t[2])<r&&Math.abs(player.pos[1]-t[1])<6;}
function stGuard(){if(ST.on&&!stOn())stStop();}

// ---------------------------------------------------------------- the ending
function stEnding(){const T=stStoryOf();stPut(o=>{o.done=1;});
  stCard('[[starF|#ffe066]] エンディング',T.ending||'おしまい',[['物語の記録を見る',()=>stDiaryOpen(T.id)],['タイトルへ',()=>stStop()]]);}

// ---------------------------------------------------------------- the Mod screen section
function stBuildUI(){const ms=document.querySelector('#modscreen .modpanel');if(!ms||document.getElementById('st-sec'))return;
  const anchor=document.getElementById('pk-sec')||document.getElementById('wp-sec');const sec=document.createElement('div');sec.id='st-sec';
  const seg=(id,t)=>`<button id="${id}" class="small">${t}</button>`;
  sec.innerHTML=`<h3 style="margin:14px 0 4px;font-weight:normal;font-size:17px;border-top:1px solid rgba(255,255,255,0.18);padding-top:10px"><span class="modtag">MOD</span> ストーリーMOD</h3>
    <p class="note" style="text-align:left;margin-top:2px">長い物語を5つの章で遊ぶMODです。物語は3つあり、章ごとに別々に作られた世界で、人と話し、目標をこなし、謎を解き、ボスと戦います。章はあとから選んでやり直せます。</p>
    <div class="setrow2"><span>ストーリーMOD</span><div class="seg">${seg('st-on','オン')}${seg('st-off','オフ')}</div></div><div id="st-list"></div>`;
  if(anchor)anchor.parentNode.insertBefore(sec,anchor.nextSibling);else ms.appendChild(sec);
  const S=stS(),save=()=>{saveSettings();stSyncUI();stGuard();};$('st-on').onclick=()=>{S.on=true;save();};$('st-off').onclick=()=>{S.on=false;save();};stSyncUI();}
function stSyncUI(){if(!document.getElementById('st-sec'))return;const S=stS(),on=stOn();
  $('st-on').classList.toggle('on',S.on);$('st-off').classList.toggle('on',!S.on);const L=$('st-list');L.style.opacity=S.on?'1':'0.45';let h='';
  for(const sid of ST_ORDER){const T=STORIES[sid],P=stLoad(sid),reach=stReached(sid),cur=Math.max(1,Math.min(5,P.ch|0||1)),col=T.col||'#ffd65a';
    h+=`<div class="st-card" data-s="${sid}" style="border:1px solid rgba(255,255,255,.16);border-left:4px solid ${col};border-radius:8px;padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.22)">
    <div style="display:flex;align-items:center;gap:8px;font-size:16px">${ico(T.icon||'star',col)}<b style="font-weight:normal">${T.title}</b><small style="color:#9ab;font-size:11px">${T.genre||''}</small><small style="margin-left:auto;color:#ffe3a6;font-size:11.5px">${P.done?'物語クリア！':'いま：第'+cur+'章'}</small></div>
    <small style="display:block;color:#9ab;font-size:11.5px;line-height:1.5;margin:4px 0 2px">${icoHTML(T.desc)}</small>
    <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><button class="small st-go" data-s="${sid}" data-a="cont" style="flex:1">${ico('play')} ${P.stage>0||cur>1?'つづき（第'+cur+'章）':'はじめる'}</button><button class="small st-go" data-s="${sid}" data-a="new" style="flex:1">${ico('back')} 最初から</button><button class="small st-go" data-s="${sid}" data-a="diary" style="flex:1">${ico('scroll')} 物語の記録</button></div>
    <div style="margin-top:8px;display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;align-items:center;font-size:13px">`;
    for(let ch=1;ch<=5;ch++){const C=T.chs[ch-1];if(!C)continue;const got=ch<=reach,done=P.cleared&&P.cleared[ch-1];
      h+=`<span>${ico(done?'starF':'star',done?col:'#889')}</span><span>第${ch}章　${got?C.name:'？？？'}<small style="color:#9ab;margin-left:6px">${done?'クリア':got?(ch===cur?'プレイ中':''):'まだ'}</small></span><button class="small st-ch" data-s="${sid}" data-ch="${ch}" ${got&&on?'':'disabled'} style="opacity:${got&&on?1:0.45}">${ico('play')}</button>`;}
    h+='</div></div>';}
  L.innerHTML=h;
  L.querySelectorAll('.st-go').forEach(b=>{const a=b.dataset.a,sid=b.dataset.s;b.disabled=!on&&a!=='diary';b.style.opacity=b.disabled?'0.5':'1';
    b.onclick=()=>{if(a==='diary'){stDiaryOpen(sid);return;}if(a==='new'){stPut(o=>{o.ch=1;o.stage=0;o.inv=null;o.flags={};},sid);stPlay(1,false,sid);return;}const Q=stLoad(sid);stPlay(Math.max(1,Math.min(5,Q.ch|0||1)),true,sid);};});
  L.querySelectorAll('.st-ch').forEach(b=>b.onclick=()=>{const ch=+b.dataset.ch,sid=b.dataset.s,Q=stLoad(sid);stPlay(ch,Q.ch===ch,sid);});}
{const _om=openModScreen;openModScreen=function(){const r=_om.apply(this,arguments);try{stBuildUI();stSyncUI();}catch(e){console.error(e);}return r;};}
setTimeout(()=>{try{stBuildUI();}catch(e){console.error(e);}for(const id of['m-off','mod-lock']){const b=document.getElementById(id);if(b)b.addEventListener('click',()=>setTimeout(stGuard,0));}},0);

// ---------------------------------------------------------------- the first story
stStory({id:'isle',title:'星をなくした島',genre:'ファンタジー',key:'aro_story',icon:'star',col:'#ffd65a',
  desc:'嵐の夜、空からいちばん明るい星が消えた。その夜に浜辺へ流れ着いたきみは、灯台守のジンと出会う。くだけて島じゅうに散った「星のかけら」を集め、星を空へ返す旅がはじまる。',
  ending:'夜空に、ひときわ明るい星がもどった。\n灯台の光が海を照らし、森の民は歌い、雪の峠には春の風が吹いた。\n地下都市の影はほどけ、レンの妹も目を覚ました。\n\n星をなくした島は、もう迷わない。\n\nそして、浜辺に流れ着いたあの日のきみも――\nこの島の、だれかの道しるべになった。\n\n『星をなくした島』　おしまい'});

// ================================================================ アスレMOD（統合版） — six kinds of parkour in one pack
// One section in the Mod screen, laid out like the Real Mod: a switch for the whole pack, then a card for each mode
// with its own settings, its records and its play button. Every mode has a map of its own (made fresh each time,
// never saved as a world), its own look and its own rules; all of them share the HUD, the pause buttons and the
// rules of parkour (no building, no flying, no commands, no damage).
const PK={list:[],by:{},on:false,id:null,M:null,hud:null,rules:null,st:{},t:0};
const PKX={next:null};
function pkDef(o){o.opts=o.opts||[];PK.list.push(o);PK.by[o.id]=o;return o;}
function pkS(){let s=settings.pk;if(!s||typeof s!=='object')s=settings.pk={on:true,m:{}};if(!s.m||typeof s.m!=='object')s.m={};return s;}
// the pack works only while the Mod screen is unlocked and the pack is switched on
function pkOn(){const M=settings.mod;return!!(M&&M.unlocked&&pkS().on);}
function pkOpt(id,k){const T=PK.by[id],m=pkS().m[id],o=T&&T.opts.find(o=>o.k===k);return m&&m[k]!==undefined?m[k]:o?o.def:undefined;}
// records (best times, ghosts, wins, the floor you reached) live in their own place, apart from the settings
function pkRec(){try{const o=JSON.parse(localStorage.getItem('aro_pk')||'{}');return o&&typeof o==='object'?o:{};}catch(e){return{};}}
function pkRecPut(fn){const o=pkRec();try{fn(o);localStorage.setItem('aro_pk',JSON.stringify(o));}catch(e){console.warn(e);}}
function pkFmt(t){if(t===null||t===undefined||!(t>=0))return'--:--.-';const m=Math.floor(t/60),s=t-m*60;return m+':'+s.toFixed(1).padStart(4,'0');}
// the 150-level course of before now belongs to this pack
function athModOn(){return pkOn();}

// ---------------------------------------------------------------- two more looks for people: your own ghost and the rival
const SKIN_GHOST=SKINS.push({name:'ゴースト',skin:[206,232,255],hair:[156,206,255],eye:[40,110,255],shirt:[140,196,255],shirt2:[230,244,255],pants:[110,160,232],shoe:[206,232,255],style:'tee'})-1;
const SKIN_RIVAL=SKINS.push({name:'ライバル',skin:[232,190,150],hair:[44,34,34],eye:[255,200,40],shirt:[220,46,46],shirt2:[255,255,255],pants:[40,40,52],shoe:[250,250,250],style:'hoodie'})-1;

// ---------------------------------------------------------------- the map of a mode
World.prototype.pk=null;
{const _nw=newWorld;newWorld=function(seed){const t=PKX.next;PKX.next=null;World.prototype.pk=t;
  try{return _nw.apply(this,arguments);}finally{World.prototype.pk=null;if(world)world.pk=t;}};}
{const _gen=World.prototype.generate;World.prototype.generate=function(c){const M=this.pk&&PK.by[this.pk];if(!M||!M.gen||this.dim!==0)return _gen.apply(this,arguments);
  const BL=c.blocks;BL.fill(0);M.gen(this,c);c.spawns=[];
  const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)BL[i]=id;this.finalize(c);};}
// blocks of a course sorted by chunk, so each chunk only looks at its own
function pkIndex(blocks,idx){idx=idx||new Map();for(let i=0;i<blocks.length;i+=4){const k=ckey(blocks[i]>>4,blocks[i+2]>>4);let a=idx.get(k);if(!a)idx.set(k,a=[]);a.push(blocks[i],blocks[i+1],blocks[i+2],blocks[i+3]);}return idx;}
function pkPutIdx(c,idx){const a=idx&&idx.get(ckey(c.cx,c.cz));if(!a)return;const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
  for(let i=0;i<a.length;i+=4){const y=a[i+1];if(y>=0&&y<H)BL[bidx(a[i]-bx,y,a[i+2]-bz)]=a[i+3];}}
function pkSet(c,wx,y,wz,id){const x=wx-c.cx*16,z=wz-c.cz*16;if(x<0||x>15||z<0||z>15||y<0||y>=H)return;c.blocks[bidx(x,y,z)]=id;}

// ---------------------------------------------------------------- going in and coming out
function pkEnter(id,seed){const M=PK.by[id];if(!M)return false;
  if(typeof ATH!=='undefined'&&ATH.on)athCleanup();
  if(typeof ST!=='undefined'&&ST.on&&typeof stCleanup==='function')stCleanup(true);
  if(PK.on)pkCleanup(true);
  try{if(world&&curWorldId&&state!=='title'&&!(world.arena||world.parkour||world.pk||world.story))saveGame();}catch(e){}
  try{if(typeof MP!=='undefined'&&MP.active&&typeof mpLeave==='function')mpLeave(true);}catch(e){}
  PK.on=true;PK.id=id;PK.M=M;PK.st={};PK.t=0;PKG.figs.length=0;
  PK.rules=Object.assign({},gameRules);Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:false,keepInventory:true,mobGriefing:false});
  curWorldId=null;PKX.next=id;newWorld(seed|0);world.parkour=true;mode='creative';
  Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:false,keepInventory:true,mobGriefing:false});   // (a new world resets the rules)
  if(typeof weather!=='undefined'){weather.kind='clear';weather.rain=0;weather.thunder=0;}
  resetPlayer();for(let i=0;i<inv.length;i++)inv[i]=null;if(typeof invChanged==='function')invChanged();
  document.body.classList.add('pk-on');pkUI();PK.hud.res.style.display='none';PK.hud.big.textContent='';
  return true;}
function pkCleanup(keep){if(!PK.on)return;const M=PK.M;try{if(M&&M.stop)M.stop();}catch(e){console.warn(e);}
  PK.on=false;PK.id=null;PK.M=null;PKG.figs.length=0;pkPlates();
  if(PK.rules){Object.assign(gameRules,PK.rules);PK.rules=null;}
  document.body.classList.remove('pk-on');if(PK.hud){PK.hud.root.style.display='none';PK.hud.res.style.display='none';}
  if(state==='overlay'&&OVL.id==='pk-res'){state='title';OVL.id=null;}
  if(!keep&&world&&world.pk){try{const w=typeof worldsList==='function'&&worldsList().find(v=>!v.friend);newWorld(w?w.seed|0:seedFromString(''));titleCam.x=spawnPoint[0];titleCam.z=spawnPoint[2];titleCam.y=Math.max(spawnPoint[1]+18,SEA+30);}catch(e){console.warn(e);}}
  resetPlayer();mode='survival';}
function pkStop(){if(!PK.on)return;if(state==='title'||state==='loading'){pkCleanup();showScreen('title');return;}quitToTitle();}
{const _qt=quitToTitle;quitToTitle=function(){const was=PK.on;const r=_qt.apply(this,arguments);if(was)pkCleanup();return r;};}
{const _sg=saveGame;saveGame=function(){if(world&&world.pk)return;return _sg.apply(this,arguments);};}
{const _ec=execCommand;execCommand=function(){if(PK.on){toast('アスレ中はコマンドを使えません');return;}return _ec.apply(this,arguments);};}
// start a mode from its card (from the title, or from inside another world)
function pkPlay(id,arg){const M=PK.by[id];if(!M)return;
  if(!pkOn()){toast('アスレMODをオンにすると遊べます');return;}
  const go=()=>{try{if(PK.on&&state!=='title')pkCleanup(true);M.play(arg);}catch(e){console.error(e);toast('はじめられませんでした');}};
  if(state!=='title'&&typeof quitToTitle==='function'){quitToTitle();setTimeout(go,60);}else go();}
// put the player somewhere, looking along +x unless told otherwise
function pkPut(pos,yaw){const p=player;p.pos=pos.slice();p.vel=[0,0,0];p.yaw=yaw===undefined?Math.PI/2:yaw;p.pitch=-0.12;p.fall=0;p.flying=false;spawnPoint=p.pos.slice();}
function pkFreeze(on){PK.frozen=!!on;PK.frozenAt=on?player.pos.slice():null;}
function pkResHTML(title,big,rows,col){return`<div style="font-size:14px;letter-spacing:.2em;color:${col||'#bfe6ff'}">${icoHTML(title)}</div><h2>${icoHTML(big)}</h2><table>${rows.map(r=>`<tr><td>${icoHTML(r[0])}</td><td>${icoHTML(String(r[1]))}</td></tr>`).join('')}</table>`;}

// ---------------------------------------------------------------- courses made of the parkour pieces of the 150 levels
// a course is a row of "levels" along +x: each starts on its checkpoint platform, the last one is the goal
const PK_STYLES=['float','rim','lamp','under'];
function pkStep(row){return row.map(([g,v,o,wr])=>[g,v|0,false,wr,Object.assign({},o||{})]);}
function pkSeg(lvn,th,steps,extra){const plan=pkStep(steps);if(extra&&extra.title)plan.title=extra.title;if(extra&&extra.how)plan.how=extra.how;
  const d=extra&&extra.d!==undefined?extra.d:athDiff(lvn);return Object.assign({th,d,ph:Math.min(4,Math.floor((lvn-1)/30)),plan},extra||{},{plan});}
// one level at the cursor {x,y,z}: its checkpoint, then its plan; the cursor moves on to where the next one starts
function pkLvBuild(cur,sg,n,seed){const R=mulberry32((seed|0)+n*7919+11);
  const zc=Math.max(-3,Math.min(2,cur.z|0)),cp={x0:cur.x,x1:cur.x+4,y:cur.y,z0:zc-3,z1:zc+3,k:'cp'};
  const lv={n,d:sg.d,th:sg.th,ph:sg.ph,cp,minY:cur.y,jumps:[],style:sg.style||PK_STYLES[(R()*PK_STYLES.length)|0],plan:n>ATH_N?[]:(sg.plan||[]),title:sg.title};
  const c=athBuild(lv,R,lv.plan);
  let xmin=1e9,xmax=-1e9;for(let k=0;k<lv.blocks.length;k+=4){const bx=lv.blocks[k];if(bx<xmin)xmin=bx;if(bx>xmax)xmax=bx;}lv.xmin=xmin-1;lv.xmax=xmax+1;
  if(c){const dy=c.y>70?-1:c.y<58?1:0,ny=c.y+dy,dyS=ny+1-(c.y+ATH_SURF[c.k]),g=Math.max(1,Math.min(2,Math.floor(athMaxGap(Math.min(sg.d,0.4),dyS,c.k,'block',c.x1-c.x0+1))));
    lv.jumps.push({gx:g,gz:0,dyS,from:c.k,to:'cp',d:Math.min(sg.d,0.4),run:c.x1-c.x0+1});cur.x=c.x1+g+1;cur.y=ny;cur.z=Math.round((c.z0+c.z1)/2);}
  return lv;}
function pkCourse(o){const L=[],cur={x:o.x|0,y:o.y||62,z:0};
  o.segs.forEach((sg,i)=>L.push(pkLvBuild(cur,sg,(o.n0||1)+i,o.seed)));
  L.push(pkLvBuild(cur,o.segs[o.segs.length-1],ATH_N+1,o.seed));
  return L;}
function pkCpPos(lv){const cp=lv.cp;return[cp.x0+2.5,cp.y+1.02,(cp.z0+cp.z1+1)/2];}
function pkOnCp(cp){const p=player;return p.onGround&&p.pos[0]>=cp.x0&&p.pos[0]<cp.x1+1&&p.pos[2]>=cp.z0&&p.pos[2]<cp.z1+1&&Math.abs(p.pos[1]-(cp.y+1))<0.3;}
// the moving parts of the 150 levels work on any course: give them the level you are on and its two neighbours
const PK_NODYN={dyn:[],regions:[],minY:0};
function pkDyn(L,i,dt){const w=[L[i-1]||PK_NODYN,L[i]||PK_NODYN,L[i+1]||PK_NODYN],sL=ATH.L,sv=ATH.lv;ATH.L=w;ATH.lv=2;
  try{return athDynTick(dt);}catch(e){console.warn(e);return null;}finally{ATH.L=sL;ATH.lv=sv;}}
function pkDynReset(lv){if(lv&&lv.dyn){try{athDynReset(lv);}catch(e){}}ATHD.air=null;ATHD.mag=0;}
// the course runner: the moving parts, the next checkpoint, falling and touching what sends you back
function pkRunCourse(C,dt){const L=C.L,lv=L[C.i],p=player;if(!lv)return null;
  const hit=pkDyn(L,C.i,dt);if(hit)return{ev:'hit',kind:hit};
  const nx=L[C.i+1];if(nx&&pkOnCp(nx.cp))return{ev:nx.n>ATH_N?'goal':'cp'};
  if(p.pos[1]<Math.min(lv.minY,nx?nx.minY:lv.minY)-4)return{ev:'hit',kind:'fall'};
  if(typeof athAmbient==='function')athAmbient(dt,lv.th);
  return null;}
const PK_HIT={lava:'溶岩に触れた！',water:'水に落ちた！',arrow:'矢に当たった！',crush:'天井につぶされた！',time:'時間切れ！',drown:'息が続かなかった！',burn:'マグマが熱い！',fall:'落下！'};
// the course's own scenery under it: the floor and the things that grow on it, in the look of each level
function pkCourseGround(c,L,fy,zr){const bx=c.cx*16,bz=c.cz*16;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;if(wz<-zr||wz>zr)continue;
    let lv=null;for(const l of L)if(wx>=l.cp.x0-14&&wx<=l.xmax+14){lv=l;if(wx<=l.xmax)break;}if(!lv)continue;
    const T=ATH_TH[lv.th],cs=(y,id)=>{if(y>=0&&y<H)c.blocks[bidx(x,y,z)]=id;};
    const edge=Math.abs(wz)>zr-2||wx<L[0].cp.x0-12||wx>L[L.length-1].xmax+12;
    if(T.base){for(let y=fy-4;y<fy;y++)cs(y,athB(T.base));cs(fy,edge&&(T.floor==='WATER'||T.floor==='LAVA')?athB(T.base):athB(T.floor));if(T.floor==='WATER'||T.floor==='LAVA')cs(fy-1,athB(T.base));}
    else{if(hash3(wx>>2,0,wz>>2,733)<0.35)cs(fy-6,B.WOOL_W);}
    if(!edge)athDeco(T,wx,wz,(y,id)=>cs(y-ATH_FY+fy,id));}}

// ---------------------------------------------------------------- your ghost and the rival: people drawn by the mod
const PKG={figs:[]};
function pkFig(o){const f=Object.assign({pos:[0,-50,0],yaw:Math.PI/2,walk:0,amp:0,run:0,air:0,skin:SKIN_GHOST,vis:true,name:'',el:null,glow:0},o);PKG.figs.push(f);return f;}
function pkFigTo(f,x,y,z,dt,yaw){const ox=f.pos[0],oy=f.pos[1],oz=f.pos[2];f.pos=[x,y,z];if(!(dt>0))return;
  const hs=Math.min(12,Math.hypot(x-ox,z-oz)/dt),vy=(y-oy)/dt,k=1-Math.exp(-8*dt);
  f.amp=lerp(f.amp,Math.min(1,hs/4.4),k);f.walk+=hs*dt*1.2;f.run=lerp(f.run,clamp((hs-4.7)/1.0,0,1),1-Math.exp(-6*dt));f.air=lerp(f.air,Math.abs(vy)>1.5?1:0,k);
  const ty=yaw!==undefined?yaw:hs>0.4?Math.atan2(x-ox,-(z-oz)):f.yaw;let d=ty-f.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));f.yaw+=d*Math.min(1,dt*10);}
{const _dm=drawMarkers;drawMarkers=function(buf){_dm.apply(this,arguments);if(!PKG.figs.length||state==='title')return;
  for(const f of PKG.figs){if(!f.vis||f.pos[1]<-20)continue;const L=lightAt(f.pos[0],f.pos[1]+1,f.pos[2]);
    drawHumanoid(buf,f.skin,f.pos[0],f.pos[1],f.pos[2],{lead:1,yaw:f.yaw,headYaw:0,pitch:0,walk:f.walk,amp:f.amp,run:f.run,air:f.air,t:gameTime},Math.max(L[0],f.glow),Math.max(L[1],f.glow));}};}
// a name over their head
function pkPlates(){const box=document.getElementById('nameplates');
  for(const f of PKG.figs){if(!f.name)continue;if(!f.el&&box){f.el=document.createElement('div');f.el.className='np pk-np';box.appendChild(f.el);}if(!f.el)continue;
    if(f.el.textContent!==f.name)f.el.textContent=f.name;const s=state==='play'&&f.vis?project(f.pos[0],f.pos[1]+2.1,f.pos[2]):null;
    if(!s||Math.hypot(f.pos[0]-eye[0],f.pos[2]-eye[2])>70){f.el.style.display='none';continue;}f.el.style.display='';f.el.style.left=s[0]+'px';f.el.style.top=s[1]+'px';}
  if(box)for(const el of[...box.querySelectorAll('.pk-np')])if(!PKG.figs.some(f=>f.el===el))el.remove();}
// a run recorded ten times a second, and played back from it
function pkRecStart(){return{t:0,a:[],acc:0};}
function pkRecStep(R,dt){R.t+=dt;R.acc-=dt;if(R.acc>0)return;R.acc+=0.1;const p=player.pos;R.a.push(Math.round(p[0]*20),Math.round(p[1]*20),Math.round(p[2]*20));}
function pkGhostAt(G,t){const a=G.a,n=a.length/3;if(n<2)return null;let f=t/0.1;if(f<0)f=0;if(f>=n-1)return[a[(n-1)*3]/20,a[(n-1)*3+1]/20,a[(n-1)*3+2]/20,true];
  const i=Math.floor(f),u=f-i,j=i*3;return[(a[j]+(a[j+3]-a[j])*u)/20,(a[j+1]+(a[j+4]-a[j+1])*u)/20,(a[j+2]+(a[j+5]-a[j+2])*u)/20,false];}

// ---------------------------------------------------------------- the screen while playing
function pkUI(){if(PK.hud){PK.hud.root.style.display='block';return;}
  const st=document.createElement('style');st.textContent=`
#pk-root{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:inherit}
#pk-telop{position:absolute;left:50%;top:14%;transform:translateX(-50%);color:#fff;font-weight:900;font-size:clamp(32px,7vw,66px);letter-spacing:.08em;white-space:nowrap;
  text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 22px rgba(0,0,0,.5);opacity:0;text-align:center}
#pk-telop small{display:block;font-size:.36em;letter-spacing:.24em;margin-top:2px;font-weight:700}
#pk-telop.go{animation:pkTelop 2.2s cubic-bezier(.22,.9,.3,1) forwards}
@keyframes pkTelop{0%{opacity:0;transform:translate(-50%,-120px) scale(1.25)}15%{opacity:1;transform:translate(-50%,8px) scale(1)}24%{transform:translate(-50%,0)}82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-30px) scale(.96)}}
#pk-hud{position:absolute;right:12px;top:34px;text-align:right;font-size:13px;line-height:1.5;color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px rgba(0,0,0,.6)}
#pk-hud b{font-size:16px}#pk-hud .big{font-size:22px;font-weight:900}#pk-hud .g{color:#9cf08a}#pk-hud .r{color:#ff8a7a}#pk-hud .y{color:#ffd65a}
body.pk-on #fpsbox{top:calc(var(--tb,64px) + 120px)!important}
body.pk-on #hint{display:none}
body.pk-on #msg{top:auto;bottom:22%;background:none;text-shadow:0 1px 3px rgba(0,0,0,.7)}
#pk-flash{position:absolute;left:50%;top:40%;transform:translateX(-50%);color:#ffe0e0;font-weight:bold;font-size:20px;text-shadow:0 2px 6px rgba(0,0,0,.7);opacity:0;transition:opacity .3s;white-space:nowrap}
#pk-big{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);color:#fff;font-weight:900;font-size:120px;text-shadow:0 4px 0 rgba(0,0,0,.35),0 0 30px rgba(0,0,0,.5)}
#pk-big.pop{animation:pkPop .9s ease-out forwards}
@keyframes pkPop{0%{opacity:0;transform:translate(-50%,-50%) scale(1.8)}20%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(.9)}}
#pk-prog{position:absolute;left:50%;top:40px;transform:translateX(-50%);width:min(420px,60vw);height:8px;border-radius:4px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.35);display:none}
#pk-prog i{position:absolute;top:-5px;width:14px;height:14px;margin-left:-7px;border-radius:50%;border:2px solid #fff;box-sizing:border-box}
#pk-prog i.me{background:#5be06a}#pk-prog i.op{background:#ff5a4a}#pk-prog i.gh{background:#9cc8ff}
#pk-prog .fl{position:absolute;right:-12px;top:-7px;color:#fff;font-size:14px}
#pk-res{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:30;display:none;pointer-events:auto;text-align:center;color:#fff;background:rgba(12,18,30,.86);border:2px solid #7fd0ff;
  border-radius:12px;padding:18px 26px;min-width:300px;max-width:92vw;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#pk-res h2{margin:6px 0 4px;font-size:28px}#pk-res table{margin:8px auto 12px;font-size:16px;border-spacing:14px 4px}#pk-res td:last-child{text-align:right;font-weight:bold}
#pk-res button{margin:3px}
.pk-np{background:rgba(120,20,20,.55)!important}`;
  document.head.appendChild(st);
  const root=document.createElement('div');root.id='pk-root';
  root.innerHTML='<div id="pk-hud"></div><div id="pk-prog"></div><div id="pk-telop"></div><div id="pk-flash"></div><div id="pk-big"></div><div id="pk-res"></div>';
  document.body.appendChild(root);
  PK.hud={root,hud:root.querySelector('#pk-hud'),telop:root.querySelector('#pk-telop'),flash:root.querySelector('#pk-flash'),big:root.querySelector('#pk-big'),res:root.querySelector('#pk-res'),prog:root.querySelector('#pk-prog')};
  const pan=document.querySelector('#pause .panel');if(pan){const a=document.createElement('button');a.id='btn-pk-restart';a.textContent='このモードをやり直す';a.onclick=()=>pkRestart();
    const b=document.createElement('button');b.id='btn-pk-quit';b.textContent='アスレをやめる';b.onclick=()=>pkStop();const q=document.getElementById('btn-quit');pan.insertBefore(a,q);pan.insertBefore(b,q);}}
function pkTelop(main,sub){const u=PK.hud;if(!u)return;const e=u.telop;e.classList.remove('go');void e.offsetWidth;e.innerHTML=icoHTML(main)+(sub?'<small>'+icoHTML(sub)+'</small>':'');e.classList.add('go');}
function pkFlash(t,col){const u=PK.hud;if(!u)return;u.flash.innerHTML=icoHTML(t);u.flash.style.color=col||'#ffe0e0';u.flash.style.opacity=1;clearTimeout(PK.flT);PK.flT=setTimeout(()=>{u.flash.style.opacity=0;},1400);}
function pkBig(t,col){const u=PK.hud;if(!u)return;const e=u.big;e.classList.remove('pop');void e.offsetWidth;e.textContent=t;e.style.color=col||'#fff';e.classList.add('pop');}
// the bar along the top: where you are (and the rival or your ghost) between start and goal
function pkProg(show,me,op,gh){const e=PK.hud&&PK.hud.prog;if(!e)return;e.style.display=show?'block':'none';if(!show)return;
  if(!e.dataset.b){e.dataset.b='1';e.innerHTML='<i class="gh"></i><i class="op"></i><i class="me"></i><span class="fl">'+ico('flag')+'</span>';}
  const[g,o,m]=e.querySelectorAll('i');const f=v=>(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%';
  m.style.left=f(me);o.style.display=op===undefined||op===null?'none':'';if(op!=null)o.style.left=f(op);g.style.display=gh===undefined||gh===null?'none':'';if(gh!=null)g.style.left=f(gh);}
// the results panel; after a moment it takes the mouse so the buttons can be pressed
function pkResults(html,btns){const u=PK.hud;if(!u)return;u.res.innerHTML=html+'<div style="margin-top:6px">'+btns.map((b,i)=>`<button data-i="${i}">${icoHTML(b[0])}</button>`).join(' ')+'</div>';
  u.res.style.display='block';u.res.querySelectorAll('button').forEach(el=>el.onclick=()=>{u.res.style.display='none';const b=btns[+el.dataset.i];if(state==='overlay'&&OVL.id==='pk-res'){state='play';OVL.id=null;showScreen('hud');requestLock();}b[1]();});
  setTimeout(()=>{if(PK.on&&u.res.style.display==='block'&&state==='play'){if(typeof stopActions==='function')stopActions();state='overlay';OVL.id='pk-res';OVL.onClose=null;if(isLocked())document.exitPointerLock();}},1600);}
function pkRestart(){if(!PK.on)return;const M=PK.M;if(PK.hud)PK.hud.res.style.display='none';
  if(state==='overlay'||state==='paused'){state='play';OVL.id=null;showScreen('hud');requestLock();}if(M&&M.restart)M.restart();}
function pkFireworks(x,y,z,n){if(typeof wq!=='function')return;const cols=[T.CONCRETE_RED,T.CONCRETE_YELLOW,T.CONCRETE_LIME,T.CONCRETE_LIGHT_BLUE,T.CONCRETE_MAGENTA,T.CONCRETE_ORANGE].filter(v=>v!==undefined);
  for(let k=0;k<(n||1);k++){const tl=cols[(Math.random()*cols.length)|0],cx=x+(Math.random()-0.5)*8,cy=y+Math.random()*3,cz=z+(Math.random()-0.5)*8;
    for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.4-0.2,sp=3+Math.random()*1.5;wq({x:cx,y:cy,z:cz,vx:Math.cos(a)*Math.cos(e)*sp,vy:Math.sin(e)*sp,vz:Math.sin(a)*Math.cos(e)*sp,g:4,dr:1.6,tile:tl,s:0.05,life:1.4,glow:true});}}
  try{sfx.pop&&sfx.pop([x,y,z]);}catch(e){}}
// the gimmicks of the 150 levels speak through whichever HUD is up
{const _af=athFlash;athFlash=function(t){if(PK.on)return pkFlash(t);return _af.apply(this,arguments);};}

// ---------------------------------------------------------------- every frame
XMOD_TICK.push(dt=>{
  const u=PK.hud;
  if(!PK.on){if(u&&!PK.hid){PK.hid=true;for(const id of['btn-pk-restart','btn-pk-quit']){const b=document.getElementById(id);if(b)b.style.display='none';}}return;}
  PK.hid=false;
  if(u){const show=state!=='title'&&state!=='loading';u.root.style.display=show?'block':'none';
    for(const id of['btn-pk-restart','btn-pk-quit']){const b=document.getElementById(id);if(b)b.style.display='';}
    const bm=document.getElementById('btn-open-mp');if(bm)bm.style.display='';
    for(const id of['btn-ath-restart','btn-ath-quit']){const b=document.getElementById(id);if(b)b.style.display='none';}}
  pkPlates();
  if(state!=='play'||!world||!world.pk)return;
  const p=player;if(p.flying)p.flying=false;
  if(PK.frozen&&PK.frozenAt){p.pos[0]=PK.frozenAt[0];p.pos[2]=PK.frozenAt[2];p.vel[0]=0;p.vel[2]=0;if(PK.frozenY){p.pos[1]=PK.frozenAt[1];p.vel[1]=0;}}
  if(p.pos[1]<-30){p.pos=spawnPoint.slice();p.vel=[0,0,0];}
  PK.t+=dt;if(PK.M&&PK.M.tick)PK.M.tick(dt);
});
// the pack switched off (or the Mod screen locked) while playing: leave
function pkGuard(){if(PK.on&&!pkOn())pkStop();if(typeof ATH!=='undefined'&&ATH.on&&!pkOn())athStop();}

// ---------------------------------------------------------------- the Mod screen section
const PK_COL='#ffb648';
function pkBuildUI(){
  const ms=document.querySelector('#modscreen .modpanel');if(!ms||document.getElementById('pk-sec'))return;
  const anchor=document.getElementById('wp-sec')||[...ms.querySelectorAll('h3')].find(h=>/追加Mod/.test(h.textContent));
  const sec=document.createElement('div');sec.id='pk-sec';
  const seg=(id,txt)=>`<button id="${id}" class="small">${txt}</button>`;
  let html=`<h3 style="margin:14px 0 4px;font-weight:normal;font-size:17px;border-top:1px solid rgba(255,255,255,0.18);padding-top:10px"><span class="modtag">MOD</span> アスレMOD</h3>
    <p class="note" style="text-align:left;margin-top:2px">アスレをひとつにまとめた統合版です。6つのモードがあり、それぞれに専用のマップ・見た目・設定があります。どのモードもMODがオンのときだけ遊べます。</p>
    <div class="setrow2"><span>アスレMOD</span><div class="seg">${seg('pk-on','オン')}${seg('pk-off','オフ')}</div></div><div id="pk-list">`;
  for(const M of PK.list){html+=`<div class="pk-card" data-id="${M.id}" style="border:1px solid rgba(255,255,255,.16);border-left:4px solid ${M.col||PK_COL};border-radius:8px;padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.22)">
      <div style="display:flex;align-items:center;gap:8px;font-size:16px">${ico(M.icon||'jump',M.col||PK_COL)}<b style="font-weight:normal">${M.name}</b><small class="pk-rec" data-id="${M.id}" style="margin-left:auto;color:#ffe3a6;font-size:11.5px;text-align:right"></small></div>
      <small style="display:block;color:#9ab;font-size:11.5px;line-height:1.45;margin:4px 0 2px">${icoHTML(M.desc)}</small>`;
    for(const q of M.opts){html+=`<div class="setrow2" style="margin:5px 0"><span style="font-size:13px">${q.label}</span><div class="seg" style="flex-wrap:wrap">`;
      for(const[v,lab]of q.vals)html+=`<button class="small pk-opt" data-id="${M.id}" data-k="${q.k}" data-v="${v}">${lab}</button>`;html+='</div></div>';}
    if(M.card)html+=`<div class="pk-extra" data-id="${M.id}"></div>`;
    else html+=`<div style="display:flex;gap:8px;margin-top:6px">${(M.buttons||[['あそぶ',null]]).map((b,i)=>`<button class="small pk-go" data-id="${M.id}" data-a="${i}" style="flex:1">${ico(i?'back':'play')} ${b[0]}</button>`).join('')}</div>`;
    html+='</div>';}
  html+='</div>';sec.innerHTML=html;
  if(anchor&&anchor.id==='wp-sec')anchor.parentNode.insertBefore(sec,anchor.nextSibling);else ms.insertBefore(sec,anchor||document.getElementById('xmod-rows'));
  const S=pkS(),save=()=>{saveSettings();pkSyncUI();pkGuard();};
  $('pk-on').onclick=()=>{S.on=true;save();};$('pk-off').onclick=()=>{S.on=false;save();};
  for(const b of sec.querySelectorAll('.pk-opt'))b.onclick=()=>{const M=PK.by[b.dataset.id],q=M.opts.find(o=>o.k===b.dataset.k);let v=b.dataset.v;if(typeof q.def==='number')v=+v;(S.m[M.id]=S.m[M.id]||{})[q.k]=v;save();};
  for(const b of sec.querySelectorAll('.pk-go'))b.onclick=()=>{const M=PK.by[b.dataset.id],bt=(M.buttons||[['あそぶ',null]])[+b.dataset.a];pkPlay(M.id,bt[1]);};
  pkSyncUI();}
function pkSyncUI(){if(!document.getElementById('pk-sec'))return;const S=pkS(),on=pkOn();
  $('pk-on').classList.toggle('on',S.on);$('pk-off').classList.toggle('on',!S.on);$('pk-list').style.opacity=S.on?'1':'0.45';
  for(const b of document.querySelectorAll('#pk-sec .pk-opt'))b.classList.toggle('on',String(pkOpt(b.dataset.id,b.dataset.k))===b.dataset.v);
  for(const b of document.querySelectorAll('#pk-sec .pk-go')){b.disabled=!on;b.style.opacity=on?'1':'0.5';}
  for(const e of document.querySelectorAll('#pk-sec .pk-rec')){const M=PK.by[e.dataset.id];try{e.innerHTML=M.rec?icoHTML(M.rec()):'';}catch(err){e.textContent='';}}
  for(const e of document.querySelectorAll('#pk-sec .pk-extra')){const M=PK.by[e.dataset.id];try{e.innerHTML=M.card();if(M.bind)M.bind(e,on);}catch(err){console.error(err);}}}
{const _om=openModScreen;openModScreen=function(){const r=_om.apply(this,arguments);try{pkBuildUI();pkSyncUI();}catch(e){console.error(e);}return r;};}
setTimeout(()=>{try{pkBuildUI();}catch(e){console.error(e);}
  for(const id of['m-off','mod-lock']){const b=document.getElementById(id);if(b)b.addEventListener('click',()=>setTimeout(pkGuard,0));}},0);

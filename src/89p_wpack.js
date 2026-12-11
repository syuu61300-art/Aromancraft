// ================================================================ 統合MOD — ten mods in one pack
// Five nature worlds and three horror worlds, each with a terrain of its own, its own sky, fog, light, sound and creatures,
// plus two mods that work in every world (weather & seasons, the creature book). One section in the Mod screen,
// laid out like the Real Mod: a switch for the whole pack, then each mod with its own settings.
const WP={list:[],by:{}};
const WP_CAT={nature:['自然','#6fcf6a'],horror:['ホラー','#e0505a'],other:['その他','#7fb4ff']};
function wpDef(o){o.opts=o.opts||[];WP.list.push(o);WP.by[o.id]=o;return o;}
function wpS(){let s=settings.wp;if(!s||typeof s!=='object')s=settings.wp={on:true,m:{}};if(!s.m||typeof s.m!=='object')s.m={};return s;}
// the pack is on (the Mod screen must be unlocked, and the pack switched on)
function wpOn(){const M=settings.mod;return!!(M&&M.unlocked&&wpS().on);}
function wpMOn(id){const m=wpS().m[id];return wpOn()&&!(m&&m.on===false);}
function wpOpt(id,k){const T=WP.by[id],m=wpS().m[id],o=T&&T.opts.find(o=>o.k===k);return m&&m[k]!==undefined?m[k]:o?o.def:undefined;}
// the world type you are standing in (its overworld only: the Nether and the End stay as they are)
function wpWT(){return typeof world!=='undefined'&&world&&world.wtype&&curDim===0?WP.by[world.wtype]||null:null;}
// settings a world was made with (terrain settings are fixed at creation, so the land never changes under you)
function wpWO(w,k){return w&&w.wopt&&w.wopt[k]!==undefined?w.wopt[k]:wpOpt(w.wtype,k);}

// ---------------------------------------------------------------- terrain helpers shared by the world types
const WPG={
  N(w,k){const S=w._wpN||(w._wpN={});return S[k]||(S[k]=new Simplex((w.seed|0)*31+k*7919+13));},
  fbm(n,x,z,oct,f){let e=0,a=1,nm=0;for(let o=0;o<oct;o++){e+=a*n.noise2(x*f+o*17.3,z*f-o*9.1);nm+=a;a*=0.5;f*=2;}return e/nm;},
  // every cell of a grid (size×size) whose area, grown by margin, touches this chunk
  cells(c,size,margin,fn){const bx=c.cx*16,bz=c.cz*16,x0=Math.floor((bx-margin)/size),x1=Math.floor((bx+15+margin)/size),z0=Math.floor((bz-margin)/size),z1=Math.floor((bz+15+margin)/size);
    for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++)fn(gx,gz);},
  set(c,wx,y,wz,id,onlyAir){const x=wx-c.cx*16,z=wz-c.cz*16;if(x<0||x>15||z<0||z>15||y<1||y>=H)return;const i=bidx(x,y,z);if(onlyAir){const cur=c.blocks[i];if(cur&&!CROSS[cur]&&cur!==B.WATER)return;}c.blocks[i]=id;},
  get(c,wx,y,wz){const x=wx-c.cx*16,z=wz-c.cz*16;if(x<0||x>15||z<0||z>15||y<0||y>=H)return-1;return c.blocks[bidx(x,y,z)];},
  inChunk(c,wx,wz,m){m=m||0;return wx>=c.cx*16-m&&wx<c.cx*16+16+m&&wz>=c.cz*16-m&&wz<c.cz*16+16+m;},
  // a tree of the game's own kinds (0 oak, 1 birch, 2 spruce) drawn into this chunk only
  tree(w,c,type,wx,y,wz){w.treeShape(type,wx-c.cx*16,y,wz-c.cz*16,wx,wz,(x,yy,z,id,oa)=>{if(x<0||x>15||z<0||z>15||yy<1||yy>=H)return;const i=bidx(x,yy,z),cur=c.blocks[i];if(oa&&cur&&!CROSS[cur])return;c.blocks[i]=id;});},
  rnd:(a,b,s)=>hash2(a,b,s),
};

// ---------------------------------------------------------------- the world type travels with the world
// a world made while WPX.next is set gets that type; the trick of the prototype lets the type be known
// while the world is being built (the spawn point is found before newWorld returns)
const WPX={next:null,nextOpt:null};
World.prototype.wtype=null;World.prototype.wopt=null;
{const _nw=newWorld;newWorld=function(seed){const t=WPX.next&&WP.by[WPX.next]?WPX.next:null,o=WPX.nextOpt;WPX.next=null;WPX.nextOpt=null;
  World.prototype.wtype=t;World.prototype.wopt=t?(o||wpSnapshot(t)):null;
  try{return _nw.apply(this,arguments);}finally{World.prototype.wtype=null;World.prototype.wopt=null;if(world){world.wtype=t;world.wopt=t?(o||wpSnapshot(t)):null;}}};}
function wpSnapshot(id){const T=WP.by[id],o={};if(T)for(const q of T.opts)if(q.gen)o[q.k]=wpOpt(id,q.k);return o;}
{const _gen=World.prototype.generate;World.prototype.generate=function(c){
  const T=this.dim===0&&this.wtype?WP.by[this.wtype]:null;if(!T||!T.gen||this.parkour)return _gen.apply(this,arguments);
  T.gen(this,c);if(!c.spawns)c.spawns=[];
  const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)c.blocks[i]=id;
  this.finalize(c);};}
{const _bio=World.prototype.biomeAt;World.prototype.biomeAt=function(x,z){const T=this.dim===0&&this.wtype?WP.by[this.wtype]:null;if(T&&T.biome)return T.biome(this,x,z);return _bio.apply(this,arguments);};}
{const _fs=findSpawn;findSpawn=function(w){const T=w&&w.dim!==1&&w.dim!==2&&w.wtype?WP.by[w.wtype]:null;if(T&&T.spawn)return T.spawn(w);return _fs.apply(this,arguments);};}
{const _ser=serializeSave;serializeSave=function(){const s=_ser.apply(this,arguments);const W0=worlds[0]||world;if(W0&&W0.wtype){s.wtype=W0.wtype;s.wopt=W0.wopt||{};}return s;};}
{const _load=loadSaveInto;loadSaveInto=function(s){if(s&&s.wtype&&WP.by[s.wtype]){WPX.next=s.wtype;WPX.nextOpt=s.wopt&&typeof s.wopt==='object'?s.wopt:null;}return _load.apply(this,arguments);};}

// ---------------------------------------------------------------- sky, fog and light of a world type
const WPMOON={col:[0.75,0.8,0.95],size:1};
{const _sky=skyState;skyState=function(){const b=_sky.apply(this,arguments);WPMOON.col=[0.75,0.8,0.95];WPMOON.size=1;const T=wpWT();if(T&&T.sky)T.sky(b);return b;};}
// called by both renderers: [fogStart, fogEnd, fogColour, haze×]
function wpFog(s,e,col,special,under){const T=wpWT();if(!T||special)return[s,e,col,1];const f=under?T.fogUnder:T.fog;if(!f)return[s,e,col,1];const r=f(s,e,col.slice());return[r[0],r[1],r[2],r[3]===undefined?1:r[3]];}
// Real Mod only: ambient and sun/moon light, changed in place
function wpLight(amb,light){const T=wpWT();if(T&&T.light)T.light(amb,light);}
// each frame while playing
XMOD_TICK.push(dt=>{if(!world||state!=='play')return;const T=wpWT();if(T&&T.tick)T.tick(dt);for(const M of WP.list)if(M.always&&wpMOn(M.id)&&M.tick)M.tick(dt);});
// creatures: a world type may bring its own, and may keep the usual night monsters away
{const _sp=trySpawnWalkers;trySpawnWalkers=function(dt,sky){const T=wpWT();if(T&&T.mobs){T.mobs(dt,sky);if(T.noVanilla)return;}return _sp.apply(this,arguments);};}

// ---------------------------------------------------------------- small shared effects
// a drifting particle around the player (snow, ash, petals, fireflies, sand…)
function wpMote(o){if(particles.length>800)return;const p=player.pos;particles.push(Object.assign({x:p[0]+(Math.random()-0.5)*(o.r||24),y:p[1]+(o.dy===undefined?(Math.random()-0.3)*10:o.dy+Math.random()*(o.hy||4)),z:p[2]+(Math.random()-0.5)*(o.r||24),
  vx:0,vy:0,vz:0,life:4,u:Math.random()*0.75,v:Math.random()*0.75,s:0.05,t:Math.random()*9,fn:o.fn||wpDrift},o.q||{}));}
function wpDrift(q,dt){q.t+=dt;q.x+=(q.vx+Math.sin(q.t*1.3+q.z)*(q.wob||0.2))*dt;q.y+=q.vy*dt;q.z+=(q.vz+Math.cos(q.t*1.1+q.x)*(q.wob||0.2))*dt;
  if(q.land&&SOLID[world.getBlock(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z))]){q.vx=q.vy=q.vz=0;q.wob=0;q.life=Math.min(q.life,1.2);}}
// a sound made from scratch: a few short oscillator / noise notes, placed in the world
function wpSnd(pos,parts,rev){if(typeof AU==='undefined'||!AU.ready)return;try{const d=FX(pos,rev===undefined?0.3:rev),t=aNow();for(const p of parts){if(p.n)nzb(d,Object.assign({},p,{t:t+(p.at||0)}));else osc(d,Object.assign({},p,{t:t+(p.at||0)}));}}catch(e){}}
// a mob's place near the player on the ground: [x,y,z] or null
function wpGroundNear(rMin,rMax,test){for(let k=0;k<10;k++){const a=Math.random()*6.283,r=rMin+Math.random()*(rMax-rMin),x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
  const c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;const y=c.hmap[((z&15)<<4)|(x&15)];if(y<2||y>=H-3)continue;
  if(world.getBlock(x,y,z)||world.getBlock(x,y+1,z)||!SOLID[world.getBlock(x,y-1,z)])continue;if(test&&!test(x,y,z))continue;return[x+0.5,y,z+0.5];}return null;}
function wpCount(fn,r){let n=0;for(const m of mobs)if(m.deathT<=0&&fn(m)&&(!r||Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2])<r))n++;return n;}

// ---------------------------------------------------------------- going there
// "このワールドへ": your latest world of this type, or a new one
function wpGo(id){const T=WP.by[id];if(!T||!T.gen)return;if(!wpOn()||!wpMOn(id)){toast('統合MODと「'+T.name+'」をオンにすると行けます');return;}
  const L=typeof worldsList==='function'?worldsList():[];const w=L.find(e=>e.wtype===id&&!e.online);
  if(w&&typeof playWorld==='function'){playWorld(w.id);return;}
  WPN.type=id;$('nw-name').value=T.name;$('seed').value='';if(typeof nwMode!=='undefined')nwMode='survival';startNewWorld();}
// the new-world screen: "ワールドの種類"
const WPN={type:null};
{const _snw=startNewWorld;startNewWorld=function(){const t=wpOn()&&WPN.type&&WP.by[WPN.type]&&wpMOn(WPN.type)?WPN.type:null;
  const seed=seedFromString($('seed').value);$('seed').value=String(seed);
  if(t!==((world&&world.wtype)||null)||(t&&world&&world.seed!==seed)){WPX.next=t;newWorld(seed);}
  const r=_snw.apply(this,arguments);if(t&&typeof patchWorld==='function'&&typeof curWorldId!=='undefined'&&curWorldId)patchWorld(curWorldId,{wtype:t});WPN.type=null;wpSyncNW();return r;};}
// the button was bound to the first startNewWorld; call whichever is current
{const nb=document.getElementById('nw-go');if(nb)nb.onclick=()=>startNewWorld();}
function wpSyncNW(){const row=document.getElementById('nw-wtype-row');if(!row)return;row.style.display=wpOn()?'':'none';
  for(const b of row.querySelectorAll('button'))b.classList.toggle('on',(b.dataset.t||null)===(WPN.type||null)||(!b.dataset.t&&!WPN.type));
  for(const b of row.querySelectorAll('button[data-t]'))b.style.display=wpMOn(b.dataset.t)?'':'none';
  const T=WPN.type&&WP.by[WPN.type];const n=document.getElementById('nw-wtype-note');if(n)n.innerHTML=T?icoHTML(T.desc):'いつもの世界です。';}

// ---------------------------------------------------------------- the Mod screen section and the new-world row
function wpBuildUI(){
  const ms=document.querySelector('#modscreen .modpanel');if(!ms||document.getElementById('wp-sec'))return;
  const h3=[...ms.querySelectorAll('h3')].find(h=>/追加Mod/.test(h.textContent));
  const sec=document.createElement('div');sec.id='wp-sec';
  const segBtn=(id,txt)=>`<button id="${id}" class="small">${txt}</button>`;
  let html=`<h3 style="margin:14px 0 4px;font-weight:normal;font-size:17px;border-top:1px solid rgba(255,255,255,0.18);padding-top:10px"><span class="modtag">MOD</span> 統合MOD</h3>
    <p class="note" style="text-align:left;margin-top:2px">10個のMODをひとつにまとめた統合版です。自然の世界が5つ、ホラーの世界が3つ（地形・空・霧・光・音・生き物がすべて別々）と、どの世界でも働くMODが2つ入っています。</p>
    <div class="setrow2"><span>統合MOD</span><div class="seg">${segBtn('wp-on','オン')}${segBtn('wp-off','オフ')}</div></div><div id="wp-list">`;
  for(const cat of['nature','horror','other']){const L=WP.list.filter(T=>T.cat===cat);if(!L.length)continue;
    html+=`<div class="wp-cat" style="margin:12px 0 2px;font-size:14px;color:${WP_CAT[cat][1]}">${WP_CAT[cat][0]}の世界${cat==='other'?'（どこでも働く）':''}</div>`;
    for(const T of L){html+=`<div class="wp-card" data-id="${T.id}" style="border:1px solid rgba(255,255,255,.16);border-left:4px solid ${WP_CAT[cat][1]};border-radius:8px;padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.22)">
      <div style="display:flex;align-items:center;gap:8px;font-size:16px">${ico(T.icon||'leaf',WP_CAT[cat][1])}<b style="font-weight:normal">${T.name}</b>
        <span style="margin-left:auto;display:flex;gap:6px">${segBtn('wp-'+T.id+'-on','オン')}${segBtn('wp-'+T.id+'-off','オフ')}</span></div>
      <small style="display:block;color:#9ab;font-size:11.5px;line-height:1.45;margin:4px 0 2px">${icoHTML(T.desc)}</small>`;
      for(const q of T.opts){html+=`<div class="setrow2" style="margin:5px 0"><span style="font-size:13px">${q.label}${q.gen?'<small style="display:block;color:#8a9;font-size:10px">新しく作る世界から</small>':''}</span><div class="seg" style="flex-wrap:wrap">`;
        for(const[v,lab]of q.vals)html+=`<button class="small wp-opt" data-id="${T.id}" data-k="${q.k}" data-v="${v}">${lab}</button>`;html+='</div></div>';}
      if(T.gen)html+=`<div style="display:flex;gap:8px;margin-top:6px"><button class="small wp-go" data-id="${T.id}" style="flex:1">${ico('warp')} このワールドへ</button></div>`;
      html+='</div>';}}
  html+='</div>';sec.innerHTML=html;ms.insertBefore(sec,h3||document.getElementById('xmod-rows'));
  const S=wpS(),save=()=>{saveSettings();wpSyncUI();};
  $('wp-on').onclick=()=>{S.on=true;save();};$('wp-off').onclick=()=>{S.on=false;save();};
  for(const T of WP.list){$('wp-'+T.id+'-on').onclick=()=>{(S.m[T.id]=S.m[T.id]||{}).on=true;save();};$('wp-'+T.id+'-off').onclick=()=>{(S.m[T.id]=S.m[T.id]||{}).on=false;save();if(T.onOff)T.onOff();};}
  for(const b of sec.querySelectorAll('.wp-opt'))b.onclick=()=>{const T=WP.by[b.dataset.id],q=T.opts.find(o=>o.k===b.dataset.k);let v=b.dataset.v;if(typeof q.def==='number')v=+v;(S.m[T.id]=S.m[T.id]||{})[q.k]=v;save();};
  for(const b of sec.querySelectorAll('.wp-go'))b.onclick=()=>{if(state!=='title'&&typeof quitToTitle==='function'){const id=b.dataset.id;quitToTitle();setTimeout(()=>wpGo(id),60);}else wpGo(b.dataset.id);};
  // the new-world screen
  const nw=document.querySelector('#newworld .dialog');const before=document.getElementById('nw-note');
  if(nw&&before&&!document.getElementById('nw-wtype-row')){const row=document.createElement('div');row.id='nw-wtype-row';
    let r=`<div class="setrow2" style="align-items:start"><span>ワールドの種類<small style="display:block;color:#9ab;font-size:11px">統合MOD</small></span><div class="seg" style="flex-wrap:wrap"><button class="small" style="flex:1 0 30%">いつもの世界</button>`;
    for(const T of WP.list)if(T.gen)r+=`<button class="small" data-t="${T.id}" style="flex:1 0 30%">${T.name}</button>`;
    r+=`</div></div><p class="note" id="nw-wtype-note" style="text-align:left;margin-top:-4px"></p>`;row.innerHTML=r;before.parentNode.insertBefore(row,before.nextSibling);
    for(const b of row.querySelectorAll('button'))b.onclick=()=>{WPN.type=b.dataset.t||null;if(WPN.type&&!$('nw-name').value.trim())$('nw-name').value=WP.by[WPN.type].name;wpSyncNW();};}
  wpSyncUI();}
function wpSyncUI(){if(!document.getElementById('wp-sec'))return;const S=wpS(),on=wpOn();
  $('wp-on').classList.toggle('on',S.on);$('wp-off').classList.toggle('on',!S.on);$('wp-list').style.opacity=S.on?'1':'0.45';
  for(const T of WP.list){const m=S.m[T.id],mo=!(m&&m.on===false);$('wp-'+T.id+'-on').classList.toggle('on',mo);$('wp-'+T.id+'-off').classList.toggle('on',!mo);}
  for(const b of document.querySelectorAll('#wp-sec .wp-opt'))b.classList.toggle('on',String(wpOpt(b.dataset.id,b.dataset.k))===b.dataset.v);
  for(const b of document.querySelectorAll('#wp-sec .wp-go')){const ok=on&&wpMOn(b.dataset.id);b.disabled=!ok;b.style.opacity=ok?'1':'0.5';}
  wpSyncNW();}
{const _om=openModScreen;openModScreen=function(){const r=_om.apply(this,arguments);try{wpBuildUI();wpSyncUI();}catch(e){console.error(e);}return r;};}
{const _onw=typeof openNewWorld==='function'?openNewWorld:null;if(_onw)openNewWorld=function(){WPN.type=null;const r=_onw.apply(this,arguments);try{wpBuildUI();wpSyncNW();}catch(e){}return r;};}
setTimeout(()=>{try{wpBuildUI();}catch(e){console.error(e);}},0);
// ---------------------------------------------------------------- screen effects for the horror worlds
// a dark edge around the view (vignette) and a short flash (a scare, a hit)
const WPV={v:0,f:0,fc:'255,255,255'};
function wpScr(){let el=document.getElementById('wp-vig');if(!el){el=document.createElement('div');el.id='wp-vig';el.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:none';document.body.appendChild(el);
  const f=document.createElement('div');f.id='wp-flash';f.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0';document.body.appendChild(f);}return el;}
function wpFlash(rgb,k){WPV.fc=rgb||'255,255,255';WPV.f=Math.max(WPV.f,k||1);}
XMOD_TICK.push(dt=>{const T=wpWT(),want=state==='play'&&T&&T.vignette?T.vignette():0;WPV.v+=(want-WPV.v)*Math.min(1,dt*2);WPV.f=Math.max(0,WPV.f-dt*2.2);
  if(WPV.v<0.01&&WPV.f<0.01&&!document.getElementById('wp-vig'))return;const el=wpScr(),f=document.getElementById('wp-flash');
  el.style.background=`radial-gradient(ellipse at center,rgba(0,0,0,0) 35%,rgba(0,0,0,${(0.92*WPV.v).toFixed(3)}) 100%)`;el.style.opacity=WPV.v>0.01?'1':'0';
  f.style.background=`rgb(${WPV.fc})`;f.style.opacity=(Math.min(1,WPV.f)*0.85).toFixed(3);});
// is the player looking at this point (and can see it)?
function wpLooking(p,cosA){const e=[player.pos[0],player.pos[1]+1.62,player.pos[2]],dx=p[0]-e[0],dy=p[1]-e[1],dz=p[2]-e[2],d=Math.hypot(dx,dy,dz)||1;
  const cp=Math.cos(player.pitch),fx=Math.sin(player.yaw)*cp,fy=Math.sin(player.pitch),fz=-Math.cos(player.yaw)*cp;
  if((dx*fx+dy*fy+dz*fz)/d<(cosA||0.8))return false;return typeof canSee==='function'?canSee(e,p):true;}
// the height of the ground at x,z (top of the highest solid block + 1), or -1
function wpGroundY(x,z){const c=world.getChunk(Math.floor(x)>>4,Math.floor(z)>>4);if(!c)return-1;return c.hmap[((Math.floor(z)&15)<<4)|(Math.floor(x)&15)];}
// the first words when you arrive in one of these worlds
const WP_HINT={sky:'足元に気をつけて。島の端から落ちると、雲の下の暗い海へ。',forest:'巨木のはしごを登れば、枝の上の道を歩ける。',glacier:'クレバスに注意。晴れた夜は空を見上げてみよう。',
  coral:'海にもぐると、サンゴ礁と魚の群れが見える。',canyon:'谷底には川とオアシスがある。サソリに注意。',fog:'……振り返らないで。',under:'松明を大切に。走る音は「何か」に聞こえる。',redmoon:'夜が来る前に、身を守る準備を。'};
{const _msg=message;message=function(t,ms){try{if(world&&world.wtype&&WP.by[world.wtype]&&typeof t==='string'&&/まずは木を|左下の/.test(t)&&curDim===0){const T=WP.by[world.wtype];return _msg.call(this,T.name+'：'+(WP_HINT[T.id]||''),5000);}}catch(e){}return _msg.apply(this,arguments);};}

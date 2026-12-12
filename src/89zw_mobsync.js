// ================================================================ 共有モブ（マルチプレイでモブを1つにそろえる）
// In a shared world the host's game is the only one that spawns and moves creatures. Five times a second it sends
// every guest the creatures near them (and the mobs' arrows and fireballs in flight); the guests draw exactly those.
//  - A creature goes after whichever player is nearest: the host runs its brain with that player "standing in" for
//    the host's own player (msySwapIn), and anything that would hurt the host then goes to that guest instead.
//  - A guest's sword or arrow on a creature is sent to the host, which applies it; the guest who kills it gets the drops.
//  - Monsters also spawn around guests, as long as the host's world is loaded there. A guest who walks out of the
//    host's loaded area has their own creatures again until they come back (the host says who it covers).
//  - The time of day comes from the host too, so night falls for everyone together.
const MSY={T:0,shared:false,lastRx:0,cov:false,prox:new Map(),swap:null,myHits:new Map(),ghosts:[],sentT:0,dropped:new Set()};
const MSY_KEYS=['pos','vel','dead','sprint','sneak','flying','riding','fx','yaw','pitch','invuln'];
function msyHostOn(){return MP.active&&MP.isHost&&MP.remotes.size>0&&!!world&&!world.arena&&!(typeof DUEL!=='undefined'&&DUEL.on)&&state!=='title';}
function msyGuest(){return MP.active&&!MP.isHost&&MSY.shared;}
function msyMyId(){try{return MP.kind==='room'?RoomNet.myPeer:(Online.peer&&Online.peer.id);}catch(e){return null;}}
// ---- the host: which guests its loaded world covers
function msyMeshed(x,z){const c=world.getChunk(Math.floor(x)>>4,Math.floor(z)>>4);return!!(c&&c.meshed);}
function msyCovered(){const out=[];if(!msyHostOn())return out;
  for(const r of MP.remotes.values()){if(!r.pos||(r.d|0)!==curDim){r.msyCov=false;continue;}const[x,,z]=r.pos,m=r.msyCov?8:20;
    r.msyCov=msyMeshed(x,z)&&msyMeshed(x+m,z)&&msyMeshed(x-m,z)&&msyMeshed(x,z+m)&&msyMeshed(x,z-m);if(r.msyCov)out.push(r);}
  return out;}
// ---- standing a guest in for the host's player while creatures think about them
function msySwapIn(r){const s={};for(const k of MSY_KEYS)s[k]=player[k];
  player.pos=r.pos.slice();player.vel=[0,0,0];player.dead=!!r.dz;player.sprint=false;player.sneak=!!r.sneak;player.flying=false;player.riding=null;
  player.fx={};player.yaw=r.yaw||0;player.pitch=r.pitch||0;player.invuln=0;MSY.swap={r,save:s,hits:[]};}
function msySwapOut(){const S=MSY.swap;if(!S)return;const kb=player.vel.slice(),fx=player.fx;for(const k in S.save)player[k]=S.save[k];MSY.swap=null;
  const fxl=Object.entries(fx||{}).map(([k,v])=>[k,v.lvl|0,Math.round(v.t||0)]).slice(0,6);
  if(fxl.length&&typeof renderEffects==='function')renderEffects();
  if(S.hits.length||Math.hypot(kb[0],kb[1],kb[2])>0.01||fxl.length)msyTo(S.r.id,{k:'h',h:S.hits.slice(0,8),kb:kb.map(v=>Math.round(v*100)/100),fx:fxl});}
{const _h=hurt;hurt=function(n,cause,src){if(MSY.swap){MSY.swap.hits.push([Math.max(0,Math.min(40,+n||0)),String(cause||'mob').slice(0,24),Array.isArray(src)?src.map(v=>Math.round(v*10)/10):null]);return true;}return _h.apply(this,arguments);};}
{const _m=message;message=function(){if(MSY.swap)return;return _m.apply(this,arguments);};}
// ---- the host: creatures think with the nearest player in mind
{const _u=updateMobs;updateMobs=function(dt,sky){
  if(msyGuest())return msyGuestUpdate(dt);
  if(!msyHostOn())return _u.apply(this,arguments);
  const R=msyCovered();if(!R.length)return _u.apply(this,arguments);
  const all=mobs.splice(0),groups=[[]].concat(R.map(()=>[]));
  for(const m of all){let bi=0;
    if(!(m.rider===player||m.tame||m.leashed||m.def.move==='boss')){let bd=(m.pos[0]-player.pos[0])**2+(m.pos[2]-player.pos[2])**2;
      R.forEach((r,i)=>{const d=(m.pos[0]-r.pos[0])**2+(m.pos[2]-r.pos[2])**2;if(d<bd){bd=d;bi=i+1;}});}
    groups[bi].push(m);}
  const out=[];
  for(let g=0;g<groups.length;g++){if(!groups[g].length)continue;mobs.push(...groups[g]);
    if(g>0)msySwapIn(R[g-1]);try{_u.call(this,dt,sky);}finally{if(g>0)msySwapOut();}out.push(...mobs.splice(0));}
  mobs.push(...out);};}
// monsters spawn around the guests too (the limit grows with the players)
{const _s=trySpawnWalkers;trySpawnWalkers=function(dt,sky){
  if(msyGuest())return;
  const r0=_s.apply(this,arguments);
  if(msyHostOn()){MSY.spT=(MSY.spT||0)-dt;if(MSY.spT<=0){MSY.spT=1;const R=msyCovered(),keep=spawnTimer;
    for(const r of R){if(r.dz)continue;spawnTimer=0;msySwapIn(r);try{_s.call(this,0,sky);}finally{msySwapOut();}}spawnTimer=keep;}}
  return r0;};}
{const _c=monsterCap;monsterCap=function(){const c=_c.apply(this,arguments);return msyHostOn()?c*(1+msyCovered().length):c;};}
{const _t=tickSpawners;tickSpawners=function(){if(msyGuest())return;return _t.apply(this,arguments);};}
{const _o=onChunkCreated;onChunkCreated=function(c){if(msyGuest()){c.spawns=null;return;}return _o.apply(this,arguments);};}
// the mobs' arrows and fireballs hit guests too
{const _p=updateMobProjs;updateMobProjs=function(dt){
  if(msyGuest())return msyGhostUpdate(dt,_p);
  if(msyHostOn()){const R=msyCovered();
    if(R.length)for(let i=mprojs.length-1;i>=0;i--){const q=mprojs[i];if(!q.owner||!q.owner.def)continue;
      const np=[q.pos[0]+q.vel[0]*dt,q.pos[1]+q.vel[1]*dt,q.pos[2]+q.vel[2]*dt];let hit=null,at=null;
      for(const r of R){if(r.dz)continue;const p=r.pos;
        for(let k=1;k<=4&&!hit;k++){const t=k/4,x=q.pos[0]+(np[0]-q.pos[0])*t,y=q.pos[1]+(np[1]-q.pos[1])*t,z=q.pos[2]+(np[2]-q.pos[2])*t;
          if(x>p[0]-0.45&&x<p[0]+0.45&&z>p[2]-0.45&&z<p[2]+0.45&&y>p[1]-0.1&&y<p[1]+1.9){hit=r;at=[x,y,z];}}
        if(hit)break;}
      if(hit){msySwapIn(hit);try{mprojHit(q,at,null);}finally{msySwapOut();}mprojs.splice(i,1);}}}
  return _p.apply(this,arguments);};}
// a guest killed it: the drops are theirs
{const _d=mobDrops;mobDrops=function(m){if(m&&m.killer==='remote'&&!m.huid)return;return _d.apply(this,arguments);};}
// ---- sending
function msyPack(m){let f=0;if(m.baby)f|=1;if(m.hurtT>0.2)f|=2;if(m.deathT>0)f|=4;if(m.onFire>0||m.burnT>0)f|=8;if(m.sheared)f|=16;if(m.tame)f|=32;if(m.saddled)f|=64;
  if(m.aim)f|=128;if(m.sit)f|=256;if(m.fuse>0)f|=512;if(m.swingT>0.15)f|=1024;if(m.graze>0)f|=2048;if(m.charged)f|=4096;
  const e={};if(m.size)e.s=m.size;if(m.wool)e.w=m.wool;if(m.held)e.h=m.held;if(m.name)e.n=String(m.name).slice(0,24);if(m.fuse>0)e.f=Math.round(m.fuse*100)/100;
  const r1=v=>Math.round(v*100)/100;
  return[m.uid,m.type,r1(m.pos[0]),r1(m.pos[1]),r1(m.pos[2]),r1(m.yaw),r1(m.headYaw||0),Math.round(m.hp*10)/10,f,Object.keys(e).length?e:0,r1(m.headPitch||0)];}
function msySend(o){const net=msyNet();if(!net)return;
  if(MP.kind==='room'){if(RoomNet.room)RoomNet.room.emit('mob',o).catch(e=>{if(!MSY.warned&&e&&e.code==='not_permitted'){MSY.warned=true;}});}
  else if(Online.isHost)Online._bcast(Object.assign({t:'mob'},o));else Online._toHost(Object.assign({t:'mob'},o));}
function msyTo(id,o){o.to=id;if(MP.kind==='room')msySend(o);else{try{Online._send(Online.conns[id],Object.assign({t:'mob'},o));}catch(e){}}}
function msyNet(){return MP.active?mpNet():null;}
XMOD_TICK.push(dt=>{
  if(!MP.active)return;
  // the host: a picture of the creatures near the guests, 5 times a second
  if(msyHostOn()){MSY.T-=dt;if(MSY.T>0)return;MSY.T=0.2;const R=msyCovered();
    const near=p=>R.some(r=>Math.abs(p[0]-r.pos[0])<80&&Math.abs(p[2]-r.pos[2])<80);
    const ms=[];for(const m of mobs){if(m.def.move==='boss'&&m.type==='dragon'){if(near(m.pos))ms.push(msyPack(m));continue;}if(near(m.pos))ms.push(msyPack(m));if(ms.length>=90)break;}
    const qs=[];for(const q of mprojs){if(q.ghost||!near(q.pos))continue;qs.push([q.kind,...q.pos.map(v=>Math.round(v*100)/100),...q.vel.map(v=>Math.round(v*100)/100),q.g||0]);if(qs.length>=30)break;}
    msySend({k:'s',d:curDim,c:R.map(r=>r.id),tm:Math.round(dayTime*10000)/10000,m:ms,q:qs});return;}
  // a guest: am I in the host's world? (no picture for 2 seconds: my own creatures again)
  if(!MP.isHost){const want=MSY.cov&&performance.now()-MSY.lastRx<2000;if(want!==MSY.shared)msySetShared(want);}
});
// ---- receiving
function msyRecv(o,fromId){if(!o||typeof o!=='object')return;
  if(o.k==='s'&&!MP.isHost){if((o.d|0)!==curDim||!Array.isArray(o.m)){MSY.cov=false;return;}const me=msyMyId();
    MSY.cov=Array.isArray(o.c)&&o.c.includes(me);MSY.lastRx=performance.now();
    if(isFinite(o.tm)&&gameRules.doDaylightCycle!==false){const t=((+o.tm)%1+1)%1;let dd=t-dayTime;dd-=Math.round(dd);if(Math.abs(dd)>0.002)dayTime=t;}
    if(MSY.cov){if(!MSY.shared)msySetShared(true);msyApply(o.m,Array.isArray(o.q)?o.q:[]);}return;}
  if(o.k==='h'&&!MP.isHost){if(o.to!==msyMyId())return;
    for(const h of Array.isArray(o.h)?o.h.slice(0,8):[]){if(!Array.isArray(h))continue;const n=Math.max(0,Math.min(40,+h[0]||0));if(n>0)hurt(n,String(h[1]||'mob').slice(0,24),Array.isArray(h[2])&&h[2].length===3&&h[2].every(Number.isFinite)?h[2]:null);}
    if(Array.isArray(o.kb)&&o.kb.length===3&&o.kb.every(Number.isFinite)&&mode==='survival'&&!player.dead){for(let i=0;i<3;i++)player.vel[i]+=Math.max(-14,Math.min(14,o.kb[i]));}
    for(const f of Array.isArray(o.fx)?o.fx.slice(0,6):[]){if(Array.isArray(f)&&typeof f[0]==='string'&&mode==='survival'&&!player.dead)addEffect(player,f[0],f[1]|0,Math.max(1,Math.min(120,+f[2]||5)));}
    return;}
  if(o.k==='x'&&MP.isHost){   // a guest hit a creature
    const m=mobs.find(z=>z.uid===o.u);if(!m||m.deathT>0)return;const r=MP.remotes.get(fromId);
    if(r&&Math.hypot(m.pos[0]-r.pos[0],m.pos[2]-r.pos[2])>40)return;   // too far to be true
    const dmg=Math.max(0,Math.min(40,+o.dmg||0)),dir=Array.isArray(o.dir)&&o.dir.length===3&&o.dir.every(Number.isFinite)?o.dir.map(v=>Math.max(-3,Math.min(3,v))):null;
    if(o.fire)m.onFire=Math.max(m.onFire||0,4);
    mobHurt(m,dmg,dir,o.s==='proj'?'proj':'player');if(m.hp<=0)m.killer='remote';}}
// ---- a guest: drawing the host's creatures
function msySetShared(on){MSY.shared=on;
  if(on){for(let i=mobs.length-1;i>=0;i--)if(!mobs[i].huid)mobs.splice(i,1);for(let i=mprojs.length-1;i>=0;i--)if(mprojs[i].owner&&mprojs[i].owner.def)mprojs.splice(i,1);}
  else{for(let i=mobs.length-1;i>=0;i--)if(mobs[i].huid)mobs.splice(i,1);MSY.prox.clear();for(let i=mprojs.length-1;i>=0;i--)if(mprojs[i].ghost)mprojs.splice(i,1);}}
function msyApply(list,qs){const seen=new Set(),now=performance.now();
  for(const a of list.slice(0,120)){if(!Array.isArray(a)||a.length<9)continue;const[u,type,x,y,z,yaw,hy,hp,f,e,hp2]=a;
    if(!MOB[type]||![x,y,z,yaw].every(Number.isFinite))continue;seen.add(u);let m=MSY.prox.get(u);const ex=e&&typeof e==='object'?e:{};
    if(!m){m=makeMob(type,x,y,z,{size:ex.s|0||undefined,baby:!!(f&1)});m.huid=u;m.persist=true;m.yaw=yaw;m.tgt=[x,y,z];m.walk=0;m.walkAmp=0;
      if(f&1){m.age=-1e9;}MSY.prox.set(u,m);mobs.push(m);}
    m.tgt=[x,y,z];m.tyaw=yaw;m.thy=+hy||0;m.thp=+hp2||0;m.hp=+hp||0;
    if(!!(f&1)!==!!m.baby)setBaby(m,!!(f&1));if(m.baby)m.age=-1e9;
    if(f&2){if(!(m.hurtT>0.25)){m.hurtT=0.4;}}
    if(f&4){if(!(m.deathT>0)){m.deathT=0.0001;mobSound(m,'die');msyMaybeDrops(m);}}
    m.onFire=f&8?1:0;m.sheared=!!(f&16);m.tame=!!(f&32);m.saddled=!!(f&64);m.aim=!!(f&128);m.sit=!!(f&256);m.swingT=f&1024?0.3:Math.max(0,(m.swingT||0));m.graze=f&2048?0.5:0;m.charged=!!(f&4096);
    m.fuse=ex.f||0;if(ex.w)m.wool=ex.w;m.held=ex.h||m.held;if(ex.n)m.name=ex.n;if(ex.s&&m.size!==ex.s){m.size=ex.s;m.hw=0.26*m.size;m.hh=0.52*m.size;}
    m.rxT=now;}
  for(const[u,m]of MSY.prox)if(!seen.has(u)){
    if(m.deathT>0&&m.deathT<0.7)continue;   // let it finish falling over
    if(!m.deathT&&MSY.myHits.has(u)&&now-MSY.myHits.get(u)<1500&&m.hp<=1)msyMaybeDrops(m);
    MSY.prox.delete(u);const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);}
  // their arrows and fireballs, just to see
  for(let i=mprojs.length-1;i>=0;i--)if(mprojs[i].ghost)mprojs.splice(i,1);
  for(const q of qs.slice(0,40)){if(!Array.isArray(q)||q.length<8||typeof q[0]!=='string'||!q.slice(1,8).every(Number.isFinite))continue;
    mprojs.push({kind:q[0].slice(0,10),pos:[q[1],q[2],q[3]],vel:[q[4],q[5],q[6]],g:q[7],age:0,ghost:true,owner:null,dmg:0});}}
function msyMaybeDrops(m){const u=m.huid;if(MSY.dropped.has(u))return;const t=MSY.myHits.get(u);if(!t||performance.now()-t>2500)return;
  MSY.dropped.add(u);try{const s=m.pos.slice();mobDrops(m);m.pos=s;}catch(e){}if(MSY.dropped.size>500)MSY.dropped.clear();}
function msyGuestUpdate(dt){const k=1-Math.exp(-12*dt);
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(!m.huid){mobs.splice(i,1);continue;}
    m.t=(m.t||0)+dt;m.hurtT=Math.max(0,(m.hurtT||0)-dt);m.swingT=Math.max(0,(m.swingT||0)-dt);
    if(m.deathT>0){m.deathT+=dt;if(m.deathT>0.75){mobs.splice(i,1);MSY.prox.delete(m.huid);puff(m.pos[0],m.pos[1]+m.hh*0.4,m.pos[2],Math.min(16,6+m.hw*8));}continue;}
    const t=m.tgt||m.pos,dx=t[0]-m.pos[0],dy=t[1]-m.pos[1],dz=t[2]-m.pos[2],far=Math.hypot(dx,dy,dz)>8;
    const ox=m.pos[0],oz=m.pos[2];
    if(far)m.pos=t.slice();else{m.pos[0]+=dx*k;m.pos[1]+=dy*k;m.pos[2]+=dz*k;}
    let d=(m.tyaw||0)-m.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));m.yaw+=d*k;
    m.headYaw=lerp(m.headYaw||0,m.thy||0,k);m.headPitch=lerp(m.headPitch||0,m.thp||0,k);
    const hs=far?0:Math.hypot(m.pos[0]-ox,m.pos[2]-oz)/Math.max(dt,1e-3);
    m.walk+=hs*dt*(m.hw>0.5?1.5:m.hh<1?2.6:1.25);m.walkAmp=lerp(m.walkAmp||0,Math.min(1,hs/2),1-Math.exp(-8*dt));
    m.onGround=true;m.vel=[0,0,0];
    if(m.onFire>0&&Math.random()<dt*10)fxBits([m.pos[0],m.pos[1]+m.hh*0.5,m.pos[2]],T.FIREBALL,1,0.4,0.08);}}
function msyGhostUpdate(dt,orig){
  // my own thrown things work as usual; the host's creatures' shots only fly
  const gh=[];for(let i=mprojs.length-1;i>=0;i--)if(mprojs[i].ghost)gh.push(mprojs.splice(i,1)[0]);
  try{orig(dt);}finally{for(const q of gh){q.age+=dt;q.vel[1]-=q.g*dt;q.pos[0]+=q.vel[0]*dt;q.pos[1]+=q.vel[1]*dt;q.pos[2]+=q.vel[2]*dt;
    const id=world.getBlock(Math.floor(q.pos[0]),Math.floor(q.pos[1]),Math.floor(q.pos[2]));if(q.age<3&&!SOLID[id])mprojs.push(q);}}}
// ---- a guest hits one of the host's creatures: tell the host (the host decides; hp comes back in the picture)
{const _h=mobHurt;mobHurt=function(m,dmg,dir,src){
  if(m&&m.huid){if(m.deathT>0)return;
    if(src==='player'||src==='proj'){MSY.myHits.set(m.huid,performance.now());m.hurtT=0.4;mobSound(m,'hurt');
      if(typeof hpPop==='function')try{hpPop(m,Math.min(m.hp,+dmg||0));}catch(e){}
      msySend({k:'x',u:m.huid,dmg:Math.round((+dmg||0)*100)/100,dir:Array.isArray(dir)?dir.map(v=>Math.round(v*100)/100):null,s:src,fire:m.onFireHit?1:0});}
    return;}
  return _h.apply(this,arguments);};}
{const _i=interactMob;interactMob=function(m){if(m&&m.huid){toast('マルチプレイ中は、動物に乗る・エサをやるなどはホストだけができます');return true;}return _i.apply(this,arguments);};}
// ---- the two connections
(function(){
  if(typeof Online!=='undefined'){const hr=Online._hostRecv,gr=Online._guestRecv;
    Online._hostRecv=function(c,m){if(m&&m.t==='mob'){if(this.players[c.peer])msyRecv(m,c.peer);return;}return hr.call(this,c,m);};
    Online._guestRecv=function(m){if(m&&m.t==='mob'){msyRecv(m,'host');return;}return gr.call(this,m);};}
  if(typeof RoomNet!=='undefined'){const op=RoomNet._open;
    RoomNet._open=async function(code,name){const r=await op.call(this,code,name);
      try{this.room.on('mob',m=>{if(m.sameTab)return;const d=m.data||{};if(d.k==='s'||d.k==='h'){if(!this.isHost)msyRecv(d,m.peer);}else if(d.k==='x'&&this.isHost)msyRecv(d,m.peer);});}catch(e){}return r;};}
})();
// leaving: back to my own creatures
{const _q=quitToTitle;quitToTitle=function(){MSY.shared=false;MSY.cov=false;MSY.prox.clear();return _q.apply(this,arguments);};}

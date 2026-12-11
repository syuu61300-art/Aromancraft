// ================================================================ dimensions: overworld / the Nether / the End, and the portals between them
let portalBuilding=false,curDim=0,worlds=[null,null,null],dimTravel=false,portalT=0,portalCD=0;
function dimWorld(d){
  if(d===curDim&&world)worlds[d]=world;
  if(!worlds[d]){const w=new World(worlds[0]?worlds[0].seed:world.seed);w.dim=d;if(d===2)w.endState={dragonDead:false,eggTaken:false,crystals:null,fought:false};
    w.onEdit=(x,y,z,id)=>{if(typeof mpOnLocalEdit==='function')mpOnLocalEdit(x,y,z,id);plantCheckAround(x,y,z);portalCheckAround(x,y,z);};worlds[d]=w;}
  return worlds[d];
}
// move the player to another dimension (pos = where to stand; generated synchronously around it)
function switchDim(d,pos,opt){
  opt=opt||{};
  if(d!==curDim){
    swapWorld(d);
  }
  player.pos=pos.slice();player.vel=[0,0,0];player.fall=0;player.windY=undefined;
  dimTravel=true;portalT=0;portalCD=3;
  beginLoading(opt.text||(DIM_NAMES[d]+'へ移動中…'));
  sfx.portalTravel&&sfx.portalTravel();
}
// creatures you care about (tamed, named, fed, placed) stay in their own dimension
const keepMob=m=>m.deathT<=0&&!m.gone&&m.type!=='dragon'&&m.type!=='crystal'&&(m.tame||m.name||m.persist);
function mobSave(m){return{t:m.type,p:m.pos.map(v=>Math.round(v*100)/100),y:Math.round(m.yaw*100)/100,hp:Math.round(m.hp*10)/10,tm:m.tame?1:0,b:m.baby?Math.round(m.age):undefined,n:m.name||undefined,sh:m.sheared?1:0,w:m.wool||0,sz:m.size||0,sit:m.sit?1:0,nai:m.noAI?1:0};}
function mobLoad(o){if(!o||!MOB[o.t]||!Array.isArray(o.p)||o.p.length!==3||!o.p.every(isFinite))return null;
  const m=addMob(o.t,+o.p[0],+o.p[1],+o.p[2],{persist:true,baby:o.b!==undefined,size:o.sz||undefined});if(!m)return null;
  m.yaw=+o.y||0;if(o.hp>0)m.hp=Math.min(m.maxHp,+o.hp);m.tame=!!o.tm;if(o.b!==undefined)m.age=Math.min(-1,+o.b||-1);if(typeof o.n==='string')m.name=o.n.slice(0,40);m.sheared=!!o.sh;if(o.w&&BLOCKS[o.w])m.wool=o.w;m.sit=!!o.sit;m.noAI=!!o.nai;return m;}
function swapWorld(d){
  world.keepMobs=mobs.filter(keepMob).slice(0,200).map(mobSave);
  for(const c of world.chunks.values()){freeMesh(c.solid);freeMesh(c.water);}world.chunks.clear();world.urgent.clear();
  worlds[curDim]=world;const w=dimWorld(d);curDim=d;world=w;
  mobs.length=0;items.length=0;projs.length=0;primed.length=0;particles.length=0;eyes.length=0;
  if(typeof dragonReset==='function')dragonReset();
  for(const o of world.keepMobs||[])mobLoad(o);world.keepMobs=null;
}
function ensureChunksAround(x,z,r){for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const cx=(x>>4)+dx,cz=(z>>4)+dz;if(!world.getChunk(cx,cz)){const c=world.createChunk(cx,cz);onChunkCreated(c);}}}
// ---------------------------------------------------------------- the Nether portal
// a frame of obsidian (inside 2..21 wide, 3..21 tall), lit with flint and steel
function findPortalFrame(x,y,z){
  for(const ax of[0,2]){                 // the frame lies in the X–Y plane (ax=0) or the Z–Y plane (ax=2)
    const get=(u,v)=>ax===0?world.getBlock(x+u,y+v,z):world.getBlock(x,y+v,z+u);
    const isAir=id=>id===0||id===B.NETHER_PORTAL||CROSS[id]&&!LIGHT[id];
    if(!isAir(get(0,0)))continue;
    let v0=0;while(v0>-22&&isAir(get(0,v0-1)))v0--;if(get(0,v0-1)!==B.OBSIDIAN)continue;
    let u0=0;while(u0>-22&&isAir(get(u0-1,v0)))u0--;if(get(u0-1,v0)!==B.OBSIDIAN)continue;
    let w=0;while(w<22&&isAir(get(u0+w,v0)))w++;if(get(u0+w,v0)!==B.OBSIDIAN||w<2||w>21)continue;
    let h=0;while(h<22&&isAir(get(u0,v0+h)))h++;if(get(u0,v0+h)!==B.OBSIDIAN||h<3||h>21)continue;
    let ok=true;
    for(let u=0;u<w&&ok;u++){if(get(u0+u,v0-1)!==B.OBSIDIAN||get(u0+u,v0+h)!==B.OBSIDIAN)ok=false;for(let v=0;v<h&&ok;v++)if(!isAir(get(u0+u,v0+v)))ok=false;}
    for(let v=0;v<h&&ok;v++)if(get(u0-1,v0+v)!==B.OBSIDIAN||get(u0+w,v0+v)!==B.OBSIDIAN)ok=false;
    if(!ok)continue;
    const cells=[];for(let u=0;u<w;u++)for(let v=0;v<h;v++)cells.push(ax===0?[x+u0+u,y+v0+v,z]:[x,y+v0+v,z+u0+u]);
    return cells;
  }
  return null;
}
function lightPortal(x,y,z){
  if(curDim===2)return false;
  const cells=findPortalFrame(x,y,z);if(!cells)return false;
  portalBuilding=true;try{for(const[a,b,c]of cells)world.setBlock(a,b,c,B.NETHER_PORTAL);}finally{portalBuilding=false;}
  sfx.portalOpen&&sfx.portalOpen([x+0.5,y+0.5,z+0.5]);return true;
}
// a portal disappears when its frame is broken
function portalCheckAround(x,y,z){
  if(portalBuilding)return;
  const q=[[x,y,z]];const seen=new Set();let n=0;
  for(const[dx,dy,dz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=x+dx,Y=y+dy,Z=z+dz;if(world.getBlock(X,Y,Z)!==B.NETHER_PORTAL)continue;
    // a portal block must have portal or obsidian on both sides along one horizontal axis and vertically
    const ok=id=>id===B.NETHER_PORTAL||id===B.OBSIDIAN;
    const vert=ok(world.getBlock(X,Y+1,Z))&&ok(world.getBlock(X,Y-1,Z)),hx=ok(world.getBlock(X+1,Y,Z))&&ok(world.getBlock(X-1,Y,Z)),hz=ok(world.getBlock(X,Y,Z+1))&&ok(world.getBlock(X,Y,Z-1));
    if(!(vert&&(hx||hz))){const st=[[X,Y,Z]];while(st.length&&n<600){const[a,b,c]=st.pop();const k=a+','+b+','+c;if(seen.has(k))continue;seen.add(k);
      if(world.getBlock(a,b,c)!==B.NETHER_PORTAL)continue;world.setBlock(a,b,c,0);n++;
      for(const[ex,ey,ez]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])st.push([a+ex,b+ey,c+ez]);}}}
}
function findPortalNear(x,z,y0,R){
  let best=null,bd=1e9;
  for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const X=x+dx,Z=z+dz;for(let y=2;y<H-4;y++){if(world.getBlock(X,y,Z)===B.NETHER_PORTAL&&world.getBlock(X,y-1,Z)!==B.NETHER_PORTAL){const d=dx*dx+dz*dz+(y-y0)*(y-y0)*0.25;if(d<bd){bd=d;best=[X+0.5,y,Z+0.5];}}}}
  return best;
}
function buildPortalAt(x,z){
  // find a floor with room for a 4x5 frame; otherwise carve a platform at a safe height
  let y0=-1;
  const lo=curDim===1?NL+2:SEA,hi=curDim===1?110:H-8;
  const roomAt=(X,Y,Z)=>{for(let u=-1;u<=2;u++)for(let v=0;v<5;v++)for(let w=-1;w<=1;w++){const id=world.getBlock(X+u,Y+v,Z+w);if(SOLID[id]||LIQUID[id])return false;}
    for(let u=-1;u<=2;u++)if(!SOLID[world.getBlock(X+u,Y-1,Z)])return false;return true;};
  for(let r=0;r<10&&y0<0;r++)for(let dz=-r;dz<=r&&y0<0;dz++)for(let dx=-r;dx<=r&&y0<0;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    for(let y=lo;y<hi;y++)if(roomAt(x+dx,y,z+dz)){x+=dx;z+=dz;y0=y;break;}}
  if(y0<0){y0=curDim===1?70:Math.max(SEA+2,world.hAt(x,z)+1);
    for(let u=-2;u<=3;u++)for(let w=-2;w<=2;w++){world.setBlock(x+u,y0-1,z+w,curDim===1?B.NETHERRACK:B.COBBLE);for(let v=0;v<5;v++)world.setBlock(x+u,y0+v,z+w,0);}}
  portalBuilding=true;try{for(let u=-1;u<=2;u++)for(let v=-1;v<=4;v++){const frame=u===-1||u===2||v===-1||v===4;world.setBlock(x+u,y0+v,z,frame?B.OBSIDIAN:B.NETHER_PORTAL);}}finally{portalBuilding=false;}
  return[x+0.5,y0,z+0.5];
}
function netherTravel(){
  const to=curDim===1?0:1,k=curDim===1?8:1/8,x=Math.floor(player.pos[0]*k),z=Math.floor(player.pos[2]*k);
  // switch first, then find or build the far portal
  swapWorld(to);
  ensureChunksAround(x,z,2);
  const y0=curDim===1?64:player.pos[1];
  let p=findPortalNear(x,z,y0,curDim===1?16:28);
  if(!p)p=buildPortalAt(x,z);
  switchDim(to,p,{text:(to===1?'ネザー':'オーバーワールド')+'へ移動中…'});
}
// ---------------------------------------------------------------- the End portal
function placeEye(x,y,z){
  if(world.getBlock(x,y,z)!==B.END_FRAME)return false;
  world.setBlock(x,y,z,B.END_FRAME_EYE);sfx.eyePlace&&sfx.eyePlace([x+0.5,y+1,z+0.5]);
  // a ring of 12 framed eyes around an empty 3x3 opens the portal
  for(let cz=z-4;cz<=z+4;cz++)for(let cx=x-4;cx<=x+4;cx++){
    let ok=true;
    for(let i=-1;i<=1&&ok;i++){if(world.getBlock(cx+i,y,cz-2)!==B.END_FRAME_EYE||world.getBlock(cx+i,y,cz+2)!==B.END_FRAME_EYE||world.getBlock(cx-2,y,cz+i)!==B.END_FRAME_EYE||world.getBlock(cx+2,y,cz+i)!==B.END_FRAME_EYE)ok=false;}
    if(!ok)continue;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)world.setBlock(cx+dx,y,cz+dz,B.END_PORTAL);
    sfx.endPortalOpen&&sfx.endPortalOpen([cx+0.5,y,cz+0.5]);toast('エンドポータルが開いた！');return true;
  }
  return true;
}
function endTravel(){
  if(curDim===2){const sp=spawnPoint.slice();swapWorld(0);ensureChunksAround(Math.floor(sp[0]),Math.floor(sp[2]),1);switchDim(0,sp,{text:'オーバーワールドへ戻っています…'});return;}
  switchDim(2,[100.5,49,0.5],{text:'ジ・エンドへ移動中…'});
}
// ---------------------------------------------------------------- the guiding eye: thrown, it floats off toward the stronghold
const eyes=[];
function throwEye(){
  if(curDim!==0){toast('ここでは導きの眼は反応しない');return;}
  const S=world.stronghold(),o=[0,0,0];eyePos(o);
  eyes.push({pos:o.slice(),tx:S.x+0.5,tz:S.z+0.5,t:0});consumeHeld(1);sfx.eyeThrow&&sfx.eyeThrow(o);startSwing();
}
function updateEyes(dt){
  for(let i=eyes.length-1;i>=0;i--){const e=eyes[i];e.t+=dt;
    const dx=e.tx-e.pos[0],dz=e.tz-e.pos[2],d=Math.hypot(dx,dz)||1,sp=Math.min(1,d/12)*6;
    e.pos[0]+=dx/d*sp*dt;e.pos[2]+=dz/d*sp*dt;e.pos[1]+=(e.t<1.6?2.2:-1.2)*dt;
    if(Math.random()<0.6)particles.push({x:e.pos[0],y:e.pos[1],z:e.pos[2],vx:(Math.random()-0.5)*0.3,vy:0.2,vz:(Math.random()-0.5)*0.3,life:0.5,tile:T.SMOKE,u:0,v:0,s:0.05,smoke:true});
    if(e.t>2.8){eyes.splice(i,1);if(Math.random()<0.8){spawnItem(e.pos[0],e.pos[1],e.pos[2],I.GUIDE_EYE,1,0,0,0,0);sfx.pop();}else{sfx.glassBreak&&sfx.glassBreak(e.pos);puff(e.pos[0],e.pos[1],e.pos[2],6);}}}
}
// ---------------------------------------------------------------- standing in a portal
function dimTick(dt){
  portalCD=Math.max(0,portalCD-dt);updateEyes(dt);
  if(state!=='play'||player.dead)return;
  const p=player,bx=Math.floor(p.pos[0]),bz=Math.floor(p.pos[2]);
  let inN=false,inE=false;for(const y of[Math.floor(p.pos[1]+0.1),Math.floor(p.pos[1]+1)]){const id=world.getBlock(bx,y,bz);if(id===B.NETHER_PORTAL)inN=true;if(id===B.END_PORTAL)inE=true;}
  if(inE&&portalCD<=0){endTravel();return;}
  if(inN&&portalCD<=0){portalT+=dt;$('portal-overlay').style.opacity=String(Math.min(0.85,portalT/2.2));if(portalT>(mode==='creative'?0.6:2.4)){$('portal-overlay').style.opacity='0';netherTravel();}
    if(Math.random()<dt*3)sfx.portalHum&&sfx.portalHum();}
  else{if(portalT>0){portalT=Math.max(0,portalT-dt*2);$('portal-overlay').style.opacity=String(Math.min(0.85,portalT/2.2));}}
  // the void below the End
  if(curDim===2&&p.pos[1]<-10&&!p.dead){if(mode==='survival')hurt(4,'void');else{p.pos=[100.5,49,0.5];p.vel=[0,0,0];}}
}
// ---------------------------------------------------------------- sky & light per dimension
const NETHER_FOG={[NBI.WASTES]:[0.2,0.03,0.03],[NBI.CRIMSON]:[0.2,0.02,0.02],[NBI.WARPED]:[0.03,0.06,0.06],[NBI.SOUL]:[0.05,0.08,0.09],[NBI.BASALT]:[0.2,0.18,0.2]};
let netherFogC=[0.2,0.03,0.03];
function dimSky(sky){
  if(curDim===0)return sky;
  if(curDim===1){const nb=world.netherBiome(Math.floor(player.pos[0]),Math.floor(player.pos[2])),t=NETHER_FOG[nb];netherFogC=mixc(netherFogC,t,0.02);
    return Object.assign({},sky,{day:0,sunset:0,zen:netherFogC,hor:netherFogC,dayLight:0.0,tint:[1,0.8,0.7],dim:1});}
  return Object.assign({},sky,{day:0.35,sunset:0,zen:[0.05,0.03,0.07],hor:[0.09,0.07,0.12],dayLight:0.55,tint:[0.85,0.8,1.0],dim:2});
}
function dimAmbient(){return curDim===1?[0.36,0.26,0.24]:curDim===2?[0.3,0.28,0.36]:[0,0,0];}

// everything that belongs to one world besides its blocks
function resetWorldExtras(){
  curDim=0;worlds=[world,null,null];dragonReset();mprojs.length=0;clouds.length=0;eyes.length=0;switchTimers.length=0;
  gameRules=Object.assign({},GAMERULE_DEFAULTS);scoreboard.obj.clear();scoreboard.side=null;renderSidebar();
  weather.kind='clear';weather.rain=0;weather.thunder=0;weather.t=400+Math.random()*900;advMode=false;specMode=false;document.body.classList.remove('spectator');
  difficulty=settings.peaceful?0:2;if(player){player.fx={};player.absorb=0;player.riding=null;}updateCoordHud();
}
function dimData(w){
  const edits=[];for(const[k,m]of w.edits){const a=[];for(const[i,id]of m)a.push(i,id);edits.push([k,a]);}
  const tiles=[];for(const[k,t]of w.tiles)tiles.push([k,tileSave(t)]);
  const ms=w===world?mobs.filter(keepMob).slice(0,200).map(mobSave):(w.keepMobs||[]);
  return{edits,tiles,end:w.endState||null,mobs:ms};
}
function tileSave(t){const o={type:t.type,x:t.x,y:t.y,z:t.z,slots:t.slots||[]};
  if(t.type==='furnace'){o.burn=t.burn||0;o.burnMax=t.burnMax||0;o.cook=t.cook||0;}
  if(t.type==='cmd'){o.cmd=t.cmd||'';o.f=t.f|0;o.cond=!!t.cond;o.auto=!!t.auto;o.out=String(t.out||'').slice(0,200);}
  if(t.type==='spawner')o.mob=t.mob||'pig';if(t.type==='brew')o.fuel=t.fuel|0;return o;}
function tileLoad(t){if(!t||typeof t!=='object')return null;const o=Object.assign({},t);
  o.slots=Array.isArray(t.slots)?t.slots.map(v=>v&&validItem(v.id)?{id:v.id,n:v.n|0,d:v.d|0}:null):[];
  if(o.type==='cmd'){o.cmd=String(o.cmd||'').slice(0,1000);o.f=clamp(o.f|0,0,5);o.wasP=false;}
  if(o.type==='spawner'&&!MOB[o.mob])o.mob='pig';return o;}
function loadDimData(w,d){if(!d)return;
  for(const[k,arr]of d.edits||[]){const m=new Map();for(let i=0;i+1<arr.length;i+=2)m.set(arr[i],arr[i+1]);w.edits.set(k,m);}
  for(const[k,t]of d.tiles||[]){const o=tileLoad(t);if(o)w.tiles.set(k,o);}
  if(Array.isArray(d.mobs))w.keepMobs=d.mobs.slice(0,200);
  if(d.end&&w.dim===2)w.endState=Object.assign({dragonDead:false,eggTaken:false,crystals:null,fought:false},d.end);}

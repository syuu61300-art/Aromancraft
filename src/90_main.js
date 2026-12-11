// ---------------------------------------------------------------- chunk streaming
const OFFSETS=[];for(let dz=-16;dz<=16;dz++)for(let dx=-16;dx<=16;dx++)OFFSETS.push([dx,dz,Math.hypot(dx,dz)]);OFFSETS.sort((a,b)=>a[2]-b[2]);
let frameCount=0;
// Making and meshing chunks happens a few at a time per frame, inside a time budget. A chunk is not started when the
// time left can't hold one (a running estimate of what one costs), so a frame never runs long because the last job
// began just before the budget ran out: that was what made the view stutter while walking or turning.
const STREAM={cost:4,bgT:0};
function streamChunks(px,pz,R,budget){
  const t0=performance.now(),pcx=Math.floor(px/16),pcz=Math.floor(pz/16);
  for(const c of world.urgent){if(c.dirty&&world.chunks.has(ckey(c.cx,c.cz))&&neighborsReady(c))meshChunk(c);}
  world.urgent.clear();
  let jobs=0;
  const job=f=>{const t=performance.now();f();STREAM.cost+=(Math.min(40,performance.now()-t)-STREAM.cost)*0.15;jobs++;};
  const room=()=>{const el=performance.now()-t0;return el<budget&&(jobs===0||el+STREAM.cost<=budget*1.15);};
  // 超軽量モード: what lies in front of the camera first (a margin to each side, and always the chunks right round you);
  // the chunks close round you behind and beside only in spare moments, one at a time, so turning round doesn't find
  // the ground next to you missing and a pile of work to do at once (farther ones still wait until you look that way)
  let vx=0,vz=0,cosG=-2,cosM=-2;
  if(liteOn()&&state==='play'&&typeof fw!=='undefined'){const h=Math.hypot(fw[0],fw[2]);if(h>0.25){vx=fw[0]/h;vz=fw[2]/h;
    const hf=Math.atan(Math.tan((typeof fovCur!=='undefined'?fovCur:70)*Math.PI/360)*(typeof aspect!=='undefined'?aspect:1.6));cosG=Math.cos(Math.min(Math.PI,hf+0.75));cosM=Math.cos(Math.min(Math.PI,hf+0.45));}}
  let behind=null;
  for(let i=0;i<OFFSETS.length;i++){
    const o=OFFSETS[i];if(o[2]>R+2)break;
    if(!room())break;
    let inView=true,inMesh=true;if(cosG>-2&&o[2]>1.5){const d=(o[0]*vx+o[1]*vz)/o[2];inView=d>=cosG;inMesh=d>=cosM;}
    const cx=pcx+o[0],cz=pcz+o[1];let c=world.getChunk(cx,cz);
    if(!inView||!inMesh){if(!behind&&o[2]<=2.3&&(!c||(o[2]<=R+0.5&&c.dirty&&neighborsReady(c))))behind=[cx,cz,o[2]];if(!inView)continue;}
    if(!c){job(()=>{c=world.createChunk(cx,cz);onChunkCreated(c);});continue;}
    if(inMesh&&o[2]<=R+0.5&&c.dirty&&neighborsReady(c))job(()=>meshChunk(c));
  }
  if(behind&&!jobs&&(STREAM.bgT=(STREAM.bgT+1)%3)===0&&room()){const[cx,cz,d]=behind;let c=world.getChunk(cx,cz);
    if(!c)job(()=>{c=world.createChunk(cx,cz);onChunkCreated(c);});else if(d<=R+0.5&&c.dirty&&neighborsReady(c))job(()=>meshChunk(c));}
  if(++frameCount%60===0){
    for(const[k,c]of world.chunks){if(Math.max(Math.abs(c.cx-pcx),Math.abs(c.cz-pcz))>R+3){freeMesh(c.solid);freeMesh(c.water);world.chunks.delete(k);}}
  }
}

// ---------------------------------------------------------------- main loop
let last=performance.now(),fpsAcc=0,fpsN=0,fps=0,dbgT=0,ctRefresh=0;
const BIOME_NAMES=['草原','砂漠','雪原','高山'];
function frame(now){
  requestAnimationFrame(frame);FR.n++;
  const rawDt=Math.max(0,(now-last)/1000),dt=Math.min(0.05,rawDt);last=now;
  fpsAcc+=Math.min(rawDt,1);fpsN++;if(fpsAcc>=0.5){fps=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;}
  if(!world)return;
  const sky=skyState();
  if(state==='title'){
    if(!pcLiteOn())titleCam.yaw+=dt*0.04;gameTime+=dt;dayTime=(dayTime+dt/(settings.day*60))%1;
    streamChunks(titleCam.x,titleCam.z,Math.min(curRD(),5),8);
  }else if(state==='connecting'){
    if(MP.active)mpTick(dt);
  }else if(state==='loading'){
    streamChunks(player.pos[0],player.pos[2],curRD(),40);
    let done=0;for(const[cx,cz]of loadingTargets){const c=world.getChunk(cx,cz);if(c&&c.meshed)done++;}
    $('lbar').style.width=Math.round(done/loadingTargets.length*100)+'%';
    if(MP.active)mpTick(dt);
    if(done>=loadingTargets.length){
      const p=player.pos;let y=Math.floor(p[1]);
      while(y<H-2&&(SOLID[world.getBlock(Math.floor(p[0]),y,Math.floor(p[2]))]||SOLID[world.getBlock(Math.floor(p[0]),y+1,Math.floor(p[2]))]))y++;
      p[1]=Math.max(p[1],y);
      enterPlay();
      if(lookMode==='lock'&&!isLocked()){pauseGame('「ゲームに戻る」を押すと始まります');}
      else if(dimTravel){if(dimTravel!=='tp')message(DIM_NAMES[curDim],2200);dimTravel=false;}
      else if(!(world&&world.arena))message(isTouch?(settings.moveCtl==='stick'?'左下のスティックで移動（輪の外まで前に倒すとダッシュ）、画面をドラッグで見回し、長押しで壊す、タップで置く':'左下の十字キーで移動、画面をドラッグで見回し、長押しで壊す、タップで置く'):(mode==='survival'?'サバイバル：まずは木を壊して原木を集めよう（E で持ち物）':'ようこそ！ E でブロック一覧が開きます'),5000);
    }
  }else{
    const running=state!=='paused'||MP.active;
    if(running){
      gameTime+=dt;if(gameRules.doDaylightCycle)dayTime=(dayTime+dt/(settings.day*60))%1;
      updatePlayer(dt);survivalTick(dt);if(mode!=='survival')tickEffects(player,dt,true);updateEntities(dt);updateProjectiles(dt);updateMobs(dt,sky);oceanBoats(dt);mobAuraFx(dt);updateMobProjs(dt);updateClouds(dt);
      trySpawnWalkers(dt,sky);tickSpawners(dt);tickFurnaces(dt);tickSaplings(dt);endTick(dt);dimTick(dt);updateWeather(dt);tickSwitches(dt);tickCommandBlocks(dt);
    }
    if(state==='play'){
      if(lookMode==='lock'&&lockPending&&!isLocked()&&now-lockPending>2500){lockPending=0;if(!lockEverWorked)onLockError();}
      touchTick();dragHoldTick();updateTarget();
      if(mode==='creative'&&(breakHeld||placeHeld)){repeatT-=dt;if(repeatT<=0){if(breakHeld){if(target&&target.ent)attack(target.ent);else creativeBreak();repeatT=0.24;}else{const hid=heldId();if(hid&&isBlockId(hid)&&lastPlaceOK)useAction();repeatT=0.2;}}}
      else if(mode==='survival'){
        if(breakHeld&&target&&target.ent)attack(target.ent);
        if(placeHeld){repeatT-=dt;if(repeatT<=0){const id=heldId();if(id&&isBlockId(id)&&lastPlaceOK)useAction();repeatT=0.22;}}
      }
      // holding attack at nothing keeps punching the air
      if(breakHeld&&!target&&swingP>=1){startSwing();sfx.swing();}
      miningTick(dt);
      eatingTick(dt,placeHeld||touchUseHeld());chargeTick(dt,placeHeld||touchUseHeld());
    }else{mining.active=false;if(eating.on)stopEating();if(charge.on&&state!=='paused')stopCharge();}
    if(world&&state!=='title'&&state!=='loading'){tickItems5(dt);tickMods(dt);}else if(typeof tickMods==='function')tickMods(dt);
    if(state==='container'){ctRefresh-=dt;if(ctRefresh<=0){ctRefresh=0.25;if(ctKind==='furnace'||ctKind==='brew')refreshContainer();}}
    streamChunks(player.pos[0],player.pos[2],curRD(),state==='play'?5:4);
    mpTick(dt);
    if(now-lastSave>15000){lastSave=now;saveGame();}
    dbgT-=dt;
    if(dbgT<=0){dbgT=0.25;
      renderStats();
      const h=(6+dayTime*24)%24,hh=Math.floor(h),mm=Math.floor((h-hh)*60);
      let st=`${settings.showClock?String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+'  ':''}${pcLiteOn()?'PC超軽量  ':settings.lite?'超軽量  ':''}${MODE_JP[curModeName()]}${player.flying&&!specMode?'  [[fly]]':''}${curDim?'  '+DIM_NAMES[curDim]:''}`;
      if(gameRules.showCoordinates)$('coords').textContent='XYZ: '+player.pos.map(v=>Math.floor(v)).join(' / ');
      if(MP.active)st+=`\nルーム ${MP.code} ・ ${mpNet().count()}人`;
      {const S=$('status');if(S._v!==st){S._v=st;S.innerHTML=icoHTML(st);}}
      if(!$('debug').classList.contains('hidden')){
        const bb=world.biomeAt(Math.floor(player.pos[0]),Math.floor(player.pos[2]));
        $('debug').textContent=`FPS ${fps}\nXYZ ${player.pos[0].toFixed(1)} / ${player.pos[1].toFixed(1)} / ${player.pos[2].toFixed(1)}  ${DIM_NAMES[curDim]}\nチャンク ${Math.floor(player.pos[0])>>4}, ${Math.floor(player.pos[2])>>4}  読込 ${world.chunks.size}  描画 ${drawnChunks}\nバイオーム ${world.biomeName(bb)}  シード ${world.seed}  天気 ${weather.kind}\nモブ ${mobs.length}  アイテム ${items.length}\n視線 ${target?(target.ent?target.ent.type:BLOCKS[target.id].name+' ('+target.x+','+target.y+','+target.z+')'):'—'}${typeof MLOOK!=='undefined'&&MLOOK.fixed?'\n視点の戻りを補正 '+MLOOK.fixed+'回':''}`;
      }
    }
  }
  if(isTouch&&state==='play'){$('touch').classList.remove('hidden');}
  render();
  if(thumbWanted())captureThumb();
  audioUpdate(dt,sky);
}
window.addEventListener('beforeunload',saveGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveGame();if(state==='play'&&lookMode!=='lock')pauseGame();}});
function resizeUI(){
  if(isTouch){const s=Math.max(30,Math.min(46,Math.floor(Math.min(innerWidth,900)/12)));document.documentElement.style.setProperty('--slot',s+'px');}
}
window.addEventListener('resize',resizeUI);

// ---------------------------------------------------------------- boot
buildAtlas();defineBlocks();defineBlocks2();defineBlocks3();defineBlocks4();refineSounds();defineItems();defineItems2();defineItems3();defineItems4();defineMobs();defineItems5();for(const f of MODHOOK.items)f();for(const f of MODHOOK.mobs)f();buildTables();buildTables2();defineRecipes();defineRecipes2();defineRecipes3();defineRecipes4();defineRecipes5();defineRecipes6();for(const f of MODHOOK.recipes)f();defineBrewing();defineCommands();
uploadAtlas();buildIcons();buildStatIcons();applyButtonSize();resizeUI();
if(isTouch)setupTouch();
renderHotbar();updateTitleButtons();
{const w=worldsList().find(v=>!v.friend);newWorld(w?w.seed|0:seedFromString(''));}
requestAnimationFrame(frame);

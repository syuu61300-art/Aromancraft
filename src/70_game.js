// ---------------------------------------------------------------- settings & storage
const SAVE_KEY='voxelcraft.save.v2',SAVE_V1='voxelcraft.save.v1',SET_KEY='voxelcraft.settings.v1',MP_KEY='voxelcraft.mp.';
function store(){try{return window.localStorage;}catch(e){return null;}}
const isTouch=('ontouchstart' in window)||(window.matchMedia&&matchMedia('(pointer: coarse)').matches);
const settings={damage:true,autoSprint:false,autoJump:true,rapidTrigger:true,moveCtl:'stick',nightAdapt:true,showClock:false,showFps:false,perfPanel:false,bob:true,fs:true,rawMouse:true,rd:isTouch?4:6,fov:75,sens:6,vol:70,music:50,amb:60,fx:85,ui:60,day:15,btn:64,name:'',skin:0,peaceful:false};
try{const s=store();const j=s&&s.getItem(SET_KEY);if(j)Object.assign(settings,JSON.parse(j));}catch(e){}
// phones move with the stick by default (12/12). Settings saved before that carried the old default (the arrow buttons), so switch once; choosing the buttons again in 設定 stays.
if(!settings.mc2){settings.mc2=1;settings.moveCtl='stick';}
// 1日 = 15分（朝8分・昼2分・夕方1分・夜4分）. Settings with the old 12-minute default move to 15 once.
if(!settings.day2){settings.day2=1;if(settings.day===12)settings.day=15;}
// The day goes at different speeds: dayTime 0 is sunrise, 0.25 noon, 0.5 sunset. From dawn (0.97, when the sky
// starts to brighten): 朝 to 0.20, 昼 to 0.42, 夕方 to 0.53 (dark), 夜 to 0.97 — 8 : 2 : 1 : 4 of the day's length.
const DAY_PH=[[0.23,8],[0.22,2],[0.11,1],[0.44,4]];
function dayAdvance(t,dt){let left=dt;const total=Math.max(60,(settings.day||15)*60);let u=((t-0.97)%1+1)%1;
  for(let k=0;k<8&&left>1e-9;k++){let a=0,i=0;while(i<3&&u>=a+DAY_PH[i][0]){a+=DAY_PH[i][0];i++;}
    const len=DAY_PH[i][0],sec=total*DAY_PH[i][1]/15,rate=len/sec,room=a+len-u,need=room/rate;
    if(left<need){u+=left*rate;left=0;}else{u=a+len+1e-7;left-=need;if(u>=1)u-=1;}}
  return((u+0.97)%1+1)%1;}
settings.skin=clamp(settings.skin|0,0,5);
// ---- key bindings (2 keys per action, editable in Settings) ----
const KEY_ACTIONS=[['forward','前へ進む'],['back','後ろへ下がる'],['left','左へ移動'],['right','右へ移動'],['lookUp','視点を上へ'],['lookDown','視点を下へ'],['lookLeft','視点を左へ'],['lookRight','視点を右へ'],['jump','ジャンプ・泳ぐ・上昇'],['sprint','ダッシュ（前進しながら）'],
  ['sneak','しゃがむ・下降'],['inventory','持ち物・クラフト'],['drop','アイテムを捨てる'],['chat','チャット'],['command','コマンド入力'],['camera','視点の切り替え'],
  ['fly','飛行の切り替え（クリエイティブ）'],['pick','見ているブロックを手に取る'],['debug','座標などの表示'],['hud','画面表示を隠す']];
const DEFAULT_KEYS={forward:['KeyW',''],back:['KeyS',''],left:['KeyA',''],right:['KeyD',''],lookUp:['ArrowUp',''],lookDown:['ArrowDown',''],lookLeft:['ArrowLeft',''],lookRight:['ArrowRight',''],jump:['Space',''],sprint:['ShiftLeft','ShiftRight'],
  sneak:['ControlLeft','KeyC'],inventory:['KeyE',''],drop:['KeyQ',''],chat:['KeyT','Enter'],command:['Slash',''],camera:['F5','KeyV'],fly:['KeyF',''],pick:['KeyG',''],debug:['F3','KeyI'],hud:['F1','']};
{const k=settings.keys&&typeof settings.keys==='object'?settings.keys:{};settings.keys={};
  for(const a in DEFAULT_KEYS){const v=k[a];settings.keys[a]=Array.isArray(v)?[String(v[0]||'').slice(0,24),String(v[1]||'').slice(0,24)]:DEFAULT_KEYS[a].slice();}
  if((settings.keysV|0)<2){settings.keysV=2;settings.keys.sprint=['ShiftLeft','ShiftRight'];
    for(const a in settings.keys)if(a!=='sprint')settings.keys[a]=settings.keys[a].map(c=>/^Shift/.test(c)?'':c);
    if(!settings.keys.sneak[0]&&!settings.keys.sneak[1])settings.keys.sneak=DEFAULT_KEYS.sneak.slice();}
  // v3: the arrows move from walking to turning the view (a key someone put on another action stays there)
  if((settings.keysV|0)<3){settings.keysV=3;const AR={lookUp:'ArrowUp',lookDown:'ArrowDown',lookLeft:'ArrowLeft',lookRight:'ArrowRight'};
    for(const a of['forward','back','left','right'])settings.keys[a]=settings.keys[a].map(c=>/^Arrow/.test(c)?'':c);
    for(const a in AR){const used=Object.keys(settings.keys).some(b=>!(b in AR)&&settings.keys[b].includes(AR[a]));settings.keys[a]=used?['','']:[AR[a],''];}}}
// rapid trigger: every press counts the moment it happens, even a tap shorter than one frame,
// and of two opposite directions the one pressed last wins
const keyT={},tapped={},JB={t:-1},FR={n:0};   // tapped[code] = the frame count when it went down: it counts for the next frame
const kOn=c=>!!(c&&(keys[c]||(settings.rapidTrigger!==false&&tapped[c]===FR.n-1)));
const keyDown=a=>{const k=settings.keys[a];return!!(k&&(kOn(k[0])||kOn(k[1])));};
const keyTime=a=>{const k=settings.keys[a];let t=0;if(k)for(const c of k)if(kOn(c))t=Math.max(t,keyT[c]||0);return t;};
const axisOf=(a,b)=>{const A=keyDown(a),Bv=keyDown(b);if(A&&Bv)return settings.rapidTrigger!==false?(keyTime(a)>=keyTime(b)?1:-1):0;return A?1:Bv?-1:0;};
function actionOf(code){if(!code)return null;for(const a in settings.keys){const k=settings.keys[a];if(k[0]===code||k[1]===code)return a;}return null;}
function saveSettings(){try{const s=store();if(s)s.setItem(SET_KEY,JSON.stringify(settings));}catch(e){}}
function readJSON(key){try{const s=store();const j=s&&s.getItem(key);return j?JSON.parse(j):null;}catch(e){return null;}}

// ---------------------------------------------------------------- game state
let mode='creative';                         // 'creative' | 'survival'
const inv=new Array(36).fill(null);let sel=0;   // 0..8 hotbar, 9..35 main
const player={pos:[0.5,80,0.5],vel:[0,0,0],yaw:0,pitch:0,hw:0.3,hh:1.8,onGround:false,flying:false,inWater:false,inLava:false,headWater:false,sprint:false,collH:false,sneak:false,
  hp:20,food:20,sat:5,exh:0,air:15,fall:0,invuln:0,dead:false,regenT:0,starveT:0,lavaT:0,drownT:0,eatCD:0,hurtT:0,bodyYaw:0,walk:0,walkAmp:0};
let state='title',dayTime=0.08,gameTime=0,target=null,shake=0,swingP=1,bob=0,stepDist=0,fovCur=settings.fov,lastSave=0,camMode=0;
const keys={};const primed=[];const particles=[];const items=[];const mobs=[];
let titleCam={x:0,y:80,z:0,yaw:0},spawnPoint=[0.5,80,0.5],worldName='',mpRoomName=null;
const mining={x:0,y:0,z:0,id:0,prog:0,active:false,hitT:0};
let atkCD=0;
const heldId=()=>inv[sel]?inv[sel].id:0;
function startSwing(){swingP=0;}
const swingNow=()=>swingP<1?swingP:0;
function invChanged(){if(typeof renderHotbar==='function')renderHotbar();if(typeof refreshContainer==='function')refreshContainer();}
function addItem(id,n,d){
  const ms=maxStack(id);d=d||0;
  for(let i=0;i<36&&n>0;i++){const s=inv[i];if(s&&s.id===id&&ms>1&&s.n<ms&&!s.d&&!d){const k=Math.min(n,ms-s.n);s.n+=k;n-=k;}}
  for(let i=0;i<36&&n>0;i++){if(!inv[i]){const k=Math.min(n,ms);inv[i]={id,n:k,d};n-=k;}}
  invChanged();return n;
}
function consumeHeld(k){if(mode==='creative')return;const s=inv[sel];if(!s)return;s.n-=k||1;if(s.n<=0)inv[sel]=null;invChanged();}
function damageTool(){
  if(mode==='creative')return;const s=inv[sel];if(!s)return;const t=toolOf(s.id);if(!t)return;
  s.d=(s.d||0)+1;if(s.d>=t.dur){inv[sel]=null;sfx.breakTool();toast(itemName(s.id)+' が壊れた');}invChanged();
}
function findSpawn(w){
  for(let r=0;r<600;r+=3){
    const steps=r===0?1:Math.ceil(2*Math.PI*r/6);
    for(let k=0;k<steps;k++){
      const a=k/steps*Math.PI*2,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r);
      w.column(x,z);const h=w._h,b=w._b,f=w._f;
      if(h>SEA+1&&h<SEA+24&&b!==BI.STONY&&b!==BI.SNOWPEAK&&b!==BI.MUSHROOM&&!w.isTree(x,z,h,b,f))return[x+0.5,h+1,z+0.5];
    }
  }
  return[0.5,90,0.5];
}
function disposeWorld(){if(!world)return;for(const c of world.chunks.values()){freeMesh(c.solid);freeMesh(c.water);}world.chunks.clear();if(typeof worlds!=='undefined')for(const w of worlds)if(w&&w!==world)w.chunks.clear();}
function newWorld(seed){
  disposeWorld();world=new World(seed);spawnPoint=findSpawn(world);
  resetWorldExtras();
  titleCam={x:spawnPoint[0],y:spawnPoint[1]+22,z:spawnPoint[2],yaw:Math.random()*6.28};
  primed.length=0;particles.length=0;items.length=0;mobs.length=0;
  world.onEdit=(x,y,z,id)=>{if(typeof mpOnLocalEdit==='function')mpOnLocalEdit(x,y,z,id);plantCheckAround(x,y,z);portalCheckAround(x,y,z);};
}

// ---------------------------------------------------------------- physics (axis-separated AABB sweep)
function moveAxisE(e,ax,d){
  if(d===0)return false;
  const p=e.pos,hw=e.hw,hh=e.hh,oldMin=ax===1?p[1]:p[ax]-hw,oldMax=ax===1?p[1]+hh:p[ax]+hw;
  p[ax]+=d;
  const x0=Math.floor(p[0]-hw),x1=Math.floor(p[0]+hw-1e-7),y0=Math.floor(p[1]),y1=Math.floor(p[1]+hh-1e-7),z0=Math.floor(p[2]-hw),z1=Math.floor(p[2]+hw-1e-7);
  let hit=false,lim=d>0?Infinity:-Infinity;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const bid=world.getBlock(x,y,z);if(!SOLID[bid])continue;
    if(SHAPE[bid]){
      // partial blocks: test each collision box against the moved entity
      const ex0=p[0]-hw,ex1=p[0]+hw,ey0=p[1],ey1=p[1]+hh,ez0=p[2]-hw,ez1=p[2]+hw;
      for(const b of worldBoxes(bid,x,y,z,true)){
        if(b[3]<=ex0||b[0]>=ex1||b[4]<=ey0||b[1]>=ey1||b[5]<=ez0||b[2]>=ez1)continue;
        const bmin=b[ax],bmax=b[ax+3];
        if(d>0){if(bmin>=oldMax-1e-4){hit=true;lim=Math.min(lim,bmin);}}else{if(bmax<=oldMin+1e-4){hit=true;lim=Math.max(lim,bmax);}}}
      continue;}
    const cmin=ax===0?x:ax===1?y:z;
    if(d>0){if(cmin>=oldMax-1e-4){hit=true;lim=Math.min(lim,cmin);}}
    else{if(cmin+1<=oldMin+1e-4){hit=true;lim=Math.max(lim,cmin+1);}}
  }
  if(!hit)return false;
  if(ax===1)p[1]=d>0?lim-hh-1e-4:lim+1e-4;else p[ax]=d>0?lim-hw-1e-4:lim+hw+1e-4;
  return true;
}
// is this box free of anything solid? (understands slabs, stairs, fences and other partial blocks)
function boxFree(x0,y0,z0,x1,y1,z1){
  for(let y=Math.floor(y0);y<=Math.floor(y1-1e-7);y++)for(let z=Math.floor(z0);z<=Math.floor(z1-1e-7);z++)for(let x=Math.floor(x0);x<=Math.floor(x1-1e-7);x++){
    const bid=world.getBlock(x,y,z);if(!SOLID[bid])continue;if(!SHAPE[bid])return false;
    for(const b of worldBoxes(bid,x,y,z,true))if(!(b[3]<=x0||b[0]>=x1||b[4]<=y0||b[1]>=y1||b[5]<=z0||b[2]>=z1))return false;}
  return true;
}
// auto-jump: walking into a 1-block step in front of the feet hops up onto it
function autoJumpCheck(p,dx,dz){
  const hw=p.hw,X=p.pos[0],Y=p.pos[1],Z=p.pos[2];
  for(const d of[0.18,0.38]){const ax=X+dx*d,az=Z+dz*d;
    if(boxFree(ax-hw,Y+0.6,az-hw,ax+hw,Y+1.0,az+hw))continue;                 // nothing taller than a normal step ahead
    const yy=Math.floor(Y+0.6);                                                 // never hop over fences, walls or gates
    for(let z=Math.floor(az-hw);z<=Math.floor(az+hw);z++)for(let x=Math.floor(ax-hw);x<=Math.floor(ax+hw);x++){const sc=SHAPE[world.getBlock(x,yy,z)];if(sc===4||sc===5||sc===12)return false;}
    if(!boxFree(X-hw,Y+p.hh,Z-hw,X+hw,Y+p.hh+1.15,Z+hw))return false;          // no headroom to jump here
    return boxFree(ax-hw,Y+1.02,az-hw,ax+hw,Y+1.02+p.hh,az+hw);}               // room to stand on top of it
  return false;
}
// water at least 2 blocks deep at the player's block level, here and one step ahead
function deepWater2(p,dx,dz){
  const y=Math.floor(p.pos[1]+0.3),W=(x,yy,z)=>world.getBlock(Math.floor(x),yy,Math.floor(z))===B.WATER;
  const two=(x,z)=>W(x,y,z)&&(W(x,y+1,z)||W(x,y-1,z));
  return two(p.pos[0],p.pos[2])&&two(p.pos[0]+dx*0.9,p.pos[2]+dz*0.9);
}
// swimming into a bank: is there room to climb out on top of it (and not a tall wall)?
function ledgeFromWater(p,dx,dz){
  const hw=p.hw,X=p.pos[0],Y=p.pos[1],Z=p.pos[2],ax=X+dx*0.4,az=Z+dz*0.4;
  if(boxFree(ax-hw,Y+0.1,az-hw,ax+hw,Y+1.3,az+hw))return false;                // nothing in front to climb onto
  if(!boxFree(X-hw,Y+p.hh,Z-hw,X+hw,Y+p.hh+1.0,Z+hw))return false;            // ceiling above
  return boxFree(ax-hw,Y+1.45,az-hw,ax+hw,Y+1.45+1.8,az+hw);                     // room to stand on the top
}
function groundBelow(e){
  const p=e.pos,y=Math.floor(p[1]-0.05);
  for(let z=Math.floor(p[2]-e.hw);z<=Math.floor(p[2]+e.hw-1e-7);z++)for(let x=Math.floor(p[0]-e.hw);x<=Math.floor(p[0]+e.hw-1e-7);x++)if(SOLID[world.getBlock(x,y,z)])return true;
  return false;
}
function physStep(e,dt,edgeGuard){
  const mv=Math.max(Math.abs(e.vel[0]),Math.abs(e.vel[1]),Math.abs(e.vel[2]))*dt;
  const steps=Math.max(1,Math.ceil(mv/0.4)),sdt=dt/steps;let grounded=false;e.collH=false;let dy=0;
  for(let i=0;i<steps;i++){
    const y0=e.pos[1];
    if(moveAxisE(e,1,e.vel[1]*sdt)){if(e.vel[1]<0)grounded=true;e.vel[1]=0;}
    dy+=e.pos[1]-y0;
    for(const ax of[0,2]){
      const before=e.pos[ax];
      if(moveAxisE(e,ax,e.vel[ax]*sdt)){
        let stepped=false;
        if((grounded||e.onGround)&&e.vel[ax]!==0){const save=e.pos.slice(),want=before+e.vel[ax]*sdt;e.pos[ax]=before;
          if(!moveAxisE(e,1,0.55)&&!moveAxisE(e,ax,want-before)){moveAxisE(e,1,-0.55);if(e.pos[1]>save[1]+0.01&&e.pos[1]<=save[1]+0.56){stepped=true;}}
          if(!stepped)e.pos=save;}
        if(!stepped){e.vel[ax]=0;e.collH=true;}}
      if(edgeGuard&&(grounded||e.onGround)&&!groundBelow(e)){e.pos[ax]=before;e.vel[ax]=0;}
    }
  }
  e.onGround=grounded;return dy;
}

// ---------------------------------------------------------------- player update
const fwdFlat=[0,0,0],rightV=[0,0,0];
const touchIn={mx:0,my:0,jump:false,down:false,sneak:false,sprint:false,stickRun:false};
// jump speed for a jump 1.25 blocks high under gravity 28 (v²=2gh)
const JUMP_V=Math.sqrt(2*28*1.25),SPRINT_AIR=6.9;   // sprint-jump speed through the air
function updatePlayer(dt){
  const p=player;
  const c=world.getChunk(Math.floor(p.pos[0])>>4,Math.floor(p.pos[2])>>4);
  if(!c||!c.meshed){p.vel[0]=p.vel[1]=p.vel[2]=0;return;}
  if(p.dead)return;
  if(p.sleeping){p.vel=[0,0,0];p.pos=p.sleeping.pos.slice();p.sleeping.t-=dt;if(p.sleeping.t<=0)wakeUp();return;}
  let fwd=0,str=0;
  if(state==='play'){
    fwd+=axisOf('forward','back');str+=axisOf('right','left');
    fwd+=-touchIn.my;str+=touchIn.mx;
  }
  // a jump pressed a moment before landing (or a moment after running off an edge) still happens: no lost presses, no wait
  const jbuf=state==='play'&&JB.t>0&&performance.now()-JB.t<140;
  const jump=state==='play'&&(keyDown('jump')||touchIn.jump||jbuf),down=state==='play'&&(keyDown('sneak')||touchIn.down);
  p.sneak=(down||touchIn.sneak)&&!p.flying&&state==='play';
  if(state==='play'&&(keyDown('sprint')||settings.autoSprint||touchIn.sprint||touchIn.stickRun)&&fwd>0.1&&!p.sneak)p.sprint=true;
  if(fwd<=0.1||p.sneak||eating.on||charge.on)p.sprint=false;
  const canStand=()=>{for(let y=1;y<2;y++)for(const[dx,dz]of[[-0.29,-0.29],[0.29,-0.29],[-0.29,0.29],[0.29,0.29]])if(SOLID[world.getBlock(Math.floor(p.pos[0]+dx),Math.floor(p.pos[1]+y+0.5),Math.floor(p.pos[2]+dz))])return false;return true;};
  if(mode==='survival'&&p.food<=6)p.sprint=false;
  const feet=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]+0.3),Math.floor(p.pos[2]));
  const wasWater=p.inWater,wasLava=p.inLava,fy3=p.pos[1]+0.3;p.inWater=feet===B.WATER&&(!world.flow||!world.flow.size||(()=>{const h=waterH(Math.floor(p.pos[0]),Math.floor(fy3),Math.floor(p.pos[2]));return h>=0.8||fy3-Math.floor(fy3)<h-0.2;})());p.inLava=feet===B.LAVA;
  if(p.inWater&&!wasWater)sfx.splash(p.vel[1]<-4);
  if(p.inLava&&!wasLava)sfx.sizzle();
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw);fwdFlat[0]=sy;fwdFlat[2]=-cy;rightV[0]=cy;rightV[2]=sy;
  let wx=fwdFlat[0]*fwd+rightV[0]*str,wz=fwdFlat[2]*fwd+rightV[2]*str;const wl=Math.hypot(wx,wz);if(wl>1){wx/=wl;wz/=wl;}
  const ajl=Math.hypot(wx,wz),ajx=ajl>0.01?wx/ajl:0,ajz=ajl>0.01?wz/ajl:0;if(p.ajT>0)p.ajT-=dt;
  const liquid=p.inWater||p.inLava;
  // the swimming motion needs water 2 blocks deep (your own block and the one above or below) both here and just ahead,
  // so wading in shallow water is walking, and you stand up as you reach the shore
  const swimOK=p.inWater&&!p.flying&&deepWater2(p,ajl>0.01?ajx:fwdFlat[0],ajl>0.01?ajz:fwdFlat[2]);
  if(p.riding){const m=p.riding;if(m.deathT>0||!mobs.includes(m)||p.sneak&&state==='play'){dismount();}else{
    m.ctl={x:wx,z:wz,j:jump};p.pos=[m.pos[0],m.pos[1]+m.def.ride.h*(m.baby?0.55:1),m.pos[2]];p.vel=[0,0,0];p.fall=0;p.onGround=true;p.walkAmp=0;p.inWater=false;p.headWater=false;p.sneak=false;return;}}
  const under=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.1),Math.floor(p.pos[2]));
  const fxSpd=(1+0.2*fxLvl('speed'))*Math.max(0.1,1-0.15*fxLvl('slowness'))*(SLOW[under]&&!p.flying?0.45:1)*(STICKY[under]&&!p.flying?0.4:1);
  const speed=(p.flying?(p.sprint?21:10.5):p.inLava?1.6:p.inWater?3.0:p.sneak?1.4:p.sprint?(p.sjump&&!p.onGround?SPRINT_AIR:6.1):4.4)*((eating.on||charge.on)&&!p.flying?0.35:1)*fxSpd;
  wx*=speed;wz*=speed;
  if(specMode){
    const k=1-Math.exp(-9*dt);p.vel[0]=lerp(p.vel[0],wx,k);p.vel[2]=lerp(p.vel[2],wz,k);p.vel[1]=lerp(p.vel[1],((jump?1:0)-(down?1:0))*speed*0.8,k);
    for(let a=0;a<3;a++)p.pos[a]+=p.vel[a]*dt;p.fall=0;p.onGround=false;p.flying=true;p.sneak=false;p.inWater=false;p.headWater=false;return;
  }
  if(p.flying){
    const k=1-Math.exp(-9*dt);p.vel[0]=lerp(p.vel[0],wx,k);p.vel[2]=lerp(p.vel[2],wz,k);
    p.vel[1]=lerp(p.vel[1],((jump?1:0)-(down?1:0))*speed*0.8,k);p.fall=0;
  }else{
    const ctl=(p.onGround?(SLIP[under]?(SLIP[under]===2?1.1:2.2):16):liquid?6:3.5)*(p.kbT>0?0.12:1),k=1-Math.exp(-ctl*dt);
    p.vel[0]=lerp(p.vel[0],wx,k);p.vel[2]=lerp(p.vel[2],wz,k);
    // sprint-swimming: lie flat and glide where you look (only where the water is deep enough, see swimOK)
    const swimFast=swimOK&&p.sprint;
    if(swimFast){const f=[0,0,0];dirVectors(p.yaw,p.pitch,f,[0,0,0],[0,0,0]);const sp=5.6*fxSpd,kk=1-Math.exp(-5*dt);
      p.vel[0]=lerp(p.vel[0],f[0]*sp,kk);p.vel[2]=lerp(p.vel[2],f[2]*sp,kk);p.vel[1]=lerp(p.vel[1],f[1]*sp+(p.headWater?0:-1.2),kk);p.fall=0;
      if(jump)p.vel[1]=Math.max(p.vel[1],3.4);}
    else if(liquid){
      p.vel[1]-=10*dt;p.vel[1]*=Math.exp(-(p.inLava?4:2.6)*dt);
      if(jump){p.vel[1]=Math.min(p.vel[1]+26*dt,3.4);if(p.collH)p.vel[1]=Math.max(p.vel[1],5.2);}
      // climbing out: swimming into the bank lifts you up onto it (no need to press jump), like auto-jump on land
      else if(p.collH&&wl>0.3&&settings.autoJump!==false&&p.inWater){
        if(ledgeFromWater(p,ajx,ajz))p.vel[1]=Math.max(p.vel[1],5.2);
        // a taller wall under water: swim up along it toward the surface
        else if(boxFree(p.pos[0]-p.hw,p.pos[1]+p.hh,p.pos[2]-p.hw,p.pos[0]+p.hw,p.pos[1]+p.hh+0.6,p.pos[2]+p.hw))p.vel[1]=Math.max(p.vel[1],3.0);}
      if(p.vel[1]<-4)p.vel[1]=-4;p.fall=0;
    }else{
      p.vel[1]-=14*dt;p.halfG=true;if(p.vel[1]<-55)p.vel[1]=-55;
      if(fxLvl('levitation')){p.vel[1]=0.9*fxLvl('levitation');p.fall=0;}else if(fxLvl('slow_falling')&&p.vel[1]<-1.8){p.vel[1]=-1.8;p.fall=0;}
      const aj=!jump&&settings.autoJump!==false&&p.onGround&&!p.sneak&&wl>0.3&&!eating.on&&state==='play'&&(p.ajT||0)<=0&&autoJumpCheck(p,ajx,ajz);
      if(aj)p.ajT=0.25;
      const coyote=!p.onGround&&jump&&!p.jumped&&(p.airT||0)<0.1&&p.vel[1]<=0.5&&!p.flying;
      if((jump||aj)&&(p.onGround||coyote)){p.jumped=true;p.exh+=p.sprint?0.2:0.05;JB.t=-1;const sw=Math.sin(p.walk||0);p.jumpLead=sw>0.15?1:sw<-0.15?-1:-(p.jumpLead||-1);p.vel[1]=(STICKY[under]?4.6:JUMP_V)+fxLvl('jump_boost')*1.6-14*dt;if(p.sprint&&jump&&wl>0.3){const u=speed*wl,cur=Math.hypot(p.vel[0],p.vel[2]),sp=Math.min(SPRINT_AIR*fxSpd,cur+0.9);if(u>0.01){p.vel[0]=wx/u*sp;p.vel[2]=wz/u*sp;}p.sjump=true;}p.onGround=false;p.exh+=p.sprint?0.2:0.05;sfx.jump(world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.2),Math.floor(p.pos[2])));}
    }
  }
  if(!p.flying&&!(p.inWater&&p.sprint)){
    const fx0=Math.floor(p.pos[0]),fz0=Math.floor(p.pos[2]),b0=world.getBlock(fx0,Math.floor(p.pos[1]+0.1),fz0),b1=world.getBlock(fx0,Math.floor(p.pos[1]+1),fz0);
    if(CLIMB[b0]||CLIMB[b1]){p.fall=0;if(jump||(p.collH&&fwd>0.1))p.vel[1]=3.4;else if(p.sneak)p.vel[1]=Math.max(p.vel[1],0);else p.vel[1]=Math.max(p.vel[1],-2.4);}
    const w=WEB[b0]||WEB[b1];p.berryT=Math.max(0,(p.berryT||0)-dt);
    if(w){const f=dt*60,kk=Math.pow(w===1?0.1:w===2?0.45:0.4,f);p.vel[0]*=kk;p.vel[2]*=kk;   // the same at any frame rate
      p.vel[1]=w===3?Math.max(p.vel[1]*Math.pow(0.3,f),-1.2):w===1?Math.max(-0.9,Math.min(0.5,p.vel[1]*Math.pow(0.5,f))):p.vel[1]*Math.pow(0.6,f);p.fall=0;   // cobweb: you sink slowly through it
      if(w===2&&mode==='survival'&&Math.hypot(wx,wz)>0.05&&!(p.berryT>0)){p.berryT=0.8;hurt(1,'berry');}}
  }
  glideTick(p,dt,jump,liquid);
  // swimming pose: lying flat while sprint-swimming (1 block tall), a breaststroke while paddling about
  const moving=Math.hypot(p.vel[0],p.vel[2])>0.6||Math.abs(p.vel[1])>1.2;
  p.swimFast=swimOK&&p.sprint?true:(p.swimFast&&!canStand());
  const deep=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]+0.95),Math.floor(p.pos[2]))===B.WATER;
  p.swimAmt=lerp(p.swimAmt||0,p.swimFast||p.gliding?1:swimOK&&deep&&(moving||!p.onGround)?0.55:0,1-Math.exp(-6*dt));
  p.hh=p.swimFast?0.6:1.8;
  const wasGround=p.onGround,vyB=p.vel[1];
  const dy=physStep(p,dt,p.sneak);if(p.onGround){p.airT=0;p.jumped=false;}else p.airT=(p.airT||0)+dt;if(p.halfG){p.halfG=false;if(!p.onGround)p.vel[1]-=14*dt;}if(p.onGround||p.inWater||p.flying)p.sjump=false;
  if((!p.onGround||!wasGround)&&dy<0&&!liquid&&!p.flying)p.fall+=-dy;   // (the landing step counts too)
  if(p.onGround&&!wasGround&&!p.sneak&&vyB<-3){const bb=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.2),Math.floor(p.pos[2]));
    if(BOUNCE[bb]){p.vel[1]=Math.min(-vyB*0.82,24);p.onGround=false;p.fall=0;sfx.slime&&sfx.slime(p.pos.slice(),2);}}
  if(p.onGround&&!wasGround){if(p.windY!==undefined){p.fall=Math.max(0,p.windY-p.pos[1]);p.windY=undefined;}if(p.fall>0.6)sfx.land(p.fall,world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.2),Math.floor(p.pos[2])));{const fd=Math.floor(p.fall-3-fxLvl('jump_boost')+0.05);if(fd>0&&mode==='survival')hurt(fd,'fall');}p.fall=0;}   // fall damage: (blocks fallen from the highest point) − 3, rounded down: walking off 4 → 1, jumping off 3 → 1, 23 → 20 (death)
  if(p.flying&&p.onGround&&!jump)p.flying=false;
  if(p.pos[1]<-20){if(mode==='survival')hurt(100,'void');else{p.pos[1]=H;p.vel[1]=0;}}
  const eyeB=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]+1.62),Math.floor(p.pos[2]));p.headWater=eyeB===B.WATER;
  const hs=Math.hypot(p.vel[0],p.vel[2]);
  if(p.sprint&&p.onGround)p.exh+=hs*dt*0.1;
  p.walkAmp=lerp(p.walkAmp,Math.min(1,hs/4.4),1-Math.exp(-8*dt));p.walk+=hs*dt*(1.2+0.3*(p.runAmt||0));
  p.runAmt=lerp(p.runAmt||0,clamp((hs-4.7)/1.0,0,1),1-Math.exp(-6*dt));p.airAmt=lerp(p.airAmt||0,(!p.onGround&&!liquid&&!p.flying)?1:0,1-Math.exp(-10*dt));
  // view bobbing: phase follows distance walked (one step per half cycle), amplitude eases in/out
  const walking=p.onGround&&!p.flying&&!liquid&&hs>0.3;
  p.bobAmp=lerp(p.bobAmp||0,walking?Math.min(1,hs/4.4):0,1-Math.exp(-(walking?6:9)*dt));
  if(walking){const prev=bob;bob+=hs*dt*0.38;if(Math.floor(prev)!==Math.floor(bob)){const under=world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.2),Math.floor(p.pos[2]));if(under)sfx.step(under);}}
  p.eyeH=lerp(p.eyeH||1.62,p.swimFast?0.42:p.sneak&&p.onGround?1.42:1.62,1-Math.exp(-(p.swimFast?6:14)*dt));
  if(liquid&&hs>1){p.swimD=(p.swimD||0)+hs*dt;if(p.swimD>1.7){p.swimD=0;if(p.inWater)sfx.swim();}}
  p.invuln=Math.max(0,p.invuln-dt);p.hurtT=Math.max(0,p.hurtT-dt);p.eatCD=Math.max(0,p.eatCD-dt);
  let dyaw=p.yaw-p.bodyYaw;dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));
  if(hs>0.5||Math.abs(dyaw)>0.9)p.bodyYaw+=dyaw*Math.min(1,dt*(hs>0.5?10:4));
}
function touchingBlock(e,id,eps){
  const p=e.pos,x0=Math.floor(p[0]-e.hw-eps),x1=Math.floor(p[0]+e.hw+eps),y0=Math.floor(p[1]-eps),y1=Math.floor(p[1]+e.hh+eps),z0=Math.floor(p[2]-e.hw-eps),z1=Math.floor(p[2]+e.hw+eps);
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(world.getBlock(x,y,z)===id)return true;
  return false;
}
function survivalTick(dt){
  const p=player;if(mode!=='survival'||p.dead)return;
  if(touchingBlock(p,B.CACTUS,0.06))hurt(1,'cactus');
  tickEffects(p,dt,true);
  if(HOT[world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]-0.1),Math.floor(p.pos[2]))]&&!p.sneak&&p.onGround){p.magT=(p.magT||0)-dt;if(p.magT<=0){p.magT=0.6;hurt(1,'magma');}}
  if(p.headWater&&!fxLvl('water_breathing')){p.air-=dt;if(p.air<=0){p.air=0;p.drownT-=dt;if(p.drownT<=0){p.drownT=1;hurt(2,'drown');}}}
  else{p.air=Math.min(15,p.air+dt*6);p.drownT=0;}
  if(p.inLava){p.lavaT-=dt;if(p.lavaT<=0){p.lavaT=0.5;hurt(4,'lava');}}else p.lavaT=0;
  while(p.exh>=4){p.exh-=4;if(p.sat>0)p.sat=Math.max(0,p.sat-1);else p.food=Math.max(0,p.food-1);}
  if(p.food>=18&&p.hp<maxHp()&&gameRules.naturalRegeneration){p.regenT+=dt;if(p.regenT>=3){p.regenT=0;p.hp=Math.min(20,p.hp+1);p.exh+=3;}}else p.regenT=0;
  if(p.food<=0){p.starveT+=dt;if(p.starveT>=4){p.starveT=0;if(p.hp>1)hurt(1,'starve');}}else p.starveT=0;
}
const DEATH_MSG={kill:'たおされてしまった',magic:'魔法でやられてしまった',wither:'衰弱してしまった',lightning:'雷に打たれてしまった',magma:'マグマブロックでやけどしてしまった',cactus:'サボテンに刺されてしまった',fall:'高いところから落ちてしまった',drown:'おぼれてしまった',lava:'溶岩に落ちてしまった',mob:'夜歩きにやられてしまった',starve:'お腹がすきすぎて倒れてしまった',boom:'爆発に巻き込まれてしまった',void:'奈落に落ちてしまった'};
function hurt(n,cause,src){
  const p=player;if(mode!=='survival'||!settings.damage||p.dead||p.invuln>0||specMode)return false;
  if(cause==='fall'&&(!gameRules.fallDamage||fxLvl('slow_falling')))return false;if(cause==='drown'&&!gameRules.drowningDamage)return false;
  if((cause==='lava'||cause==='magma'||cause==='fire')&&(fxLvl('fire_resistance')||!gameRules.fireDamage))return false;
  if(cause!=='void'&&cause!=='kill'&&cause!=='starve'){const r=fxLvl('resistance');if(r)n=Math.max(0,n*(1-0.2*r));if(r>=5)return false;}
  if(src&&!NOARMOR.has(cause)&&shieldBlocks(src)){sfx.place(B.PLANKS,p.pos);p.invuln=0.4;const s=holdingShield()==='main'?inv[sel]:ARMOR[4];if(s&&mode==='survival'){s.d=(s.d||0)+Math.ceil(n);if(s.d>=336){if(s===inv[sel])inv[sel]=null;else ARMOR[4]=null;toast('盾が壊れた');}invChanged();}
    const dx=p.pos[0]-src[0],dz=p.pos[2]-src[2],l=Math.hypot(dx,dz)||1;p.vel[0]+=dx/l*2;p.vel[2]+=dz/l*2;return false;}
  n=armorAbsorb(n,cause);
  if(p.absorb>0){const k=Math.min(p.absorb,n);p.absorb-=k;n-=k;if(n<=0){p.invuln=0.5;p.hurtT=0.35;sfx.hurt();renderStats();return true;}}
  n=Math.max(1,Math.round(n));
  p.hp-=n;p.invuln=0.5;p.hurtT=0.35;sfx.hurt();shake=Math.max(shake,0.15);
  // knocked back away from the blow with a little hop; for a moment your own steering hardly works against it (kbT)
  if(src){const dx=p.pos[0]-src[0],dz=p.pos[2]-src[2],l=Math.hypot(dx,dz)||1;p.vel[0]=p.vel[0]*0.3+dx/l*5.3;p.vel[2]=p.vel[2]*0.3+dz/l*5.3;p.vel[1]=Math.max(p.vel[1],4.9);p.kbT=0.2;p.hitDx=dx/l;p.hitDz=dz/l;p.flinch=0.4;}
  else{p.hitDx=0;p.hitDz=0;p.flinch=0.3;}
  if(p.hp<=0){p.hp=0;if(cause==='void'||cause==='kill'||!useTotem())die(cause);}
  if(typeof renderStats==='function')renderStats();
  return true;
}
function die(cause){
  const p=player;p.dead=true;if(p.riding)dismount();clearEffects(p);
  if(!gameRules.keepInventory)for(let i=0;i<5;i++){const s=ARMOR[i];if(s){spawnItem(p.pos[0],p.pos[1]+1,p.pos[2],s.id,s.n,s.d,(Math.random()-0.5)*5,Math.random()*4+1,(Math.random()-0.5)*5);ARMOR[i]=null;}}
  if(!gameRules.keepInventory)for(let i=0;i<36;i++){const s=inv[i];if(s){spawnItem(p.pos[0],p.pos[1]+1,p.pos[2],s.id,s.n,s.d,(Math.random()-0.5)*5,Math.random()*4+1,(Math.random()-0.5)*5);inv[i]=null;}}
  invChanged();sfx.death();
  if(typeof showDeath==='function')showDeath(String(cause).startsWith('mob:')&&MOB[cause.slice(4)]?MOB[cause.slice(4)].name+'にやられてしまった':DEATH_MSG[cause]||'やられてしまった');
}
function respawn(){
  const p=player;p.dead=false;p.hp=20;p.food=20;p.sat=5;p.air=15;p.exh=0;p.fall=0;p.vel=[0,0,0];p.flying=specMode;p.fx={};p.absorb=0;renderEffects();
  if(curDim!==0){swapWorld(0);const sp=spawnPoint.slice();ensureChunksAround(Math.floor(sp[0]),Math.floor(sp[2]),1);switchDim(0,sp,{text:'リスポーン中…'});sfx.respawn();return;}
  p.pos=spawnPoint.slice();let y=Math.floor(p.pos[1]);
  while(y<H-2&&(SOLID[world.getBlock(Math.floor(p.pos[0]),y,Math.floor(p.pos[2]))]||SOLID[world.getBlock(Math.floor(p.pos[0]),y+1,Math.floor(p.pos[2]))]))y++;
  p.pos[1]=Math.max(p.pos[1],y);sfx.respawn();
  if(typeof renderStats==='function')renderStats();
}
function eyePos(out){
  const p=player;
  out[0]=p.pos[0];out[1]=p.pos[1]+(p.eyeH||1.62);out[2]=p.pos[2];
  if(p.sleeping){const h=p.sleeping.head;out[0]=h[0]+0.5;out[1]=h[1]+0.85;out[2]=h[2]+0.5;return out;}
  const amp=p.bobAmp||0;
  if(camMode===0&&settings.bob&&!pcLiteOn()&&amp>0.001){
    // weight shifts slowly from foot to foot: mostly sideways, a soft dip on each step (sin² has no sharp bounce)
    const s=Math.sin(bob*Math.PI),v=-(s*s)*0.014*amp,hz=s*0.042*amp;
    out[1]+=v;out[0]+=Math.cos(p.yaw)*hz;out[2]+=Math.sin(p.yaw)*hz;
  }
  if(shake>0&&!pcLiteOn()){out[0]+=(Math.random()-0.5)*shake*0.5;out[1]+=(Math.random()-0.5)*shake*0.5;out[2]+=(Math.random()-0.5)*shake*0.5;}
  return out;
}
function viewRoll(){if(camMode!==0||!settings.bob||pcLiteOn()||state==='title')return 0;return Math.sin(bob*Math.PI)*0.011*(player.bobAmp||0);}
function dirVectors(yaw,pitch,fw,rt,up){
  const cp=Math.cos(pitch);fw[0]=Math.sin(yaw)*cp;fw[1]=Math.sin(pitch);fw[2]=-Math.cos(yaw)*cp;
  rt[0]=Math.cos(yaw);rt[1]=0;rt[2]=Math.sin(yaw);
  up[0]=rt[1]*fw[2]-rt[2]*fw[1];up[1]=rt[2]*fw[0]-rt[0]*fw[2];up[2]=rt[0]*fw[1]-rt[1]*fw[0];
}

// ---------------------------------------------------------------- ray casting
function raycast(o,d,maxD){
  let x=Math.floor(o[0]),y=Math.floor(o[1]),z=Math.floor(o[2]);
  const sx=d[0]>0?1:-1,sy=d[1]>0?1:-1,sz=d[2]>0?1:-1;
  const tdx=d[0]?Math.abs(1/d[0]):Infinity,tdy=d[1]?Math.abs(1/d[1]):Infinity,tdz=d[2]?Math.abs(1/d[2]):Infinity;
  let tx=d[0]?(sx>0?x+1-o[0]:o[0]-x)*tdx:Infinity,ty=d[1]?(sy>0?y+1-o[1]:o[1]-y)*tdy:Infinity,tz=d[2]?(sz>0?z+1-o[2]:o[2]-z)*tdz:Infinity;
  let nx=0,ny=0,nz=0,t=0;
  for(let i=0;i<64;i++){
    if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx;nx=-sx;ny=0;nz=0;}
    else if(ty<tz){y+=sy;t=ty;ty+=tdy;nx=0;ny=-sy;nz=0;}
    else{z+=sz;t=tz;tz+=tdz;nx=0;ny=0;nz=-sz;}
    if(t>maxD)return null;
    const id=world.getBlock(x,y,z);
    if(id&&!LIQUID[id]&&!(NOPICK[id]&&heldId()!==id)){
      if(CROSS[id]&&rayBox(o,d,x+0.2,y,z+0.2,x+0.8,y+0.8,z+0.8,maxD)<0)continue;
      if(SHAPE[id]){const h=rayShape(o,d,id,x,y,z,maxD);if(!h)continue;return{x,y,z,nx:h.nx,ny:h.ny,nz:h.nz,id,t:h.t,box:h.box};}
      return{x,y,z,nx,ny,nz,id,t};
    }
  }
  return null;
}
function rayBox(o,d,x0,y0,z0,x1,y1,z1,maxD){
  let tmin=0,tmax=maxD;const lo=[x0,y0,z0],hi=[x1,y1,z1];
  for(let a=0;a<3;a++){
    if(Math.abs(d[a])<1e-9){if(o[a]<lo[a]||o[a]>hi[a])return-1;continue;}
    let t1=(lo[a]-o[a])/d[a],t2=(hi[a]-o[a])/d[a];if(t1>t2){const t=t1;t1=t2;t2=t;}
    tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return-1;
  }
  return tmin;
}
function pickTarget(o,d){
  if(specMode)return null;
  const reach=mode==='creative'?6:5;
  const hit=raycast(o,d,reach);let best=hit?hit.t:reach;let ent=null;
  for(const m of mobs){if(m.deathT>0)continue;const t=rayBox(o,d,m.pos[0]-m.hw,m.pos[1],m.pos[2]-m.hw,m.pos[0]+m.hw,m.pos[1]+m.hh,m.pos[2]+m.hw,heldReach());
    if(t>=0&&t<best){best=t;ent=m;}}
  if(ent)return{ent,t:best};
  return hit;
}

// ---------------------------------------------------------------- particles / item entities
function spawnBreakParticles(x,y,z,id,n){
  const tile=CROSS[id]?FT[id*6]:FT[id*6+4];
  for(let i=0;i<(n||16);i++){
    if(particles.length>900)particles.shift();
    particles.push({x:x+0.15+Math.random()*0.7,y:y+0.15+Math.random()*0.7,z:z+0.15+Math.random()*0.7,vx:(Math.random()-0.5)*3.2,vy:Math.random()*3+1.2,vz:(Math.random()-0.5)*3.2,
      life:0.45+Math.random()*0.55,tile,u:Math.random()*0.75,v:Math.random()*0.75,s:0.07+Math.random()*0.06,smoke:false});
  }
}
function puff(x,y,z,n,s){for(let i=0;i<n;i++){if(particles.length>(typeof LITH!=='undefined'&&LITH.on?450:900))particles.shift();particles.push({x:x+(Math.random()-0.5)*0.8,y:y+Math.random()*0.8,z:z+(Math.random()-0.5)*0.8,
  vx:(Math.random()-0.5)*1.2,vy:Math.random()*1.5+0.3,vz:(Math.random()-0.5)*1.2,life:0.5+Math.random()*0.6,tile:T.SMOKE,u:0,v:0,s:s||0.12+Math.random()*0.12,smoke:true});}}
function spawnItem(x,y,z,id,n,d,vx,vy,vz){
  if(!validItem(id)||n<=0)return;
  if(items.length>400)items.shift();
  items.push({pos:[x,y,z],vel:[vx===undefined?(Math.random()-0.5)*2.4:vx,vy===undefined?3:vy,vz===undefined?(Math.random()-0.5)*2.4:vz],hw:0.12,hh:0.25,onGround:false,collH:false,
    id,n,d:d||0,age:0,delay:0.6,spin:Math.random()*6.28});
}
function dropHeld(all){
  const s=inv[sel];if(!s)return;const n=all?s.n:1;
  const e=eyePos([0,0,0]),f=[0,0,0];dirVectors(player.yaw,player.pitch,f,[0,0,0],[0,0,0]);
  spawnItem(e[0]+f[0]*0.4,e[1]-0.3+f[1]*0.4,e[2]+f[2]*0.4,s.id,n,s.d,f[0]*5,f[1]*5+1.5,f[2]*5);
  items[items.length-1].delay=1.2;sfx.toss();
  if(mode==='survival'){s.n-=n;if(s.n<=0)inv[sel]=null;invChanged();}
}

// ---------------------------------------------------------------- block interaction
function waterNeighbor(x,y,z){return world.getBlock(x+1,y,z)===B.WATER||world.getBlock(x-1,y,z)===B.WATER||world.getBlock(x,y,z+1)===B.WATER||world.getBlock(x,y,z-1)===B.WATER||world.getBlock(x,y+1,z)===B.WATER;}
function tileKey(x,y,z){return x+','+y+','+z;}
function getTile(x,y,z,type){
  const k=tileKey(x,y,z);let t=world.tiles.get(k);
  if(!t){t=type==='furnace'?{type,x,y,z,slots:[null,null,null],burn:0,burnMax:0,cook:0}:type==='brew'?{type,x,y,z,slots:[null,null,null,null,null],fuel:0,t:0}:{type,x,y,z,slots:new Array(27).fill(null)};world.tiles.set(k,t);}
  return t;
}
function finishBreak(x,y,z,id,tool){
  if(id===B.TNT){primeTNT(x,y,z,3);return;}
  if(id===B.DRAGON_EGG&&mode==='survival'&&world.endState&&Math.random()<0.6){for(let k=0;k<20;k++){const nx=x+((Math.random()*15)|0)-7,nz=z+((Math.random()*15)|0)-7;let ny=y+((Math.random()*7)|0)-3;
    if(!world.getBlock(nx,ny,nz)&&SOLID[world.getBlock(nx,ny-1,nz)]){world.setBlock(x,y,z,0);world.setBlock(nx,ny,nz,B.DRAGON_EGG);tpSparks([x+0.5,y,z+0.5]);sfx.teleport&&sfx.teleport([x,y,z]);return;}}}
  if(id===B.DRAGON_EGG&&world.endState)world.endState.eggTaken=true;
  const k=tileKey(x,y,z),t=world.tiles.get(k);
  if(t&&mode==='survival'){for(const s of t.slots)if(s)spawnItem(x+0.5,y+0.5,z+0.5,s.id,s.n,s.d);}
  if(t)world.tiles.delete(k);
  world.setBlock(x,y,z,0);breakPartner(x,y,z,id);veinBreak(x,y,z,id,tool);
  const up=world.getBlock(x,y+1,z);
  if(CROSS[up]&&up!==B.TORCH){world.setBlock(x,y+1,z,0);if(mode==='survival')for(const[did,n]of dropsFor(up,null))spawnItem(x+0.5,y+1.3,z+0.5,did,n);
    if(up===B.SUGARCANE){for(let yy=y+2;world.getBlock(x,yy,z)===B.SUGARCANE;yy++){world.setBlock(x,yy,z,0);if(mode==='survival')spawnItem(x+0.5,yy+0.3,z+0.5,B.SUGARCANE,1);}}}
  if(mode==='survival'&&gameRules.doTileDrops){for(const[did,n]of dropsFor(id,tool))spawnItem(x+0.5,y+0.4,z+0.5,did,n);player.exh+=0.005;if(BLOCKS[id].hard>0)damageTool();}
  spawnBreakParticles(x,y,z,id);sfx.dig(id,[x+0.5,y+0.5,z+0.5]);
}
function creativeBreak(){
  if(!target||target.ent)return;const{x,y,z}=target,id=world.getBlock(x,y,z);
  if(!id||id===B.BEDROCK||specMode)return;startSwing();finishBreak(x,y,z,id,null);
}
function miningTick(dt){
  if(mode!=='survival'||!breakHeld||!target||target.ent||player.dead||advMode){mining.active=false;return;}
  const{x,y,z}=target,id=world.getBlock(x,y,z);if(!id||BLOCKS[id].hard<0){mining.active=false;return;}
  if(!mining.active||mining.x!==x||mining.y!==y||mining.z!==z||mining.id!==id){mining.x=x;mining.y=y;mining.z=z;mining.id=id;mining.prog=0;mining.active=true;mining.hitT=0;}
  const tool=toolOf(heldId()),bt=breakTime(id,tool)/(1+0.2*fxLvl('haste'))*Math.pow(3.3,fxLvl('mining_fatigue'))*(player.headWater?5:1)*(!player.onGround&&!player.flying?5:1);
  mining.prog+=dt/bt;mining.hitT-=dt;
  if(swingP>=1){startSwing();sfx.hit(id,[x+0.5,y+0.5,z+0.5]);spawnBreakParticles(x,y,z,id,2);}
  if(mining.prog>=1){mining.active=false;startSwing();finishBreak(x,y,z,id,tool);}
}
function playerIntersects(x,y,z){const p=player.pos;return x<p[0]+0.3&&x+1>p[0]-0.3&&y<p[1]+1.8&&y+1>p[1]&&z<p[2]+0.3&&z+1>p[2]-0.3;}
function mobIntersects(x,y,z){for(const m of mobs){const p=m.pos;if(x<p[0]+m.hw&&x+1>p[0]-m.hw&&y<p[1]+m.hh&&y+1>p[1]&&z<p[2]+m.hw&&z+1>p[2]-m.hw)return true;}return false;}
function facingVariant(id){
  const b=BLOCKS[id];if(!b.variants)return id;
  const f=[0,0,0];dirVectors(player.yaw,0,f,[0,0,0],[0,0,0]);
  const face=Math.abs(f[0])>Math.abs(f[2])?(f[0]>0?1:0):(f[2]>0?5:4);
  return b.variants[[5,0,4,1].indexOf(face)];
}
function placeBlock(id){
  if(!target||target.ent||advMode||specMode)return false;
  if(SLABMAT[id]&&trySlabMerge(id))return true;
  let x=target.x+target.nx,y=target.y+target.ny,z=target.z+target.nz;
  const tid=world.getBlock(target.x,target.y,target.z);
  if(CROSS[tid]&&tid!==B.TORCH){x=target.x;y=target.y;z=target.z;}
  if(y<0||y>=H)return false;
  const cur=world.getBlock(x,y,z);if(cur&&!LIQUID[cur]&&!CROSS[cur])return false;
  if(SOLID[id]&&(playerIntersects(x,y,z)||mobIntersects(x,y,z)))return false;
  const below=world.getBlock(x,y-1,z);
  if(CROSS[id]&&id!==B.TORCH&&!SOLID[below]&&!(id===B.SUGARCANE&&below===B.SUGARCANE))return false;
  if(SAPLING_TYPE[id]!==undefined&&![B.GRASS,B.DIRT,B.SNOWY,B.GRASS_DRY,B.GRASS_LUSH,B.GRASS_SWAMP,B.PODZOL,B.MYCELIUM].includes(below))return false;
  if(id===B.CACTUS){
    if(below!==B.SAND&&below!==B.RED_SAND&&below!==B.CACTUS){toast('サボテンは砂の上にしか置けません');return false;}
    for(const[dx,dz]of H4)if(SOLID[world.getBlock(x+dx,y,z+dz)]){toast('サボテンのとなりにブロックがあると置けません');return false;}
  }
  if(id===B.SUGARCANE&&below!==B.SUGARCANE&&(![B.SAND,B.GRASS,B.DIRT].includes(below)||!(world.getBlock(x+1,y-1,z)===B.WATER||world.getBlock(x-1,y-1,z)===B.WATER||world.getBlock(x,y-1,z+1)===B.WATER||world.getBlock(x,y-1,z-1)===B.WATER))){toast('サトウキビは水辺にしか植えられません');return false;}
  let pid=facingVariant(id);
  if(BLOCKS[id].pv){pid=BLOCKS[id].pv(x,y,z,placeHit(x,y,z));if(pid<0)return false;}
  if(world.setBlock(x,y,z,pid)){sfx.place(id,[x+0.5,y+0.5,z+0.5]);startSwing();consumeHeld(1);if(BLOCKS[pid].onPlace)BLOCKS[pid].onPlace(x,y,z,pid);afterPlace(x,y,z,pid);lastPlaceOK=true;return true;}
  return false;
}
// eating takes a moment: hold use (right button / long press) with food in hand, whatever you are looking at
const EAT_TIME=1.6,eating={on:false,t:0,id:0,slot:-1,munch:0,fullMsg:false};
const isFood=id=>!isBlockId(id)&&!!(ITEMS[id]&&(ITEMS[id].food||ITEMS[id].drink));
function startEating(){
  const id=heldId();if(!isFood(id)||player.dead)return false;
  if(eating.on)return true;
  if(mode==='survival'&&player.food>=20&&!ITEMS[id].drink&&!ITEMS[id].golden&&!ITEMS[id].chorus){if(!eating.fullMsg){toast('おなかがいっぱいです');eating.fullMsg=true;}return false;}
  eating.on=true;eating.t=0;eating.id=id;eating.slot=sel;eating.munch=0.3;return true;
}
function stopEating(){eating.on=false;eating.t=0;}
function eatCrumbs(id){
  const tile=iconTile(id),e=[0,0,0];eyePos(e);const f=[0,0,0];dirVectors(player.yaw,player.pitch,f,[0,0,0],[0,0,0]);
  for(let i=0;i<5;i++){if(particles.length>900)particles.shift();
    particles.push({x:e[0]+f[0]*0.45+(Math.random()-0.5)*0.15,y:e[1]-0.22+Math.random()*0.1,z:e[2]+f[2]*0.45+(Math.random()-0.5)*0.15,vx:f[0]*1.2+(Math.random()-0.5)*1.4,vy:Math.random()*1.4+0.4,vz:f[2]*1.2+(Math.random()-0.5)*1.4,
      life:0.4+Math.random()*0.35,tile,u:0.3+Math.random()*0.3,v:0.3+Math.random()*0.3,s:0.04+Math.random()*0.03,smoke:false});}
}
function eatingTick(dt,holding){
  if(!holding)eating.fullMsg=false;
  if(!eating.on)return;
  if(!holding||heldId()!==eating.id||sel!==eating.slot||state!=='play'||player.dead){stopEating();return;}
  eating.t+=dt;eating.munch-=dt;
  if(eating.munch<=0){eating.munch=0.21+Math.random()*0.04;sfx.munch(eating.id===I.STEW);eatCrumbs(eating.id);}
  if(eating.t>=EAT_TIME){const id=eating.id;stopEating();if(mode==='survival')eat(id);else{sfx.eat(id===I.STEW);afterEat(ITEMS[id]);}}
}
// ---- plants that need the right neighbours
// cactus: stands on sand or cactus, and nothing solid may touch its sides (if something does, it breaks off)
// sugar cane: stands on cane, or on grass/dirt/sand that has water right beside it
const H4=[[1,0],[-1,0],[0,1],[0,-1]];
function cactusOK(x,y,z){const b=world.getBlock(x,y-1,z);if(b!==B.SAND&&b!==B.CACTUS)return false;
  for(const[dx,dz]of H4){const n=world.getBlock(x+dx,y,z+dz);if(SOLID[n]||n===B.LAVA)return false;}return true;}
function caneOK(x,y,z){const b=world.getBlock(x,y-1,z);if(b===B.SUGARCANE)return true;if(b!==B.GRASS&&b!==B.DIRT&&b!==B.SAND)return false;
  for(const[dx,dz]of H4){const n=world.getBlock(x+dx,y-1,z+dz);if(n===B.WATER||n===B.ICE)return true;}return false;}
let plantBusy=false;const plantQ=[];
// plants fall apart when what holds them goes: stalks need the block below (bamboo stacks on bamboo), vines and roots hang from the block above
const HANG_PLANTS=()=>[B.CAVE_VINES,B.HANGING_ROOTS,B.SPORE_BLOSSOM];
const FREE_PLANTS=()=>[B.TORCH,B.COBWEB,B.AMETHYST_CLUSTER,B.POINTED_DRIPSTONE];
function plantSupported(x,y,z,id){
  if(!id)return true;const b=BLOCKS[id];if(!b||!(CROSS[id]||b.crop))return true;
  if(FREE_PLANTS().includes(id))return true;
  if(HANG_PLANTS().includes(id)){const a=world.getBlock(x,y+1,z);return a===id||(SOLID[a]&&!CROSS[a]);}
  const below=world.getBlock(x,y-1,z);
  if(b.upper)return below===b.pair;
  if(id===B.BAMBOO)return below===B.BAMBOO||(SOLID[below]&&!CROSS[below]);
  if(id===B.SUGARCANE||id===B.CACTUS)return true;   // their own rules above
  return SOLID[below]&&!CROSS[below];
}
function plantCheckAround(x,y,z){
  plantQ.push(x,y+1,z,x,y-1,z,x+1,y,z,x-1,y,z,x,y,z+1,x,y,z-1,x+1,y+1,z,x-1,y+1,z,x,y+1,z+1,x,y+1,z-1);
  if(plantBusy)return;plantBusy=true;
  try{let guard=0;
    while(plantQ.length&&guard++<400){const qz=plantQ.pop(),qy=plantQ.pop(),qx=plantQ.pop();const id=world.getBlock(qx,qy,qz);
      if((id===B.CACTUS&&!cactusOK(qx,qy,qz))||(id===B.SUGARCANE&&!caneOK(qx,qy,qz))||!plantSupported(qx,qy,qz,id)){
        world.setBlock(qx,qy,qz,0);   // goes through onEdit again, so whatever stood on it (or hung from it) is checked too
        if(mode==='survival'&&gameRules.doTileDrops){if(id===B.CACTUS||id===B.SUGARCANE||id===B.BAMBOO)spawnItem(qx+0.5,qy+0.4,qz+0.5,id,1);else for(const[did,n]of dropsFor(id,null))spawnItem(qx+0.5,qy+0.4,qz+0.5,did,n);}
        spawnBreakParticles(qx,qy,qz,id,8);sfx.dig(id,[qx+0.5,qy+0.5,qz+0.5]);}}
  }finally{plantBusy=false;plantQ.length=0;}
}
function eat(id){
  const it=ITEMS[id];const p=player;
  p.food=Math.min(20,p.food+(it.food||0));p.sat=Math.min(p.food,p.sat+(it.food||0)*0.6);afterEat(it);p.eatCD=0.5;sfx.eat(id===I.STEW);
  consumeHeld(1);if(it.leaves)addItem(it.leaves,1);
  puff(p.pos[0],p.pos[1]+1.3,p.pos[2],4,0.05);
  if(typeof renderStats==='function')renderStats();
}
let lastPlaceOK=false;
function useAction(){
  lastPlaceOK=false;
  if(player.dead||specMode)return;
  const id=heldId();
  if(target&&target.ent){if(interactMob(target.ent))return;}
  if(target&&!target.ent){const tb=world.getBlock(target.x,target.y,target.z),t=target;
    if(!player.sneak||!id){
      if(CMDB[tb]){openCmdBlock(t.x,t.y,t.z);return;}
      if(tb===B.BUTTON||tb===B.LEVER||tb===B.LEVER_ON||tb===B.BUTTON_ON){useSwitch(t.x,t.y,t.z,tb);return;}}
    if(tb===B.SPAWNER&&isEgg(id)){if(mode==='creative'){getTile(t.x,t.y,t.z,'spawner').mob=ITEMS[id].egg;toast('スポナーを '+MOB[ITEMS[id].egg].name+' にしました');startSwing();}return;}
    if(id===I.GUIDE_EYE&&tb===B.END_FRAME){if(placeEye(t.x,t.y,t.z)){startSwing();if(mode==='survival')consumeHeld(1);}return;}
    if(id===I.FLINT_STEEL){const x=t.x+t.nx,y=t.y+t.ny,z=t.z+t.nz;startSwing();sfx.flint&&sfx.flint([x+0.5,y+0.5,z+0.5]);
      if(tb===B.TNT){primeTNT(t.x,t.y,t.z,4);}else if(!lightPortal(x,y,z)&&!world.getBlock(x,y,z))puff(x+0.5,y+0.2,z+0.5,3,0.05);if(mode==='survival')damageTool();return;}
    if(isEgg(id)&&!advMode){const x=t.x+t.nx+0.5,y=t.y+t.ny,z=t.z+t.nz+0.5;const m=addMob(ITEMS[id].egg,x,y,z,{persist:true});if(m){startSwing();puff(x,y+0.3,z,4,0.05);if(mode==='survival')consumeHeld(1);if(m.type==='dragon'){m.ds={mode:'circle',t:8,ang:0};theDragon=m;}}return;}
  }
  if(id===I.GUIDE_EYE&&!(target&&!target.ent&&world.getBlock(target.x,target.y,target.z)===B.END_FRAME)){throwEye();return;}
  if(target&&!target.ent&&!player.sneak){
    {const tb0=world.getBlock(target.x,target.y,target.z);if(useBlock5(target.x,target.y,target.z,tb0)||useBlock4(target.x,target.y,target.z,tb0))return;}
    const tb=BASE[world.getBlock(target.x,target.y,target.z)];
    if(tb===B.CRAFT){openContainer('craft');return;}
    if(tb===B.FURNACE){openContainer('furnace',getTile(target.x,target.y,target.z,'furnace'));return;}
    if(tb===B.CHEST){openContainer('chest',getTile(target.x,target.y,target.z,'chest'));return;}
  }
  if(weaponUse())return;
  if(!isBlockId(id)){if(useItemSpecial(id)||useItem5(id))return;if(isFood(id))startEating();return;}
  if(id)placeBlock(id);
}
function attack(m){
  if(atkCD>0||m.deathT>0)return;const k=kindOf(heldId());atkCD=k==='spear'?0.5:k==='mace'?0.6:0.35;startSwing();if(k!=='spear'&&k!=='mace'&&k!=='trident')sfx.swing();
  const t=toolOf(heldId());
  const f=[0,0,0];dirVectors(player.yaw,0,f,[0,0,0],[0,0,0]);
  const b=meleeBonus(m,t?t.dmg:1);if(specMode)return;
  const dmg=Math.max(0,b.dmg+3*fxLvl('strength')-4*fxLvl('weakness'));
  mobHurt(m,dmg,[f[0]*b.knock,0,f[2]*b.knock],'player');if(t)damageTool();player.exh+=0.1;
}
function pickBlock(){if(!target||target.ent)return;const id=BASE[target.id];if(!BLOCKS[id]||!BLOCKS[id].inv)return;
  for(let i=0;i<9;i++)if(inv[i]&&inv[i].id===id){selectSlot(i);return;}
  if(mode==='creative'){inv[sel]={id,n:1,d:0};invChanged();toast(BLOCKS[id].name);}
}
function primeTNT(x,y,z,fuse,remote){world.setBlock(x,y,z,0,true,!!remote);primed.push({x,y,z,t:fuse,max:fuse,remote:!!remote});sfx.fuse([x+0.5,y+0.5,z+0.5],fuse);}
function explode(e,remote){
  const R=e.r||3.6,cx=e.x+0.5,cy=e.y+0.5,cz=e.z+0.5,RI=Math.ceil(R+0.7);let pc=0;
  if(!remote&&!e.r&&typeof mpEmitBoom==='function')mpEmitBoom(e.x,e.y,e.z);
  if(!e.noGrief)for(let dy=-RI;dy<=RI;dy++)for(let dz=-RI;dz<=RI;dz++)for(let dx=-RI;dx<=RI;dx++){
    const d=Math.sqrt(dx*dx+dy*dy+dz*dz),r=R+(hash3(e.x+dx,e.y+dy,e.z+dz,99)-0.5)*1.3;if(d>r)continue;
    const x=e.x+dx,y=e.y+dy,z=e.z+dz,id=world.getBlock(x,y,z);
    if(!id||id===B.BEDROCK||LIQUID[id]||id===B.OBSIDIAN||BLOCKS[id].hard<0||id===B.END_STONE&&R<5)continue;
    if(world.arena&&typeof arenaKeep==='function'&&arenaKeep(x,y,z))continue;   // a 1v1 arena: only what players built can be blown up
    if(id===B.TNT){primeTNT(x,y,z,0.25+hash3(x,y,z,5)*0.6,remote);continue;}
    world.setBlock(x,y,z,0,true,remote);
    if(mode==='survival'&&!remote&&Math.random()<0.25)for(const[did,n]of dropsFor(id,{type:BLOCKS[id].tool,tier:9}))spawnItem(x+0.5,y+0.5,z+0.5,did,n);
    if(pc<60&&Math.random()<0.3){spawnBreakParticles(x,y,z,id,3);pc++;}
  }
  for(let i=0;i<70;i++){if(particles.length>900)particles.shift();const a=Math.random()*6.283,b=Math.random()*2-1,r=Math.random()*3.2,q=Math.sqrt(1-b*b);
    particles.push({x:cx+Math.cos(a)*q*r,y:cy+b*r,z:cz+Math.sin(a)*q*r,vx:Math.cos(a)*q*2.5,vy:b*2.5+1,vz:Math.sin(a)*q*2.5,life:0.6+Math.random()*1.0,tile:T.SMOKE,u:0,v:0,s:0.14+Math.random()*0.22,smoke:true});}
  const ex=player.pos[0]-cx,ey=player.pos[1]+0.9-cy,ez=player.pos[2]-cz,dist=Math.hypot(ex,ey,ez);
  const PR=R*2.5;if(dist<PR&&!specMode){const k=(PR-dist)*0.9/(dist+0.3)*(R/3.6);player.vel[0]+=ex*k;player.vel[1]+=ey*k*0.6+2*(R/3.6);player.vel[2]+=ez*k;if(dist<R*1.95)hurt(Math.ceil((R*1.95-dist)*2.5*(R/3.6)*(e.src?diffMul():1)),e.src&&e.src.type?'mob:'+e.src.type:'boom');}
  for(const m of mobs){if(m===e.src)continue;const mx=m.pos[0]-cx,my=m.pos[1]+m.hh*0.5-cy,mz=m.pos[2]-cz,md=Math.hypot(mx,my,mz),MR=R*1.7;if(md<MR+m.hw)mobHurt(m,Math.ceil((MR+m.hw-md)*4*(R/3.6)),[mx/(md+0.1),0,mz/(md+0.1)],e.src||'boom');}
  shake=Math.max(shake,clamp((1.2-dist/25)*Math.min(1.5,R/3.6),0,1));
  sfx.boom([cx,cy,cz]);
}

// ---------------------------------------------------------------- world ticking (items, TNT, furnaces, saplings)
function updateEntities(dt){
  for(let i=primed.length-1;i>=0;i--){const e=primed[i];e.t-=dt;if(e.t<=0){primed.splice(i,1);explode(e,e.remote);}}
  for(let i=particles.length-1;i>=0;i--){
    const q=particles[i];q.life-=dt;if(q.life<=0){particles.splice(i,1);continue;}
    if(q.fn){q.fn(q,dt);continue;}   // particles with a motion of their own (water splashes)
    if(q.smoke){const k=Math.exp(-2.2*dt);q.vx*=k;q.vz*=k;q.vy=q.vy*k+0.9*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.s+=dt*0.25;continue;}
    q.vy-=20*dt;
    const nx=q.x+q.vx*dt,ny=q.y+q.vy*dt,nz=q.z+q.vz*dt;
    if(SOLID[world.getBlock(Math.floor(nx),Math.floor(ny),Math.floor(nz))]){q.vx*=0.4;q.vz*=0.4;q.vy=0;}else{q.x=nx;q.y=ny;q.z=nz;}
  }
  const px=player.pos[0],py=player.pos[1]+0.8,pz=player.pos[2];
  for(let i=items.length-1;i>=0;i--){
    const it=items[i];it.age+=dt;it.delay-=dt;it.spin+=dt*1.6;
    if(it.age>300){items.splice(i,1);continue;}
    const c=world.getChunk(Math.floor(it.pos[0])>>4,Math.floor(it.pos[2])>>4);if(!c||!c.meshed)continue;
    const dx=px-it.pos[0],dy=py-it.pos[1],dz=pz-it.pos[2],d=Math.hypot(dx,dy,dz);
    if(it.delay<=0&&!player.dead&&d<2.6&&state!=='title'){
      if(d<0.8){const left=addItem(it.id,it.n,it.d);if(left<it.n){sfx.pop();}if(left<=0){items.splice(i,1);continue;}it.n=left;it.delay=1;}
      else{it.vel[0]=dx/d*6;it.vel[1]=dy/d*6;it.vel[2]=dz/d*6;it.pos[0]+=it.vel[0]*dt;it.pos[1]+=it.vel[1]*dt;it.pos[2]+=it.vel[2]*dt;continue;}
    }
    // 軽量化（処理）: an item lying still on the ground only re-checks its footing now and then
    if(typeof LITH!=='undefined'&&LITH.on&&lithItemRest(it,dt))continue;
    const inW=LIQUID[world.getBlock(Math.floor(it.pos[0]),Math.floor(it.pos[1]),Math.floor(it.pos[2]))];
    it.vel[1]-=(inW?4:18)*dt;if(inW&&it.vel[1]<-1)it.vel[1]=-1;
    const f=it.onGround?Math.exp(-8*dt):Math.exp(-0.5*dt);it.vel[0]*=f;it.vel[2]*=f;
    physStep(it,dt,false);
  }
  shake=Math.max(0,shake-dt*1.6);swingP=Math.min(1,swingP+dt/0.3);equipP=Math.min(1,equipP+dt/0.22);atkCD=Math.max(0,atkCD-dt);
}
function tickFurnaces(dt){
  for(const t of world.tiles.values()){
    if(t.type!=='furnace')continue;
    const s=t.slots,inp=s[0],res=inp?SMELT[inp.id]:undefined;
    const canCook=res!==undefined&&(!s[2]||(s[2].id===res&&s[2].n<maxStack(res)));
    if(t.burn<=0&&canCook&&s[1]&&FUEL[s[1].id]){t.burn=t.burnMax=FUEL[s[1].id];s[1].n--;if(s[1].n<=0)s[1]=null;sfx.furnaceLit([t.x+0.5,t.y+0.5,t.z+0.5]);}
    if(t.burn>0){t.burn-=dt;if(canCook){t.cook+=dt*(FASTFURN[BASE[world.getBlock(t.x,t.y,t.z)]]||1);if(t.cook>=5){t.cook=0;inp.n--;if(inp.n<=0)s[0]=null;if(s[2])s[2].n++;else s[2]={id:res,n:1,d:0};}}else t.cook=0;}
    else t.cook=Math.max(0,t.cook-dt*2);
    const cur=world.getBlock(t.x,t.y,t.z);
    if(BASE[cur]===B.FURNACE){const lit=t.burn>0,k=BLOCKS[cur].facing===5?0:[5,0,4,1].indexOf(BLOCKS[cur].facing);
      const want=BLOCKS[lit?B.FURNACE_ON:B.FURNACE].variants[k];if(want!==cur)world.setBlock(t.x,t.y,t.z,want,true);}
  }
}
let sapT=0;
function tickSaplings(dt){
  sapT+=dt;if(sapT<1)return;const step=sapT;sapT=0;
  for(const[k,v]of world.saplings){const nv=v-step;
    if(nv<=0){world.saplings.delete(k);const[x,y,z]=k.split(',').map(Number);const gid=world.getBlock(x,y,z);
      if(GROW[gid]){if(world.getChunk(x>>4,z>>4)){if(growOK(world,x,y,z,gid))world.setBlock(x,y,z,GROW[gid]);else world.saplings.set(k,GROWT[gid]*(0.5+Math.random()));}continue;}
      if(world.getChunk(x>>4,z>>4)){world.growSapling(x,y,z);if(!SAPLING_TYPE[world.getBlock(x,y,z)])sfx.grow([x+0.5,y+1,z+0.5]);}}
    else world.saplings.set(k,nv);}
}

// eating side effects: golden apples, poison, chorus fruit, potions, milk, honey
function afterEat(it){
  if(!it)return;const p=player;
  if(it.golden){addEffect(p,'regeneration',1,5);addEffect(p,'absorption',0,120);}
  if(it.id===I.ROTTEN||it.id===I.CHICKEN){if(Math.random()<0.3)addEffect(p,'hunger',0,30);}
  if(it.id===I.SPIDER_EYE||it.poison||it.id===I.POISON_POTATO){if(it.id!==I.POISON_POTATO||Math.random()<0.6)addEffect(p,'poison',0,it.poison?60:5);}
  if(it.cure)clearEffects(p,it.cure);
  if(it.milk)clearEffects(p);
  if(it.potion)applyPotion(p,it.potion.fx,1);
  if(it.chorus){for(let k=0;k<16;k++){const x=p.pos[0]+(Math.random()-0.5)*16,z=p.pos[2]+(Math.random()-0.5)*16;for(let y=Math.floor(p.pos[1])+8;y>Math.floor(p.pos[1])-8;y--){
    if(SOLID[world.getBlock(Math.floor(x),y-1,Math.floor(z))]&&!SOLID[world.getBlock(Math.floor(x),y,Math.floor(z))]&&!SOLID[world.getBlock(Math.floor(x),y+1,Math.floor(z))]){tpSparks(p.pos);p.pos=[Math.floor(x)+0.5,y,Math.floor(z)+0.5];p.vel=[0,0,0];p.fall=0;sfx.teleport&&sfx.teleport(p.pos);return;}}}}
}
// elytra: open the wings by jumping again in the air, rockets push you along
function glideTick(p,dt,jump,liquid){
  const wings=ARMOR[1]&&ARMOR[1].id===I.ELYTRA;
  if(jump&&!p._jumpPrev&&!p.onGround&&!liquid&&!p.flying&&wings&&p.vel[1]<0.5&&!p.gliding){p.gliding=true;p.glideV=Math.hypot(p.vel[0],p.vel[1],p.vel[2]);}
  p._jumpPrev=jump;
  if(!p.gliding)return;
  if(p.onGround||liquid||p.flying||!wings||p.riding){p.gliding=false;return;}
  const f=[0,0,0];dirVectors(p.yaw,p.pitch,f,[0,0,0],[0,0,0]);
  let v=p.glideV||8;v+=-f[1]*22*dt;v-=v*0.18*dt;if(p.boostT>0){p.boostT-=dt;v=lerp(v,32,1-Math.exp(-2.5*dt));if(Math.random()<0.7)particles.push({x:p.pos[0],y:p.pos[1]+0.4,z:p.pos[2],vx:0,vy:0,vz:0,life:0.5,tile:T.SMOKE,u:0.5,v:0.5,s:0.08,smoke:true});}
  v=clamp(v,3,40);p.glideV=v;const k=1-Math.exp(-4*dt);
  p.vel[0]=lerp(p.vel[0],f[0]*v,k);p.vel[2]=lerp(p.vel[2],f[2]*v,k);p.vel[1]=lerp(p.vel[1],f[1]*v-2.2,k);p.fall=Math.min(p.fall,Math.max(0,-f[1])*3);
  if(mode==='survival'&&Math.random()<dt){const s=ARMOR[1];s.d=(s.d||0)+1;if(s.d>=432){ARMOR[1]=null;p.gliding=false;toast('エリトラが壊れた');}}
}

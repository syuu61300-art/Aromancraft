// ================================================================ status effects, weather, switches & command blocks
const EFFECTS={speed:['移動速度上昇','#7cafc6'],slowness:['移動速度低下','#5a6c81'],haste:['採掘速度上昇','#d9c043'],mining_fatigue:['採掘速度低下','#4a4217'],strength:['攻撃力上昇','#932423'],
  instant_health:['即時回復','#f82423'],instant_damage:['即時ダメージ','#430a09'],jump_boost:['跳躍力上昇','#22ff4c'],nausea:['吐き気','#551d4a'],regeneration:['再生能力','#cd5cab'],
  resistance:['耐性','#99453a'],fire_resistance:['火炎耐性','#e49a3a'],water_breathing:['水中呼吸','#2e5299'],invisibility:['透明化','#7f8392'],blindness:['盲目','#1f1f23'],
  night_vision:['暗視','#1f1fa1'],hunger:['空腹','#587653'],weakness:['弱体化','#484d48'],poison:['毒','#4e9331'],wither:['衰弱','#352a27'],health_boost:['体力増強','#f87d23'],
  absorption:['衝撃吸収','#2552a5'],saturation:['満腹度回復','#f82423'],glowing:['発光','#94a061'],levitation:['浮遊','#ceffff'],luck:['幸運','#339900'],slow_falling:['落下速度低下','#f7f8e0'],darkness:['暗闇','#292721']};
const EFFECT_ALIAS={jump:'jump_boost',heal:'instant_health',harm:'instant_damage',confusion:'nausea',damage_resistance:'resistance',fast_digging:'haste',slow_digging:'mining_fatigue',
  movement_speed:'speed',movement_slowdown:'slowness',increase_damage:'strength'};
for(const k in EFFECTS)EFFECT_ALIAS[EFFECTS[k][0]]=k;
function effectId(s){s=String(s||'').toLowerCase().replace(/^minecraft:/,'');return EFFECTS[s]?s:EFFECT_ALIAS[s]||null;}
const roman=n=>['I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n+1);
// lvl is the amplifier (0 = level I); t in seconds
function addEffect(e,name,lvl,t){
  name=effectId(name);if(!name)return false;lvl=clamp(lvl|0,0,255);
  if(!e.fx)e.fx={};
  if(name==='instant_health'){if(e===player){player.hp=Math.min(maxHp(),player.hp+(4<<Math.min(lvl,4)));renderStats();}else if(e.def&&(e.def.burn))mobHurt(e,6<<Math.min(lvl,4),null);else e.hp=Math.min(e.maxHp,e.hp+(4<<Math.min(lvl,4)));return true;}
  if(name==='instant_damage'){if(e===player)hurt(6<<Math.min(lvl,4),'magic');else if(e.def&&e.def.burn){e.hp=Math.min(e.maxHp,e.hp+(4<<lvl));}else mobHurt(e,6<<Math.min(lvl,4),null);return true;}
  const cur=e.fx[name];if(cur&&cur.lvl>lvl&&cur.t>t)return true;
  e.fx[name]={lvl,t:t||30,max:t||30,tick:0};
  if(e===player&&name==='absorption'){player.absorb=Math.max(player.absorb||0,4*(lvl+1));if(typeof renderStats==='function')renderStats();}
  if(e===player)renderEffects();
  return true;
}
function clearEffects(e,name){if(!e.fx)return 0;let n=0;for(const k in e.fx){if(!name||k===name){delete e.fx[k];n++;}}if(e===player){if(!name||name==='absorption')player.absorb=0;renderEffects();}return n;}
function tickEffects(e,dt,isP){
  if(!e.fx)return;let changed=false;
  for(const k in e.fx){const f=e.fx[k];f.t-=dt;f.tick+=dt;
    if(k==='poison'){const p=1.25/(f.lvl+1);if(f.tick>=p){f.tick=0;if(isP){if(player.hp>1){player.hp--;player.hurtT=0.2;sfx.hurt();renderStats();}}else if(e.hp>1&&!(e.def&&e.def.burn))mobHurt(e,1,null);}}
    else if(k==='wither'){const p=2/(f.lvl+1);if(f.tick>=p){f.tick=0;if(isP)hurt(1,'wither');else mobHurt(e,1,null);}}
    else if(k==='regeneration'){const p=2.5/(f.lvl+1);if(f.tick>=p){f.tick=0;if(isP){if(player.hp<maxHp()){player.hp++;renderStats();}}else e.hp=Math.min(e.maxHp,e.hp+1);}}
    else if(k==='saturation'&&isP){if(f.tick>=0.05){f.tick=0;player.food=Math.min(20,player.food+f.lvl+1);player.sat=Math.min(player.food,player.sat+(f.lvl+1)*2);renderStats();}}
    else if(k==='hunger'&&isP)player.exh+=0.1*(f.lvl+1)*dt*20*0.05;
    if(f.t<=0){delete e.fx[k];changed=true;if(isP&&k==='absorption'){player.absorb=0;renderStats();}}
  }
  if(isP){effT-=dt;if(changed||effT<=0){effT=1;renderEffects();}}
}
let effT=0;
const fxLvl=(n)=>player.fx&&player.fx[n]?player.fx[n].lvl+1:0;
function maxHp(){return 20+4*fxLvl('health_boost');}
function renderEffects(){
  const el=$('effects');if(!el)return;const fx=player.fx||{};let h='';
  for(const k in fx){const f=fx[k],e=EFFECTS[k];if(!e)continue;const s=Math.max(0,Math.ceil(f.t)),tm=s>=3600*24?'∞':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
    h+=`<div class="fx" style="border-color:${e[1]}"><i style="background:${e[1]}"></i>${e[0]}${f.lvl?' '+roman(f.lvl):''}<span>${tm}</span></div>`;}
  el.innerHTML=h;
  const dark=fx.blindness||fx.darkness;$('fx-veil').style.opacity=dark?(fx.blindness?'0.92':'0.6'):'0';
}
// ---------------------------------------------------------------- weather
const weather={rain:0,thunder:0,kind:'clear',t:400+Math.random()*900,flash:0,bolt:null,boltT:0,snd:0};
function setWeather(kind,secs){weather.kind=kind;weather.t=secs||(300+Math.random()*600);}
function updateWeather(dt){
  if(curDim!==0){weather.flash=0;return;}
  if(gameRules.doWeatherCycle){weather.t-=dt;if(weather.t<=0){const r=Math.random();
    if(weather.kind==='clear'){setWeather(r<0.25?'thunder':'rain',120+Math.random()*360);}else setWeather('clear',400+Math.random()*900);}}
  const wantR=weather.kind!=='clear'?1:0,wantT=weather.kind==='thunder'?1:0;
  weather.rain+=clamp(wantR-weather.rain,-dt*0.08,dt*0.08);weather.thunder+=clamp(wantT-weather.thunder,-dt*0.1,dt*0.1);
  weather.flash=Math.max(0,weather.flash-dt*3);weather.boltT-=dt;if(weather.boltT<=0)weather.bolt=null;
  if(weather.thunder>0.6&&Math.random()<dt*0.07){
    const a=Math.random()*6.28,r=10+Math.random()*70,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
    const c=world.getChunk(x>>4,z>>4);const y=c?c.hmap[((z&15)<<4)|(x&15)]:SEA;
    weather.bolt={x:x+0.5,y,z:z+0.5,seed:Math.random()*1000};weather.boltT=0.35;weather.flash=1;
    const d=Math.hypot(player.pos[0]-x,player.pos[2]-z);setTimeout(()=>sfx.thunder&&sfx.thunder(d),Math.min(3000,d*6));
    if(d<3&&mode==='survival')hurt(5,'lightning');
    for(const m of mobs){if(Math.hypot(m.pos[0]-x,m.pos[2]-z)<3){if(m.type==='boomshroom')m.charged=true;else mobHurt(m,5,null);m.onFire=4;}}
  }
  weather.snd-=dt;if(weather.rain>0.2&&weather.snd<=0){weather.snd=0.22;sfx.rainTick&&sfx.rainTick(weather.rain*(player.headWater?0.3:1)*(world.skyAt(Math.floor(player.pos[0]),Math.floor(player.pos[1]+1.7),Math.floor(player.pos[2]))>0.5?1:0.35));}
}
const RAIN_N=420,RAIN=new Float32Array(RAIN_N*3);for(let i=0;i<RAIN_N*3;i++)RAIN[i]=Math.random();
function pushWeather(buf,rt,up){
  if(curDim!==0||weather.rain<0.02)return;
  const n=Math.floor(RAIN_N*weather.rain),ex=eye[0],ey=eye[1],ez=eye[2],tt=gameTime;
  for(let i=0;i<n;i++){
    const rx=(RAIN[i*3]-0.5)*28,rz=(RAIN[i*3+2]-0.5)*28,x=Math.floor(ex)+rx,z=Math.floor(ez)+rz,ix=Math.floor(x),iz=Math.floor(z);
    const c=world.getChunk(ix>>4,iz>>4);if(!c)continue;const top=c.hmap[((iz&15)<<4)|(ix&15)];
    const bio=world.biomeAt(ix,iz),snow=SNOWY_B.has(bio)||top>SEA+46;if(bio===BI.DESERT||bio===BI.BADLANDS||bio===BI.SAVANNA)continue;
    const span=24,fall=snow?2.2:16,yy=ey+12-((tt*fall+RAIN[i*3+1]*span)%span);if(yy<top)continue;
    const sk=1,bl=0,base=buf.nv;buf.ensure(4);
    const w=snow?0.07:0.03,h=snow?0.07:0.55,sx=snow?Math.sin(tt*1.3+i)*0.5:0,X=x+sx,Z=z;
    const dx=rt[0]*w,dz=rt[2]*w,t=snow?T.SNOWFLAKE:T.RAIN;
    buf.vert(X-dx,yy-h,Z-dz,t,0,1,1.05,sk,bl);buf.vert(X+dx,yy-h,Z+dz,t,1,1,1.05,sk,bl);buf.vert(X+dx,yy+h,Z+dz,t,1,0,1.05,sk,bl);buf.vert(X-dx,yy+h,Z-dz,t,0,0,1.05,sk,bl);buf.quad(base,false);
  }
  if(weather.bolt){const b=weather.bolt;let x=b.x,z=b.z,y=b.y+60;const tile=FT[B.SNOW*6];
    for(let k=0;k<20;k++){const nx=b.x+(hash2(k,1,b.seed|0)-0.5)*4,nz=b.z+(hash2(k,2,b.seed|0)-0.5)*4,ny=y-3;
      const d=[nx-x,ny-y,nz-z],l=Math.hypot(d[0],d[1],d[2]);pushBox(buf,frameFromDir([x,y,z],[d[0]/l,d[1]/l,d[2]/l]),-0.12,-0.12,0,0.12,0.12,l,A6(tile),2,1,1);x=nx;y=ny;z=nz;if(y<b.y)break;}}
}
// ---------------------------------------------------------------- buttons, levers, lamps
const DIR6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],DIR_JP=['東','西','上','下','南','北'];
const switchTimers=[];
function poweredAt(x,y,z){
  for(const[dx,dy,dz]of DIR6){const X=x+dx,Y=y+dy,Z=z+dz,id=world.getBlock(X,Y,Z);if(POWER[id])return true;
    if(OPAQUE[id]&&!CMDB[id]&&id!==B.REDSTONE_LAMP&&id!==B.REDSTONE_LAMP_ON){for(const[ex,ey,ez]of DIR6){if(ex===-dx&&ey===-dy&&ez===-dz)continue;if(POWER[world.getBlock(X+ex,Y+ey,Z+ez)]&&(world.getBlock(X+ex,Y+ey,Z+ez)!==B.REDSTONE_BLOCK))return true;}}}
  return false;
}
function updateLampsAround(x,y,z){
  for(let dz=-2;dz<=2;dz++)for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)>2)continue;const X=x+dx,Y=y+dy,Z=z+dz,id=world.getBlock(X,Y,Z);
    if(id===B.REDSTONE_LAMP||id===B.REDSTONE_LAMP_ON){const want=poweredAt(X,Y,Z)?B.REDSTONE_LAMP_ON:B.REDSTONE_LAMP;if(want!==id)world.setBlock(X,Y,Z,want);}}
  updateDoorsAround(x,y,z);
}
function useSwitch(x,y,z,id){
  if(id===B.BUTTON){world.setBlock(x,y,z,B.BUTTON_ON);sfx.lever&&sfx.lever([x+0.5,y+0.5,z+0.5],1);switchTimers.push({x,y,z,t:1,dim:curDim});}
  else if(id===B.BUTTON_ON)return true;
  else if(id===B.LEVER||id===B.LEVER_ON){world.setBlock(x,y,z,id===B.LEVER?B.LEVER_ON:B.LEVER);sfx.lever&&sfx.lever([x+0.5,y+0.5,z+0.5],id===B.LEVER?1:0.8);}
  else return false;
  updateLampsAround(x,y,z);startSwing();return true;
}
function tickSwitches(dt){for(let i=switchTimers.length-1;i>=0;i--){const s=switchTimers[i];s.t-=dt;if(s.t<=0){switchTimers.splice(i,1);if(s.dim===curDim&&world.getBlock(s.x,s.y,s.z)===B.BUTTON_ON){world.setBlock(s.x,s.y,s.z,B.BUTTON);sfx.lever&&sfx.lever([s.x+0.5,s.y+0.5,s.z+0.5],0.7);updateLampsAround(s.x,s.y,s.z);}}}}
// ---------------------------------------------------------------- command blocks
function cmdTile(x,y,z){const k=tileKey(x,y,z);let t=world.tiles.get(k);if(!t||t.type!=='cmd'){t={type:'cmd',x,y,z,slots:[],cmd:'',f:4,cond:false,auto:CMDB[world.getBlock(x,y,z)]===2,ok:false,out:'',wasP:false,n:0};world.tiles.set(k,t);}return t;}
function lookFacing(){const f=[0,0,0];dirVectors(player.yaw,player.pitch,f,[0,0,0],[0,0,0]);const ax=Math.abs(f[0]),ay=Math.abs(f[1]),az=Math.abs(f[2]);
  if(ay>ax&&ay>az)return f[1]>0?2:3;if(ax>az)return f[0]>0?0:1;return f[2]>0?4:5;}
function afterPlace(x,y,z,id){
  if(CMDB[id]){const t=cmdTile(x,y,z);t.f=lookFacing();}
  if(POWER[id]||id===B.REDSTONE_LAMP)updateLampsAround(x,y,z);
  if(POWDER2CONC[id]&&waterNeighbor(x,y,z))world.setBlock(x,y,z,POWDER2CONC[id]);
  if(id===B.SPAWNER){const t=getTile(x,y,z,'spawner');if(!t.mob)t.mob='pig';}
}
let cmdTickAcc=0;
function tickCommandBlocks(dt){
  cmdTickAcc+=dt;if(cmdTickAcc<0.05)return;cmdTickAcc=Math.min(cmdTickAcc-0.05,0.2);
  const list=[];for(const t of world.tiles.values())if(t.type==='cmd')list.push(t);if(!list.length)return;
  for(const t of list){const id=world.getBlock(t.x,t.y,t.z),kind=CMDB[id];if(!kind){continue;}
    if(!world.getChunk(t.x>>4,t.z>>4))continue;
    const p=t.auto||poweredAt(t.x,t.y,t.z);
    if(kind===1){if(p&&!t.wasP)runChain(t);}
    else if(kind===3){if(p)runChain(t);}
    t.wasP=p;}
}
function runCmdBlock(t,prevOk){
  if(t.cond&&!prevOk){t.ok=false;return false;}
  const text=String(t.cmd||'').trim();if(!text){t.ok=false;return false;}
  const r=execCommand(text,{src:'block',pos:[t.x+0.5,t.y+0.5,t.z+0.5],rot:[0,0],ent:null,block:t,dim:curDim,quiet:CMDB[world.getBlock(t.x,t.y,t.z)]===3});
  t.ok=!!r.ok;t.n=r.n||0;t.out=r.msg||'';
  return t.ok;
}
function runChain(t){
  let ok=runCmdBlock(t,true),cur=t;const seen=new Set([cur]);
  for(let i=0;i<64;i++){const d=DIR6[cur.f||0],nx=cur.x+d[0],ny=cur.y+d[1],nz=cur.z+d[2];if(CMDB[world.getBlock(nx,ny,nz)]!==2)break;
    const nt=cmdTile(nx,ny,nz);if(seen.has(nt))break;seen.add(nt);if(!(nt.auto||poweredAt(nx,ny,nz)))break;ok=runCmdBlock(nt,ok);cur=nt;}
}
// the edit screen
let cmdEdit=null;
function openCmdBlock(x,y,z){
  if(mode!=='creative'){toast('コマンドブロックはクリエイティブモードで編集できます');return;}
  const t=cmdTile(x,y,z);cmdEdit=t;state='cmdblock';stopActions();if(isLocked())document.exitPointerLock();showScreen('cmdscreen');
  $('cb-cmd').value=t.cmd||'';$('cb-out').textContent=t.out?'前回の出力: '+t.out:'前回の出力: なし';renderCmdOpts();setTimeout(()=>$('cb-cmd').focus(),30);
}
function renderCmdOpts(){const t=cmdEdit;if(!t)return;const k=CMDB[world.getBlock(t.x,t.y,t.z)]||1;
  $('cb-mode').textContent=['','インパルス','チェーン','リピート'][k];$('cb-cond').textContent=t.cond?'条件付き':'無条件';$('cb-auto').textContent=t.auto?'常時実行':'動力が必要';
  $('cb-face').textContent='向き: '+DIR_JP[t.f||0];}
function cmdBlockMode(){const t=cmdEdit;if(!t)return;const k=CMDB[world.getBlock(t.x,t.y,t.z)]||1,next=[0,3,1,2][k],ids=[0,B.CMD_IMPULSE,B.CMD_CHAIN,B.CMD_REPEAT];
  const keep=Object.assign({},t);world.setBlock(t.x,t.y,t.z,ids[next]);const nt=cmdTile(t.x,t.y,t.z);Object.assign(nt,keep);cmdEdit=nt;renderCmdOpts();sfx.click&&sfx.click();}
function closeCmdBlock(save){
  if(cmdEdit&&save){cmdEdit.cmd=String($('cb-cmd').value||'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,1000).trim();if(cmdEdit.cmd.startsWith('/'))cmdEdit.cmd=cmdEdit.cmd.slice(1);}
  cmdEdit=null;showScreen(null);state='play';requestLock();
}

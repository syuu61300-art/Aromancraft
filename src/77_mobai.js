// ================================================================ creature behaviour
const mprojs=[];
function mobEye(m){return[m.pos[0],m.pos[1]+m.hh*0.85,m.pos[2]];}
function playerEye(){return[player.pos[0],player.pos[1]+1.5,player.pos[2]];}
function inWaterAt(x,y,z){return world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z))===B.WATER;}
function nearestHostile(m,R){let best=null,bd=R;for(const o of mobs){if(o===m||o.deathT>0)continue;const k=o.def.kind;if(k!=='hostile'&&k!=='stare'&&!(k==='gold'))continue;if(o.type==='boomshroom'&&m.type==='golem')continue;
  const d=Math.hypot(o.pos[0]-m.pos[0],o.pos[1]-m.pos[1],o.pos[2]-m.pos[2]);if(d<bd){bd=d;best=o;}}return best;}
function steerYaw(m,dt,tx,tz,k){const ty=Math.atan2(tx,-tz);let d=ty-m.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));m.yaw+=d*Math.min(1,dt*(k||6));}
function mobShoot(m,kind,to,o){
  const e=mobEye(m),dx=to[0]-e[0],dy=to[1]-e[1],dz=to[2]-e[2],d=Math.hypot(dx,dy,dz)||1;
  const sp=o.speed,g=o.g||0,t=d/sp,lift=g*t*0.5;
  const v=[dx/d*sp,(dy/d)*sp+lift,dz/d*sp];
  if(o.spread){v[0]+=(Math.random()-0.5)*o.spread;v[1]+=(Math.random()-0.5)*o.spread;v[2]+=(Math.random()-0.5)*o.spread;}
  const q=Object.assign({kind,pos:[e[0]+dx/d*0.6,e[1]+dy/d*0.6,e[2]+dz/d*0.6],vel:v,age:0,owner:m,g,dmg:1},o);
  if(mprojs.length>80)mprojs.shift();mprojs.push(q);return q;
}
function updateMobProjs(dt){
  for(let i=mprojs.length-1;i>=0;i--){const q=mprojs[i];q.age+=dt;
    q.vel[1]-=q.g*dt;const steps=Math.max(1,Math.ceil(Math.hypot(q.vel[0],q.vel[1],q.vel[2])*dt/0.25)),h=dt/steps;let done=false;
    if(q.kind==='fire'||q.kind==='bigfire'||q.kind==='dfire'){if(Math.random()<0.6)fxBits(q.pos,T.FIREBALL,1,0.3,0.08);}
    for(let k=0;k<steps&&!done;k++){
      const np=[q.pos[0]+q.vel[0]*h,q.pos[1]+q.vel[1]*h,q.pos[2]+q.vel[2]*h];
      // the player
      const p=player.pos;
      if(!player.dead&&q.owner!=='player'&&np[0]>p[0]-0.45&&np[0]<p[0]+0.45&&np[2]>p[2]-0.45&&np[2]<p[2]+0.45&&np[1]>p[1]-0.1&&np[1]<p[1]+1.9){mprojHit(q,np,null);done=true;break;}
      for(const m of mobs){if(m===q.owner||m.deathT>0||m.type==='dragon'&&q.kind==='dfire')continue;if(np[0]>m.pos[0]-m.hw-0.1&&np[0]<m.pos[0]+m.hw+0.1&&np[2]>m.pos[2]-m.hw-0.1&&np[2]<m.pos[2]+m.hw+0.1&&np[1]>m.pos[1]&&np[1]<m.pos[1]+m.hh){mprojHit(q,np,m);done=true;break;}}
      if(done)break;
      const id=world.getBlock(Math.floor(np[0]),Math.floor(np[1]),Math.floor(np[2]));
      if(SOLID[id]||(LIQUID[id]&&q.kind!=='arrow')){mprojHit(q,q.pos,undefined,id);done=true;break;}
      q.pos=np;}
    if(done||q.age>8||q.pos[1]<-20)mprojs.splice(i,1);
  }
}
function mprojHit(q,at,m,blockId){
  const own=q.owner&&q.owner.def?q.owner:null,dir=[q.vel[0]*0.08,0,q.vel[2]*0.08];
  if(q.kind==='bigfire'||q.kind==='dfire'){
    if(q.kind==='bigfire')mobBoom(at[0],at[1],at[2],1.4,gameRules.mobGriefing,own);
    else{for(let i=0;i<30;i++)fxBits(at,T.SHADOW_PEARL,1,2.2,0.12);clouds.push({x:at[0],y:at[1],z:at[2],t:4});sfx.boom&&sfx.boom(at);}
    return;}
  if(q.kind==='potion'){splashPotion(at,q.fx);return;}
  if(m===null){
    if(q.kind==='snow'){player.vel[0]+=dir[0]*3;player.vel[2]+=dir[2]*3;puff(at[0],at[1],at[2],2,0.05);return;}
    // an arrow to the head hurts more
    const head=(q.kind==='arrow'||q.kind==='trident')&&at[1]>player.pos[1]+(player.sneak?1.2:1.45);if(head&&typeof message==='function')message('頭に命中！',900);
    if(hurt(Math.max(1,Math.round(q.dmg*diffMul()*(head?1.5:1))),own?'mob:'+own.type:'mob',own?own.pos:null)){if(q.fx)addEffect(player,q.fx[0],q.fx[1]-1,q.fx[2]);}
    if(q.kind==='fire')fxBits(at,T.FIREBALL,6,1.2,0.08);
    return;}
  if(m){const kb=q.kind==='snow'?0.6:1;mobHurt(m,q.kind==='snow'?(m.type==='firespirit'?3:0.01):q.dmg,[dir[0]*kb,0,dir[2]*kb],own||'proj');
    if(own&&m.def.kind==='hostile'&&own.def.kind==='hostile'&&m!==own)m.rival=own;return;}
  if(q.kind==='fire'){fxBits(at,T.FIREBALL,5,1,0.07);return;}
  if(q.kind==='arrow'&&blockId)sfx.arrowLand&&sfx.arrowLand(at,blockId);
  if(q.kind==='snow'||q.kind==='spit')puff(at[0],at[1],at[2],2,0.05);
}
const clouds=[];   // lingering breath of the dragon
function updateClouds(dt){for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];c.t-=dt;if(c.t<=0){clouds.splice(i,1);continue;}
  if(Math.random()<0.8)fxBits([c.x+(Math.random()-0.5)*5,c.y+Math.random()*0.5,c.z+(Math.random()-0.5)*5],T.SHADOW_PEARL,1,0.3,0.12);
  const p=player.pos;if(Math.hypot(p[0]-c.x,p[2]-c.z)<3&&Math.abs(p[1]-c.y)<2.5){c.hit=(c.hit||0)-dt;if(c.hit<=0){c.hit=0.6;hurt(Math.round(3*diffMul())||1,'mob:dragon');}}}}
function splashPotion(at,fx){
  sfx.glassBreak&&sfx.glassBreak(at);for(let i=0;i<24;i++)fxBits(at,T.POTION,1,2.4,0.06);
  const p=player.pos;if(Math.hypot(p[0]-at[0],p[1]+1-at[1],p[2]-at[2])<4){if(fx[0]==='instant_damage')hurt(Math.round(6*diffMul())||1,'mob:witch');else addEffect(player,fx[0],fx[1]-1,fx[2]);}
  for(const m of mobs)if(m.type!=='witch'&&Math.hypot(m.pos[0]-at[0],m.pos[1]-at[1],m.pos[2]-at[2])<4)addEffect(m,fx[0],fx[1]-1,fx[2]);
}
function mobBoom(x,y,z,r,grief,src){
  explode({x:Math.floor(x),y:Math.floor(y),z:Math.floor(z),r,noGrief:!grief,src});
}
function crystalBoom(m){const p=m.pos;mobBoom(p[0],p[1]+1,p[2],2.6,false,m);if(typeof onCrystalGone==='function')onCrystalGone(m);}
// ---------------------------------------------------------------- the main loop
function updateMobs(dtAll,sky){
  const day=curDim===0&&sky.day>0.75;
  const tgtOK=playerTarget(),pe=playerEye();
  for(let i=mobs.length-1;i>=0;i--){
    const m=mobs[i],d=m.def;let dt=dtAll;
    // 軽量化（処理）: far-away, idle creatures think a few times a second instead of every frame
    if(typeof LITH!=='undefined'&&LITH.on&&d.move!=='boss'){const s=lithMobStep(m,dtAll);if(s===0)continue;dt=s;}
    m.t+=dt;
    if(d.move==='boss'){if(typeof dragonUpdate==='function')dragonUpdate(m,dt);if(m.gone)mobs.splice(i,1);continue;}
    const c=world.getChunk(Math.floor(m.pos[0])>>4,Math.floor(m.pos[2])>>4);
    const dxp=player.pos[0]-m.pos[0],dzp=player.pos[2]-m.pos[2],dyp=player.pos[1]-m.pos[1],dist=Math.hypot(dxp,dzp);
    if(!c||!c.meshed){if(dist>140&&!m.persist)mobs.splice(i,1);continue;}
    const hostileK=d.kind==='hostile'||d.kind==='stare'||d.kind==='gold';
    if(!m.persist&&!m.tame&&!m.name&&(hostileK?dist>72:dist>128)){mobs.splice(i,1);continue;}
    if(hostileK&&difficulty===0&&!m.persist){puff(m.pos[0],m.pos[1],m.pos[2],6);mobs.splice(i,1);continue;}
    if(m.deathT>0){m.deathT+=dt;if(m.deathT>0.7){mobs.splice(i,1);puff(m.pos[0],m.pos[1]+m.hh*0.4,m.pos[2],Math.min(16,6+m.hw*8));mobDrops(m);
        if(m.rider===player)dismount();}
      m.vel[0]*=0.9;m.vel[2]*=0.9;if(d.move!=='fly'&&d.move!=='none')m.vel[1]-=28*dt;else m.vel[1]*=0.9;physStep(m,dt,false);continue;}
    const a=m.ai;a.t-=dt;a.flee-=dt;a.atk-=dt;a.sound-=dt;m.hurtT=Math.max(0,m.hurtT-dt);m.anger=Math.max(0,m.anger-dt);m.swingT=Math.max(0,(m.swingT||0)-dt);
    if(m.baby){m.age+=dt;if(m.age>=0)setBaby(m,false);}
    m.love=Math.max(0,(m.love||0)-dt);m.loveCD=Math.max(0,(m.loveCD||0)-dt);
    tickEffects(m,dt,false);if(m.deathT>0)continue;
    if(d.move==='none'){m.vel=[0,0,0];continue;}
    // the world hurts too
    const inW=inWaterAt(m.pos[0],m.pos[1]+0.3,m.pos[2]),headW=inWaterAt(m.pos[0],m.pos[1]+m.hh*0.8,m.pos[2]),inLava=world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]+0.3),Math.floor(m.pos[2]))===B.LAVA;
    m.inWater=inW;
    m.envT=(m.envT||0)-dt;
    if(m.envT<=0){
      if(touchingBlock(m,B.CACTUS,0.06)){m.envT=0.5;mobHurt(m,1,[(Math.random()-0.5)*0.4,0,(Math.random()-0.5)*0.4]);}
      else if(inLava&&!d.fireImmune){m.envT=0.5;mobHurt(m,4,null);m.onFire=6;}
      else if(d.wet&&(inW||(weather.rain>0.5&&curDim===0&&world.skyAt(Math.floor(m.pos[0]),Math.floor(m.pos[1]+1.5),Math.floor(m.pos[2]))>0.95))){m.envT=0.6;mobHurt(m,1,null);if(d.tele)mobTeleport(m,16);}
      else if(d.move==='swim'&&!inW){m.dry=(m.dry||0)+0.5;m.envT=0.5;if(m.dry>3)mobHurt(m,1,null);}
      else if(world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-0.1),Math.floor(m.pos[2]))===B.MAGMA&&!d.fireImmune){m.envT=0.8;mobHurt(m,1,null);}
      if(inW)m.dry=0;
      if(m.type==='snowman'&&(curDim===1||[BI.DESERT,BI.BADLANDS,BI.SAVANNA,BI.JUNGLE].includes(world.biomeAt(Math.floor(m.pos[0]),Math.floor(m.pos[2]))))){m.envT=1;mobHurt(m,1,null);}
    }
    if(m.onFire>0){m.onFire-=dt;if(inW)m.onFire=0;if(Math.random()<dt*10)fxBits([m.pos[0],m.pos[1]+m.hh*0.5,m.pos[2]],T.FIREBALL,1,0.4,0.08);m.fireT=(m.fireT||0)-dt;if(m.fireT<=0&&!d.fireImmune){m.fireT=1;mobHurt(m,1,null);}}
    if(d.burn&&day&&!inW&&!m.baby&&world.skyAt(Math.floor(m.pos[0]),Math.floor(m.pos[1]+1.6),Math.floor(m.pos[2]))>0.9&&weather.rain<0.5){m.burnT+=dt;m.onFire=Math.max(m.onFire||0,1);}
    if(a.sound<=0){a.sound=5+Math.random()*10;mobSound(m,'idle');}
    // ---- decide what to do
    let tx=0,tz=0,spd=0,ty=0;
    let tgt=null;   // [x,y,z] to chase
    const angryAtPlayer=tgtOK&&(d.kind==='hostile'&&!(d.dayCalm&&curDim===0&&sky.day>0.6&&m.anger<=0)||(m.anger>0&&m.type!=='golem'?true:m.anger>0)||(d.kind==='gold'&&!GOLD_ITEMS.has(heldId())&&dist<12));
    const sight=d.sight||(d.kind==='stare'&&m.anger>0?40:20);
    let foe=null;
    if(m.rival&&m.rival.deathT<=0&&m.rival.hp>0)foe=m.rival;else m.rival=null;
    if(d.kind==='guard'||(m.tame&&!m.sit))foe=foe||(m.type==='golem'&&m.anger>0?null:nearestHostile(m,d.kind==='guard'?16:12));
    if(m.tame&&lastAttacker&&lastAttacker.deathT<=0&&Math.hypot(lastAttacker.pos[0]-m.pos[0],lastAttacker.pos[2]-m.pos[2])<20)foe=lastAttacker;
    if(m.tame&&lastHitMob&&lastHitMob!==m&&!lastHitMob.tame&&lastHitMob.deathT<=0&&Math.hypot(lastHitMob.pos[0]-m.pos[0],lastHitMob.pos[2]-m.pos[2])<20)foe=lastHitMob;
    const chasePlayer=angryAtPlayer&&!m.tame&&dist<sight&&Math.abs(dyp)<(d.move==='fly'?24:10)&&(dist<4||canSee(mobEye(m),pe)||m.anger>0);
    if(m.rider===player){const k=m.ctl||{x:0,z:0,j:false};tx=k.x;tz=k.z;spd=d.ride.spd*Math.hypot(tx,tz)*(d.boat&&!inW&&!m.oceanW?0.12:1)*(d.boat?1-0.6*(m.bilge||0):1);const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;m.yaw=player.yaw;if(k.j&&m.onGround)m.vel[1]=d.ride.jump;}
    else if(chasePlayer){tgt=[player.pos[0],player.pos[1],player.pos[2]];m.target='player';}
    else if(foe){tgt=foe.pos;m.target=foe;}
    else m.target=null;
    if(m.rider!==player){
      if(tgt&&d.kind!=='passive'){const r=attackStyle(m,d,tgt,dt);tx=r[0];tz=r[1];spd=r[2];ty=r[3]||0;}
      else if(a.flee>0||(d.type==='rabbit'||d.type==='fox'||d.type==='chicken')&&tgtOK&&dist<5&&player.sprint){const l=dist||1;tx=-dxp/l;tz=-dzp/l;spd=d.spd*2.2;
        if(a.t<=0){a.t=0.6;const r=(Math.random()-0.5)*1.2,c2=Math.cos(r),s2=Math.sin(r);const ox=tx;tx=ox*c2-tz*s2;tz=ox*s2+tz*c2;a.mx=tx;a.mz=tz;}}
      else if(m.leashed&&dist>4){const l=dist||1;tx=dxp/l;tz=dzp/l;spd=Math.max(d.spd,1)*(dist>7?2.4:1.3);if(dist>12){m.leashed=false;spawnItem(m.pos[0],m.pos[1]+0.5,m.pos[2],I.LEAD,1);toast('リードが切れた');}}
      else if(m.tame&&!m.sit&&dist>5){const l=dist||1;tx=dxp/l;tz=dzp/l;spd=d.spd*(dist>10?2:1.3);if(dist>24&&!player.flying){m.pos=[player.pos[0]-Math.sin(player.yaw)*1.5,player.pos[1],player.pos[2]+Math.cos(player.yaw)*1.5];m.vel=[0,0,0];}}
      else if(m.sit){spd=0;}
      else{
        // something to want: food in hand, breeding partners
        const food=d.food&&d.food.includes(heldId())&&dist<8&&!player.dead&&state==='play';
        let partner=null;if(m.love>0)for(const o of mobs)if(o!==m&&o.type===m.type&&o.love>0&&!o.baby){const od=Math.hypot(o.pos[0]-m.pos[0],o.pos[2]-m.pos[2]);if(od<8){partner=o;break;}}
        if(partner){const ox=partner.pos[0]-m.pos[0],oz=partner.pos[2]-m.pos[2],od=Math.hypot(ox,oz)||1;if(od>1.2){tx=ox/od;tz=oz/od;spd=d.spd;}
          else{m.love=0;partner.love=0;m.loveCD=60;partner.loveCD=60;const b=addMob(m.type,(m.pos[0]+partner.pos[0])/2,m.pos[1]+0.2,(m.pos[2]+partner.pos[2])/2,{baby:true});if(b){b.persist=true;hearts(b.pos);if(m.tame){b.tame=true;}}}}
        else if(food&&dist>2){tx=dxp/dist;tz=dzp/dist;spd=d.spd*0.9;}
        else{if(a.t<=0){a.t=2+Math.random()*5;if(Math.random()<(d.move==='fly'||d.move==='swim'?0.9:0.6)){const ang=Math.random()*6.283;a.mx=Math.cos(ang);a.mz=Math.sin(ang);a.my=(Math.random()-0.5)*(d.move==='fly'?1.4:0.8);}else{a.mx=a.mz=0;a.my=0;}
            if(m.type==='sheep'&&!a.mx&&world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-0.5),Math.floor(m.pos[2]))===B.GRASS&&Math.random()<0.4)m.graze=0.0001;
            if(d.ram&&tgtOK&&dist<10&&Math.random()<0.15){m.ramT=2.2;}}
          tx=a.mx;tz=a.mz;ty=a.my;spd=(a.mx||a.mz)?d.spd:0;
          if(spd&&d.move==='walk'&&!inW){const ax=Math.floor(m.pos[0]+tx*1.2),az=Math.floor(m.pos[2]+tz*1.2),ay=Math.floor(m.pos[1]);
            if(world.getBlock(ax,ay,az)===B.WATER||world.getBlock(ax,ay-1,az)===B.WATER&&!SOLID[world.getBlock(ax,ay,az)]){a.mx=-a.mx;a.mz=-a.mz;tx=a.mx;tz=a.mz;}}
          if(inW&&d.move==='walk'&&a.t>1.5){a.t=1.5;}
          if(m.ramT>0){m.ramT-=dt;const l=dist||1;tx=dxp/l;tz=dzp/l;spd=d.spd*3.4;if(dist<1.4&&Math.abs(dyp)<1.5){m.ramT=0;if(mode==='survival'){hurt(Math.round(2*diffMul())||1,'mob:goat',m.pos);player.vel[0]+=tx*9;player.vel[2]+=tz*9;player.vel[1]=6;}sfx.punch&&sfx.punch(m.pos);}}}
        if(m.graze>0){m.graze+=dt*0.7;spd=0;if(m.graze>1){m.graze=0;const bx=Math.floor(m.pos[0]),by=Math.floor(m.pos[1]-0.5),bz=Math.floor(m.pos[2]);if(world.getBlock(bx,by,bz)===B.GRASS&&gameRules.mobGriefing){world.setBlock(bx,by,bz,B.DIRT,true);}m.sheared=false;if(m.baby)m.age+=30;}}
        // chickens lay eggs now and then
        if(m.type==='chicken'&&!m.baby){m.eggT=(m.eggT===undefined?120+Math.random()*240:m.eggT)-dt;if(m.eggT<=0){m.eggT=200+Math.random()*300;spawnItem(m.pos[0],m.pos[1]+0.3,m.pos[2],I.EGG,1);sfx.pop();}}
      }
    }
    // shadows notice being looked at
    if(d.kind==='stare'&&m.anger<=0&&tgtOK&&dist<40&&state==='play'){const f=[0,0,0];dirVectors(player.yaw,player.pitch,f,[0,0,0],[0,0,0]);
      const e=mobEye(m),vx=e[0]-pe[0],vy=e[1]-pe[1],vz=e[2]-pe[2],vl=Math.hypot(vx,vy,vz)||1,dot=(vx*f[0]+vy*f[1]+vz*f[2])/vl;
      if(dot>1-0.025/Math.max(1,vl*0.2)&&canSee(pe,e)){m.stareT=(m.stareT||0)+dt;if(m.stareT>0.4){m.anger=40;mobSound(m,'angry');}}else m.stareT=0;}
    if(d.tele&&m.anger>0&&dist>14&&Math.random()<dt*0.5){const s=m.pos;m.pos=[player.pos[0]-dxp/dist*6,player.pos[1],player.pos[2]-dzp/dist*6];if(!mobTeleport(m,4))m.pos=s;}
    if(d.tele&&!m.anger&&Math.random()<dt*0.02)mobTeleport(m,24);
    if(m.gone){mobs.splice(i,1);continue;}
    moveMob(m,d,dt,tx,tz,ty,spd,inW,headW);
    // head follows the player when close
    let hy=0,hp=0;
    if(dist<8&&!player.dead){const ang=Math.atan2(dxp,-dzp);hy=Math.atan2(Math.sin(ang-m.yaw),Math.cos(ang-m.yaw));const eh=m.pos[1]+m.hh*0.85;hp=Math.atan2(player.pos[1]+1.6-eh,dist)*0.8;}
    if(Math.abs(hy)>1.3){hy=0;hp=0;}
    m.headYaw=lerp(m.headYaw||0,hy,1-Math.exp(-5*dt));m.headPitch=lerp(m.headPitch||0,hp,1-Math.exp(-5*dt));
    if(m.pos[1]<-40)mobs.splice(i,1);
  }
}
// how each kind of fighter closes in; returns [dirX,dirZ,speed,dirY]
function attackStyle(m,d,tgt,dt){
  const a=m.ai,dx=tgt[0]-m.pos[0],dz=tgt[2]-m.pos[2],dy=tgt[1]-m.pos[1],dist=Math.hypot(dx,dz)||0.001,ux=dx/dist,uz=dz/dist;
  const isP=m.target==='player',foe=isP?null:m.target,reach=m.hw+(isP?0.75:(foe.hw+0.4));
  const hitIt=(dmg)=>{m.swingT=0.4;if(isP)mobAttack(m,dmg);else mobHurt(foe,dmg,[ux*0.8,0,uz*0.8],m);};
  const st=d.atk||'melee';
  if(st==='melee'||(st==='spit'&&dist<2)){
    if(dist<reach&&Math.abs(dy)<1.7+m.hh*0.3&&a.atk<=0){a.atk=d.type==='golem'?1.4:1;hitIt(d.dmg||2);if(d.type==='golem'&&foe)foe.vel[1]=8;}
    if(d.climb&&m.onGround&&dist<4&&dist>1.5&&a.atk<=0.2&&Math.random()<dt*2){m.vel[1]=5;m.vel[0]=ux*6;m.vel[2]=uz*6;}
    if(d.model==='slime'){if(dist<m.hw+0.8&&Math.abs(dy)<m.hh+0.5&&a.atk<=0&&(m.size>1||d.type==='magmaslime')){a.atk=1;hitIt((d.dmg||2)*(m.size>=4?1:m.size>=2?0.6:0.4));}}
    return[ux,uz,d.spd*(m.anger>0||d.kind==='hostile'?1.35:1.2),dy>1?0.5:dy<-1?-0.5:0];}
  if(st==='bow'){
    let s=0,sx=ux,sz=uz;
    if(dist<6){sx=-ux;sz=-uz;s=d.spd;}else if(dist>13)s=d.spd*1.1;else{const side=(m.uid%2?1:-1);sx=-uz*side;sz=ux*side;s=d.spd*0.6;}
    m.aim=dist<16;
    if(a.atk<=0&&dist<16&&canSee(mobEye(m),[tgt[0],tgt[1]+1.2,tgt[2]])){a.atk=difficulty>=3?1.2:2;const fx=d.arrowFx;mobShoot(m,'arrow',[tgt[0],tgt[1]+1.1,tgt[2]],{speed:24,g:14,dmg:d.dmg+((Math.random()*2)|0),spread:difficulty>=3?0.6:1.6,fx});sfx.bowShoot&&sfx.bowShoot(0.6);m.swingT=0.25;}
    steerYaw(m,dt,ux,uz,10);return[sx,sz,s];}
  if(st==='explode'){
    if(dist<3&&Math.abs(dy)<2.5){if(!m.fuse){m.fuse=0.0001;sfx.fuse&&sfx.fuse(m.pos,1.5);}m.fuse+=dt;
      if(m.fuse>=1.5){m.gone=true;m.hp=0;mobBoom(m.pos[0],m.pos[1]+0.8,m.pos[2],m.charged?5:3,gameRules.mobGriefing,m);}return[0,0,0];}
    if(m.fuse>0){m.fuse=Math.max(0,m.fuse-dt*(dist>7?1.5:0.4));if(dist<7)return[0,0,0];}
    return[ux,uz,d.spd*1.1];}
  if(st==='potion'){
    let s=0,sx=ux,sz=uz;if(dist>9)s=d.spd;else if(dist<4){sx=-ux;sz=-uz;s=d.spd;}
    if(a.atk<=0&&dist<10&&isP){a.atk=3;const fx=dist<4?['slowness',1,25]:Math.random()<0.5?['poison',1,12]:['instant_damage',1,0];mobShoot(m,'potion',[tgt[0],tgt[1]+0.6,tgt[2]],{speed:12,g:16,fx});m.swingT=0.4;sfx.toss&&sfx.toss();}
    if(m.hp<m.maxHp*0.5&&!m.drank){m.drank=true;addEffect(m,'regeneration',1,10);}
    steerYaw(m,dt,ux,uz,10);return[sx,sz,s];}
  if(st==='spit'){
    if(a.atk<=0&&dist<10){a.atk=2;mobShoot(m,'spit',[tgt[0],tgt[1]+1.2,tgt[2]],{speed:16,g:4,dmg:1});sfx.toss&&sfx.toss();}
    steerYaw(m,dt,ux,uz,10);return[0,0,0];}
  if(st==='snow'){
    let s=dist>8?d.spd:0;if(a.atk<=0&&dist<12){a.atk=0.9;mobShoot(m,'snow',[tgt[0],tgt[1]+(foe?foe.hh*0.5:1.2),tgt[2]],{speed:16,g:12,dmg:0.01,spread:0.4});}
    steerYaw(m,dt,ux,uz,10);return[ux,uz,s];}
  if(st==='fireball'){
    // hover a few blocks above the target, then three bursts
    const want=tgt[1]+2.6-m.pos[1];let s=dist>8?d.spd:dist<4?-d.spd:0;
    if(a.atk<=0&&dist<20&&canSee(mobEye(m),[tgt[0],tgt[1]+1.2,tgt[2]])){a.burst=(a.burst||0)+1;mobShoot(m,'fire',[tgt[0],tgt[1]+1.1,tgt[2]],{speed:14,g:0,dmg:5,spread:1.5});sfx.fireShot&&sfx.fireShot(m.pos);
      if(a.burst>=3){a.burst=0;a.atk=3.5;}else a.atk=0.35;m.onFireLook=1;}
    steerYaw(m,dt,ux,uz,10);return[ux,uz,s,clamp(want,-1,1)];}
  if(st==='bigfire'){
    const want=tgt[1]+6-m.pos[1];
    if(a.atk<=0&&dist<48&&canSee(mobEye(m),[tgt[0],tgt[1]+1.2,tgt[2]])){m.charge=(m.charge||0)+dt;if(m.charge>1){m.charge=0;a.atk=3+Math.random()*2;mobShoot(m,'bigfire',[tgt[0],tgt[1]+1,tgt[2]],{speed:12,g:0,dmg:6});sfx.fireShot&&sfx.fireShot(m.pos,1);}}
    else m.charge=Math.max(0,(m.charge||0)-dt);
    steerYaw(m,dt,ux,uz,4);return[ux,uz,dist>20?d.spd:0,clamp(want*0.3,-0.6,0.6)];}
  return[ux,uz,d.spd];
}
function moveMob(m,d,dt,tx,tz,ty,spd,inW,headW){
  if(m.kbT>0)m.kbT-=dt;   // just knocked back: let it fly for a moment instead of steering against it
  const k=m.kbT>0?0:1-Math.exp(-(m.onGround||d.move==='fly'||inW?10:2)*dt);
  const slow=m.fx.slowness?1-0.15*(m.fx.slowness.lvl+1):1,fast=m.fx.speed?1+0.2*(m.fx.speed.lvl+1):1;spd*=Math.max(0.1,slow*fast);
  if(SLOW[world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-0.1),Math.floor(m.pos[2]))])spd*=0.45;
  if(d.move==='fly'){
    // flyers keep away from the ground a little and wander in 3D
    let up=ty;const below=world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-1.2),Math.floor(m.pos[2]));
    if(SOLID[below]&&m.type!=='parrot')up=Math.max(up,0.4);
    if(m.type==='bat'&&Math.random()<dt*2){m.ai.mx=Math.cos(Math.random()*6.28);m.ai.mz=Math.sin(Math.random()*6.28);m.ai.my=(Math.random()-0.45)*1.5;}
    if(m.type==='parrot'&&m.ai.t<=0&&!m.onGround&&Math.random()<0.3){spd=0;up=-0.8;}
    const fs=spd||(m.type==='bat'?2.2:0);
    m.vel[0]=lerp(m.vel[0],tx*fs,k);m.vel[2]=lerp(m.vel[2],tz*fs,k);m.vel[1]=lerp(m.vel[1],up*Math.max(1.5,fs*0.7),k);
    if(m.collH)m.vel[1]=2;
    if(m.onGround&&m.type==='parrot'&&spd===0){m.vel[1]=0;}
  }else if((d.move==='swim'||d.move==='amph')&&inW){
    let up=ty;const above=world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]+m.hh+0.4),Math.floor(m.pos[2]));if(above!==B.WATER&&up>0)up=-0.2;
    if(m.type==='dolphin'&&!headW)up=-0.3;
    if(d.move==='amph'&&m.target==='player')up=clamp(player.pos[1]-m.pos[1],-1,1);
    const s=(spd||(d.move==='swim'?d.spd*0.5:0))*(d.move==='amph'?1.3:1);
    if(d.move==='swim'&&m.ai.t<=0&&!spd){const ang=Math.random()*6.283;m.ai.mx=Math.cos(ang);m.ai.mz=Math.sin(ang);}
    m.vel[0]=lerp(m.vel[0],tx*s||m.ai.mx*s,k);m.vel[2]=lerp(m.vel[2],tz*s||m.ai.mz*s,k);m.vel[1]=lerp(m.vel[1],up*1.6,1-Math.exp(-3*dt));
    if(m.type==='squid'){const pl=Math.max(0,Math.sin(m.t*3));m.vel[0]*=0.6+pl*0.5;m.vel[2]*=0.6+pl*0.5;m.tilt=lerp(m.tilt||0,Math.hypot(m.vel[0],m.vel[2])*0.5,0.05);}
    if(m.collH&&d.move==='amph')m.vel[1]=4;
    if(m.type==='dolphin'&&Math.random()<dt*0.08&&!headW)m.vel[1]=9;
  }else if(d.move==='hop'){
    const sz=m.size||1;
    if(m.onGround){m.vel[0]*=Math.exp(-14*dt);m.vel[2]*=Math.exp(-14*dt);m.ai.hop-=dt;
      if((spd>0||d.model==='slime')&&m.ai.hop<=0){m.ai.hop=d.model==='slime'?(m.target?0.6+Math.random()*0.6:1.5+Math.random()*2.5):0.35;
        const dir=spd>0?[tx,tz]:[Math.cos(m.t*7),Math.sin(m.t*7)];const hs=(spd||1)*(d.model==='slime'?1.4:1.6);
        m.vel[0]=dir[0]*hs;m.vel[2]=dir[1]*hs;m.vel[1]=d.model==='slime'?6+sz*0.5:(d.type==='frog'?7.2:6);m.squash=-0.3;
        if(d.model==='slime')m.yaw=Math.atan2(dir[0],-dir[1]);if(m.type==='magmaslime')m.vel[1]+=2;}}
    m.vel[1]-=28*dt;if(inW)m.vel[1]+=24*dt;
  }else{
    const wading=inW&&d.move!=='swim';
    const ws=wading?0.6:1;m.vel[0]=lerp(m.vel[0],tx*spd*ws,k);m.vel[2]=lerp(m.vel[2],tz*spd*ws,k);
    if(wading){
      // the water line sits a little above the middle of the body; it bobs gently around it
      const line=m.pos[1]+m.hh*(d.climb?0.4:0.58)+Math.sin(m.t*2.6+m.uid)*0.06;
      const under=inWaterAt(m.pos[0],line,m.pos[2]);
      m.vel[1]+=(under?16:-20)*dt;m.vel[1]*=Math.exp(-3.2*dt);m.vel[1]=clamp(m.vel[1],-2.2,2.2);
      if(m.collH&&(spd>0||m.target))m.vel[1]=Math.max(m.vel[1],5.5);
      m.swimming=true;}
    else if(d.move==='swim'){m.vel[1]-=28*dt;if(m.onGround&&Math.random()<dt*3){m.vel[1]=4;m.vel[0]=(Math.random()-0.5)*3;m.vel[2]=(Math.random()-0.5)*3;}}
    else{m.vel[1]-=28*dt;if(m.fx.levitation)m.vel[1]=0.9*(m.fx.levitation.lvl+1);if(d.slowFall&&m.vel[1]<-2.4)m.vel[1]=-2.4;}
    m.climbing=false;if(!wading)m.swimming=false;
    if(m.collH&&spd>0&&!wading){if(d.climb){m.vel[1]=3.6;m.climbing=true;}else if(m.onGround)m.vel[1]=8.2;}
  }
  const wasG=m.onGround;
  if(d.move==='fly'||(inW&&(d.move==='swim'||d.move==='amph')))physStep(m,dt,false);
  else{const fy=m.vel[1];physStep(m,dt,false);if(m.onGround&&!wasG&&fy<-12&&d.move!=='hop'&&!d.slowFall)mobHurt(m,Math.ceil((-fy-12)/2.5),null);}
  if(m.squash!==undefined){m.squash=lerp(m.squash,m.onGround&&!wasG?0.35:0,1-Math.exp(-12*dt));if(m.onGround&&!wasG&&d.model==='slime')sfx.slime&&sfx.slime(m.pos,m.size);}
  const hs=Math.hypot(m.vel[0],m.vel[2]);
  if(hs>0.3&&d.move!=='hop'&&m.rider!==player){if(!(d.atk==='bow'||d.atk==='potion'||d.atk==='spit'||d.atk==='snow')||!m.target)steerYaw(m,dt,m.vel[0],m.vel[2],6);}
  else if(d.move==='hop'&&hs>0.3&&d.model!=='slime')steerYaw(m,dt,m.vel[0],m.vel[2],10);
  m.stepD=(m.stepD||0)+hs*dt;if(m.onGround&&m.stepD>(m.hw>0.5?2:1.4)){m.stepD=0;if(Math.hypot(player.pos[0]-m.pos[0],player.pos[2]-m.pos[2])<16)sfx.mobStep(m);}
  m.walk+=hs*dt*(m.hw>0.5?1.5:m.hh<1?2.6:1.25);m.walkAmp=lerp(m.walkAmp,Math.min(1,hs/2),1-Math.exp(-8*dt));
}
function dismount(){const m=player.riding;if(!m)return;m.rider=null;player.riding=null;player.pos[0]+=Math.cos(player.yaw)*1.1;player.pos[2]+=Math.sin(player.yaw)*1.1;player.vel=[0,0,0];player.fall=0;}
// ---------------------------------------------------------------- the player uses an item on a creature
function interactMob(m){
  const id=heldId(),d=m.def,s=inv[sel];
  if(isEgg(id)){if(ITEMS[id].egg===m.type&&d.food){const b=addMob(m.type,m.pos[0],m.pos[1],m.pos[2],{baby:true});if(b)b.persist=true;if(mode==='survival')consumeHeld(1);}return true;}
  if(m.type==='sheep'&&id===I.SHEARS&&!m.sheared&&!m.baby){m.sheared=true;spawnItem(m.pos[0],m.pos[1]+1,m.pos[2],m.wool||B.WOOL_W,1+((Math.random()*3)|0));sfx.shear&&sfx.shear(m.pos);if(mode==='survival')damageTool();startSwing();return true;}
  if(d.tame&&d.tame.includes(id)&&!m.tame){if(mode==='survival')consumeHeld(1);startSwing();if(Math.random()<0.34||mode==='creative'){m.tame=true;m.persist=true;m.anger=0;hearts([m.pos[0],m.pos[1]+m.hh,m.pos[2]]);toast(d.name+'がなついた！');}else puff(m.pos[0],m.pos[1]+m.hh,m.pos[2],4,0.05);return true;}
  if(m.tame&&!(d.food&&d.food.includes(id))&&!d.ride){m.sit=!m.sit;toast(m.sit?d.name+'はおすわりした':d.name+'がついてくる');return true;}
  if(d.food&&d.food.includes(id)){
    if(m.baby){m.age+=40;if(mode==='survival')consumeHeld(1);hearts([m.pos[0],m.pos[1]+m.hh,m.pos[2]]);startSwing();return true;}
    if(!(m.loveCD>0)&&!(m.love>0)){m.love=30;m.persist=true;if(mode==='survival')consumeHeld(1);hearts([m.pos[0],m.pos[1]+m.hh,m.pos[2]]);startSwing();sfx.munch&&sfx.munch();if(m.hp<m.maxHp)m.hp=Math.min(m.maxHp,m.hp+2);return true;}}
  if(m.type==='boarman'&&id===I.GOLD_INGOT&&!m.anger){if(mode==='survival')consumeHeld(1);m.barter=3;m.held=I.GOLD_INGOT;startSwing();
    setTimeout(()=>{if(m.deathT>0)return;m.held=null;const L=[[I.QUARTZ_ITEM,2,6,25],[I.STRING,3,8,20],[B.OBSIDIAN,1,1,8],[B.GRAVEL,4,12,20],[I.FLAME_POWDER,1,2,10],[I.SHADOW_PEARL,1,2,8],[I.ARROW,4,10,12],[B.SOUL_SAND,2,6,10],[I.FLINT,3,6,10],[I.FLINT_STEEL,1,1,4]];
      let s2=0;for(const e of L)s2+=e[3];let r=Math.random()*s2;for(const e of L){r-=e[3];if(r<=0){spawnItem(m.pos[0],m.pos[1]+1.2,m.pos[2],e[0],e[1]+((Math.random()*(e[2]-e[1]+1))|0),0,Math.sin(m.yaw)*2,2,-Math.cos(m.yaw)*2);break;}}},3000);return true;}
  if(id===I.NAME_TAG&&s){const nm=prompt('名前をつける',m.name||'');if(nm){m.name=nm.slice(0,24);m.persist=true;if(mode==='survival')consumeHeld(1);toast(d.name+'を「'+m.name+'」と名付けました');}return true;}
  if(id===I.SADDLE&&d.ride&&d.ride.saddle&&!m.saddled&&!m.baby){m.saddled=true;m.persist=true;if(mode==='survival')consumeHeld(1);toast(d.name+'にサドルをつけました');return true;}
  if(id===I.LEAD&&!d.boat&&d.kind!=='hostile'){if(m.leashed){m.leashed=false;spawnItem(m.pos[0],m.pos[1]+0.5,m.pos[2],I.LEAD,1);}else{m.leashed=true;m.persist=true;if(mode==='survival')consumeHeld(1);toast(d.name+'をリードでつなぎました');}return true;}
  if(d.boat&&id===I.BUCKET&&bailBoat(m))return true;
  if(d.boat&&(m.sunk||m.sinking)){toast('沈んだボートには乗れません');return true;}
  if(d.ride&&d.ride.saddle&&!m.saddled)return false;
  if(d.ride&&!m.baby&&!player.sneak&&!player.riding){player.riding=m;m.rider=player;m.persist=true;m.tame=true;toast(d.name+'に乗った（しゃがむで降りる）');return true;}
  if(m.type==='villager'){const L=['こんにちは！','いい天気だね','畑を荒らさないでね','夜は外に出ないほうがいいよ','鉄の番人が村を守ってくれるんだ','西の空がきれいだ'];addChat(d.name,L[(Math.random()*L.length)|0]);mobSound(m,'idle');return true;}
  if(m.type==='cow'&&id===I.BOWL){if(mode==='survival'){consumeHeld(1);if(addItem(I.STEW,1)>0)spawnItem(player.pos[0],player.pos[1]+1,player.pos[2],I.STEW,1);}return true;}
  return false;
}
// ---------------------------------------------------------------- spawning
function onChunkCreated(c){
  if(!c.spawns||!c.spawns.length||state==='title'||curDim!==0){c.spawns=null;return;}
  let animals=0,fish=0;for(const m of mobs){if(m.def.kind==='passive')(m.def.move==='swim'?fish++:animals++);}
  for(const s of c.spawns){
    const[x,y,z,kind,bio]=s;
    if(kind==='villager'||kind==='golem'){if(!mobs.some(m=>m.type===kind&&Math.hypot(m.pos[0]-x,m.pos[2]-z)<20))addMob(kind,x,y+0.1,z);continue;}
    if(kind==='water'){if(fish>=10)continue;const L=WATER_MOBS[bio]||WATER_MOBS.def,t=pickW(L);const n=t==='dolphin'?2:t==='squid'?2:3+((Math.random()*3)|0);
      for(let k=0;k<n;k++){addMob(t,x+(Math.random()-0.5)*2,y,z+(Math.random()-0.5)*2);fish++;}continue;}
    if(animals>=24)break;
    const L=ANIMALS[bio];if(!L)continue;const t=pickW(L);
    const by=world.getBlock(Math.floor(x),Math.floor(y)-1,Math.floor(z));if(!SOLID[by])continue;
    const n=t==='horse'||t==='llama'||t==='polarbear'||t==='panda'?1+((Math.random()*2)|0):t==='wolf'?2+((Math.random()*3)|0):2+((Math.random()*2)|0);
    for(let k=0;k<n;k++){addMob(t,x+(Math.random()-0.5)*1.5,y+0.1,z+(Math.random()-0.5)*1.5,{baby:Math.random()<0.1});animals++;}
  }
  c.spawns=null;
}
let spawnTimer=0,waterSpawnT=0;
function monsterCap(){return[0,6,10,14][difficulty];}
function trySpawnWalkers(dt,sky){
  spawnTimer-=dt;if(spawnTimer>0)return;spawnTimer=1;
  if(!gameRules.doMobSpawning||player.dead)return;
  trySpawnWater(sky);
  if(mode!=='survival'&&!gameRules.creativeSpawns)return;
  if(difficulty===0)return;
  let n=0;for(const m of mobs){const k=m.def.kind;if(k==='hostile'||k==='stare'||k==='gold')n++;}if(n>=monsterCap())return;
  for(let tries=0;tries<8;tries++){
    const a=Math.random()*6.283,r=20+Math.random()*24,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
    const c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;
    if(curDim===1){if(spawnNether(x,z))return;continue;}
    if(curDim===2){if(spawnEnd(x,z))return;continue;}
    const top=c.hmap[((z&15)<<4)|(x&15)];
    let y=Math.random()<0.5&&sky.day<0.35?top:4+Math.floor(Math.random()*Math.max(1,top-6));
    if(world.getBlock(x,y,z)===B.WATER){if(sky.day<0.35&&Math.random()<0.3){let yy=y;while(yy>2&&world.getBlock(x,yy-1,z)===B.WATER)yy--;addMob('drowned',x+0.5,yy,z+0.5);return;}continue;}
    if(y<=1||y>=H-2)continue;
    if(!SOLID[world.getBlock(x,y-1,z)]||world.getBlock(x,y,z)||world.getBlock(x,y+1,z))continue;
    const skyL=world.skyAt(x,y,z)*sky.dayLight,bl=world.blockLightAt(x,y,z);
    if(skyL>0.35||bl>0.3)continue;
    const bio=world.biomeAt(x,z);
    if(bio===BI.MUSHROOM)continue;
    let t=pickW([['walker',95],['skeleton',80],['spider',80],['boomshroom',70],['shadow',8],['witch',5],['slime',bio===BI.SWAMP?30:(y<SEA-20&&hash2(x>>4,z>>4,world.seed+90)<0.1?20:0)],['cavespider',y<SEA-18?12:0]]);
    if(t==='walker'&&bio===BI.DESERT&&skyL>0)t='husk';if(t==='skeleton'&&SNOWY_B.has(bio)&&skyL>0)t='stray';
    if(t==='shadow'&&(world.getBlock(x,y+2,z)||world.getBlock(x,y+3,z)))continue;
    const m=addMob(t,x+0.5,y,z+0.5);
    if(m&&t==='spider'&&difficulty>=3&&Math.random()<0.1)addEffect(m,'speed',0,9999);
    if(m&&(t==='walker'||t==='husk')&&Math.random()<0.05)setBaby(m,true);
    return;
  }
}
function spawnNether(x,z){
  let y=NL+2+Math.floor(Math.random()*70);
  for(let k=0;k<24&&y>2;k++,y--){if(SOLID[world.getBlock(x,y-1,z)]&&!world.getBlock(x,y,z)&&!world.getBlock(x,y+1,z))break;}
  if(!SOLID[world.getBlock(x,y-1,z)]||world.getBlock(x,y,z)||world.getBlock(x,y+1,z))return false;
  const fort=world.inFortress(x,y,z),nb=world.netherBiome(x,z);
  const L=fort?[['firespirit',25],['darkskel',30],['skeleton',6],['magmaslime',6]]:
    nb===NBI.CRIMSON?[['boarman',15],['boar',25]]:nb===NBI.WARPED?[['shadow',30]]:nb===NBI.SOUL?[['skeleton',25],['jelly',12]]:nb===NBI.BASALT?[['magmaslime',30],['jelly',6]]:[['boarman',30],['jelly',12],['magmaslime',6],['shadow',1]];
  const t=pickW(L);
  if(t==='jelly'){for(let h=0;h<5;h++)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[0,0]])if(world.getBlock(x+dx*2,y+h,z+dz*2))return false;}
  if(t==='shadow'&&(world.getBlock(x,y+2,z)))return false;
  addMob(t,x+0.5,y+(t==='jelly'?1:0),z+0.5);return true;
}
function spawnEnd(x,z){
  let n=0;for(const m of mobs)if(m.type==='shadow')n++;if(n>=8)return false;
  const top=world.endTop(x,z);if(top<0)return false;const y=top+1;
  if(world.getBlock(x,y-1,z)!==B.END_STONE||world.getBlock(x,y,z)||world.getBlock(x,y+1,z)||world.getBlock(x,y+2,z))return false;
  addMob('shadow',x+0.5,y,z+0.5);return true;
}
function trySpawnWater(sky){
  waterSpawnT-=1;if(waterSpawnT>0||curDim!==0)return;waterSpawnT=3;
  let fish=0,bats=0;for(const m of mobs){if(m.def.move==='swim'&&m.def.kind==='passive')fish++;if(m.type==='bat')bats++;}
  if(bats<3){const a=Math.random()*6.283,r=12+Math.random()*20,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r),y=Math.floor(player.pos[1]-6+Math.random()*12);
    if(y>3&&y<SEA-6&&!world.getBlock(x,y,z)&&!world.getBlock(x,y+1,z)&&world.skyAt(x,y,z)<0.05&&world.blockLightAt(x,y,z)<0.2)addMob('bat',x+0.5,y,z+0.5);}
  if(fish>=10)return;
  for(let t=0;t<4;t++){const a=Math.random()*6.283,r=16+Math.random()*20,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
    const c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;
    if(world.getBlock(x,SEA-1,z)!==B.WATER||world.getBlock(x,SEA-3,z)!==B.WATER)continue;
    const bio=world.biomeAt(x,z),L=WATER_MOBS[bio]||WATER_MOBS.def,ty=pickW(L),n=ty==='dolphin'||ty==='squid'?1+((Math.random()*2)|0):3;
    for(let k=0;k<n;k++)addMob(ty,x+0.5+(Math.random()-0.5)*2,SEA-2.5,z+0.5+(Math.random()-0.5)*2);return;}
}
// spawners: cages that call up a kind of creature while you are near
let spawnerScanT=0;const spawnersNear=[];
function tickSpawners(dt){
  spawnerScanT-=dt;
  if(spawnerScanT<=0){spawnerScanT=2;spawnersNear.length=0;const px=Math.floor(player.pos[0]),py=Math.floor(player.pos[1]),pz=Math.floor(player.pos[2]);
    for(let y=py-10;y<=py+10;y++){if(y<1||y>=H)continue;for(let z=pz-12;z<=pz+12;z++)for(let x=px-12;x<=px+12;x++)if(world.getBlock(x,y,z)===B.SPAWNER)spawnersNear.push([x,y,z]);}}
  if(!gameRules.doMobSpawning||difficulty===0&&false)return;
  for(const[x,y,z]of spawnersNear){if(world.getBlock(x,y,z)!==B.SPAWNER)continue;const t=getTile(x,y,z,'spawner');if(!t.mob)t.mob=curDim===1?'firespirit':['walker','skeleton','spider'][(hash3(x,y,z,7)*3)|0];
    t.spin=(t.spin||0)+dt;const d=Math.hypot(player.pos[0]-x-0.5,player.pos[1]-y,player.pos[2]-z-0.5);if(d>16)continue;
    if(Math.random()<dt*3)fxBits([x+0.5,y+0.5,z+0.5],T.FIREBALL,1,0.3,0.05);
    t.delay=(t.delay===undefined?5+Math.random()*10:t.delay)-dt;if(t.delay>0)continue;t.delay=10+Math.random()*20;
    const def=MOB[t.mob];if(!def)continue;if((def.kind==='hostile'||def.kind==='stare'||def.kind==='gold')&&difficulty===0)continue;
    let near=0;for(const m of mobs)if(m.type===t.mob&&Math.hypot(m.pos[0]-x,m.pos[1]-y,m.pos[2]-z)<9)near++;if(near>=6)continue;
    for(let k=0;k<1+((Math.random()*3)|0);k++){const sx=x+0.5+(Math.random()-0.5)*8,sz=z+0.5+(Math.random()-0.5)*8,sy=y+((Math.random()*3)|0)-1;
      if(SOLID[world.getBlock(Math.floor(sx),sy,Math.floor(sz))]||SOLID[world.getBlock(Math.floor(sx),sy+1,Math.floor(sz))])continue;
      if(def.move!=='fly'&&!SOLID[world.getBlock(Math.floor(sx),sy-1,Math.floor(sz))])continue;
      const m=addMob(t.mob,sx,sy,sz);if(m)puff(sx,sy+0.5,sz,6);}
  }
}
// ---------------------------------------------------------------- voices (synthesised; each creature has its own)
const VOICE={pig:null,moo:{w:'sawtooth',f:110,f2:92,d:1.0,bp:420,q:2,vib:4},baa:{w:'sawtooth',f:300,f2:280,d:0.55,bp:900,q:3,vib:30,vd:40},cluck:{w:'square',f:420,f2:300,d:0.06,n:3,gap:0.09,bp:1300,q:4},
  bleat:{w:'sawtooth',f:360,f2:330,d:0.5,bp:1100,q:3,vib:26,vd:50},bark:{w:'sawtooth',f:320,f2:180,d:0.12,n:2,gap:0.2,bp:900,q:2},yip:{w:'square',f:900,f2:600,d:0.09,n:2,gap:0.12,bp:1600,q:3},
  meow:{w:'sawtooth',f:600,f2:820,d:0.45,bp:1500,q:4,end:520},neigh:{w:'sawtooth',f:700,f2:420,d:0.9,bp:1400,q:3,vib:18,vd:70},hum:{w:'triangle',f:220,f2:200,d:0.6,bp:700,q:2},
  growl:{w:'sawtooth',f:90,f2:70,d:0.9,bp:380,q:1.5,vib:14,vd:10,nz:1},panda:{w:'square',f:260,f2:240,d:0.18,n:2,gap:0.22,bp:600,q:2},squeak:{w:'square',f:1500,f2:1800,d:0.05,bp:2400,q:5},
  croak:{w:'square',f:150,f2:130,d:0.16,n:2,gap:0.24,bp:500,q:4},chirp:{w:'sine',f:1400,f2:1900,d:0.08,n:2,gap:0.1},tweet:{w:'sine',f:2200,f2:3000,d:0.07,n:3,gap:0.08},squeak2:{w:'square',f:2600,f2:3200,d:0.04,n:2,gap:0.06,bp:3000,q:4},
  buzz:{w:'sawtooth',f:180,f2:190,d:0.7,bp:500,q:1,vib:50,vd:8},click:{w:'square',f:2800,f2:2600,d:0.03,n:6,gap:0.04,bp:3000,q:3},hmm:{w:'sawtooth',f:150,f2:120,d:0.45,bp:500,q:4,vib:6,vd:6},
  clank:{w:'square',f:90,f2:60,d:0.3,bp:300,q:2,nz:1},groan:null,groan2:{w:'sawtooth',f:84,f2:70,d:1.2,bp:420,q:1.4,vib:5,vd:4,nz:1},gurgle:{w:'sawtooth',f:100,f2:80,d:1,bp:380,q:1.4,vib:22,vd:12,nz:1},
  rattle:{w:'square',f:320,f2:300,d:0.03,n:6,gap:0.05,bp:1500,q:2,nz:1},rattle2:{w:'square',f:220,f2:200,d:0.035,n:6,gap:0.06,bp:900,q:2,nz:1},hiss:{nzOnly:1,f:3600,d:0.5},
  squish:{w:'sine',f:180,f2:90,d:0.18,bp:400,q:2},squish2:{w:'sine',f:120,f2:60,d:0.2,bp:300,q:2},cackle:{w:'sawtooth',f:500,f2:640,d:0.07,n:5,gap:0.09,bp:1200,q:3},
  warble:{w:'sine',f:240,f2:180,d:0.9,vib:9,vd:90},snort:{w:'sawtooth',f:200,f2:150,d:0.16,n:2,gap:0.2,bp:600,q:3,nz:1},grunt:{w:'sawtooth',f:110,f2:80,d:0.35,bp:400,q:2,nz:1},
  breath:{nzOnly:1,f:900,d:1.2},wail:{w:'sine',f:620,f2:420,d:1.6,vib:5,vd:30},roar:{w:'sawtooth',f:70,f2:40,d:2.2,bp:300,q:1,vib:7,vd:12,nz:1},none:{}};
function mobSound(m,what){
  const v=VOICE[m.def.voice];
  if(v===null||v===undefined){if(what==='idle')sfx.mob(m);else if(what==='hurt')sfx.mobHurt(m);else if(what==='die')sfx.mobDie(m);else sfx.mob(m);return;}
  if(!AU.ready||!hear(m.pos,what==='idle'?24:32))return;
  const d=FX([m.pos[0],m.pos[1]+m.hh*0.8,m.pos[2]],0.08),t=aNow(),p=(m.baby?1.45:1)*(0.92+Math.random()*0.16)*(m.size?1.6/Math.sqrt(m.size):1);
  if(what==='hurt'||what==='die')sfx.punch(m.pos);
  if(!v.f)return;
  const up=what==='hurt'?1.35:what==='die'?1.1:what==='angry'?1.6:1,dur=(v.d||0.3)*(what==='hurt'?0.5:what==='die'?1.4:1);
  if(v.nzOnly){nzb(d,{buf:'white',f:v.f*p,q:0.8,dur,g:0.12,a:0.05});return;}
  const n=v.n||1;
  for(let i=0;i<n;i++){const s=t+i*(v.gap||0);
    osc(d,{type:v.w,f:v.f*p*up,f2:(what==='die'?v.f*0.5:v.f2)*p*up,dur,g:0.17,bp:v.bp,q:v.q,vib:v.vib,vibd:v.vd,t:s,a:0.03});}
  if(v.nz)nzb(d,{buf:'pink',type:'lowpass',f:700,dur:dur*0.9,g:0.05,t});
}
// ---------------------------------------------------------------- drawing what creatures throw, the guiding eye, invisible blocks and spawner cages
function drawMobProjs(buf){
  const shaft=blockTiles(B.PLANKS),head=blockTiles(B.IRON_BLOCK),fl=blockTiles(B.WOOL_W);
  for(const q of mprojs){const L=lightAt(q.pos[0],q.pos[1],q.pos[2]);
    if(q.kind==='arrow'){const sp=Math.hypot(q.vel[0],q.vel[1],q.vel[2])||1,M=frameFromDir(q.pos,[q.vel[0]/sp,q.vel[1]/sp,q.vel[2]/sp]);
      pushBox(buf,M,-0.022,-0.022,-0.42,0.022,0.022,0.2,shaft,1,L[0],L[1]);pushBox(buf,M,-0.045,-0.045,0.2,0.045,0.045,0.3,head,1.1,L[0],L[1]);
      pushBox(buf,M,-0.004,-0.075,-0.42,0.004,0.075,-0.26,fl,1,L[0],L[1]);continue;}
    const M=mChain(mT(q.pos[0],q.pos[1],q.pos[2]),mRY(camYaw+Math.PI/2));
    const tile=q.kind==='snow'?T.SNOWBALL:q.kind==='potion'?T.POTION:q.kind==='dfire'?T.SHADOW_PEARL:q.kind==='spit'?T.SNOWBALL:T.FIREBALL;
    const size=q.kind==='bigfire'?1.1:q.kind==='dfire'?0.9:q.kind==='fire'?0.4:0.3;
    pushSprite(buf,mMul(M,mRZ(q.age*6)),tile,size,1.1,1,q.kind==='snow'||q.kind==='potion'||q.kind==='spit'?L[1]:1);}
}
function drawEyes(buf){for(const e of eyes){const M=mChain(mT(e.pos[0],e.pos[1],e.pos[2]),mRY(e.t*4));pushSprite(buf,M,T.GUIDE_EYE,0.35,1.1,1,1);}}
function drawMarkers(buf){
  if(state==='title')return;
  const id=heldId(),show=mode==='creative'&&(id===B.BARRIER||id===B.LIGHT_BLOCK);
  if(show){const px=Math.floor(player.pos[0]),py=Math.floor(player.pos[1]),pz=Math.floor(player.pos[2]);
    for(let y=py-8;y<=py+9;y++){if(y<0||y>=H)continue;for(let z=pz-10;z<=pz+10;z++)for(let x=px-10;x<=px+10;x++){const b=world.getBlock(x,y,z);if(b!==id)continue;
      const M=mChain(mT(x+0.5,y+0.5,z+0.5),mRY(camYaw+Math.PI/2));pushSprite(buf,M,id===B.BARRIER?T.BARRIER:T.LIGHT_ICON,0.8,1.1,1,1);}}}
  for(const[x,y,z]of spawnersNear){if(world.getBlock(x,y,z)!==B.SPAWNER)continue;const t=world.tiles.get(tileKey(x,y,z));if(!t||!t.mob||!MOB[t.mob])continue;
    const d=MOB[t.mob];if(d.move==='boss')continue;const k=0.45/Math.max(d.hh,d.hw*2,0.6);
    const fake={type:t.mob,def:d,pos:[0,0,0],yaw:(t.spin||0)*1.6,headYaw:0,headPitch:0,walk:0,walkAmp:0,t:t.spin||0,hh:d.hh,hw:d.hw,deathT:0,hurtT:0,size:1,vel:[0,0,0],onGround:true,inWater:true,ai:{}};
    const tb=buf.nv;drawMob(buf,fake,[1,0.9]);
    // shrink and move the freshly written vertices into the cage
    const V=buf.v;for(let i=tb;i<buf.nv;i++){const o=i*9;V[o]=x+0.5+V[o]*k;V[o+1]=y+0.15+V[o+1]*k;V[o+2]=z+0.5+V[o+2]*k;}}
}
// would "use" do something with this creature? (touch screens: a tap then feeds, rides or shears instead of hitting)
function wantsInteract(m){const id=heldId(),d=m.def;
  return isEgg(id)||(d.food&&d.food.includes(id))||(d.tame&&d.tame.includes(id)&&!m.tame)||(m.type==='sheep'&&id===I.SHEARS&&!m.sheared)||(m.type==='boarman'&&id===I.GOLD_INGOT)||
    (d.ride&&!id&&!m.baby)||m.type==='villager'||(m.tame&&!id)||(m.type==='cow'&&id===I.BOWL);}

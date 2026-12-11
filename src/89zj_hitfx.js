// ================================================================ ダメージ演出 — whoever is hit shows it clearly
// A mob, the other player in a 1v1, or you:
//  * a red flash over the whole body (values past 2.45 in the light channel turn red in the shaders, see hitFlash)
//  * a flinch: the body tips back away from the blow for a moment (mobRoot, drawHumanoid pose.kick)
//  * knocked back with a little hop; for a moment steering hardly works against it (mobHurt kbT, hurt kbT)
//  * blood: drops fly off with the blow and leave splats where they land. Skeletons shed bone chips, slimes goo,
//    iron throws sparks, fire spirits embers, ghosts a pale glow... 設定「血の表現」オフ → white hit sparks instead
//  * your own view rolls a little toward the side the blow came from
// The other player in a 1v1 lives on another computer: when you hit them, they flash, flinch and are thrown back here
// at once (a prediction), and their own position takes over again a moment later.
const HIT_MATS={
  red:[[88,6,10],[150,14,18],[204,40,36]],bone:[[150,146,130],[214,210,192],[250,248,236]],goo:[[38,108,30],[84,178,54],[168,234,118]],
  spark:[[214,120,34],[255,196,90],[255,250,214]],ice:[[118,168,220],[190,224,252],[246,252,255]],ember:[[196,62,10],[255,140,30],[255,232,132]],
  spirit:[[110,92,200],[172,152,250],[238,230,255]],ink:[[12,12,22],[36,36,58],[72,72,104]],wood:[[96,66,34],[146,106,58],[192,152,98]],
  crystal:[[140,60,200],[210,120,255],[248,212,255]],stone:[[84,84,90],[132,132,140],[184,184,192]],white:[[210,210,214],[244,244,246],[255,255,255]]};
const HIT_GLOW={spark:1,ember:1,spirit:1,crystal:1,white:1},HIT_STAR={spark:1,ember:1,white:1},HIT_SPLAT={red:1,goo:1,ink:1};
MODHOOK.tex.push(()=>{let i=0;
  for(const k in HIT_MATS){const c=HIT_MATS[k];i++;
    // a drop (or, for sparks, a little four-pointed star)
    sprite('HB_'+k,S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      if(HIT_STAR[k]){const ax=Math.abs(x-7.5),ay=Math.abs(y-7.5);if(ax+ay<3.1)S.set(x,y,ax+ay<1.6?c[2]:c[1]);else if((ax<0.6&&ay<7)||(ay<0.6&&ax<7))S.set(x,y,ax+ay<4.6?c[1]:c[0]);continue;}
      const d=Math.hypot(x-7.5,(y-7.8)*1.06);if(d<6.3)S.set(x,y,d>5.0?c[0]:(x<7&&y<7&&d>1.6&&d<3.8)?c[2]:c[1]);}});
    // the burst at the point of the blow: a spiky splash (shown for a moment, growing)
    sprite('HX_'+k,S=>{const rr=mulberry32(700+i*13),sp=[];for(let j=0;j<11;j++)sp.push([(j+rr()*0.6)/11*6.283,3.6+rr()*4]);
      for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=x-7.5,dy=y-7.5,d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)+6.283)%6.283;
        let lim=2.6;for(const[sa,sl]of sp){let da=Math.abs(a-sa);if(da>3.1416)da=6.283-da;const w=0.36*(1-Math.min(1,(d-2.2)/sl));if(da<w)lim=Math.max(lim,sl);}
        if(d<lim)S.set(x,y,d<1.8?c[2]:d>lim-1.2?c[0]:c[1]);}
      for(let j=0;j<5;j++){const a=rr()*6.283,dd=6.2+rr()*1.3;S.set(7.5+Math.cos(a)*dd,7.5+Math.sin(a)*dd,c[1]);}});
    // a splat on the ground: a blob with a dark rim and a few spatters round it
    sprite('HS_'+k,S=>{const rr=mulberry32(900+i*17),bl=[[7.5,7.5,3.9+rr()*0.8]];
      for(let j=0;j<8;j++){const a=rr()*6.283,dd=3.2+rr()*3.6;bl.push([7.5+Math.cos(a)*dd,7.5+Math.sin(a)*dd,0.7+rr()*(j<3?2.0:1.1)]);}
      for(let y=0;y<16;y++)for(let x=0;x<16;x++){let e=99;for(const[bx,by,br]of bl){const d=Math.hypot(x-bx,y-by)-br;if(d<e)e=d;}
        if(e<0)S.set(x,y,e>-1.0?c[0]:hash3(x,y,i,901)<0.1?c[2]:c[1]);}});
  }
});
if(settings.blood===undefined)settings.blood=true;
// what comes out of a mob when it is hit
const HIT_TYPE={hinoko:'ember',fubuki:'ice',minamo:'spirit',kokemaru:'goo',pirika:'spirit',gorota:'stone',stormknight:'spark',colossus:'stone',
  st_sentry:'spark',st_crys:'crystal',st_voidq:'spirit',st_voidling:'spirit',st_yami:'spirit',wp_whisper:'spirit',wp_cloudsheep:'white'};
function hitMat(m){
  if(!m||!m.def)return'red';if(HIT_TYPE[m.type])return HIT_TYPE[m.type];const md=m.def.model||'',n=((m.type||'')+' '+md).toLowerCase();
  if(md==='boat')return'wood';if(md==='crystal')return'crystal';
  if(/skel|bone|stray/.test(n))return'bone';
  if(/golem|iron|robot|armor|mech|drone/.test(n))return'spark';
  if(/snow|ice|frost|yeti|glacier/.test(n))return'ice';
  if(/fire|blaze|magma|ember|lava/.test(n))return'ember';
  if(/ghost|spirit|shade|wisp|phantom|soul|vex/.test(n))return'spirit';
  if(md==='slime'||md==='jelly'||md==='boom'||/slime|creep|frog|boom/.test(n))return'goo';
  if(md==='squid'||/squid|octo/.test(n))return'ink';
  return'red';
}
// n bits thrown off a point, mostly along the push (dx, dz)
function hitBurst(x,y,z,dx,dz,mat,n,o){
  o=o||{};if(settings.blood===false&&mat!=='wood'&&mat!=='crystal')mat='white';
  const tile=T['HB_'+mat];if(tile===undefined||!(n>0))return;const glow=!!HIT_GLOW[mat],star=!!HIT_STAR[mat];
  const pl=Math.hypot(dx,dz);if(pl<0.05){const a=Math.random()*6.283;dx=Math.cos(a);dz=Math.sin(a);}else{dx/=pl;dz/=pl;}
  // the splash right where the blow landed: on the side it came from, so the body does not hide it
  if(!o.noSplash&&T['HX_'+mat]!==undefined){if(particles.length>880)particles.shift();
    particles.push({x:x-dx*0.42,y:y+0.05,z:z-dz*0.42,vx:0,vy:0,vz:0,life:0.17,tile:T['HX_'+mat],u:0,v:0,s:0.16*(o.s||1),full:true,glow,fn:(q,dt)=>{q.s+=dt*1.5*(o.s||1);}});}
  for(let i=0;i<n;i++){if(particles.length>880)particles.shift();
    const sp=(o.sp||1)*(1.3+Math.random()*3.1),a=(Math.random()-0.5)*1.9,c=Math.cos(a),s=Math.sin(a);
    particles.push({x:x+(Math.random()-0.5)*0.35,y:y+(Math.random()-0.5)*0.5,z:z+(Math.random()-0.5)*0.35,
      vx:(dx*c-dz*s)*sp+(Math.random()-0.5)*1.4,vy:(o.up||1)*(0.9+Math.random()*3.3),vz:(dz*c+dx*s)*sp+(Math.random()-0.5)*1.4,
      life:(star?0.28:0.6)+Math.random()*0.45,tile,u:0,v:0,s:(o.s||1)*(star?0.055+Math.random()*0.05:0.04+Math.random()*0.055),full:true,glow,fn:hitDropFn,mat,star});}
}
// a single drop running off a wound
function hitDrip(x,y,z,mat){if(settings.blood===false||!HIT_SPLAT[mat])return;const tile=T['HB_'+mat];if(tile===undefined)return;if(particles.length>880)particles.shift();
  particles.push({x:x+(Math.random()-0.5)*0.4,y,z:z+(Math.random()-0.5)*0.4,vx:(Math.random()-0.5)*0.6,vy:-0.4-Math.random(),vz:(Math.random()-0.5)*0.6,life:1.2,tile,u:0,v:0,s:0.022+Math.random()*0.02,full:true,fn:hitDropFn,mat,drip:1});}
function hitDropFn(q,dt){
  q.vy-=(q.star?8:22)*dt;if(q.star){const k=Math.exp(-3*dt);q.vx*=k;q.vz*=k;q.s*=Math.exp(-1.5*dt);}
  const nx=q.x+q.vx*dt,ny=q.y+q.vy*dt,nz=q.z+q.vz*dt,ix=Math.floor(nx),iy=Math.floor(ny),iz=Math.floor(nz),id=world.getBlock(ix,iy,iz);
  if(LIQUID[id]){q.life=0;return;}
  if(SOLID[id]){
    // landed on the top of a full block: a splat stays there for a while
    if(q.vy<0&&HIT_SPLAT[q.mat]&&!q.star&&!BLOCKS[id].shape&&Math.random()<(q.drip?0.7:0.5)&&particles.length<700&&!SOLID[world.getBlock(ix,iy+1,iz)]){
      const a=Math.random()*6.283;Object.assign(q,{flat:true,fn:hitSplatFn,tile:T['HS_'+q.mat],x:nx,z:nz,y:iy+1.012+Math.random()*0.01,
        s:(q.drip?0.05:0.08)+Math.random()*(q.drip?0.05:0.15),life:5+Math.random()*4,glow:false,rc:Math.cos(a),rs:Math.sin(a),vx:0,vy:0,vz:0});return;}
    q.life=0;return;}
  q.x=nx;q.y=ny;q.z=nz;
}
function hitSplatFn(q,dt){if(q.life<1.2)q.s*=Math.exp(-2.6*dt);
  if((q.chk=(q.chk||0)-dt)<=0){q.chk=0.4;if(!SOLID[world.getBlock(Math.floor(q.x),Math.floor(q.y-0.5),Math.floor(q.z))])q.life=0;}}
// the tilt of a body that was just hit, for drawHumanoid: [angle, push x, push z]
function hitKick(e){if(!e||!(e.flinch>0)||!(e.hitDx||e.hitDz))return null;return[Math.sin(Math.min(1,(1-e.flinch/0.4)*1.6)*Math.PI)*0.3,e.hitDx,e.hitDz];}

// ---- mobs
{const _mh=mobHurt;mobHurt=function(m,dmg,dir,src){const hp0=m.hp,ht=m.hurtT;const r=_mh.apply(this,arguments);
  if(m.hp<hp0&&(dir||src==='player'||src==='proj')){const hm=m._hm||(m._hm=hitMat(m)),h=m.hh||1;
    const dx=m.flinch>0?m.hitDx:dir?dir[0]:0,dz=m.flinch>0?m.hitDz:dir?dir[2]:0;
    hitBurst(m.pos[0],m.pos[1]+h*0.6,m.pos[2],dx||0,dz||0,hm,Math.round(clamp(7+(hp0-m.hp)*1.8,8,22)),{s:Math.min(1.6,0.7+h*0.25)});
    if(HIT_SPLAT[hm])m.bleedT=0.6;}
  return r;};}

// ---- you
{const _h=hurt;hurt=function(n,cause,src){const r=_h.apply(this,arguments);const p=player;
  if(r){p.hitSide=src?((p.hitDx||0)*Math.cos(p.yaw)+(p.hitDz||0)*Math.sin(p.yaw)>=0?1:-1):(Math.random()<0.5?-1:1);
    if(src&&camMode!==0)hitBurst(p.pos[0],p.pos[1]+1.15,p.pos[2],p.hitDx||0,p.hitDz||0,'red',7,{});}
  return r;};}
// the view rolls a little toward the side you were hit from
{const _vr=viewRoll;viewRoll=function(){let r=_vr.apply(this,arguments);const p=player;
  if(p&&p.hurtT>0&&camMode===0&&!p.dead&&state!=='title'){const k=1-p.hurtT/0.35;r+=Math.sin(Math.min(1,k*1.5)*Math.PI)*(p.hitDx||p.hitDz?0.085:0.05)*(p.hitSide||1);}
  return r;};}

// ---- the other player (1v1 / multiplayer)
// their own computer says they were hurt (something else hit them): flash and flinch
function remoteHurtFx(r){r.hurtT=0.4;r.flinch=0.34;const dx=r.pos[0]-player.pos[0],dz=r.pos[2]-player.pos[2],l=Math.hypot(dx,dz)||1;r.hitDx=dx/l;r.hitDz=dz/l;}
// you hit them: flash, flinch, blood, and they are thrown back with a hop right away (until their own position comes in)
function remoteHitFx(r,dx,dz,dmg){
  const now=performance.now();if(r.lastHitAt&&now-r.lastHitAt<480){hitBurst(r.pos[0],r.pos[1]+1.15,r.pos[2],dx,dz,'white',3,{});return;}   // still shielded by their last hit
  r.lastHitAt=now;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  r.hurtT=0.4;r.flinch=0.4;r.hitDx=dx;r.hitDz=dz;r.bleedT=0.45;r.hopT=0.34;
  hitBurst(r.pos[0],r.pos[1]+1.15,r.pos[2],dx,dz,'red',Math.round(clamp(8+(dmg||1)*1.6,9,22)),{});
  // the predicted knock back: about where their own computer will throw them, unless a wall is in the way
  const kb=1.35,tx=r.pos[0]+dx*kb,tz=r.pos[2]+dz*kb,fy=Math.floor(r.pos[1]+0.1);
  if(!SOLID[world.getBlock(Math.floor(tx),fy,Math.floor(tz))]&&!SOLID[world.getBlock(Math.floor(tx),fy+1,Math.floor(tz))]){r.tgt=[tx,r.tgt?r.tgt[1]:r.pos[1],tz];r.holdT=0.32;}
}
if(typeof attack==='function'){const _a=attack;attack=function(m){const cd=atkCD;const r=_a.apply(this,arguments);
  if(m&&m.isRemote&&cd<=0&&atkCD>0&&typeof MP!=='undefined'&&MP.remotes){const o=MP.remotes.get(m.id);
    if(o){const t=toolOf(heldId());remoteHitFx(o,o.pos[0]-player.pos[0],o.pos[2]-player.pos[2],t?t.dmg:1);}}
  return r;};}
if(typeof pvpProjCheck==='function'){const _pc=pvpProjCheck;pvpProjCheck=function(q,np){const r=_pc.apply(this,arguments);
  if(r&&q.dmg>0&&q.kind!=='thrown'){const o=DUEL.lastProjHit||duelOpp();if(o)remoteHitFx(o,q.vel[0],q.vel[2],q.dmg);}return r;};}
// the other player goes down in a 1v1: a last burst where they stood
if(typeof duelEnd==='function'){const _de=duelEnd;duelEnd=function(won){const ph=DUEL.phase;const r=_de.apply(this,arguments);
  if(won&&(ph==='fight'||ph==='fall')){const o=duelOpp();if(o)hitBurst(o.pos[0],o.pos[1]+1,o.pos[2],o.hitDx||0,o.hitDz||0,'red',18,{sp:0.6,up:1.2});}
  return r;};}

// ---- per frame
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||state==='loading')return;
  const p=player;if(p.kbT>0)p.kbT-=dt;if(p.flinch>0)p.flinch-=dt;
  for(const m of mobs){if(m.flinch>0)m.flinch-=dt;
    if(m.bleedT>0){m.bleedT-=dt;if(Math.random()<dt*14)hitDrip(m.pos[0],m.pos[1]+(m.hh||1)*0.55,m.pos[2],m._hm||'red');}
    if(m.deathT>0&&!m._dfx){m._dfx=1;const hm=m._hm||(m._hm=hitMat(m));hitBurst(m.pos[0],m.pos[1]+(m.hh||1)*0.5,m.pos[2],m.hitDx||0,m.hitDz||0,hm,HIT_SPLAT[hm]?16:12,{sp:0.7,up:1.1,s:Math.min(1.6,0.7+(m.hh||1)*0.25)});}}
  if(typeof MP!=='undefined'&&MP.remotes)for(const r of MP.remotes.values()){
    if(r.hurtT>0)r.hurtT-=dt;if(r.flinch>0)r.flinch-=dt;
    if(r.bleedT>0){r.bleedT-=dt;if(Math.random()<dt*14)hitDrip(r.pos[0],r.pos[1]+1.05,r.pos[2],'red');}
    r.hopY=0;if(r.hopT>0){r.hopT-=dt;r.hopY=Math.max(0,Math.sin((1-r.hopT/0.34)*Math.PI))*0.42;}
    if(r.holdT>0){r.holdT-=dt;if(r.holdT<=0&&r.pend){r.tgt=r.pend;r.pend=null;}}}
});

// ---- 設定: 血の表現 (オン / オフ), next to 歩くときの揺れ
(function(){const b=document.getElementById('s-bob-on');const row=b&&b.closest('.setrow2');if(!row||document.getElementById('s-blood-on'))return;
  const r=document.createElement('div');r.className='setrow2';
  r.innerHTML='<span>血の表現<small style="display:block;color:#9ab;font-size:11px;line-height:1.35;margin-top:2px">攻撃が当たったときの血しぶき。オフにすると白い火花になります</small></span><div class="seg"><button id="s-blood-on" class="small">オン</button><button id="s-blood-off" class="small">オフ</button></div>';
  row.parentNode.insertBefore(r,row.nextSibling);
  const sync=()=>{$('s-blood-on').classList.toggle('on',settings.blood!==false);$('s-blood-off').classList.toggle('on',settings.blood===false);};sync();
  $('s-blood-on').onclick=()=>{settings.blood=true;saveSettings();sync();};$('s-blood-off').onclick=()=>{settings.blood=false;saveSettings();sync();};
})();

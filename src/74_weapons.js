// ================================================================ ranged weapons, spear, mace
// bow: hold use to draw, release to shoot · crossbow: hold to load, then use to fire · trident: hold and release to throw (it comes back)
// wind charge: use to throw; its burst pushes everything away (throw it at your feet to jump high) · mace: hit while falling to smash
// spear: longer reach and a jab; hits harder while sprinting
const kindOf=id=>{const t=toolOf(id);return t?t.type:null;};
const XB_TIME=1.25;
function slotLoaded(s){return !!(s&&s.id===I.CROSSBOW&&s.ld);}
const isChargeItem=id=>{const k=kindOf(id);return k==='bow'||k==='trident'||(k==='crossbow'&&!slotLoaded(inv[sel]));};
const isThrowItem=id=>!!(id&&ITEMS[id]&&ITEMS[id].throw)&&!advMode;
const isTapUse=id=>id===I.WIND_CHARGE||isThrowItem(id)||(kindOf(id)==='crossbow'&&slotLoaded(inv[sel]));
const isHoldUse=id=>isFood(id)||isChargeItem(id);
const isRangedItem=id=>id===I.WIND_CHARGE||['bow','crossbow','trident'].includes(kindOf(id));
function heldReach(){const t=toolOf(heldId());return t&&t.reach?t.reach:3.5;}
const charge={on:false,t:0,id:0,slot:-1,stage:0,dir:null};
let windCD=0;
function hasArrow(){if(mode==='creative')return true;return inv.some(s=>s&&s.id===I.ARROW);}
function useArrow(){if(mode==='creative')return true;
  for(const i of[...range(9,36),...range(0,9)]){const s=inv[i];if(s&&s.id===I.ARROW){s.n--;if(s.n<=0)inv[i]=null;invChanged();return true;}}return false;}
function startHoldUse(){const id=heldId();if(isFood(id))return startEating();return startCharge();}
function startCharge(){
  const id=heldId(),k=kindOf(id);if(player.dead||!isChargeItem(id))return false;if(charge.on)return true;
  if((k==='bow'||k==='crossbow')&&!hasArrow()){toast('矢がありません');return false;}
  Object.assign(charge,{on:true,t:0,id,slot:sel,stage:0,dir:null,center:lookMode==='touch'});
  if(k==='bow')sfx.bowDraw();else if(k==='crossbow')sfx.xbLoad(0);else sfx.tridentReady();
  return true;
}
function stopCharge(){charge.on=false;charge.center=false;}
function aimRay(o,d){
  if(lookMode==='touch'&&touchAim&&!charge.center){screenRay(touchAim[0],touchAim[1],o,d);return;}
  eyePos(o);dirVectors(player.yaw,player.pitch,d,tmpA,tmpB);
}
const _ao=[0,0,0],_ad=[0,0,0];
function chargeTick(dt,holding){
  windCD=Math.max(0,windCD-dt);
  if(!charge.on)return;
  const s=inv[charge.slot];
  if(state!=='play'||player.dead||sel!==charge.slot||!s||s.id!==charge.id){charge.on=false;return;}
  charge.t+=dt;const k=kindOf(charge.id);
  if(holding&&lookMode==='touch'&&touchAim&&!charge.center){aimRay(_ao,_ad);charge.dir=_ad.slice();}
  if(k==='crossbow'){
    const st=charge.t<0.42?0:charge.t<0.84?1:2;if(st>charge.stage){charge.stage=st;sfx.xbLoad(st);}
    if(charge.t>=XB_TIME){if(useArrow()){s.ld=1;invChanged();sfx.xbLoaded();}charge.on=false;charge.center=false;return;}
    if(!holding){charge.on=false;charge.center=false;}
    return;
  }
  if(holding)return;
  charge.on=false;
  if(k==='bow'){if(charge.t>=0.12){const f=Math.min(1,charge.t/1.0),p=Math.min(1,(f*f+2*f)/3);if(useArrow()){shootArrow(p);damageTool();}}}
  else if(k==='trident'){if(charge.t>=0.45)throwTrident();}
  charge.center=false;
}
function bowPull(){if(!charge.on||kindOf(charge.id)!=='bow')return 0;const f=Math.min(1,charge.t);return Math.min(1,(f*f+2*f)/3);}
// ---------------------------------------------------------------- projectiles
const projs=[];
function launchDir(){const o=[0,0,0],d=[0,0,0];aimRay(o,d);if(charge.dir){d[0]=charge.dir[0];d[1]=charge.dir[1];d[2]=charge.dir[2];}
  eyePos(o);return{o:[o[0]+d[0]*0.35,o[1]+d[1]*0.35-0.08,o[2]+d[2]*0.35],d};}
function addProj(kind,o,d,speed,extra){
  const q=Object.assign({kind,pos:o.slice(),vel:[d[0]*speed,d[1]*speed,d[2]*speed],dir:d.slice(),age:0,stuck:false,ret:false,hit:new Set(),stuckT:0,remote:false,g:20,drag:0.2},extra||{});
  if(!q.remote){q.vel[0]+=player.vel[0]*0.5;q.vel[2]+=player.vel[2]*0.5;if(!player.onGround)q.vel[1]+=player.vel[1]*0.3;}
  if(projs.length>120)projs.shift();projs.push(q);
  if(!q.remote&&typeof mpEmitProj==='function'){const k2=kind==='thrown'?(q.kind2==='pearl'?'pearl':q.kind2==='snow'?'snow':null):kind;if(k2)mpEmitProj(k2,q.pos,q.vel);}
  return q;
}
function shootArrow(p){const{o,d}=launchDir();const crit=p>=0.99;
  addProj('arrow',o,d,12+p*40,{dmg:Math.round(1.5+p*5.5)+(crit&&Math.random()<0.5?2:0),crit,pickup:mode==='survival',g:20});
  sfx.bowShoot(p);player.exh+=0.1;
}
function fireCrossbow(){const s=inv[sel];if(!slotLoaded(s))return;s.ld=0;invChanged();
  const{o,d}=launchDir();addProj('arrow',o,d,58,{dmg:7+Math.floor(Math.random()*3),crit:true,pickup:mode==='survival',g:14});
  sfx.xbShoot();damageTool();shake=Math.max(shake,0.12);startSwing();
}
function throwTrident(){const s=inv[sel];if(!s)return;const{o,d}=launchDir();
  const item=mode==='survival'?{id:s.id,d:s.d||0,slot:sel}:null;
  addProj('trident',o,d,36,{dmg:8,item,g:16,drag:0.1});
  if(item){s.d=(s.d||0)+1;item.d=s.d;if(s.d>=toolOf(s.id).dur){sfx.breakTool();toast(itemName(s.id)+' が壊れた');item.broken=true;}inv[sel]=null;invChanged();}
  sfx.tridentThrow();startSwing();
}
function throwWind(){if(windCD>0)return;windCD=0.5;const{o,d}=launchDir();
  addProj('wind',o,d,24,{g:0,drag:0,dmg:1});consumeHeld(1);sfx.windThrow();startSwing();
}
// what "use" does with a weapon in hand; returns true if it handled the action
function weaponUse(){
  const id=heldId();if(!id)return false;
  if(id===I.WIND_CHARGE){throwWind();return true;}
  const k=kindOf(id);
  if(k==='crossbow'){if(slotLoaded(inv[sel]))fireCrossbow();else startCharge();return true;}
  if(k==='bow'||k==='trident'){startCharge();return true;}
  return false;
}
function projHitsMob(q,m,p){return p[0]>m.pos[0]-m.hw-0.15&&p[0]<m.pos[0]+m.hw+0.15&&p[2]>m.pos[2]-m.hw-0.15&&p[2]<m.pos[2]+m.hw+0.15&&p[1]>m.pos[1]-0.1&&p[1]<m.pos[1]+m.hh+0.1;}
function hitDir(q){const l=Math.hypot(q.vel[0],q.vel[2])||1;return[q.vel[0]/l*0.7,0,q.vel[2]/l*0.7];}
function giveTridentBack(q){
  if(!q.item||q.item.broken)return;
  const it=q.item;if(!inv[it.slot])inv[it.slot]={id:it.id,n:1,d:it.d};else if(addItem(it.id,1,it.d)>0)spawnItem(player.pos[0],player.pos[1]+1,player.pos[2],it.id,1,it.d);
  invChanged();
}
function updateProjectiles(dt){
  for(let i=projs.length-1;i>=0;i--){
    const q=projs[i];q.age+=dt;
    // a trident flying home
    if(q.ret){const e=[0,0,0];eyePos(e);e[1]-=0.4;const dx=e[0]-q.pos[0],dy=e[1]-q.pos[1],dz=e[2]-q.pos[2],d=Math.hypot(dx,dy,dz);
      const sp=Math.min(36,8+q.retT*30);q.retT+=dt;
      if(d<1.1||q.retT>6||player.dead){if(!q.remote){giveTridentBack(q);sfx.tridentCatch();}projs.splice(i,1);continue;}
      q.vel=[dx/d*sp,dy/d*sp,dz/d*sp];q.dir=[-dx/d,-dy/d,-dz/d];q.pos[0]+=q.vel[0]*dt;q.pos[1]+=q.vel[1]*dt;q.pos[2]+=q.vel[2]*dt;
      if(Math.random()<0.5)sparkle(q.pos,1);continue;}
    if(q.stuck){q.stuckT+=dt;
      if(!SOLID[world.getBlock(q.bx,q.by,q.bz)]){q.stuck=false;q.vel=[0,0,0];continue;}
      if(q.kind==='trident'&&q.stuckT>0.5){if(q.item){q.ret=true;q.retT=0;sfx.tridentReturn();}else{projs.splice(i,1);}continue;}
      if(q.kind==='arrow'){
        if(q.pickup&&!q.remote&&!player.dead&&Math.hypot(player.pos[0]-q.pos[0],player.pos[1]+0.6-q.pos[1],player.pos[2]-q.pos[2])<1.5&&addItem(I.ARROW,1)===0){sfx.pop();projs.splice(i,1);continue;}
        if(q.stuckT>(q.pickup?60:12)){projs.splice(i,1);continue;}}
      continue;}
    const wet=LIQUID[world.getBlock(Math.floor(q.pos[0]),Math.floor(q.pos[1]),Math.floor(q.pos[2]))];
    q.vel[1]-=q.g*dt;const dr=Math.exp(-(wet?(q.kind==='trident'?0.8:3.2):q.drag)*dt);q.vel[0]*=dr;q.vel[1]*=dr;q.vel[2]*=dr;
    const sp=Math.hypot(q.vel[0],q.vel[1],q.vel[2]);if(sp>0.5)q.dir=[q.vel[0]/sp,q.vel[1]/sp,q.vel[2]/sp];
    const steps=Math.max(1,Math.ceil(sp*dt/0.2)),h=dt/steps;let gone=false;
    for(let k=0;k<steps&&!gone&&!q.stuck;k++){
      const np=[q.pos[0]+q.vel[0]*h,q.pos[1]+q.vel[1]*h,q.pos[2]+q.vel[2]*h];
      // 1v1: your arrows and tridents can hit the other player
      if(!q.remote&&typeof pvpProjCheck==='function'&&pvpProjCheck(q,np)){if(q.kind==='trident'&&q.item){q.ret=true;q.retT=-0.35;sfx.tridentReturn();}else gone=true;break;}
      if(!q.remote)for(const m of mobs){if(m.deathT>0||q.hit.has(m)||!projHitsMob(q,m,np))continue;q.hit.add(m);
        const head=typeof headHit==='function'&&headHit(m,np),hm=head?1.75:1;
        if(head&&(q.kind==='arrow'||q.kind==='trident'))combatPop(m,'ヘッドショット！','#ff6a5a');
        if(q.kind==='arrow'){mobHurt(m,q.dmg*hm,hitDir(q),'proj');sfx.arrowHit(np);gone=true;break;}
        if(q.kind==='trident'){mobHurt(m,q.dmg*hm,hitDir(q),'proj');sfx.tridentHit(np);q.vel=[-q.vel[0]*0.1,2,-q.vel[2]*0.1];
          if(q.item){q.ret=true;q.retT=-0.35;sfx.tridentReturn();}else gone=true;break;}
        if(q.kind==='wind'){mobHurt(m,q.dmg,hitDir(q),'proj');windBurst(q.pos[0],q.pos[1],q.pos[2],false);gone=true;break;}
        if(q.kind==='thrown'&&!q.bobber){thrownHit(q,np,m);gone=true;break;}}
      if(gone||q.ret)break;
      const bx=Math.floor(np[0]),by=Math.floor(np[1]),bz=Math.floor(np[2]),id=world.getBlock(bx,by,bz);
      if(q.bobber&&LIQUID[id]&&!q.inWater){q.inWater=true;q.wy=by+0.88;q.vel=[0,0,0];q.g=0;q.pos=[np[0],q.wy,np[2]];sfx.splash&&sfx.splash(false);break;}
      if(q.bobber&&q.inWater)break;
      if(SOLID[id]&&q.kind==='thrown'&&!q.bobber){thrownHit(q,q.pos,null);gone=true;break;}
      if(SOLID[id]){
        if(q.kind==='wind'){windBurst(q.pos[0],q.pos[1],q.pos[2],q.remote);gone=true;break;}
        q.stuck=true;q.stuckT=0;q.bx=bx;q.by=by;q.bz=bz;q.pos[0]=lerp(q.pos[0],np[0],0.6);q.pos[1]=lerp(q.pos[1],np[1],0.6);q.pos[2]=lerp(q.pos[2],np[2],0.6);
        if(q.kind==='arrow')sfx.arrowLand(q.pos,id);else sfx.tridentHitBlock(q.pos);spawnBreakParticles(bx,by,bz,id,3);break;}
      q.pos=np;
    }
    if(gone){projs.splice(i,1);continue;}
    if(q.kind==='wind'&&Math.random()<0.7)windPuff(q.pos,1);
    if(q.kind==='arrow'&&q.crit&&!q.stuck&&Math.random()<0.5)sparkle(q.pos,1);
    const tooOld=!q.bobber&&q.age>(q.kind==='wind'?3:q.kind==='trident'?5:30);
    if(tooOld||q.pos[1]<-30){if(q.kind==='wind')windBurst(q.pos[0],q.pos[1],q.pos[2],true);if(q.kind==='trident'&&q.item){q.ret=true;q.retT=0;continue;}projs.splice(i,1);}
  }
}
function sparkle(p,n){for(let i=0;i<n;i++){if(particles.length>900)particles.shift();
  particles.push({x:p[0],y:p[1],z:p[2],vx:(Math.random()-0.5)*0.8,vy:Math.random()*0.6,vz:(Math.random()-0.5)*0.8,life:0.35+Math.random()*0.3,tile:T.SMOKE,u:0,v:0,s:0.035+Math.random()*0.03,smoke:true,glow:true});}}
function windPuff(p,n,spread){for(let i=0;i<n;i++){if(particles.length>900)particles.shift();const a=Math.random()*6.283,r=spread||0.15;
  particles.push({x:p[0]+Math.cos(a)*r,y:p[1]+(Math.random()-0.5)*r,z:p[2]+Math.sin(a)*r,vx:Math.cos(a)*(spread?4.5:0.6),vy:(Math.random()-0.3)*(spread?3:0.6),vz:Math.sin(a)*(spread?4.5:0.6),
    life:0.35+Math.random()*0.35,tile:T.SMOKE,u:0,v:0,s:0.1+Math.random()*0.12,smoke:true,wind:true});}}
// the burst: everything within 2.6 blocks is pushed away from it; you are thrown up if it bursts under you
function windBurst(x,y,z,remote){
  const R=2.6;windPuff([x,y,z],26,0.6);sfx.windBurst([x,y,z]);
  const p=player,cx=p.pos[0],cy=p.pos[1]+0.9,cz=p.pos[2],dx=cx-x,dy=cy-y,dz=cz-z,d=Math.hypot(dx,dy,dz);
  if(d<R&&!p.dead){const L=1-d/R*0.6,n=d||1;
    p.vel[0]+=dx/n*L*13;p.vel[2]+=dz/n*L*13;p.vel[1]=Math.max(p.vel[1],(dy/n)*L*9+L*11);
    p.onGround=false;p.fall=0;p.windY=p.pos[1];}
  if(!remote)for(const m of mobs){if(m.deathT>0)continue;const mx=m.pos[0]-x,my=m.pos[1]+m.hh/2-y,mz=m.pos[2]-z,md=Math.hypot(mx,my,mz);if(md>=R)continue;const L=1-md/R*0.6,n=md||1;
    m.vel[0]+=mx/n*L*12;m.vel[2]+=mz/n*L*12;m.vel[1]=Math.max(m.vel[1],L*10+(my/n)*L*6);}
  for(const it of items){const ix=it.pos[0]-x,iy=it.pos[1]-y,iz=it.pos[2]-z,id=Math.hypot(ix,iy,iz);if(id<R){const L=1-id/R,n=id||1;it.vel[0]+=ix/n*L*9;it.vel[1]+=4+L*4;it.vel[2]+=iz/n*L*9;}}
}
// ---------------------------------------------------------------- melee extras, used by attack()
function meleeBonus(m,dmg){
  const id=heldId(),k=kindOf(id),p=player;let knock=1,smashed=false;
  if(k==='spear'){if(p.sprint&&Math.hypot(p.vel[0],p.vel[2])>5){dmg=Math.round(dmg*1.6);knock=2.2;sfx.spearLunge();}else sfx.spear();}
  if(id===I.MACE&&!p.onGround&&p.vel[1]<0&&p.fall>1.5){
    const f=p.fall;dmg+=f<=3?4*f:f<=8?12+2*(f-3):22+(f-8);dmg=Math.round(dmg);smashed=true;
    p.fall=0;p.windY=undefined;p.vel[1]=Math.max(p.vel[1],1.5);shake=Math.max(shake,clamp(f/10,0.25,0.9));
    sfx.maceSmash(m.pos,f);
    const gx=Math.floor(m.pos[0]),gy=Math.floor(m.pos[1]-0.2),gz=Math.floor(m.pos[2]),gid=world.getBlock(gx,gy,gz);if(gid)spawnBreakParticles(gx,gy,gz,gid,18);
    for(const o of mobs){if(o===m||o.deathT>0)continue;const ox=o.pos[0]-m.pos[0],oz=o.pos[2]-m.pos[2],od=Math.hypot(ox,oz);if(od<3.5){const L=1-od/3.5,n=od||1;o.vel[0]+=ox/n*L*9;o.vel[2]+=oz/n*L*9;o.vel[1]=Math.max(o.vel[1],L*7);}}
  }else if(id===I.MACE)sfx.maceHit(m.pos);
  if(k==='trident')sfx.spear();
  // critical hit: striking while falling from a jump (not on a ladder, in water, flying, riding or gliding)
  const onClimb=CLIMB[world.getBlock(Math.floor(p.pos[0]),Math.floor(p.pos[1]+0.1),Math.floor(p.pos[2]))];
  const crit=!smashed&&!p.onGround&&p.vel[1]<-0.4&&!p.inWater&&!p.flying&&!p.riding&&!onClimb&&!p.gliding;
  if(crit){dmg=dmg*1.5;knock*=1.2;if(typeof critFx==='function')critFx(m);}
  return{dmg,knock,smashed,crit};
}
// ---------------------------------------------------------------- drawing
function frameFromDir(p,d){let ux=0,uy=1,uz=0;if(Math.abs(d[1])>0.97){ux=1;uy=0;}
  let rx=d[1]*uz-d[2]*uy,ry=d[2]*ux-d[0]*uz,rz=d[0]*uy-d[1]*ux;const rl=Math.hypot(rx,ry,rz)||1;rx/=rl;ry/=rl;rz/=rl;
  const vx=ry*d[2]-rz*d[1],vy=rz*d[0]-rx*d[2],vz=rx*d[1]-ry*d[0];
  return[rx,vx,d[0],p[0],ry,vy,d[1],p[1],rz,vz,d[2],p[2]];}
// a sprite whose tip (its diagonal) points along d
function spriteAlong(p,d,spin){const F=frameFromDir(p,d);const c=Math.cos(spin||0),s=Math.sin(spin||0);
  // local x→(d−u)/√2, y→(d+u)/√2 where u is the frame's up turned by spin around d
  const ux=F[0]*-s+F[1]*c,uy=F[4]*-s+F[5]*c,uz=F[8]*-s+F[9]*c,k=Math.SQRT1_2;
  const ax=(d[0]-ux)*k,ay=(d[1]-uy)*k,az=(d[2]-uz)*k,bx=(d[0]+ux)*k,by=(d[1]+uy)*k,bz=(d[2]+uz)*k;
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  return[ax,bx,nx,p[0],ay,by,ny,p[1],az,bz,nz,p[2]];}
function drawProjectiles(buf){
  const shaft=blockTiles(B.PLANKS),head=blockTiles(B.IRON_BLOCK),fl=blockTiles(B.WOOL_W);
  for(const q of projs){const L=lightAt(q.pos[0],q.pos[1],q.pos[2]);
    if(q.kind==='arrow'){const M=frameFromDir(q.pos,q.dir);
      pushBox(buf,M,-0.022,-0.022,-0.42,0.022,0.022,0.2,shaft,1,L[0],L[1]);
      pushBox(buf,M,-0.045,-0.045,0.2,0.045,0.045,0.3,head,1.1,L[0],L[1]);
      pushBox(buf,M,-0.004,-0.075,-0.42,0.004,0.075,-0.26,fl,1,L[0],L[1]);pushBox(buf,M,-0.075,-0.004,-0.42,0.075,0.004,-0.26,fl,1,L[0],L[1]);}
    else if(q.kind==='trident'){pushSprite(buf,spriteAlong(q.pos,q.dir,0.6),T.TRIDENT,1.15,1,Math.max(L[0],0.5),L[1]);}
    else if(q.kind==='wind'){const M=mChain(mT(q.pos[0],q.pos[1],q.pos[2]),mRY(q.age*9),mRX(q.age*5));pushSprite(buf,M,T.WIND_CHARGE,0.42,1.1,1,L[1]);}
    else if(q.kind==='thrown'){const M=mChain(mT(q.pos[0],q.pos[1],q.pos[2]),mRY(-player.yaw+Math.PI));pushSprite(buf,M,q.tile||T.SNOWBALL,q.bobber?0.22:0.3,1,Math.max(L[0],0.4),L[1]);}
  }
}


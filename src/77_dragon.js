// ================================================================ 虚竜 — the boss of the End (an original creature)
let theDragon=null;
function dragonReset(){theDragon=null;bossBar(null);}
function bossBar(m){const el=$('bossbar');if(!el)return;if(!m){el.classList.add('hidden');return;}
  el.classList.remove('hidden');$('boss-name').textContent=m.def.name;$('boss-fill').style.width=Math.max(0,m.hp/m.maxHp*100).toFixed(1)+'%';}
function onCrystalGone(m){const st=world.endState;if(st&&st.crystals&&m.pillar!==undefined)st.crystals[m.pillar]=false;}
function endTick(dt){
  if(curDim!==2||!world.endState||state==='title')return;
  const st=world.endState;
  if(!st.crystals)st.crystals=END_PILLARS.map(()=>true);
  // crystals sit on top of the obsidian pillars while their chunks are loaded
  END_PILLARS.forEach((p,i)=>{if(!st.crystals[i])return;if(mobs.some(m=>m.type==='crystal'&&m.pillar===i))return;
    const c=world.getChunk(p.x>>4,p.z>>4);if(!c||!c.meshed)return;const m=addMob('crystal',p.x+0.5,p.h+2,p.z+0.5,{persist:true});if(m)m.pillar=i;});
  if(!st.dragonDead&&!theDragon&&Math.hypot(player.pos[0],player.pos[2])<200){
    const m=addMob('dragon',0,96,-70,{persist:true});m.hp=st.dragonHp||m.maxHp;m.ds={mode:'circle',t:10,ang:Math.random()*6.28};m.yaw=0;theDragon=m;st.fought=true;
    addChat('','虚竜が目を覚ました…！',true);sfx.dragonRoar&&sfx.dragonRoar(m.pos);}
  if(theDragon&&!mobs.includes(theDragon))theDragon=null;
  bossBar(theDragon&&!theDragon.gone?theDragon:null);
}
function dragonHurt(m,dmg,src){
  if(m.dying!==undefined)return;
  const mul=m.ds.mode==='sit'?1:0.5;m.hp-=dmg*mul;m.hurtT=0.35;sfx.dragonHurt?sfx.dragonHurt(m.pos):mobSound(m,'hurt');
  if(world.endState)world.endState.dragonHp=m.hp;
  if(m.hp<=0){m.hp=0;m.dying=0;sfx.dragonDie&&sfx.dragonDie(m.pos);}
  else if(m.ds.mode==='sit'&&Math.random()<0.25){m.ds.mode='takeoff';m.ds.t=4;}
}
const DRAGON_SAFE=new Set();
function dragonUpdate(m,dt){
  if(!DRAGON_SAFE.size)for(const id of[B.END_STONE,B.OBSIDIAN,B.BEDROCK,B.END_PORTAL,B.END_FRAME,B.END_FRAME_EYE,B.DRAGON_EGG,B.BARRIER,B.CMD_IMPULSE,B.CMD_CHAIN,B.CMD_REPEAT,B.END_BRICKS])DRAGON_SAFE.add(id);
  m.t+=dt;m.hurtT=Math.max(0,m.hurtT-dt);
  const st=world.endState||{},ds=m.ds;theDragon=m;
  if(m.dying!==undefined){m.dying+=dt;m.pos[1]+=dt*2;m.yaw+=dt*0.6;
    for(let i=0;i<3;i++)fxBits([m.pos[0]+(Math.random()-0.5)*8,m.pos[1]+1+Math.random()*3,m.pos[2]+(Math.random()-0.5)*8],T.SHADOW_PEARL,1,3,0.2);
    if(Math.random()<dt*4)sfx.boom&&sfx.boom(m.pos);
    if(m.dying>5){m.gone=true;theDragon=null;bossBar(null);dragonDefeated();}
    return;}
  // crystals heal it
  m.beam=null;let bd=40;for(const c of mobs)if(c.type==='crystal'&&c.deathT<=0){const d=Math.hypot(c.pos[0]-m.pos[0],c.pos[1]-m.pos[1],c.pos[2]-m.pos[2]);if(d<bd){bd=d;m.beam=c;}}
  if(m.beam&&m.hp<m.maxHp){m.hp=Math.min(m.maxHp,m.hp+dt*1.2);}
  const tOK=playerTarget(),pp=player.pos,dx=pp[0]-m.pos[0],dz=pp[2]-m.pos[2],dist=Math.hypot(dx,dz,pp[1]-m.pos[1]);
  ds.t-=dt;let tgt,sp=16;
  switch(ds.mode){
    case'circle':ds.ang+=dt*0.22;tgt=[Math.cos(ds.ang)*62,84+Math.sin(ds.ang*2.3)*8,Math.sin(ds.ang)*62];
      if(ds.t<=0){const r=Math.random(),crys=st.crystals?st.crystals.filter(Boolean).length:0;
        if(tOK&&r<0.4){ds.mode='strafe';ds.t=10;}else if(tOK&&r<0.65){ds.mode='charge';ds.t=6;}else if(r<0.65+(crys<4?0.3:0.15)){ds.mode='perch';ds.t=20;}else ds.t=6+Math.random()*6;}
      break;
    case'strafe':tgt=[pp[0]-dx/(dist||1)*28,pp[1]+16,pp[2]-dz/(dist||1)*28];sp=18;
      if(dist<52&&ds.t<8.5&&!ds.shot&&canSee(mobEye(m),[pp[0],pp[1]+1,pp[2]])){ds.shot=true;mobShoot(m,'dfire',[pp[0],pp[1]+0.5,pp[2]],{speed:22,g:0,dmg:6});sfx.fireShot&&sfx.fireShot(m.pos,1);}
      if(ds.t<=0||ds.shot&&ds.t<6){ds.mode='circle';ds.t=6+Math.random()*8;ds.shot=false;}break;
    case'charge':tgt=[pp[0],pp[1]+1,pp[2]];sp=24;
      if(dist<4.5){if(mode==='survival')hurt(Math.round(10*diffMul())||1,'mob:dragon',m.pos);player.vel[0]+=dx/(dist||1)*14;player.vel[2]+=dz/(dist||1)*14;player.vel[1]=10;ds.mode='circle';ds.t=8;}
      if(ds.t<=0||!tOK){ds.mode='circle';ds.t=6;}break;
    case'perch':tgt=[0,67.5,0];sp=12;if(Math.hypot(m.pos[0],m.pos[1]-67.5,m.pos[2])<2.5){ds.mode='sit';ds.t=8+Math.random()*5;ds.breath=2;}if(ds.t<=0){ds.mode='circle';ds.t=6;}break;
    case'sit':tgt=[0,67,0];sp=0;m.pos=[lerp(m.pos[0],0,0.1),lerp(m.pos[1],67,0.1),lerp(m.pos[2],0,0.1)];m.vel=[0,0,0];
      {const ty=Math.atan2(dx,-dz);let d=ty-m.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));m.yaw+=d*Math.min(1,dt*2);}
      ds.breath-=dt;if(ds.breath<=0&&tOK&&dist<26){ds.breath=3.5;const hx=m.pos[0]+Math.sin(m.yaw)*9,hz=m.pos[2]-Math.cos(m.yaw)*9;
        for(let k=0;k<3;k++)clouds.push({x:lerp(hx,pp[0],0.4+k*0.3),y:Math.max(62,pp[1]),z:lerp(hz,pp[2],0.4+k*0.3),t:3+k});sfx.dragonBreath&&sfx.dragonBreath(m.pos);m.jaw=1;}
      if(ds.t<=0){ds.mode='takeoff';ds.t=4;}break;
    case'takeoff':tgt=[m.pos[0]+Math.sin(m.yaw)*10,92,m.pos[2]-Math.cos(m.yaw)*10];sp=10;if(ds.t<=0||m.pos[1]>86){ds.mode='circle';ds.t=8;ds.ang=Math.atan2(m.pos[2],m.pos[0]);}break;
  }
  m.jaw=Math.max(0,(m.jaw||0)-dt*0.8);
  if(ds.mode!=='sit'){const vx=tgt[0]-m.pos[0],vy=tgt[1]-m.pos[1],vz=tgt[2]-m.pos[2],l=Math.hypot(vx,vy,vz)||1,k=1-Math.exp(-1.6*dt);
    m.vel[0]=lerp(m.vel[0],vx/l*sp,k);m.vel[1]=lerp(m.vel[1],vy/l*sp*0.8,k);m.vel[2]=lerp(m.vel[2],vz/l*sp,k);
    m.pos[0]+=m.vel[0]*dt;m.pos[1]+=m.vel[1]*dt;m.pos[2]+=m.vel[2]*dt;
    const hs=Math.hypot(m.vel[0],m.vel[2]);if(hs>1){const ty=Math.atan2(m.vel[0],-m.vel[2]);let d=ty-m.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));m.yaw+=d*Math.min(1,dt*2.2);}
    m.pitch=lerp(m.pitch||0,clamp(-m.vel[1]/16,-0.5,0.5),1-Math.exp(-3*dt));}
  else m.pitch=lerp(m.pitch||0,0,0.1);
  // wing buffets
  if(tOK&&dist<5&&ds.mode!=='sit'){m.buffet=(m.buffet||0)-dt;if(m.buffet<=0){m.buffet=1;hurt(Math.round(5*diffMul())||1,'mob:dragon',m.pos);player.vel[1]=Math.max(player.vel[1],8);}}
  // it smashes through anything that isn't End stone or obsidian
  m.smashT=(m.smashT||0)-dt;if(m.smashT<=0&&gameRules.mobGriefing&&ds.mode!=='sit'){m.smashT=0.25;const cx=Math.floor(m.pos[0]),cy=Math.floor(m.pos[1]),cz=Math.floor(m.pos[2]);
    for(let y=cy;y<=cy+3;y++)for(let z=cz-3;z<=cz+3;z++)for(let x=cx-3;x<=cx+3;x++){const id=world.getBlock(x,y,z);if(id&&!LIQUID[id]&&!DRAGON_SAFE.has(id)){world.setBlock(x,y,z,0);if(Math.random()<0.3)spawnBreakParticles(x,y,z,id,2);}}}
  m.sound=(m.sound||4)-dt;if(m.sound<=0){m.sound=6+Math.random()*8;mobSound(m,'idle');}
  m.flapS=(m.flapS||0)-dt;if(m.flapS<=0&&ds.mode!=='sit'){m.flapS=1.2;sfx.flap&&sfx.flap(m.pos);}
}
function dragonDefeated(){
  const st=world.endState;if(!st)return;const first=!st.dragonDead;st.dragonDead=true;st.dragonHp=0;
  for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){const d=Math.hypot(x,z);if(d<=2.6&&!(x===0&&z===0))world.setBlock(x,62,z,B.END_PORTAL);}
  if(first&&!st.eggTaken){world.setBlock(0,66,0,B.DRAGON_EGG);}
  addChat('','虚竜をたおした！ 中央に帰りのポータルが開いた',true);toast('虚竜をたおした！');sfx.victory&&sfx.victory();
  for(let i=0;i<12;i++)spawnItem((Math.random()-0.5)*4,70,(Math.random()-0.5)*4,I.CRYSTAL_ITEM,1,0,(Math.random()-0.5)*4,4,(Math.random()-0.5)*4);
}
// ---------------------------------------------------------------- the model: long neck, horned head, broad wings, a long tail
function drawDragon(buf,m,fl,L){
  const t=MT.dragon,s=t.scale,body=[s,s,s,t.belly,s,s],LL=[Math.max(L[0],0.6),Math.max(L[1],0.35)];
  const R=mChain(mT(m.pos[0],m.pos[1],m.pos[2]),mRY(-m.yaw),mRX(m.pitch||0),mS(1/8),mT(0,16,0));
  const sit=m.ds&&m.ds.mode==='sit',tt=m.t;
  MB(buf,R,-12,-8,-16,12,8,16,body,fl,LL);
  for(const z of[-10,0,10])MB(buf,R,-1,8,z-2,1,12,z+2,t.spine,fl,[1,1]);
  // neck and head
  let N=mChain(R,mT(0,2,-16));
  const look=sit?-0.25:0.05;
  for(let i=0;i<5;i++){N=mChain(N,mT(0,0,i?-9:0),mRX(Math.sin(tt*1.6-i*0.6)*0.05+look),mRY(Math.sin(tt*0.9-i*0.4)*0.05));
    MB(buf,N,-4,-4,-10,4,4,0,body,fl,LL);MB(buf,N,-1,4,-7,1,6.5,-3,t.spine,fl,[1,1]);}
  const H=mChain(N,mT(0,0,-10),mRX(sit?0.25:-0.05));
  MB(buf,H,-8,-4,-16,8,6,0,F6(s,t.face),fl,LL);
  MB(buf,mChain(H,mT(0,-4,-1),mRX((m.jaw||0)*0.6+Math.max(0,Math.sin(tt*0.7))*0.05)),-7,-3,-15,7,0,0,[s,s,t.belly,s,s,s],fl,LL);
  for(const sd of[-1,1])MB(buf,mChain(H,mT(sd*5,6,-2),mRX(-0.5)),-1,0,0,1,2,9,t.horn,fl,LL);
  MB(buf,H,-3,6,-14,-1,7.5,-11,s,fl,LL);MB(buf,H,1,6,-14,3,7.5,-11,s,fl,LL);
  // tail
  let Tl=mChain(R,mT(0,2,16));
  for(let i=0;i<12;i++){const w=Math.max(1.2,4-i*0.25);Tl=mChain(Tl,mT(0,0,i?9:0),mRY(Math.sin(tt*1.3-i*0.45)*0.09),mRX(sit?0.06:Math.sin(tt*1.1-i*0.3)*0.04-0.02));
    MB(buf,Tl,-w,-w,0,w,w,10,body,fl,LL);if(i%2===0)MB(buf,Tl,-0.8,w,2,0.8,w+2,6,t.spine,fl,[1,1]);}
  // wings
  const rate=sit?0.6:2.4,flap=sit?-0.9:Math.sin(tt*rate)*0.6-0.05,flap2=sit?1.6:Math.sin(tt*rate-0.8)*0.45;
  for(const sd of[-1,1]){
    const W=mChain(R,mT(sd*12,6,-6),mRZ(sd*flap));
    MB(buf,W,sd>0?0:-40,-2,-3,sd>0?40:0,2,3,body,fl,LL);
    MB(buf,W,sd>0?0:-40,-0.4,3,sd>0?40:0,0.4,30,t.wing,fl,LL);
    const W2=mChain(W,mT(sd*40,0,0),mRZ(sd*flap2));
    MB(buf,W2,sd>0?0:-36,-1.5,-2,sd>0?36:0,1.5,2,body,fl,LL);
    MB(buf,W2,sd>0?0:-36,-0.4,2,sd>0?36:0,0.4,26,t.wing,fl,LL);}
  // legs
  for(const[lx,lz]of[[-10,-10],[10,-10],[-10,10],[10,10]])MB(buf,mChain(R,mT(lx,-6,lz),mRX(sit?0:0.9)),-3,-12,-3,3,0,3,body,fl,LL);
  // healing beam from the nearest crystal
  if(m.beam&&m.beam.deathT<=0){const a=[m.beam.pos[0],m.beam.pos[1]+1,m.beam.pos[2]],b=[m.pos[0],m.pos[1]+2,m.pos[2]],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1;
    const M=frameFromDir(a,[d[0]/l,d[1]/l,d[2]/l]);pushBox(buf,M,-0.08,-0.08,0,0.08,0.08,l,A6(MT.crystal.core),1,1,1);}
}

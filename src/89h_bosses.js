// ================================================================ 大型ボス — an original take on the classic "big bosses and their gear" mod
// Each great dungeon keeps a boss (original designs), woken when you reach its hall:
//   嵐の騎士 (Storm Knight)      — top of the sky tower: charges, calls down lightning, calls skeleton guards at half health
//   砂の巨像 (Sand Colossus)     — great hall of the sand temple: slams the ground (jump to dodge!), hurls boulders
//   氷晶のワーム (Ice Wyrm)       — throne hall of the ice castle: a long serpent of ice, shard volleys and freezing breath
// Beaten bosses stay beaten in that world and drop their own weapon: 嵐の大剣 (lightning), 巨像の大槌 (shockwave), 氷晶の剣 (frost).
XMOD_LIST.push(['bosses','大型ボス','ダンジョンの奥に強力なボスが待つ。たおすと専用の武器（嵐の大剣・巨像の大槌・氷晶の剣）が手に入る']);
const BOSSDEF={
  stormknight:{name:'嵐の騎士',hp:240,hw:0.8,hh:3.2,dmg:9,spd:1.15,dun:'tower',weapon:'STORM_SWORD'},
  colossus:{name:'砂の巨像',hp:300,hw:1.2,hh:3.8,dmg:11,spd:0.75,dun:'temple',weapon:'COLOSSUS_HAMMER'},
  icewyrm:{name:'氷晶のワーム',hp:260,hw:0.9,hh:1.7,dmg:9,spd:1.3,dun:'castle',weapon:'FROST_BLADE'},
};
const BOSS_OF={tower:'stormknight',temple:'colossus',castle:'icewyrm'};
MODHOOK.tex.push(()=>{
  const C=(r,g,b)=>[r,g,b];
  tiles('stormknight',{armor:(x,y,r)=>{const v=hash3(x,y,1,501);return tnz(v<0.15?C(110,118,132):v<0.85?C(150,158,172):C(196,204,216),r,8);},trim:fur(C(46,96,190),0.1,502),
    visor:faceOf(C(120,128,142),C(130,220,255),{ey:3,ex:1}),cape:fur(C(36,60,140),0.12,503),plume:fur(C(240,200,60),0.1,504),blade:(x,y,r)=>r()<0.2?C(230,250,255):C(180,220,250),dark:fur(C(50,54,62),0.1,505)});
  tiles('colossus',{stone:(x,y,r)=>{const v=hash3(x>>2,y>>2,3,511);return tnz(v<0.3?C(206,180,120):v<0.8?C(220,198,140):C(190,160,104),r,10);},
    face:faceOf(C(200,176,116),C(255,150,40),{ey:3,ex:1,white:C(255,230,140)}),rune:(x,y,r)=>((x+y)%5===0||(x-y+16)%5===0)?C(255,170,60):C(196,170,112),glow:(x,y,r)=>r()<0.5?C(255,200,90):C(255,150,40)});
  tiles('icewyrm',{ice:(x,y,r)=>{const v=hash3(x>>1,y>>1,5,521);return tnz(v<0.25?C(140,200,240):v<0.8?C(176,224,250):C(230,248,255),r,8);},
    face:faceOf(C(160,214,246),C(30,60,140),{ey:3,ex:1,white:C(255,255,255)}),horn:fur(C(240,248,255),0.05,522),belly:fur(C(214,236,250),0.05,523),glow:(x,y,r)=>r()<0.5?C(200,240,255):C(130,210,255)});
  swordSprite('STORM_SWORD',(s,t,x,y)=>{const at=Math.abs(t);
    if(s>=15&&s<=43){const w=4.4-(s>36?(s-36)*0.62:0);if(at<=w){let c=at<1?[250,252,255]:SW_N(x,y,41)<0.1?[160,210,250]:[196,222,246];if(Math.sin(s*1.3)>0.85&&at<1.6)c=[255,240,120,GLOW_A];return t>w-1.1?sh(c,0.78):c;}}
    if(s>=11&&s<15&&at<=8)return Math.floor(at)%3===0?[240,200,60]:[46,96,190];
    if(s>=3.5&&s<11&&at<=1.8)return(Math.floor(s)%2)?[40,44,60]:[70,76,100];if(s>=0.8&&s<3.5&&at<=2.8)return[240,200,60];return null;});
  swordSprite('COLOSSUS_HAMMER',(s,t,x,y)=>{const at=Math.abs(t);
    if(s>=31&&s<=43&&at<=8){let c=SW_N(x>>1,y>>1,43)<0.2?[190,160,104]:[220,198,140];if((Math.floor(s)+Math.floor(at))%6===0)c=[255,170,60,GLOW_A];if(s>41.5||at>7)c=sh(c,0.8);return c;}
    if(s>=2&&s<31&&at<=1.6)return(Math.floor(s/2)%2)?[120,86,52]:[150,110,70];if(s>=0.5&&s<2&&at<=2.4)return[200,170,110];return null;});
  swordSprite('FROST_BLADE',(s,t,x,y)=>{const at=Math.abs(t);
    if(s>=14&&s<=44){const w=3.2+Math.sin(s*0.9)*0.9-(s>38?(s-38)*0.5:0);if(at<=w){let c=SW_N(x,y,45)<0.15?[230,248,255]:[150,210,245];if(at<0.8)c=[240,252,255,GLOW_A];return t>w-1?sh(c,0.8):c;}}
    if(s>=10&&s<14&&at<=7){const k=at>5?[230,248,255]:[120,180,230];return k;}
    if(s>=3&&s<10&&at<=1.6)return(Math.floor(s)%2)?[60,90,140]:[100,140,190];if(s>=0.5&&s<3&&at<=2.5)return[200,240,255,GLOW_A];return null;});
});
MODHOOK.items.push(()=>{
  idef(ni('STORM_SWORD'),'嵐の大剣',T.STORM_SWORD,{stack:1,tool:{type:'sword',tier:4,speed:1.1,dur:1600,dmg:11}});
  idef(ni('COLOSSUS_HAMMER'),'巨像の大槌',T.COLOSSUS_HAMMER,{stack:1,tool:{type:'sword',tier:4,speed:0.8,dur:1900,dmg:13}});
  idef(ni('FROST_BLADE'),'氷晶の剣',T.FROST_BLADE,{stack:1,tool:{type:'sword',tier:4,speed:1.6,dur:1400,dmg:10}});
});
MODHOOK.mobs.push(()=>{
  const extra={stormknight:[[I.DIAMOND,2,4],[I.EMERALD,3,6],[I.GOLDEN_APPLE,1,2]],colossus:[[B.GOLD_BLOCK,1,2],[I.DIAMOND,2,4],[I.EMERALD,2,5]],icewyrm:[[I.DIAMOND,3,5],[B.BLUE_ICE,4,8],[I.GOLDEN_APPLE,1,2]]};
  for(const k in BOSSDEF){const b=BOSSDEF[k];
    mdef(k,b.name,{hp:b.hp,hw:b.hw,hh:b.hh,dmg:b.dmg,spd:b.spd,kind:'hostile',move:'walk',model:'bs_'+k,egg:false,boss:1,knock:1,fireImmune:1,voice:'roar',
      drops:[[I[b.weapon],1,1]].concat(extra[k].filter(e=>e[0]!==undefined))});}
});
// ---------------------------------------------------------------- models
MODHOOK.model.bs_stormknight=(buf,m,fl,L)=>{
  const t=MT.stormknight,R=mobRoot(m,1.75),la=legSwing(m,0.6),dash=m.dashT>0?1:0,prep=m.prepT>0?1:0;
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*2,12,0),mRX(la*s)),-2,-12,-2,2,0,2,[t.armor,t.armor,t.armor,t.dark,t.armor,t.armor],fl,L);
  const Bd=mChain(R,mT(0,12,0),mRX(dash*0.5+prep*0.3));MB(buf,Bd,-4.5,0,-2.5,4.5,12,2.5,F6(t.armor,t.armor),fl,L);MB(buf,Bd,-4.6,4,-2.6,4.6,5,2.6,t.trim,fl,L);
  MB(buf,Bd,-6,10,-3,-4,13,3,t.armor,fl,L);MB(buf,Bd,4,10,-3,6,13,3,t.armor,fl,L);
  MB(buf,mChain(Bd,mT(0,12,2.6),mRX(0.12+m.walkAmp*0.3+dash*0.6)),-4.5,-13,0,4.5,0,0.6,t.cape,fl,L);
  const H=headM(Bd,m,0,12,0);MB(buf,H,-3,0,-3,3,7,3,F6(t.armor,t.visor),fl,L);MB(buf,H,-0.6,7,-2.5,0.6,10,3.5,t.plume,fl,L);
  MB(buf,mChain(Bd,mT(-5,11,0),mRX(-la*0.6)),-1.5,-11,-1.5,1.5,0,1.5,t.armor,fl,L);
  const swing=(m.swingT>0?Math.sin((1-m.swingT/0.5)*Math.PI)*1.6:0)+(m.boltT>0?-2.2:0);
  const Ar=mChain(Bd,mT(5,11,0),mRX(-0.5-swing));MB(buf,Ar,-1.5,-11,-1.5,1.5,0,1.5,t.armor,fl,L);
  const Sw=mChain(Ar,mT(0,-10,0),mRX(-1.4));MB(buf,Sw,-0.6,-1,-0.6,0.6,3,0.6,t.dark,fl,L);MB(buf,Sw,-3,3,-0.7,3,4,0.7,t.trim,fl,L);MB(buf,Sw,-1.2,4,-0.4,1.2,24,0.4,t.blade,m.boltT>0?1.9:fl,m.boltT>0?[1,1]:L);
};
MODHOOK.model.bs_colossus=(buf,m,fl,L)=>{
  const t=MT.colossus,R=mobRoot(m,2.2),la=legSwing(m,0.45),slam=m.slamT>0?Math.min(1,(0.9-m.slamT)/0.6):0,thr=m.throwT>0?1:0;
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3.5,10,0),mRX(la*s)),-2.6,-10,-2.6,2.6,0,2.6,t.stone,fl,L);
  const Bd=mChain(R,mT(0,10,0),mRX(-slam*0.25));MB(buf,Bd,-7,0,-4,7,14,4,[t.stone,t.stone,t.stone,t.stone,t.stone,t.rune],fl,L);MB(buf,Bd,-2,5,-4.2,2,9,-4,t.glow,1.9,[1,1]);
  const H=mChain(Bd,mT(0,14,-0.5),mRY(-clamp(m.headYaw||0,-0.6,0.6)));MB(buf,H,-3,0,-3,3,6,3,F6(t.stone,t.face),fl,L);
  for(const s of[-1,1]){const A=mChain(Bd,mT(s*8.5,12.5,0),mRX(slam>0?-2.8*slam:thr?(s>0?-2.6:0.2):-la*s*0.7),mRZ(s*0.08));
    MB(buf,A,-2.5,-15,-2.5,2.5,0,2.5,t.stone,fl,L);MB(buf,mChain(A,mT(0,-15,0)),-3,-3.5,-3,3,0,3,t.rune,fl,L);}
};
MODHOOK.model.bs_icewyrm=(buf,m,fl,L)=>{
  const t=MT.icewyrm,sc=1.6/16,tr=m.trail||[];
  // body segments follow the path the head took
  for(let i=0;i<9;i++){const p=tr[Math.min(tr.length-1,(i+1)*4)]||{x:m.pos[0],y:m.pos[1],z:m.pos[2],yaw:m.yaw};const w=7-i*0.5,h=7-i*0.45;
    const S=mChain(mT(p.x,p.y,p.z),mRY(-p.yaw),mS(sc),mT(0,Math.sin(m.t*3-i*0.7)*0.8,0));MB(buf,S,-w/2,0.5,-3,w/2,h+0.5,3,[t.ice,t.ice,t.ice,t.belly,t.ice,t.ice],fl,L);
    if(i%2===0)MB(buf,S,-0.8,h+0.5,-1.5,0.8,h+3.5,1,t.horn,fl,L);}
  const R=mobRoot(m,1.6),open=m.breathT>0?0.5:(m.volT>0?0.35:0.08);
  const H=mChain(R,mT(0,4,-1),mRY(-clamp(m.headYaw||0,-0.7,0.7)),mRX(m.headPitch||0));
  MB(buf,H,-4.5,0,-10,4.5,7,1,F6(t.ice,t.face),fl,L);MB(buf,mChain(H,mT(0,1,0),mRX(open)),-4,-2.5,-10,4,0,0,t.belly,fl,L);
  for(const s of[-1,1]){MB(buf,mChain(H,mT(s*3,7,-1),mRX(0.6),mRZ(s*0.3)),-0.8,0,-0.8,0.8,6,0.8,t.horn,fl,L);MB(buf,mChain(H,mT(s*4.5,2,-6)),s>0?0:-1,0,-1,s>0?1:0,3,1,t.glow,1.8,[1,1]);}
};
// ---------------------------------------------------------------- attacks
const BOSS={key:null,defeated:new Set(),proj:[],bar:false,warn:[]};
function bossKey(){return curWorldId?'arom-boss-'+curWorldId:null;}
function bossLoad(){BOSS.key=bossKey();BOSS.defeated=new Set();if(!BOSS.key)return;try{const s=store(),j=s&&s.getItem(BOSS.key);if(j)BOSS.defeated=new Set(JSON.parse(j));}catch(e){}}
function bossSave(){if(!BOSS.key)return;try{const s=store();if(s)s.setItem(BOSS.key,JSON.stringify([...BOSS.defeated]));}catch(e){}}
function bossHurtPlayer(m,dmg,push,cause){if(player.dead||mode!=='survival')return;hurt(Math.max(1,Math.round(dmg*diffMul())),'mob:'+m.type,m.pos);
  if(push){const dx=player.pos[0]-m.pos[0],dz=player.pos[2]-m.pos[2],l=Math.hypot(dx,dz)||1;player.vel[0]+=dx/l*push;player.vel[2]+=dz/l*push;player.vel[1]=Math.max(player.vel[1],push*0.5);}}
function ringFx(x,y,z,r,tile,n){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;fxBits([x+Math.cos(a)*r,y+0.2,z+Math.sin(a)*r],tile,1,0.6,0.08);}}
function bossThrow(m,from,to,o){const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2],d=Math.hypot(dx,dy,dz)||1,t=d/o.speed,lift=(o.g||0)*t*0.5;
  BOSS.proj.push(Object.assign({pos:from.slice(),vel:[dx/d*o.speed,dy/d*o.speed+lift,dz/d*o.speed],age:0,owner:m},o));}
function bossProjTick(dt){
  for(let i=BOSS.proj.length-1;i>=0;i--){const q=BOSS.proj[i];q.age+=dt;q.vel[1]-=(q.g||0)*dt;let done=false;
    const steps=Math.max(1,Math.ceil(Math.hypot(q.vel[0],q.vel[1],q.vel[2])*dt/0.3)),h=dt/steps;if(Math.random()<0.8)fxBits(q.pos,q.tile,1,0.2,q.size||0.07);
    for(let k=0;k<steps&&!done;k++){const np=[q.pos[0]+q.vel[0]*h,q.pos[1]+q.vel[1]*h,q.pos[2]+q.vel[2]*h],p=player.pos,r=q.r||0.5;
      if(!player.dead&&np[0]>p[0]-r&&np[0]<p[0]+r&&np[2]>p[2]-r&&np[2]<p[2]+r&&np[1]>p[1]-0.2&&np[1]<p[1]+1.9){bossHurtPlayer(q.owner,q.dmg,q.push||0);if(q.slow)addEffect(player,'slowness',1,4);done=true;break;}
      if(SOLID[world.getBlock(Math.floor(np[0]),Math.floor(np[1]),Math.floor(np[2]))]){done=true;if(q.boom){ringFx(np[0],np[1],np[2],1.5,q.tile,12);if(Math.hypot(p[0]-np[0],p[1]-np[1],p[2]-np[2])<2.5)bossHurtPlayer(q.owner,q.dmg*0.6,3);}break;}q.pos=np;}
    if(done){for(let k=0;k<6;k++)fxBits(q.pos,q.tile,1,1.4,0.07);}
    if(done||q.age>5)BOSS.proj.splice(i,1);}
}
function bossAI(m,dt){
  const p=player.pos,dx=p[0]-m.pos[0],dz=p[2]-m.pos[2],dist=Math.hypot(dx,dz),dy=p[1]-m.pos[1],seen=dist<26&&Math.abs(dy)<14&&!player.dead&&mode==='survival';
  const ph2=m.hp<m.maxHp*0.5;if(ph2&&!m.ph2){m.ph2=true;message(`${m.def.name}が本気になった！`,2000);mobSound(m,'hurt');
    const add=m.type==='stormknight'?'skeleton':m.type==='colossus'?'husk':'stray';for(let i=0;i<3;i++){const a=i*2.1,s=addMob(add,m.pos[0]+Math.cos(a)*3,m.pos[1]+0.5,m.pos[2]+Math.sin(a)*3,{});if(s){s.persist=true;puff(s.pos[0],s.pos[1],s.pos[2],8);}}}
  const sp=ph2?1.4:1;for(const k of['cdA','cdB','cdC'])m[k]=(m[k]===undefined?2+Math.random()*2:m[k])-dt*sp;
  for(const k of['dashT','prepT','boltT','slamT','throwT','volT','breathT'])if(m[k]>0)m[k]-=dt;
  if(!seen)return;
  if(m.type==='stormknight'){
    if(m.prepT>0&&m.prepT<=dt*1.5){m.dashT=0.55;const l=dist||1;m.dashV=[dx/l*16,dz/l*16];sfx.whoosh?sfx.whoosh():0;}
    if(m.dashT>0){m.vel[0]=m.dashV[0];m.vel[2]=m.dashV[1];if(Math.random()<0.8)fxBits([m.pos[0],m.pos[1]+1,m.pos[2]],T.SNOWBALL,1,0.5,0.08);
      if(dist<1.9&&!m.dashHit){m.dashHit=true;bossHurtPlayer(m,10,7);}}
    else m.dashHit=false;
    if(m.cdA<=0&&dist>4&&dist<16&&!(m.prepT>0)){m.prepT=0.45;m.cdA=6;}
    if(m.cdB<=0&&dist<22){m.cdB=8;const at=[p[0],p[1],p[2]];m.boltT=1.1;BOSS.warn.push({x:at[0],y:at[1],z:at[2],t:1.1,r:2.6,k:'bolt',m});}
  }else if(m.type==='colossus'){
    if(m.slamT>0&&m.slamT<=dt*1.5){ringFx(m.pos[0],m.pos[1],m.pos[2],2,T.SAND,16);ringFx(m.pos[0],m.pos[1],m.pos[2],4,T.SAND,24);ringFx(m.pos[0],m.pos[1],m.pos[2],6,T.SAND,30);shake=Math.max(shake,0.6);sfx.boom&&sfx.boom(m.pos);
      if(dist<6.5&&player.onGround&&Math.abs(dy)<2)bossHurtPlayer(m,9,9);}
    if(m.cdA<=0&&dist<5.5){m.slamT=0.9;m.cdA=5;}
    else if(m.cdB<=0&&dist>6&&dist<22){m.cdB=4.5;m.throwT=0.6;setTimeout(()=>{if(m.deathT>0)return;bossThrow(m,[m.pos[0],m.pos[1]+3.6,m.pos[2]],[player.pos[0],player.pos[1]+1,player.pos[2]],{speed:16,g:14,dmg:7,tile:T.SANDSTONE||T.SAND,size:0.12,r:0.8,boom:1,push:4});},400);}
  }else if(m.type==='icewyrm'){
    const fx=Math.sin(m.yaw),fz=-Math.cos(m.yaw),front=(dx*fx+dz*fz)/(dist||1);
    if(m.cdA<=0&&dist<18){m.cdA=4;m.volT=0.5;const e=[m.pos[0]+fx*1.2,m.pos[1]+1.2,m.pos[2]+fz*1.2];for(let i=-2;i<=2;i++){const a=Math.atan2(dx,-dz)+i*0.16;
        bossThrow(m,e,[e[0]+Math.sin(a)*dist,p[1]+1,e[2]-Math.cos(a)*dist],{speed:17,g:0,dmg:5,tile:T.ICE||T.SNOWBALL,slow:1,size:0.08});}}
    if(m.cdB<=0&&dist<8){m.cdB=7;m.breathT=2;}
    if(m.breathT>0){for(let i=0;i<4;i++){const a=m.yaw+(Math.random()-0.5)*0.7,d=1+Math.random()*7;fxBits([m.pos[0]+Math.sin(a)*d,m.pos[1]+1+(Math.random()-0.5),m.pos[2]-Math.cos(a)*d],T.SNOWBALL,1,0.4,0.09);}
      m.brT=(m.brT||0)-dt;if(m.brT<=0&&front>0.8&&dist<9){m.brT=0.4;bossHurtPlayer(m,2,0);addEffect(player,'slowness',2,3);}}
    // remember the path for the body to follow
    m.trail=m.trail||[];const l=m.trail[0];if(!l||Math.hypot(l.x-m.pos[0],l.z-m.pos[2])>0.18){m.trail.unshift({x:m.pos[0],y:m.pos[1],z:m.pos[2],yaw:m.yaw});if(m.trail.length>40)m.trail.length=40;}
  }
}
function bossWarnTick(dt){
  for(let i=BOSS.warn.length-1;i>=0;i--){const w=BOSS.warn[i];w.t-=dt;if(Math.random()<0.7)ringFx(w.x,w.y,w.z,w.r*(0.4+0.6*Math.random()),T.GLOWSTONE_DUST||T.SNOWBALL,4);
    if(w.t<=0){BOSS.warn.splice(i,1);
      if(w.k==='bolt'){for(let y=0;y<14;y++)fxBits([w.x+(Math.random()-0.5)*0.6,w.y+y,w.z+(Math.random()-0.5)*0.6],T.GLOWSTONE_DUST||T.SNOWBALL,1,0.3,0.12);
        if(typeof weather!=='undefined')weather.flash=Math.max(weather.flash||0,0.8);sfx.thunder&&sfx.thunder(4);
        if(Math.hypot(player.pos[0]-w.x,player.pos[2]-w.z)<w.r&&Math.abs(player.pos[1]-w.y)<3)bossHurtPlayer(w.m,8,3);}}}
}
// the special weapons
if(typeof attack==='function'){const _atk=attack;attack=function(m){const id=heldId(),r=_atk.apply(this,arguments);
  try{if(m&&m.pos){
    if(id===I.STORM_SWORD&&Math.random()<0.3){for(let y=0;y<10;y++)fxBits([m.pos[0],m.pos[1]+y*0.6,m.pos[2]],T.GLOWSTONE_DUST||T.SNOWBALL,1,0.3,0.1);if(typeof weather!=='undefined')weather.flash=Math.max(weather.flash||0,0.4);
      sfx.thunder&&sfx.thunder(8);if(m.deathT<=0)mobHurt(m,5,null,'player');}
    else if(id===I.COLOSSUS_HAMMER){ringFx(m.pos[0],m.pos[1],m.pos[2],1.8,T.SAND,12);for(const o of mobs)if(o!==m&&o.deathT<=0&&!o.tame&&o.def.kind!=='passive'&&Math.hypot(o.pos[0]-m.pos[0],o.pos[2]-m.pos[2])<3)mobHurt(o,4,[o.pos[0]-m.pos[0],0,o.pos[2]-m.pos[2]],'player');}
    else if(id===I.FROST_BLADE&&m.deathT<=0){addEffect(m,'slowness',2,5);for(let i=0;i<8;i++)fxBits([m.pos[0],m.pos[1]+m.hh*0.6,m.pos[2]],T.SNOWBALL,1,1.2,0.07);}
  }}catch(e){}return r;};}
// ---------------------------------------------------------------- waking the bosses, and the boss bar
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||state==='loading')return;
  if(bossKey()!==BOSS.key)bossLoad();
  const on=xmodOn('bosses');
  if(curDim===0&&(state==='play'||state==='paused'||state==='overlay')){bossProjTick(dt);bossWarnTick(dt);}
  let near=null,nd=60;
  for(const m of mobs){if(!m.def.boss||m.type==='dragon')continue;
    if(m.deathT>0){if(!m._bossDone){m._bossDone=true;if(m.dkey){BOSS.defeated.add(m.dkey);bossSave();}message(`${m.def.name}をたおした！`,3500);sfx.levelUp&&sfx.levelUp();for(let i=0;i<40;i++)fxBits([m.pos[0],m.pos[1]+m.hh*0.5,m.pos[2]],T.GLOWSTONE_DUST||T.SMOKE,1,3,0.1);}continue;}
    if(state==='play')bossAI(m,dt);const d=Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2]);if(d<nd){nd=d;near=m;}}
  if(near){bossBar(near);BOSS.bar=true;}else if(BOSS.bar){BOSS.bar=false;bossBar(null);}
  if(!on||curDim!==0||difficulty===0||mode!=='survival'||typeof DUN==='undefined')return;
  BOSS.chkT=(BOSS.chkT||0)-dt;if(BOSS.chkT>0)return;BOSS.chkT=0.5;
  for(const d of DUN.list.values()){if(!d.boss||BOSS.defeated.has(d.key))continue;const b=d.boss,dx=player.pos[0]-b[0],dz=player.pos[2]-b[2],dy=player.pos[1]-b[1];
    const inside=d.type==='tower'?Math.hypot(dx,dz)<7&&dy>-2&&dy<6:d.type==='temple'?Math.hypot(dx,dz)<11&&dy>-1&&dy<10:Math.hypot(dx,dz)<7&&dy>-1&&dy<15;
    if(!inside)continue;if(mobs.some(m=>m.dkey===d.key&&m.deathT<=0))continue;
    const k=BOSS_OF[d.type],m=addMob(k,b[0],b[1]+0.1,b[2],{});if(!m)continue;m.persist=true;m.dkey=d.key;m.maxHp=m.def.hp;m.hp=m.maxHp;
    mobSound(m,'idle');message(`${m.def.name}があらわれた！`,3000);puff(b[0],b[1]+1,b[2],30);shake=Math.max(shake,0.5);
  }
});

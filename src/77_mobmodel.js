// ================================================================ creature models (box models, all original designs)
const F6=(s,f)=>[s,s,s,s,s,f];
const A6=t=>[t,t,t,t,t,t];
function MB(buf,M,x0,y0,z0,x1,y1,z1,t,fl,L){pushBox(buf,M,x0,y0,z0,x1,y1,z1,Array.isArray(t)?t:A6(t),fl,L[0],L[1]);}
function mobRoot(m,s,noRoll){
  let R=mT(m.pos[0],m.pos[1],m.pos[2]);
  // hit: the body snaps back away from the blow for a moment (a tilt about the feet, towards where it is pushed)
  if(m.flinch>0&&!(m.deathT>0)){const a=Math.sin(Math.min(1,(1-m.flinch/0.4)*1.6)*Math.PI)*(m.def.knock?0.1:0.3);R=mChain(R,mRX(a*(m.hitDz||0)),mRZ(-a*(m.hitDx||0)));}
  R=mMul(R,mRY(-m.yaw));
  if(m.deathT>0&&!noRoll)R=mMul(R,mRZ(Math.min(1.5,m.deathT*3)));
  if(m.bPitch||m.bRoll)R=mChain(R,mRX(m.bPitch||0),mRZ(m.bRoll||0));
  return mMul(R,mS(s/16*(m.baby?0.55:1)));
}
const headM=(R,m,x,y,z,pitch)=>mChain(R,mT(x,y,z),mRY(-clamp(m.headYaw||0,-0.9,0.9)),mRX((m.headPitch||0)+(pitch||0)));
function legSwing(m,k){return Math.sin(m.walk)*(k||0.75)*m.walkAmp;}
// ---------------------------------------------------------------- four-legged
function drawQuad(buf,m,fl,L){
  const d=m.def,q=d.q,t=MT[m.type]||{},R=mobRoot(m,d.sc||1);
  const sheared=m.type==='sheep'&&m.sheared,body=sheared?t.skin:(m.wool?blockTiles(m.wool):(t.body||t.wool)),leg=t.leg||body;
  const bw=q.bw/2,bl=q.bl/2,ll=q.ll,lw=q.lw/2,la=legSwing(m,0.8);
  // body
  if(m.type==='sheep'){const g=sheared?0:1;MB(buf,R,-bw+1-g,ll-g,-bl+1-g,bw-1+g,ll+q.bh-1+g,bl-1+g,body,fl,L);}
  else if(m.type==='wolf'){MB(buf,R,-bw,ll,-1,bw,ll+q.bh,bl,body,fl,L);MB(buf,R,-bw-1,ll-0.5,-bl,bw+1,ll+q.bh+1.5,-1,body,fl,L);}
  else MB(buf,R,-bw,ll,-bl,bw,ll+q.bh,bl,body,fl,L);
  if(m.sit){/* sitting: legs folded under */}
  const ins=q.inset||0,woolLeg=m.type==='sheep'&&!sheared;
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){const lx=sx*(bw-lw-ins),lz=sz*(bl-lw-(q.li||0)-ins),a=m.sit?(sz<0?-0.2:-1.4):la*sg;
    const LM=mChain(R,mT(lx,ll,lz),mRX(a));MB(buf,LM,-lw,-ll,-lw,lw,0,lw,leg,fl,L);
    if(woolLeg)MB(buf,LM,-lw-0.45,-5,-lw-0.45,lw+0.45,-0.5,lw+0.45,body,fl,L);}
  // tail
  const tailUp=m.tame?-0.7:m.anger>0?-0.15:m.type==='cat'?-0.9:0.55;
  if(m.type==='wolf'||m.type==='fox'||m.type==='cat'){const tt=t.tail||body,tw=m.type==='fox'?2:m.type==='cat'?0.5:1,tl=m.type==='fox'?9:8;
    MB(buf,mChain(R,mT(0,ll+q.bh-(m.type==='fox'?3:1),bl),mRX(tailUp+Math.sin(m.t*(m.tame?10:3))*0.15),mRY(Math.sin(m.t*(m.tame?12:2))*0.25)),-tw,-tw,0,tw,tw,tl,tt,fl,L);}
  if(m.type==='horse'){const n=mChain(R,mT(0,ll+q.bh-2,-bl+2),mRX(-0.55+Math.sin(m.walk*0.5)*0.05*m.walkAmp));
    MB(buf,n,-2,0,-3,2,13,3,body,fl,L);MB(buf,n,-0.8,2,3,0.8,15,4.6,t.mane,fl,L);
    const h=mChain(n,mT(0,13,0),mRX(-0.25+(m.headPitch||0)*0.6),mRY(-clamp(m.headYaw||0,-0.6,0.6)));MB(buf,h,-3,-3,-11,3,3,1,F6(t.head||body,t.face),fl,L);
    MB(buf,h,-2.5,3,-0.5,-1,5.5,0.8,t.mane,fl,L);MB(buf,h,1,3,-0.5,2.5,5.5,0.8,t.mane,fl,L);
    MB(buf,mChain(R,mT(0,ll+q.bh-1,bl),mRX(-0.5+Math.sin(m.t*2)*0.12)),-1.5,-12,-1.5,1.5,0,1.5,t.mane,fl,L);}
  if(m.type==='llama'){const n=mChain(R,mT(0,ll+q.bh-2,-bl+3));MB(buf,n,-4,0,-6,4,16,0,body,fl,L);
    const h=headM(n,m,0,16,-1);MB(buf,h,-4,0,-6,4,6,1,F6(t.head||body,body),fl,L);MB(buf,h,-2.5,0,-10,2.5,4,-6,F6(t.head||body,t.face),fl,L);
    MB(buf,h,-3.5,6,-1,-1.5,9,1,body,fl,L);MB(buf,h,1.5,6,-1,3.5,9,1,body,fl,L);
    MB(buf,mChain(R,mT(0,ll+q.bh-2,bl),mRX(-0.3)),-2,-4,0,2,2,3,body,fl,L);}
  if(q.noHead)return;
  const H=headM(R,m,0,q.hy,q.hz,(q.hp||0)-(m.graze?Math.sin(Math.min(1,m.graze)*Math.PI)*1.1:0)),hw=q.hw/2,hh=q.hh/2;
  MB(buf,H,-hw,-hh,-q.hd,hw,hh,0,F6(t.head||body,t.face),fl,L);
  switch(m.type){
    case'cow':MB(buf,H,-3,-hh,-q.hd-1,3,-hh+3,-q.hd,t.muzzle,fl,L);MB(buf,H,-hw-1,hh-2,-3,-hw,hh+1,-2,t.horn,fl,L);MB(buf,H,hw,hh-2,-3,hw+1,hh+1,-2,t.horn,fl,L);break;
    case'sheep':if(!sheared)MB(buf,H,-hw-0.6,-hh+1,-q.hd+2,hw+0.6,hh+0.6,0.6,t.wool,fl,L);break;
    case'goat':MB(buf,H,-hw+0.5,hh,-3,-hw+1.7,hh+5,-1.8,t.horn,fl,L);MB(buf,H,hw-1.7,hh,-3,hw-0.5,hh+5,-1.8,t.horn,fl,L);MB(buf,H,-0.5,-hh-2.5,-q.hd+1,0.5,-hh,-q.hd+2,t.body,fl,L);break;
    case'wolf':MB(buf,H,-1.5,-hh,-q.hd-4,1.5,-hh+3,-q.hd,F6(t.head,t.face),fl,L);MB(buf,H,-3,hh,-2,-1,hh+2,-1,t.head,fl,L);MB(buf,H,1,hh,-2,3,hh+2,-1,t.head,fl,L);break;
    case'fox':MB(buf,H,-2,-hh,-q.hd-3,2,-hh+2,-q.hd,F6(t.head,t.face),fl,L);MB(buf,H,-4,hh,-2,-2,hh+2,-1,t.ear,fl,L);MB(buf,H,2,hh,-2,4,hh+2,-1,t.ear,fl,L);break;
    case'cat':MB(buf,H,-1.5,-hh,-q.hd-1,1.5,-hh+1.5,-q.hd,t.head,fl,L);MB(buf,H,-2.5,hh,-2.5,-1,hh+1,-1,t.head,fl,L);MB(buf,H,1,hh,-2.5,2.5,hh+1,-1,t.head,fl,L);break;
    case'polarbear':MB(buf,H,-2.5,-hh,-q.hd-3,2.5,-hh+3,-q.hd,t.muzzle,fl,L);MB(buf,H,-hw,hh,-2,-hw+2,hh+2,-1,t.head,fl,L);MB(buf,H,hw-2,hh,-2,hw,hh+2,-1,t.head,fl,L);break;
    case'panda':MB(buf,H,-hw,hh-1,-3,-hw+3,hh+2,-1.5,t.ear,fl,L);MB(buf,H,hw-3,hh-1,-3,hw,hh+2,-1.5,t.ear,fl,L);MB(buf,H,-2.5,-hh,-q.hd-2,2.5,-hh+3,-q.hd,t.head,fl,L);break;
    case'boar':{const tu=(MT.goat&&MT.goat.horn)||t.head;MB(buf,H,-hw-1,-hh,-q.hd+1,-hw+1,-hh+5,-q.hd+3,tu,fl,L);MB(buf,H,hw-1,-hh,-q.hd+1,hw+1,-hh+5,-q.hd+3,tu,fl,L);
      MB(buf,mChain(R,mT(0,ll+q.bh,-bl)),-1,0,0,1,4,14,t.mane,fl,L);break;}
  }
}
function drawPigMob(buf,m,fl,L){
  const R=mobRoot(m,1),s=PIG.side,body=A6(s);
  MB(buf,R,-5,6,-8,5,14,8,body,fl,L);
  const H=headM(R,m,0,12,-8);MB(buf,H,-4,-4,-6,4,4,0,F6(s,PIG.face),fl,L);
  const la=legSwing(m,0.8),l=PIG.leg,legT=[l,l,s,l,l,l];
  for(const[lx,lz,sg]of[[-3,-5,1],[3,-5,-1],[-3,5,-1],[3,5,1]])MB(buf,mChain(R,mT(lx,6,lz),mRX(la*sg)),-2,-6,-2,2,0,2,legT,fl,L);
  if(m.rider||m.saddled)MB(buf,R,-5.2,13.8,-4,5.2,14.4,3,blockTiles(B.WOOL_BR),fl,L);
}
// ---------------------------------------------------------------- two-legged people & monsters
function drawBiped(buf,m,fl,L){
  const d=m.def,bp=d.bp||{},st=d.skin!==undefined?SKIN_TILES[d.skin]:(MT[m.type]&&MT[m.type].skin)||SKIN_TILES[0];
  const sc=(bp.sc||1)*(m.baby?0.55:1),lw=(bp.lw||4)/2,legL=bp.legL||12,armL=bp.armL||12,bw=(bp.bw||8)/2,bd=(bp.bd||4)/2,bh=12;
  let R=mChain(mT(m.pos[0],m.pos[1],m.pos[2]),mRY(-m.yaw));if(m.deathT>0)R=mMul(R,mRZ(Math.min(1.5,m.deathT*3)));R=mMul(R,mS(HUMAN_S*sc));
  const amp=m.walkAmp,ph=m.walk,ls=Math.sin(ph)*0.65*amp,sw=m.swingT>0?1-m.swingT/0.4:0,hit=sw>0?Math.sin(sw*Math.PI):0;
  const leg=[st.legS,st.legS,st.armT,st.legU,st.legS,st.legS],arm=[st.armS,st.armS,st.armT,st.armU,st.armS,st.armS];
  const hipX=bw-lw;
  MB(buf,mChain(R,mT(-hipX,legL,0),mRX(ls)),-lw,-legL,-lw,lw,0,lw,leg,fl,L);
  MB(buf,mChain(R,mT(hipX,legL,0),mRX(-ls)),-lw,-legL,-lw,lw,0,lw,leg,fl,L);
  const bodyM=mChain(R,mT(0,legL,0));
  if(bp.thinBody)MB(buf,bodyM,-bw,0,-bd,bw,bh,bd,[st.bodyS,st.bodyS,st.bodyT,st.bodyT,st.bodyB,st.bodyF],fl,L);
  else MB(buf,bodyM,-bw,0,-bd,bw,bh,bd,[st.bodyS,st.bodyS,st.bodyT,st.bodyT,st.bodyB,st.bodyF],fl,L);
  const top=legL+bh;
  if(bp.fold&&!(m.anger>0)){
    // arms folded across the chest
    MB(buf,mChain(R,mT(0,top-3,-bd),mRX(-0.75)),-bw,-4,-4,bw,0,0,arm,fl,L);
  }else{
    const aim=m.aim?1:0,reach=bp.reach?1.45:0,golemUp=bp.golem?hit*2.2:0;
    const ar=Math.sin(ph)*0.5*amp*(1-aim)+reach+aim*1.5+hit*1.2+golemUp+(m.cast?2.6:0),al=-Math.sin(ph)*0.5*amp*(1-aim)+reach+aim*1.45+golemUp+(m.cast?2.6:0);
    const sx=bw+lw;
    const armR=mChain(R,mT(sx,top-2,0),mRY(-0.25*aim),mRX(ar),mRZ(0.05+Math.sin(m.t*1.7)*0.03));MB(buf,armR,-lw,-armL+2,-lw,lw,2,lw,arm,fl,L);
    MB(buf,mChain(R,mT(-sx,top-2,0),mRY(0.45*aim),mRX(al),mRZ(-0.05-Math.sin(m.t*1.7)*0.03)),-lw,-armL+2,-lw,lw,2,lw,arm,fl,L);
    const held=m.held||bp.held;if(held)pushThing(buf,mChain(armR,mT(0,-armL+3,-lw-1.5),mRX(-0.5),mS(1/(HUMAN_S*sc))),held,0.32*((!isBlockId(held)&&ITEMS[held]&&ITEMS[held].hs)||1),1,L[0],L[1]);
  }
  const H=mChain(R,mT(0,top,0),mRY(-clamp(m.headYaw||0,-1,1)),mRX(clamp(m.headPitch||0,-1,1)));
  const hh=8;
  MB(buf,H,-4,0,-4,4,hh,4,[st.headS,st.headS,st.headT,st.headU,st.headB,st.headF],fl,L);
  const mt=MT[m.type]||{};
  if(bp.straw){MB(buf,H,-6.5,7.2,-6.5,6.5,8.2,6.5,mt.straw,fl,L);MB(buf,H,-4.2,8.2,-4.2,4.2,11,4.2,mt.straw,fl,L);MB(buf,H,-4.3,8.2,-4.3,4.3,9,4.3,mt.band,fl,L);}
  if(bp.tusks){MB(buf,H,-2.6,1,-6,-1.8,4,-5.2,mt.tusk,fl,L);MB(buf,H,1.8,1,-6,2.6,4,-5.2,mt.tusk,fl,L);}
  if(bp.mane)MB(buf,H,-1,7.5,-3,1,10,4.5,mt.mane,fl,L);
  if(bp.helm){MB(buf,H,-4.5,5,-4.5,4.5,8.8,4.5,mt.helm,fl,L);for(const sd of[-1,1])MB(buf,mChain(H,mT(sd*4.5,7.5,0),mRZ(sd*-0.7)),-0.6,0,-0.6,0.6,4,0.6,mt.horn,fl,L);
    MB(buf,mChain(R,mT(0,legL+bh-2,0),mRZ(0.5)),-bw-0.3,-1,-bd-0.3,bw+0.3,1,bd+0.3,mt.sash,fl,L);}
  if(bp.golem){for(const sd of[-1,1])MB(buf,mChain(R,mT(sd*(bw+lw),top-1,0)),-lw-1,-2,-lw-1,lw+1,2,lw+1,[st.bodyT,st.bodyT,st.bodyT,st.bodyT,st.bodyT,st.bodyT],fl,L);}
  if(bp.snout){MB(buf,H,-2,0.5,-5.5,2,3.5,-4,st.headU,fl,L);}
  if(bp.ears){MB(buf,mChain(H,mT(4,6,0),mRZ(-0.5+Math.sin(m.t*3)*0.1)),0,-4,-1.5,1,0,1.5,st.headS,fl,L);MB(buf,mChain(H,mT(-4,6,0),mRZ(0.5-Math.sin(m.t*3)*0.1)),-1,-4,-1.5,0,0,1.5,st.headS,fl,L);}
  if(bp.hat){const c=st.bodyT;MB(buf,H,-5,7.5,-5,5,9,5,c,fl,L);MB(buf,mChain(H,mT(0,9,0),mRX(-0.12)),-3,0,-3,3,4,3,c,fl,L);MB(buf,mChain(H,mT(0,13,0.6),mRX(-0.3)),-1.8,0,-1.8,1.8,3,1.8,c,fl,L);MB(buf,mChain(H,mT(0,15.5,1.6),mRX(-0.6)),-0.8,0,-0.8,0.8,2.5,0.8,c,fl,L);}
}
// ---------------------------------------------------------------- the rest of the cast
function drawSpider(buf,m,fl,L){
  const t=MT[m.type],R=mobRoot(m,m.def.sc||1),b=t.body;
  MB(buf,R,-5,3,2,5,11,14,b,fl,L);MB(buf,R,-3,4,-3,3,10,3,b,fl,L);
  const H=headM(R,m,0,8,-3);MB(buf,H,-4,-4,-8,4,4,0,F6(b,t.face),fl,L);
  for(let i=0;i<4;i++)for(const sd of[-1,1]){
    const sp=[0.75,0.28,-0.28,-0.75][i],ph=Math.sin(m.walk*1.6+i*1.4+(sd>0?0:Math.PI))*0.35*m.walkAmp;
    const M=mChain(R,mT(sd*3,7,-1+i*1.2),mRY(sd*(sp+ph)),mRZ(sd*-0.6+(m.climbing?sd*0.3:0)));
    MB(buf,M,sd>0?0:-16,-1,-1,sd>0?16:0,1,1,t.leg||b,fl,L);}
}
function drawChicken(buf,m,fl,L){
  const t=MT.chicken,R=mobRoot(m,1),la=legSwing(m,0.9);
  MB(buf,mChain(R,mT(-1.5,5,1),mRX(la)),-0.5,-5,-0.5,0.5,0,0.5,t.leg,fl,L);MB(buf,mChain(R,mT(1.5,5,1),mRX(-la)),-0.5,-5,-0.5,0.5,0,0.5,t.leg,fl,L);
  MB(buf,R,-3,4,-3,3,10,5,t.body,fl,L);
  const flap=m.onGround?0:Math.abs(Math.sin(m.t*22))*1.1;
  MB(buf,mChain(R,mT(3,9,0),mRZ(flap)),0,-4,-3,1,0,3,t.body,fl,L);MB(buf,mChain(R,mT(-3,9,0),mRZ(-flap)),-1,-4,-3,0,0,3,t.body,fl,L);
  const H=headM(R,m,0,9,-3,Math.sin(m.walk*2)*0.15*m.walkAmp);
  MB(buf,H,-2,0,-3,2,6,0,F6(t.body,t.face),fl,L);MB(buf,H,-2,2.5,-5,2,4.5,-3,t.beak,fl,L);MB(buf,H,-1,0.5,-4,1,2.5,-3,t.wattle,fl,L);
}
function drawFlyer(buf,m,fl,L){
  const t=MT[m.type],R=mobRoot(m,1,true);let M=R;
  if(m.deathT>0)M=mMul(R,mRZ(Math.min(1.5,m.deathT*3)));
  const flap=Math.sin(m.t*(m.type==='bee'?60:m.type==='bat'?24:18));
  if(m.type==='parrot'){const pit=m.onGround?0:0.7;const Bd=mChain(M,mT(0,4,0),mRX(pit));
    MB(buf,Bd,-1.5,0,-1.5,1.5,6,1.5,t.body,fl,L);
    const w=m.onGround?0:flap*0.9;MB(buf,mChain(Bd,mT(1.5,5.5,0),mRZ(w)),0,-5,-1.2,0.8,0,1.2,t.wing,fl,L);MB(buf,mChain(Bd,mT(-1.5,5.5,0),mRZ(-w)),-0.8,-5,-1.2,0,0,1.2,t.wing,fl,L);
    MB(buf,mChain(Bd,mT(0,0.5,1),mRX(0.6)),-1.5,-4,-0.3,1.5,0,0.5,t.wing,fl,L);
    const H=mChain(Bd,mT(0,6,0),mRX(-pit));MB(buf,H,-1.5,0,-2,1.5,3,1,F6(t.body,t.face),fl,L);MB(buf,H,-0.5,0.8,-3,0.5,2.2,-2,t.beak,fl,L);
    if(m.onGround){MB(buf,mChain(M,mT(-0.8,4,0)),-0.3,-4,-0.3,0.3,0,0.3,t.beak,fl,L);MB(buf,mChain(M,mT(0.8,4,0)),-0.3,-4,-0.3,0.3,0,0.3,t.beak,fl,L);}
    return;}
  if(m.type==='bat'){const H=mChain(M,mT(0,8,0));
    MB(buf,H,-1.5,-4,-1.5,1.5,2,1.5,t.body,fl,L);MB(buf,H,-3,2,-3,3,7,2,F6(t.body,t.face),fl,L);MB(buf,H,-2.5,7,-1,-1,10,0,t.body,fl,L);MB(buf,H,1,7,-1,2.5,10,0,t.body,fl,L);
    for(const sd of[-1,1]){const a=sd*(0.2+flap*0.9),W=mChain(H,mT(sd*1.5,1.5,0),mRY(-sd*0.2),mRZ(a));
      MB(buf,W,sd>0?0:-8,-4,-0.25,sd>0?8:0,1,0.25,t.wing,fl,L);MB(buf,mChain(W,mT(sd*8,0,0),mRZ(a*0.5)),sd>0?0:-6,-3,-0.25,sd>0?6:0,1,0.25,t.wing,fl,L);}
    return;}
  // bee
  const Bd=mChain(M,mT(0,2+Math.sin(m.t*4)*0.5,0));
  MB(buf,Bd,-3.5,0,-5,3.5,7,5,F6(t.body,t.face),fl,L);
  MB(buf,Bd,-0.5,2.5,5,0.5,3.5,7,t.face,fl,L);
  MB(buf,mChain(Bd,mT(-1.5,7,-4),mRX(-0.5)),-0.3,0,-0.3,0.3,3,0.3,t.face,fl,L);MB(buf,mChain(Bd,mT(1.5,7,-4),mRX(-0.5)),-0.3,0,-0.3,0.3,3,0.3,t.face,fl,L);
  for(const sd of[-1,1])MB(buf,mChain(Bd,mT(sd*1,7,-1),mRZ(sd*(0.3+flap*0.6))),sd>0?0:-9,0,-3,sd>0?9:0,0.3,3,t.wing,fl,L);
}
function drawSlime(buf,m,fl,L){
  const t=MT[m.type],n=m.size||1,sq=clamp(m.squash||0,-0.4,0.5),wob=Math.sin(m.t*3)*0.03;
  let R=mChain(mT(m.pos[0],m.pos[1],m.pos[2]),mRY(-m.yaw));
  R=mMul(R,mS(n/16));R=mChain(R,[1-sq*0.5+wob,0,0,0,0,1+sq-wob,0,0,0,0,1-sq*0.5+wob,0]);
  if(m.deathT>0)R=mMul(R,mS(Math.max(0.05,1-m.deathT)));
  MB(buf,R,-4.5,0,-4.5,4.5,4.5,4.5,F6(t.skin,t.face),fl,L);MB(buf,R,-3.8,4.5,-3.8,3.8,6.5,3.8,t.skin,fl,L);MB(buf,R,-2.6,6.5,-2.6,2.6,7.8,2.6,t.skin,fl,L);
}
function drawFish(buf,m,fl,L){
  const d=m.def,f=d.fish,t=MT[m.type],wig=Math.sin(m.t*(m.inWater?12:28))*(m.inWater?0.25:0.6);
  let R=mChain(mT(m.pos[0],m.pos[1],m.pos[2]),mRY(-m.yaw+wig*0.3),mRX(clamp(-(m.vel[1]||0)*0.25,-0.8,0.8)));
  if(!m.inWater)R=mMul(R,mRZ(Math.PI/2));if(m.deathT>0)R=mMul(R,mRZ(Math.min(1.5,m.deathT*3)));
  R=mMul(R,mS(1/16*(m.baby?0.55:1)));
  const w=f.w/2,l=f.l/2;
  MB(buf,R,-w,0,-l,w,f.h,l,F6(t.body,t.face),fl,L);
  const tl=mChain(R,mT(0,f.h/2,l),mRY(wig*1.4));
  if(f.dolphin){MB(buf,tl,-1.5,-1.5,0,1.5,1.5,6,t.body,fl,L);MB(buf,mChain(tl,mT(0,0,6)),-5,-0.5,0,5,0.5,3,t.body,fl,L);
    MB(buf,R,-1.5,1,-l-4,1.5,3.5,-l,t.body,fl,L);MB(buf,mChain(R,mT(0,f.h,0),mRX(-0.5)),-0.5,0,-1,0.5,3.5,2,t.body,fl,L);
    MB(buf,mChain(R,mT(w,1,-2),mRZ(-0.7)),0,-0.5,-1,4,0.5,2,t.body,fl,L);MB(buf,mChain(R,mT(-w,1,-2),mRZ(0.7)),-4,-0.5,-1,0,0.5,2,t.body,fl,L);}
  else{MB(buf,tl,-0.25,-f.h/2,0,0.25,f.h/2,f.h*0.7,t.body,fl,L);if(f.fin)MB(buf,R,-0.25,f.h,-1,0.25,f.h+2,2,t.body,fl,L);
    else MB(buf,R,-0.25,f.h,-l*0.4,0.25,f.h+1,l*0.4,t.body,fl,L);}
}
function drawSquid(buf,m,fl,L){
  const t=MT.squid,R=mobRoot(m,1,true),p=Math.sin(m.t*3);
  const Bd=mChain(R,mT(0,9,0),mRX(clamp(m.tilt||0,-1.2,1.2)));
  MB(buf,Bd,-5,0,-5,5,12,5,F6(t.body,t.face),fl,L);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    MB(buf,mChain(Bd,mT(c*3.5,0,s*3.5),mRY(-a),mRZ(-(0.25+p*0.35))),-0.8,-10,-0.8,0.8,0,0.8,t.arm,fl,L);}
}
function drawRabbit(buf,m,fl,L){
  const t=MT.rabbit,R=mobRoot(m,1),hop=m.onGround?0:0.5;
  MB(buf,mChain(R,mT(0,2,0),mRX(-hop*0.5)),-3,0,-4,3,5,4,t.body,fl,L);
  MB(buf,mChain(R,mT(-3,2,3),mRX(hop)),-1.2,-2,-3,0,1,2,t.body,fl,L);MB(buf,mChain(R,mT(3,2,3),mRX(hop)),0,-2,-3,1.2,1,2,t.body,fl,L);
  MB(buf,R,-2.2,0,-4,-1,3,-3,t.body,fl,L);MB(buf,R,1,0,-4,2.2,3,-3,t.body,fl,L);
  const H=headM(R,m,0,6,-3.5);MB(buf,H,-2.5,-1,-5,2.5,3.5,0,F6(t.head||t.body,t.face),fl,L);
  MB(buf,mChain(H,mT(-1.2,3.5,-1.5),mRX(0.2-hop*0.3)),-0.6,0,-0.4,0.6,5,0.4,t.ear,fl,L);MB(buf,mChain(H,mT(1.2,3.5,-1.5),mRX(0.2-hop*0.3)),-0.6,0,-0.4,0.6,5,0.4,t.ear,fl,L);
  MB(buf,R,-1,2.5,4,1,4.5,5.5,t.ear,fl,L);
}
function drawFrog(buf,m,fl,L){
  const t=MT.frog,R=mobRoot(m,1),hop=m.onGround?0:1;
  MB(buf,R,-3.5,1.5,-4,3.5,5,4,F6(t.body,t.face),fl,L);
  MB(buf,R,-3.2,5,-3.5,-1.2,6.5,-1.5,t.face,fl,L);MB(buf,R,1.2,5,-3.5,3.2,6.5,-1.5,t.face,fl,L);
  for(const sd of[-1,1]){MB(buf,mChain(R,mT(sd*3.5,2,2.5),mRX(hop*0.9)),sd>0?0:-2,-2,-3,sd>0?2:0,0.5,2,t.leg,fl,L);MB(buf,mChain(R,mT(sd*2.5,2,-2.5)),sd>0?0:-1,-2,-0.5,sd>0?1:0,0,0.5,t.leg,fl,L);}
}
function drawTurtle(buf,m,fl,L){
  const t=MT.turtle,R=mobRoot(m,1),sw=Math.sin(m.walk*(m.inWater?1.2:2))*(m.inWater?0.6:0.4)*Math.max(m.walkAmp,m.inWater?0.6:0);
  MB(buf,R,-9,2,-10,9,8,10,t.shell,fl,L);MB(buf,R,-8,1,-9,8,2,9,t.skin,fl,L);
  const H=headM(R,m,0,3,-10);MB(buf,H,-3,0,-6,3,5,0,F6(t.skin,t.face),fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*8,2,sz*7),mRY(sw*sg)),sx>0?0:-6,-1.5,-2,sx>0?6:0,0,2,t.skin,fl,L);
}
function drawAxolotl(buf,m,fl,L){
  const t=MT.axolotl,R=mobRoot(m,1),wig=Math.sin(m.t*(m.inWater?6:10))*0.35;
  MB(buf,R,-3,0,-5,3,4,5,t.body,fl,L);
  const H=headM(R,m,0,0,-5);MB(buf,H,-4,0,-5,4,5,0,F6(t.body,t.face),fl,L);
  for(const sd of[-1,1])for(let i=0;i<3;i++)MB(buf,mChain(H,mT(sd*4,1.5+i*1.3,-2),mRY(sd*0.3)),sd>0?0:-2.5,-0.4,-0.4,sd>0?2.5:0,0.4,0.4,t.gill,fl,L);
  MB(buf,mChain(R,mT(0,1,5),mRY(wig)),-0.3,-1,0,0.3,4,10,t.body,fl,L);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])MB(buf,mChain(R,mT(sx*3,1,sz*3.5),mRX(legSwing(m,0.9)*sx*sz)),sx>0?0:-2,-1.5,-0.6,sx>0?2:0,0,0.6,t.body,fl,L);
}
function drawSnowman(buf,m,fl,L){
  const t=MT.snowman,R=mobRoot(m,1),sn=blockTiles(B.SNOW);
  MB(buf,R,-6,0,-6,6,12,6,sn,fl,L);MB(buf,mChain(R,mT(0,11,0),mRY(Math.sin(m.walk)*0.2*m.walkAmp)),-5,0,-5,5,10,5,sn,fl,L);
  const H=headM(R,m,0,21,0);MB(buf,H,-4,0,-4,4,8,4,F6(sn[0],t.face),fl,L);
  MB(buf,mChain(R,mT(5,17,0),mRZ(-0.9+Math.sin(m.t*2)*0.1)),0,-0.5,-0.5,10,0.5,0.5,t.arm,fl,L);MB(buf,mChain(R,mT(-5,17,0),mRZ(0.9-Math.sin(m.t*2)*0.1)),-10,-0.5,-0.5,0,0.5,0.5,t.arm,fl,L);
}
function drawBoom(buf,m,fl,L){
  const t=MT.boomshroom,sw=1+(m.fuse||0)*0.14+(m.fuse>0?Math.sin(m.t*30)*0.03:0);
  const R=mChain(mobRoot(m,1),mS(sw)),la=legSwing(m,0.6);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*2.5,4,sz*2.2),mRX(la*sg)),-1.5,-4,-1.5,1.5,0,1.5,t.foot,fl,L);
  MB(buf,R,-4,4,-3,4,16,3,F6(t.stalk,t.face),fl,L);
  const C=mChain(R,mT(0,16,0),mRX(Math.sin(m.walk)*0.05*m.walkAmp),mRY(-clamp(m.headYaw||0,-0.6,0.6)*0.5));
  MB(buf,C,-7,0,-7,7,5,7,[t.cap,t.cap,t.cap,t.stalk,t.cap,t.cap],fl,L);MB(buf,C,-5,5,-5,5,7,5,t.cap,fl,L);
}
function drawFireSpirit(buf,m,fl,L){
  const t=MT.firespirit,R=mobRoot(m,1,true),bob=Math.sin(m.t*2.4)*1.2,G=[L[0],1],fk=k=>Math.sin(m.t*9+k)*0.6;
  const C=mChain(R,mT(0,9+bob,0),mRY(-clamp(m.headYaw||0,-1,1)));
  MB(buf,C,-4,0,-4,4,8,4,F6(t.flame,t.face),fl,G);
  MB(buf,mChain(C,mT(fk(1)*0.5,8,0)),-3,0,-3,3,4,3,t.flame,fl,G);MB(buf,mChain(C,mT(fk(2),12,fk(3)*0.5)),-2,0,-2,2,3,2,t.flame,fl,G);MB(buf,mChain(C,mT(fk(4)*1.4,15,fk(5))),-1,0,-1,1,3,1,t.flame,fl,G);
  MB(buf,mChain(C,mT(fk(6)*0.4,-4,0)),-2.5,0,-2.5,2.5,4,2.5,t.flame,fl,G);MB(buf,mChain(C,mT(fk(7),-7,0)),-1.2,0,-1.2,1.2,3,1.2,t.flame,fl,G);
  for(const sd of[-1,1])MB(buf,mChain(C,mT(sd*4,5,0),mRZ(sd*(0.6+Math.sin(m.t*4+sd)*0.25))),-0.8,-4,-0.8,0.8,0,0.8,t.flame,fl,G);
  for(let i=0;i<6;i++){const a=m.t*(1.2+i*0.17)+i*1.7,r=6+Math.sin(m.t+i)*1.5,y=4+((i*5+m.t*6)%14);MB(buf,mChain(R,mT(Math.cos(a)*r,y+bob,Math.sin(a)*r)),-0.5,-0.5,-0.5,0.5,0.5,0.5,t.ember,fl,G);}
}
function drawJelly(buf,m,fl,L){
  const t=MT.jelly,R=mobRoot(m,2.6,true),p=Math.sin(m.t*1.6),G=[L[0],0.75];
  const pulse=1+p*0.05+(m.charge>0?m.charge*0.12:0);
  const Bd=mChain(R,mT(0,10,0),[pulse,0,0,0,0,1-p*0.04,0,0,0,0,pulse,0]);
  MB(buf,Bd,-9,0,-9,9,5,9,F6(t.bell,t.face),fl,G);MB(buf,Bd,-7.5,5,-7.5,7.5,8,7.5,t.bell,fl,G);MB(buf,Bd,-5.5,8,-5.5,5.5,10,5.5,t.bell,fl,G);MB(buf,Bd,-3,10,-3,3,11.2,3,t.bell,fl,G);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=Math.cos(a)*8,z=Math.sin(a)*8,len=7+((i*5)%4)*1.5;
    MB(buf,mChain(Bd,mT(x,0.2,z),mRX(Math.sin(m.t*2+i)*0.22),mRZ(Math.cos(m.t*1.7+i)*0.22)),-0.5,-len,-0.5,0.5,0,0.5,t.tentacle,fl,G);}
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+0.4;MB(buf,mChain(Bd,mT(Math.cos(a)*2,0,Math.sin(a)*2),mRY(-a),mRZ(Math.sin(m.t*1.3+i)*0.15)),-1.8,-10,-0.3,1.8,0,0.3,t.frill,fl,G);}
}
function drawCrystal(buf,m,fl,L){
  const t=MT.crystal,R=mChain(mT(m.pos[0],m.pos[1],m.pos[2]),mS(1/16)),ob=blockTiles(B.OBSIDIAN),G=[1,1];
  MB(buf,R,-6,0,-6,6,3,6,ob,fl,L);MB(buf,R,-4,3,-4,4,5,4,ob,fl,L);
  const C=mChain(R,mT(0,22+Math.sin(m.t*1.8)*2.5,0),mRY(m.t*0.9));
  MB(buf,mChain(C,mRY(Math.PI/4)),-2.6,-9,-2.6,2.6,9,2.6,t.core,fl,G);
  MB(buf,mChain(C,mRY(Math.PI/4)),-3.8,-4,-3.8,3.8,4,3.8,t.core,fl,G);
  MB(buf,C,-1.4,9,-1.4,1.4,12,1.4,t.core,fl,G);MB(buf,C,-1.4,-12,-1.4,1.4,-9,1.4,t.core,fl,G);
  for(let i=0;i<3;i++){const a=-m.t*1.6+i*Math.PI*2/3;MB(buf,mChain(C,mT(Math.cos(a)*8,Math.sin(m.t*2+i)*3,Math.sin(a)*8),mRY(a),mRZ(0.6)),-0.8,-2.2,-0.8,0.8,2.2,0.8,t.shard,fl,G);}
}
function drawShade(buf,m,fl,L){
  const t=MT.shadow,R=mobRoot(m,1,true),bob=2+Math.sin(m.t*1.8)*1,sway=Math.sin(m.t*1.3)*0.06,ang=m.anger>0?1:0;
  let Bd=mChain(R,mT(0,bob,0),mRX(sway*0.5+ang*-0.15));if(m.deathT>0)Bd=mMul(Bd,mS(Math.max(0.05,1-m.deathT)));
  MB(buf,Bd,-6,0,-5,6,12,5,t.robe,fl,L);MB(buf,Bd,-5,12,-3.5,5,24,3.5,t.robe,fl,L);
  for(let i=0;i<4;i++){const a=m.t*2+i*1.6;MB(buf,mChain(Bd,mT(Math.cos(a)*4,-1.5-((m.t*3+i)%3),Math.sin(a)*3)),-0.8,-0.8,-0.8,0.8,0.8,0.8,t.wisp,fl,[L[0],0.6]);}
  for(const sd of[-1,1])MB(buf,mChain(Bd,mT(sd*6.3,23,0),mRX(ang*1.3+Math.sin(m.t*1.5+sd)*0.12),mRZ(sd*0.08)),-1.6,-17,-1.6,1.6,0,1.6,t.sleeve,fl,L);
  const H=mChain(Bd,mT(0,24,0),mRY(-clamp(m.headYaw||0,-1,1)),mRX(clamp(m.headPitch||0,-0.8,0.8)));
  MB(buf,H,-4.5,0,-4.5,4.5,9,4.5,F6(t.hood,t.face),fl,[L[0],Math.max(L[1],0.15)]);MB(buf,H,-3,9,-2,3,11,3.5,t.hood,fl,L);
  // glowing eyes show through the hood from every side a little
  const ey=blockTiles(B.AMETHYST);for(const sd of[-1,1])MB(buf,H,sd*2.6-0.7,4.2,-4.65,sd*2.6+0.7,5.2,-4.55,ey,1.9,[1,1]);
}
function drawMob(buf,m,L){
  const red=(m.hurtT>0||m.deathT>0)&&m.def.model!=='boat'&&m.def.model!=='crystal';
  const fl=red?hitFlash(m.deathT>0?0.85:0.35+0.65*Math.min(1,m.hurtT/0.4)):m.hurtT>0||m.deathT>0||(m.fuse>0&&Math.floor(m.t*6)%2===0)?1.9:1;
  switch(m.def.model){
    case'pig':drawPigMob(buf,m,fl,L);break;case'quad':drawQuad(buf,m,fl,L);break;case'biped':drawBiped(buf,m,fl,L);break;
    case'spider':drawSpider(buf,m,fl,L);break;case'chicken':drawChicken(buf,m,fl,L);break;
    case'parrot':case'bat':case'bee':drawFlyer(buf,m,fl,L);break;case'slime':drawSlime(buf,m,fl,L);break;
    case'fish':drawFish(buf,m,fl,L);break;case'squid':drawSquid(buf,m,fl,L);break;case'rabbit':drawRabbit(buf,m,fl,L);break;
    case'frog':drawFrog(buf,m,fl,L);break;case'turtle':drawTurtle(buf,m,fl,L);break;case'axolotl':drawAxolotl(buf,m,fl,L);break;
    case'snowman':drawSnowman(buf,m,fl,L);break;case'boom':drawBoom(buf,m,fl,L);break;case'fire':drawFireSpirit(buf,m,fl,L);break;
    case'jelly':drawJelly(buf,m,fl,L);break;case'shade':drawShade(buf,m,fl,L);break;case'crystal':drawCrystal(buf,m,fl,L);break;case'dragon':if(typeof drawDragon==='function')drawDragon(buf,m,fl,L);break;
    case'boat':drawBoat(buf,m,fl,L);break;
    default:if(MODHOOK.model[m.def.model])MODHOOK.model[m.def.model](buf,m,fl,L);
  }
}

function drawBoat(buf,m,fl,L){
  const R=mobRoot(m,1),pl=Object.keys(FAMILY).map(Number).find(p=>FAMILY[p].door===B[(m.boatOf||'OAK')+'_DOOR'])||B.PLANKS,t=blockTiles(pl);
  MB(buf,R,-7,0,-13,7,3,13,t,fl,L);MB(buf,R,-8,3,-13,-6,8,13,t,fl,L);MB(buf,R,6,3,-13,8,8,13,t,fl,L);MB(buf,R,-6,3,-14,6,8,-12,t,fl,L);MB(buf,R,-6,3,12,6,8,14,t,fl,L);
  if(m.bilge>0.01){const wt=blockTiles(B.WATER),lv=3+Math.min(1,m.bilge)*4.6;MB(buf,R,-5.9,3,-11.9,5.9,lv,11.9,wt,fl,L);}
  // oars: sweep fore and aft, blades dip in on the pull and lift out on the return
  const ph=m.rowP||0,k=m.rowK||0,sweep=Math.sin(ph)*0.6*k,dip=0.28+(Math.cos(ph)<0?0.3:0)*k,ot=blockTiles(B.LOG),bt=t;
  for(const s of[-1,1]){const M=mChain(R,mT(s*8,7.5,-1),mRY(s*sweep),mRZ(-s*dip));
    MB(buf,M,s>0?-3:-20,-0.5,-0.5,s>0?20:3,0.5,0.5,ot,fl,L);MB(buf,M,s>0?14:-21,-0.3,-2.4,s>0?21:-14,0.3,2.4,bt,fl,L);}
}

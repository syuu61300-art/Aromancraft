// ---------------------------------------------------------------- box models (players, mobs, items) built on the CPU each frame
const mT=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z];
const mS=s=>[s,0,0,0,0,s,0,0,0,0,s,0];
const mRY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,0,1,0,0,-s,0,c,0];};
const mRX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,-s,0,0,s,c,0];};
const mRZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,0,s,c,0,0,0,0,1,0];};
function mMul(a,b){
  const o=new Array(12);
  for(let r=0;r<3;r++){const a0=a[r*4],a1=a[r*4+1],a2=a[r*4+2];
    o[r*4]=a0*b[0]+a1*b[4]+a2*b[8];o[r*4+1]=a0*b[1]+a1*b[5]+a2*b[9];o[r*4+2]=a0*b[2]+a1*b[6]+a2*b[10];o[r*4+3]=a0*b[3]+a1*b[7]+a2*b[11]+a[r*4+3];}
  return o;
}
const mChain=(...ms)=>ms.reduce((a,b)=>mMul(a,b));
// box with per-face tiles [+X,-X,+Y,-Y,+Z,-Z]
function pushBox(buf,M,x0,y0,z0,x1,y1,z1,tiles,shMul,sk,bl){
  buf.ensure(24);
  const X=[x0,x1],Y=[y0,y1],Z=[z0,z1];
  for(let f=0;f<6;f++){
    const fd=FACES[f],base=buf.nv,tile=tiles[f];
    for(let v=0;v<4;v++){const p=fd.v[v],x=X[p[0]],y=Y[p[1]],z=Z[p[2]];
      buf.vert(M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11],tile,QUV[v][0],QUV[v][1],shMul,sk,bl);}
    buf.quad(base,false);
  }
}
function pushBoxV(buf,M,x0,y0,z0,x1,y1,z1,tiles,shMul,sk,bl,vA,vB){
  buf.ensure(24);const X=[x0,x1],Y=[y0,y1],Z=[z0,z1];
  for(let f=0;f<6;f++){const fd=FACES[f],base=buf.nv,tile=tiles[f],side=f!==2&&f!==3;
    for(let v=0;v<4;v++){const p=fd.v[v],x=X[p[0]],y=Y[p[1]],z=Z[p[2]],vv=side?vA+(vB-vA)*QUV[v][1]:QUV[v][1];
      buf.vert(M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11],tile,QUV[v][0],vv,shMul,sk,bl);}
    buf.quad(base,false);}}
function blockTiles(id){return[FT[id*6],FT[id*6+1],FT[id*6+2],FT[id*6+3],FT[id*6+4],FT[id*6+5]];}
// a held / dropped thing: small cube for blocks, a thin card for items and plants
// extruded pixel sprite: front/back faces plus a 1-pixel side wall wherever an opaque pixel meets a transparent one
const SPRITE_CACHE=new Map();
// 32x32 sprites (2x2 tiles): the face is split per tile, edges are built per pixel at 1/32
function bigSpriteGeom(tile){
  const tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16,h=1/32,N=32;
  const op=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&ATLAS[((ty+y)*AT+tx+x)*4+3]>=128;
  const sub=(x,y)=>tile+(x>=16?1:0)+(y>=16?TPR:0);
  const g=[];
  for(let sy=0;sy<2;sy++)for(let sx=0;sx<2;sx++){const t=tile+sx+sy*TPR,X0=sx/2,X1=(sx+1)/2,Y0=1-(sy+1)/2,Y1=1-sy/2;
    g.push({t,p:[[X0,Y0,h],[X1,Y0,h],[X1,Y1,h],[X0,Y1,h]],uv:[[0,1],[1,1],[1,0],[0,0]],sh:1});
    g.push({t,p:[[X1,Y0,-h],[X0,Y0,-h],[X0,Y1,-h],[X1,Y1,-h]],uv:[[1,1],[0,1],[0,0],[1,0]],sh:0.92});}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    if(!op(x,y))continue;
    const t=sub(x,y),u=((x&15)+0.5)/16,v=((y&15)+0.5)/16,uv=[[u,v],[u,v],[u,v],[u,v]],X0=x/N,X1=(x+1)/N,Y0=1-(y+1)/N,Y1=1-y/N;
    if(!op(x-1,y))g.push({t,p:[[X0,Y0,-h],[X0,Y0,h],[X0,Y1,h],[X0,Y1,-h]],uv,sh:0.78});
    if(!op(x+1,y))g.push({t,p:[[X1,Y0,h],[X1,Y0,-h],[X1,Y1,-h],[X1,Y1,h]],uv,sh:0.78});
    if(!op(x,y-1))g.push({t,p:[[X0,Y1,h],[X1,Y1,h],[X1,Y1,-h],[X0,Y1,-h]],uv,sh:0.95});
    if(!op(x,y+1))g.push({t,p:[[X0,Y0,-h],[X1,Y0,-h],[X1,Y0,h],[X0,Y0,h]],uv,sh:0.62});
  }
  return g;
}
function spriteGeom(tile){
  let g=SPRITE_CACHE.get(tile);if(g)return g;
  if(BIG.has(tile)){g=bigSpriteGeom(tile);SPRITE_CACHE.set(tile,g);return g;}
  const tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16,h=1/32;
  const op=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&ATLAS[((ty+y)*AT+tx+x)*4+3]>=128;
  g=[{p:[[0,0,h],[1,0,h],[1,1,h],[0,1,h]],uv:[[0,1],[1,1],[1,0],[0,0]],sh:1},{p:[[1,0,-h],[0,0,-h],[0,1,-h],[1,1,-h]],uv:[[1,1],[0,1],[0,0],[1,0]],sh:0.92}];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    if(!op(x,y))continue;
    const u=(x+0.5)/16,v=(y+0.5)/16,uv=[[u,v],[u,v],[u,v],[u,v]],X0=x/16,X1=(x+1)/16,Y0=1-(y+1)/16,Y1=1-y/16;
    if(!op(x-1,y))g.push({p:[[X0,Y0,-h],[X0,Y0,h],[X0,Y1,h],[X0,Y1,-h]],uv,sh:0.78});
    if(!op(x+1,y))g.push({p:[[X1,Y0,h],[X1,Y0,-h],[X1,Y1,-h],[X1,Y1,h]],uv,sh:0.78});
    if(!op(x,y-1))g.push({p:[[X0,Y1,h],[X1,Y1,h],[X1,Y1,-h],[X0,Y1,-h]],uv,sh:0.95});
    if(!op(x,y+1))g.push({p:[[X0,Y0,-h],[X1,Y0,-h],[X1,Y0,h],[X0,Y0,h]],uv,sh:0.62});
  }
  SPRITE_CACHE.set(tile,g);return g;
}
function pushSprite(buf,M,tile,size,sh,sk,bl){
  const g=spriteGeom(tile);buf.ensure(g.length*4);
  for(const q of g){const base=buf.nv;
    for(let k=0;k<4;k++){const p=q.p[k],x=(p[0]-0.5)*size,y=(p[1]-0.5)*size,z=p[2]*size;
      buf.vert(M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11],q.t===undefined?tile:q.t,q.uv[k][0],q.uv[k][1],sh,sk,bl);}
    buf.quad(base,false);}
}
function pushThing(buf,M,id,size,sh,sk,bl){
  const h=size/2;
  if(isBlockId(id)&&!CROSS[id]){if(SHAPE[id]&&typeof pushShapeItem==='function'){pushShapeItem(buf,M,id,size,sh,sk,bl);return;}pushBox(buf,M,-h,-h,-h,h,h,h,blockTiles(id),sh,sk,bl);return;}
  pushSprite(buf,mMul(M,mRY(Math.PI/2)),iconTile(id),size,sh,sk,bl);
}
const HUMAN_S=1.8/32;
// pose: {yaw, pitch, walk, amp, swing(0..1), sneak, held, hurt}
// pose: {yaw, headYaw, pitch, walk (stride phase, rad), amp (0..1 speed), run (0..1), air (0..1), fly, swing (0..1), sneak, held, hurt, reach, t}
// a hit flash: values past 2.45 tint the model red in the shaders (k: 0..1 how strong); the old white flash if turned off
// body shapes: the classic one, and a slim one with real proportions (smaller head, longer legs, thin limbs)
const HG_CLASSIC={hip:12,lx:2,th:[-2,-8,-2,2,0,2],knee:-6,sh:[-1.96,-12,-1.96,1.96,-4.1,1.96],tv:8/12,sv:4.1/12,body:[-4,12,-2,4,24,2],top:24,
  ax:6,ay:22,ua:[-2,-6,-2,2,2,2],elb:-4,fa:[-1.96,-10,-1.96,1.96,-2.1,1.96],uv:8/12,fv:4.1/12,hy:24,head:[-4,0,-4,4,8,4],held:[0,-9,-3.5],fp:[-2,-12,-2,2,2,2]};
const HG_SLIM={hip:14,lx:1.6,th:[-1.5,-8.4,-1.6,1.5,0,1.6],knee:-7,sh:[-1.45,-14,-1.55,1.45,-6.6,1.55],tv:8.4/14,sv:6.6/14,body:[-3.3,14,-1.75,3.3,25.6,1.75],top:25.6,
  ax:4.72,ay:24.7,ua:[-1.35,-6.2,-1.45,1.35,0.9,1.45],elb:-5,fa:[-1.3,-11.3,-1.4,1.3,-4.6,1.4],uv:7.1/12.2,fv:5.5/12.2,hy:26.1,head:[-3,0,-3.15,3,6.3,3.15],held:[0,-10.6,-3],
  neck:[-0.95,25.3,-0.95,0.95,26.4,0.95],fp:[-1.4,-12,-1.45,1.4,1.6,1.45]};
// the classic body with arms one pixel thinner (skins made for slim arms)
const HG_ALEX=Object.assign({},HG_CLASSIC,{ax:5.5,ua:[-1.5,-6,-2,1.5,2,2],fa:[-1.46,-10,-1.96,1.46,-2.1,1.96],fp:[-1.5,-12,-2,1.5,2,2]});
function hitFlash(k){return settings.hitRed===false?1.9:2.47+0.55*Math.max(0,Math.min(1,k));}
function drawHumanoid(buf,skin,x,y,z,pose,sk,bl){
  const st=SKIN_TILES[skin]||SKIN_TILES[0],G=st.geo||HG_CLASSIC;
  const flash=pose.hurt?hitFlash(typeof pose.hurt==='number'?pose.hurt:1):1,sn=pose.sneak?1:0,amp=pose.amp||0,run=(pose.run||0)*amp,air=pose.fly?0:(pose.air||0),fly=pose.fly?1:0,t=pose.t||0,ph=pose.walk||0;
  const ground=1-Math.max(air,fly),idle=(1-amp)*ground;
  // walking: the body dips a little on every footfall. Running: it springs up off each foot (both feet leave the ground)
  const dip=(-Math.abs(Math.cos(ph))*0.6*(1-run)+run*(Math.abs(Math.sin(ph))*1.5-0.6))*amp*ground;
  const swim=pose.swim||0,swT=t*(swim>0.75?6:4.2);
  // swimming: the body tips forward around the hips until it lies flat in the water
  const swimTilt=swim>0.75?(Math.PI/2-clamp(pose.pitch||0,-1,1)*0.9)*swim:swim*0.95;
  // hit: the whole body tips back away from the blow for a moment (pose.kick = [tilt, push x, push z])
  const kk=pose.kick,kick=kk&&kk[0]>0?mChain(mRX(kk[0]*kk[2]),mRZ(-kk[0]*kk[1])):mT(0,0,0);
  const root=mChain(mT(x,y,z),kick,mRY(-pose.yaw),pose.lie?mChain(mT(0,0.14,0),mRX(Math.PI/2),mT(0,-0.95,0)):mT(0,0,0),mS(HUMAN_S),mT(0,dip-2.2*sn+swim*(swim>0.75?3:6),0),mT(0,G.hip,0),mRX(-swimTilt),mT(0,-G.hip,0));
  // legs: a hip swing and a knee. Walking: a calm stride, the knee only softly bent as the leg swings through.
  // Running: a long stride, the heel kicked up high behind as the leg comes forward, the front leg reaching out.
  const legAmp=(0.5+0.5*run)*amp*(sn?0.55:1)*ground;
  let legL=Math.sin(ph)*legAmp*(1-swim),legR=-legL;
  if(swim>0){const kick=swim>0.75?Math.sin(swT*1.6)*0.45:(Math.sin(swT)*0.7);legL+=kick*swim;legR+=(swim>0.75?-kick:kick*0.9)*swim;}
  const lead=pose.lead===-1?-1:1;   // +1: the left leg leads (the right foot pushed off), -1: the right leg leads
  legL+=air*(lead>0?0.62:-0.42);legR+=air*(lead>0?-0.42:0.62);legL+=0.12*fly;legR+=0.12*fly;
  const kneeOf=c=>-(amp*ground*(1-swim)*((1-run)*0.38*Math.max(0,c)+run*(0.3+1.45*Math.max(0,c))))-sn*0.35;
  const kneeL=kneeOf(Math.cos(ph))-air*(lead>0?0.5:1.05),kneeR=kneeOf(-Math.cos(ph))-air*(lead>0?1.05:0.5);
  const leg=[st.legS,st.legS,st.armT,st.legU,st.legS,st.legS];
  // a painted skin (st.cu) has every face of its own: +x the right side, -x the left (mirrored), +z the back, -z the front
  const legRt=st.cu?[st.legOR,st.legOL,st.legU,st.legU,st.legRB,st.legRF]:leg,legLt=st.cu?[st.legOR,st.legOL,st.legU,st.legU,st.legLB,st.legLF]:leg;
  const lgL=mChain(root,mT(-G.lx,G.hip,4*sn),mRX(legL),mRZ(0.03*fly)),lgR=mChain(root,mT(G.lx,G.hip,4*sn),mRX(legR),mRZ(-0.03*fly));
  const shL=mChain(lgL,mT(0,G.knee,0),mRX(kneeL),mT(0,-G.knee,0)),shR=mChain(lgR,mT(0,G.knee,0),mRX(kneeR),mT(0,-G.knee,0));
  // (thigh and shin overlap round the knee, the shin a hair thinner, so a bent knee never opens a gap)
  const mf=st.mcf;
  if(mf){mcLimb(buf,lgL,shL,G.th,G.sh,mf.ll,mf.llo,G.tv,G.sv,flash,sk,bl);mcLimb(buf,lgR,shR,G.th,G.sh,mf.rl,mf.rlo,G.tv,G.sv,flash,sk,bl);}else{
  pushBoxV(buf,lgL,...G.th,legLt,flash,sk,bl,0,G.tv);pushBoxV(buf,shL,...G.sh,legLt,flash,sk,bl,G.sv,1);
  pushBoxV(buf,lgR,...G.th,legRt,flash,sk,bl,0,G.tv);pushBoxV(buf,shR,...G.sh,legRt,flash,sk,bl,G.sv,1);}
  // torso: crouch hunches the shoulders forward; running leans the whole body well into the run
  const runLean=-0.34*run*ground-0.1*fly;
  const bodyM=sn?mChain(root,mT(0,G.top,0),mRX(-0.5),mT(0,-G.top,0)):mChain(root,mT(0,G.hip,0),mRX(runLean),mT(0,-G.hip,0));
  if(G.neck)pushBox(buf,bodyM,...G.neck,[st.neck,st.neck,st.neck,st.neck,st.neck,st.neck],flash,sk,bl);
  if(mf)mcPart(buf,bodyM,G.body,mf.body,mf.bodyo,0.25,flash,sk,bl);else pushBox(buf,bodyM,...G.body,st.cu?[st.bodySR,st.bodySL,st.bodyT,st.bodyT,st.bodyB,st.bodyF]:[st.bodyS,st.bodyS,st.bodyT,st.bodyT,st.bodyB,st.bodyF],flash,sk,bl);
  // arms swing against the legs; relaxed sway when standing; spread a little when jumping
  const armAmp=(0.42+0.5*run)*amp*ground*(sn?0.6:1);
  const breath=Math.sin(t*1.7)*0.035*idle;
  const sw=pose.swing>0?pose.swing:0;
  const punch=sw>0?Math.sin(Math.sqrt(sw)*Math.PI):0,chop=sw>0?Math.sin(sw*sw*Math.PI):0;
  const zombie=pose.reach?1.45:0,hunch=0.4*sn,spread=0.28*air+0.08*fly;
  const eat=pose.eat||0,chewA=eat?Math.abs(Math.sin(t*13))*0.14:0;
  const armRx=lerp(Math.sin(ph)*armAmp+zombie+hunch+punch*1.25+chop*0.5+0.15*fly+air*0.55*lead,1.35+chewA,eat),armLx=-Math.sin(ph)*armAmp+zombie+hunch+0.15*fly-air*0.55*lead;
  const aim=pose.aim||0,raise=pose.raise||0,pit=clamp(pose.pitch||0,-1,1);
  // front crawl when sprint-swimming, a wide breaststroke otherwise
  const crawlR=swT,crawlL=swT+Math.PI,bs=Math.sin(swT);
  const swRx=swim>0.75?2.9+Math.sin(crawlR)*1.4:2.2+bs*0.7,swLx=swim>0.75?2.9+Math.sin(crawlL)*1.4:2.2+bs*0.7,swZ=swim>0.75?0.1:0.35+Math.cos(swT)*0.35;
  const armR=mChain(bodyM,mT(G.ax,G.ay-sn,0),mRY(-punch*0.35-0.55*eat-0.25*aim),mRX(lerp(lerp(lerp(armRx,1.55+pit,aim),2.9,raise),swRx,swim)),mRZ(lerp(lerp(0.06+breath+spread,-0.12,eat),swZ,swim)));
  // elbows: nearly straight when walking, bent to about a right angle and pumping when running
  const elbow=k=>(0.12*(1-run)*amp+run*(1.25+0.3*k))*ground*(1-swim)*(1-aim)*(1-raise)*(1-eat);
  const aT=[st.armS,st.armS,st.armT,st.armU,st.armS,st.armS],aTR=st.cu?[st.armOR,st.armOL,st.armT,st.armU,st.armRB,st.armRF]:aT,aTL=st.cu?[st.armOR,st.armOL,st.armT,st.armU,st.armLB,st.armLF]:aT;
  const faR=mChain(armR,mT(0,G.elb,0),mRX(elbow(Math.sin(ph))+punch*0.2),mT(0,-G.elb,0));
  if(mf)mcLimb(buf,armR,faR,G.ua,G.fa,mf.ra,mf.rao,G.uv,G.fv,flash,sk,bl);else{pushBoxV(buf,armR,...G.ua,aTR,flash,sk,bl,0,G.uv);pushBoxV(buf,faR,...G.fa,aTR,flash,sk,bl,G.fv,1);}
  const armL=mChain(bodyM,mT(-G.ax,G.ay-sn,0),mRY(0.6*aim+(pose.shield?-0.5:0)),mRX(pose.shield?0.9:lerp(lerp(armLx,1.5+pit,aim),swLx,swim)),mRZ(lerp(-0.06-breath-spread,-swZ,swim)));
  const faL=mChain(armL,mT(0,G.elb,0),mRX(pose.shield?0:elbow(-Math.sin(ph))),mT(0,-G.elb,0));
  if(mf)mcLimb(buf,armL,faL,G.ua,G.fa,mf.la,mf.lao,G.uv,G.fv,flash,sk,bl);else{pushBoxV(buf,armL,...G.ua,aTL,flash,sk,bl,0,G.uv);pushBoxV(buf,faL,...G.fa,aTL,flash,sk,bl,G.fv,1);}
  if(pose.held)pushThing(buf,mChain(faR,mT(G.held[0],G.held[1],G.held[2]),mRX(-0.5),mS(1/HUMAN_S)),pose.held,0.32*((!isBlockId(pose.held)&&ITEMS[pose.held]&&ITEMS[pose.held].hs)||1),1,sk,bl);
  // head stays level while the body leans, then turns/looks
  const headM=mChain(bodyM,mT(0,G.hy-sn,0),mRX(sn?0.5:-runLean),mRY(-(pose.headYaw||0)),mRX(clamp(pose.pitch,-1.4,1.4)*(1-swim)+swimTilt*0.85));
  if(mf)mcPart(buf,headM,G.head,mf.head,mf.heado,0.5,flash,sk,bl);else pushBox(buf,headM,...G.head,st.cu?[st.headSR,st.headSL,st.headT,st.headU,st.headB,st.headF]:[st.headS,st.headS,st.headT,st.headU,st.headB,st.headF],flash,sk,bl);
  if(pose.armor||pose.shieldHeld)drawArmorOn(buf,pose,{lgL,lgR,shL,shR,bodyM,armR,armL,faL,headM},flash,sk,bl);
}
function drawPig(buf,x,y,z,yaw,walk,amp,sk,bl,hurt,dying){
  const flash=hurt?1.9:1;
  let root=mChain(mT(x,y,z),mRY(-yaw),mS(1/16));
  if(dying)root=mMul(root,mRZ(Math.min(1.5,dying*3)));
  const s=PIG.side,body=[s,s,s,s,s,s];
  pushBox(buf,root,-5,6,-8,5,14,8,body,flash,sk,bl);
  pushBox(buf,root,-4,8,-14,4,16,-8,[s,s,s,s,s,PIG.face],flash,sk,bl);
  const la=Math.sin(walk)*0.8*amp,l=PIG.leg,legT=[l,l,s,l,l,l];
  for(const[lx,lz,sg]of[[-3,-5,1],[3,-5,-1],[-3,5,-1],[3,5,1]])
    pushBox(buf,mChain(root,mT(lx,6,lz),mRX(la*sg)),-2,-6,-2,2,0,2,legT,flash,sk,bl);
}

// armour drawn over the body, a shield on the left arm, wings on the back
function drawArmorOn(buf,pose,M,flash,sk,bl){
  const A=pose.armor||[],tl=id=>{const a=ITEMS[id]&&ITEMS[id].armor;const t=a?T['ARM_'+a.mat]:T.ARM_IRON;return[t,t,t,t,t,t];};
  if(A[0]){const t=tl(A[0]);pushBox(buf,M.headM,-4.5,5,-4.5,4.5,8.6,4.5,t,flash,sk,bl);pushBox(buf,M.headM,-4.6,1,-4.5,-4,5,4.5,t,flash,sk,bl);pushBox(buf,M.headM,4,1,-4.5,4.6,5,4.5,t,flash,sk,bl);pushBox(buf,M.headM,-4,1,4,4,5,4.6,t,flash,sk,bl);}
  if(A[1]){if(A[1]===I.ELYTRA){const t=tl(A[1]),g=pose.swim>0.8?1:0;for(const s of[-1,1])pushBox(buf,mChain(M.bodyM,mT(s*1,23,2.4),mRZ(s*(0.25+g*1.0)),mRX(-0.15-g*0.2)),s<0?-5:0,-12,0,s<0?0:5,0,0.8,t,flash,sk,bl);}
    else{const t=tl(A[1]);pushBox(buf,M.bodyM,-4.6,11.8,-2.6,4.6,24.4,2.6,t,flash,sk,bl);pushBox(buf,M.armR,-2.5,-5,-2.5,2.5,2.5,2.5,t,flash,sk,bl);pushBox(buf,M.armL,-2.5,-5,-2.5,2.5,2.5,2.5,t,flash,sk,bl);}}
  if(A[2]){const t=tl(A[2]);pushBox(buf,M.bodyM,-4.4,11.4,-2.4,4.4,14.2,2.4,t,flash,sk,bl);pushBox(buf,M.lgL,-2.4,-8,-2.4,2.4,0.3,2.4,t,flash,sk,bl);pushBox(buf,M.lgR,-2.4,-8,-2.4,2.4,0.3,2.4,t,flash,sk,bl);}
  if(A[3]){const t=tl(A[3]);pushBox(buf,M.shL||M.lgL,-2.5,-12.3,-2.5,2.5,-8.4,2.5,t,flash,sk,bl);pushBox(buf,M.shR||M.lgR,-2.5,-12.3,-2.5,2.5,-8.4,2.5,t,flash,sk,bl);}
  if(pose.shieldHeld){const f=T.SHIELD_FACE,t=[f,f,f,f,f,f];pushBox(buf,M.faL||M.armL,-3.2,-11,-5,-2.2,-1,5,t,flash,sk,bl);}
}

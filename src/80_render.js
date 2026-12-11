// ---------------------------------------------------------------- sky / time
// which sky to draw: the dimension's own, unless something (an arena map) asks for another
function skyDim(){return curDim;}
const sunDir=[0,1,0];
function skyState(){
  const a=dayTime*Math.PI*2,sy=Math.sin(a);
  const l=Math.hypot(Math.cos(a),sy,0.28);sunDir[0]=Math.cos(a)/l;sunDir[1]=sy/l;sunDir[2]=0.28/l;
  const day=smooth(-0.18,0.25,sy),sunset=Math.exp(-Math.pow(sy/0.22,2));
  const zen=mixc([0.012,0.018,0.05],[0.3,0.53,0.94],day);
  let hor=mixc([0.035,0.05,0.1],[0.68,0.82,0.98],day);hor=mixc(hor,[0.96,0.55,0.34],sunset*0.6);
  const base={day,sunset,zen,hor,dayLight:lerp(0.13,1,day),tint:mixc([0.6,0.68,1.0],[1,1,1],day)};
  if(typeof curDim!=='undefined'&&curDim!==0)return dimSky(base);
  const r=typeof weather!=='undefined'?weather.rain:0;
  if(r>0.01){const g=0.36*Math.max(day,0.1);base.zen=mixc(base.zen,[g,g*1.03,g*1.12],r*0.75);base.hor=mixc(base.hor,[g*1.1,g*1.12,g*1.18],r*0.75);base.dayLight*=1-0.32*r;base.sunset*=1-r;
    if(weather.flash>0){const f=weather.flash;base.dayLight=Math.min(1.2,base.dayLight+f*0.8);base.zen=mixc(base.zen,[0.9,0.9,1],f*0.6);base.hor=mixc(base.hor,[0.9,0.9,1],f*0.6);}}
  return base;
}
function dimMinL(){const nv=typeof player!=='undefined'&&player.fx&&player.fx.night_vision?0.62:0;return Math.max(nv,typeof curDim!=='undefined'?(curDim===1?0.26:curDim===2?0.2:0):0);}

// ---------------------------------------------------------------- rendering
const eye=[0,0,0],fw=[0,0,0],rt=[0,0,0],up=[0,0,0],lineData=new Float32Array(72);
const pEye=[0,0,0],pFw=[0,0,0],tmpA=[0,0,0],tmpB=[0,0,0];
let cssW=0,cssH=0,camYaw=0,camPitch=0;
function resize(){
  // draw at (up to) the screen's real pixel density so the picture is sharp on phones; the Real Mod quality picks the limit
  const cap=pcLiteOn()?0.5:liteOn()?1:typeof realOn==='function'&&realOn()?modQ().dpr:2;
  const dpr=Math.max(0.5,Math.min(window.devicePixelRatio||1,cap)*(typeof perfDprScale==='function'?perfDprScale():1));
  const w=Math.floor(innerWidth*dpr),h=Math.floor(innerHeight*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  cssW=innerWidth;cssH=innerHeight;
}
function setupCamera(){
  if(state==='title'){eye[0]=titleCam.x;eye[1]=titleCam.y;eye[2]=titleCam.z;camYaw=titleCam.yaw;camPitch=-0.22;dirVectors(camYaw,camPitch,fw,rt,up);return;}
  eyePos(eye);camYaw=player.yaw;camPitch=player.pitch;
  if(camMode>0){
    dirVectors(camYaw,camPitch,fw,rt,up);
    const s=camMode===1?-1:1,d=[fw[0]*s,fw[1]*s,fw[2]*s];
    let dist=4;const hit=raycast(eye,d,4);if(hit)dist=Math.max(0.3,hit.t-0.3);
    eye[0]+=d[0]*dist;eye[1]+=d[1]*dist;eye[2]+=d[2]*dist;
    if(camMode===2){camYaw+=Math.PI;camPitch=-camPitch;}
  }
  dirVectors(camYaw,camPitch,fw,rt,up);
  const roll=viewRoll();
  if(roll){const c=Math.cos(roll),s=Math.sin(roll);for(let i=0;i<3;i++){const r=rt[i],u=up[i];rt[i]=r*c+u*s;up[i]=u*c-r*s;}}
}
function lightAt(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);tmpA[0]=world.skyAt(ix,iy,iz);tmpA[1]=world.blockLightAt(ix,iy,iz);return tmpA;}
// round shadows under things that move (the normal renderer; the リアルMod casts real ones)
const BLOBS=new MeshBuf(1200);let blobMesh=null;
function pushBlob(x,y,z,r,a){
  const ix=Math.floor(x),iz=Math.floor(z);let top=-1;
  for(let yy=Math.floor(y+0.2);yy>=Math.floor(y)-4;yy--){const id=world.getBlock(ix,yy,iz);if(SOLID[id]&&!CROSS[id]){top=yy+1;break;}}
  if(top<0)return;const h=y-top;if(h<-0.3||h>4)return;
  const k=1-clamp(h,0,4)/4,R=r*(0.65+0.35*k),A=a*k;if(A<0.03)return;
  const Y=top+0.015,t=T.BLOB,sk=world.skyAt(ix,top,iz),bl=world.blockLightAt(ix,top,iz),base=BLOBS.nv;BLOBS.ensure(4);
  // the tile's alpha carries the shape; the 'shade' slot fades it with height
  BLOBS.vert(x-R,Y,z-R,t,0,0,A,sk,bl);BLOBS.vert(x+R,Y,z-R,t,1,0,A,sk,bl);BLOBS.vert(x+R,Y,z+R,t,1,1,A,sk,bl);BLOBS.vert(x-R,Y,z+R,t,0,1,A,sk,bl);BLOBS.quad(base,false);
}
function buildBlobs(){
  BLOBS.reset();const ex=eye[0],ez=eye[2],near=(p)=>Math.abs(p[0]-ex)<40&&Math.abs(p[2]-ez)<40;
  if(state!=='title'&&!player.dead&&camMode>0&&!specMode&&!player.riding)pushBlob(player.pos[0],player.pos[1],player.pos[2],0.6,0.9);
  for(const m of mobs)if(near(m.pos)&&m.def.move!=='boss'&&m.type!=='crystal')pushBlob(m.pos[0],m.pos[1],m.pos[2],Math.min(1.8,Math.max(0.35,m.hw*1.5)),m.deathT>0?0.45:0.9);
  if(typeof MP!=='undefined')for(const r of MP.remotes.values())if(r.ready&&r.sp!==1&&(r.d|0)===curDim&&near(r.pos))pushBlob(r.pos[0],r.pos[1],r.pos[2],0.6,0.9);
  for(const it of items)if(near(it.pos))pushBlob(it.pos[0],it.pos[1],it.pos[2],0.28,0.7);
  blobMesh=uploadMesh(blobMesh,BLOBS,gl.DYNAMIC_DRAW);
}
function buildDynamic(){
  DYN.reset();world._sky.clear();
  const pl=lightAt(player.pos[0],player.pos[1]+1,player.pos[2]),psk=pl[0],pbl=pl[1],pbl0=pbl;
  for(const e of primed){
    const flash=(Math.floor(e.t*5)%2===0)?2.0:1.0,sw=1+Math.max(0,0.25-e.t)*0.6,s=1.002*sw/2;
    const L=lightAt(e.x,e.y,e.z);pushBox(DYN,mT(e.x+0.5,e.y+0.5,e.z+0.5),-s,-s,-s,s,s,s,blockTiles(B.TNT),flash,L[0],L[1]);
  }
  for(const it of items){
    const L=lightAt(it.pos[0],it.pos[1]+0.2,it.pos[2]),bobY=Math.sin(it.age*2.5)*0.06+0.16;
    const M=mChain(mT(it.pos[0],it.pos[1]+bobY,it.pos[2]),mRY(it.spin));
    pushThing(DYN,M,it.id,isBlockId(it.id)&&!CROSS[it.id]?0.26:0.36,1,L[0],L[1]);
    if(it.n>1&&isBlockId(it.id)&&!CROSS[it.id])pushThing(DYN,mMul(M,mT(0.07,0.06,0.07)),it.id,0.26,1,L[0],L[1]);
  }
  drawProjectiles(DYN);
  const ex=eye[0],ez=eye[2];
  for(const m of mobs){
    const far=Math.abs(m.pos[0]-ex)+Math.abs(m.pos[2]-ez);if(far>(m.def.move==='boss'?400:m.hw>1?200:110))continue;
    if(!boxVisible(m.pos[0]-m.hw-1,m.pos[1]-1,m.pos[2]-m.hw-1,m.pos[0]+m.hw+1,m.pos[1]+m.hh+1,m.pos[2]+m.hw+1)&&m.def.move!=='boss')continue;
    const L=lightAt(m.pos[0],m.pos[1]+Math.min(1,m.hh*0.5),m.pos[2]);drawMob(DYN,m,[Math.max(L[0],0),Math.max(L[1],m.def.fireImmune&&m.def.move==='fly'?0.8:0)]);
  }
  drawMobProjs(DYN);drawEyes(DYN);drawMarkers(DYN);pushWeather(DYN,rt,up);
  if(typeof MP!=='undefined')for(const r of MP.remotes.values()){
    if(!r.ready||(r.d|0)!==curDim||r.sp===1)continue;const L=lightAt(r.pos[0],r.pos[1]+1,r.pos[2]);
    {if((r.air||0)>0.5&&!r._inAir){r._inAir=true;const sw=Math.sin(r.walk||0);r.lead=sw>0.15?1:sw<-0.15?-1:-(r.lead||-1);}else if((r.air||0)<0.2)r._inAir=false;}
    drawHumanoid(DYN,typeof cskRemoteIdx==='function'?cskRemoteIdx(r):r.skin,r.pos[0],r.pos[1]+(r.hopY||0),r.pos[2],{lead:r.lead||1,yaw:r.bodyYaw,headYaw:r.yaw-r.bodyYaw,pitch:r.pitch,walk:r.walk,amp:r.amp,run:r.run||0,air:r.air||0,swing:r.swing>0?1-r.swing:0,eat:r.eat?1:0,aim:r.aim?1:0,raise:r.raise?1:0,sneak:r.sneak,held:r.held,swim:r.swim||0,t:gameTime,hurt:r.hurtT>0?0.35+0.65*Math.min(1,r.hurtT/0.4):0,kick:hitKick(r)},L[0],L[1]);
  }
  if(camMode>0&&state!=='title'&&!player.dead&&!specMode&&!(player.fx&&player.fx.invisibility)){
    const p=player;
    const slp=p.sleeping;drawHumanoid(DYN,skinIdx(),p.pos[0],p.pos[1],p.pos[2],{lead:p.jumpLead||1,lie:!!slp,yaw:slp?Math.atan2(-FDIR[slp.f][0],FDIR[slp.f][1]):p.bodyYaw,headYaw:slp?0:p.yaw-p.bodyYaw,pitch:slp?0:p.pitch,walk:p.walk,amp:p.walkAmp,run:p.runAmt||0,air:p.airAmt||0,fly:p.flying,swing:swingNow(),eat:eating.on?smooth(0,0.22,eating.t):0,aim:(charge.on&&kindOf(charge.id)!=='trident')||slotLoaded(inv[sel])?1:0,raise:charge.on&&kindOf(charge.id)==='trident'?1:0,sneak:p.sneak,held:heldId(),hurt:p.hurtT>0?0.35+0.65*Math.min(1,p.hurtT/0.35):0,kick:slp?null:hitKick(p),swim:p.swimAmt||0,t:gameTime,armor:ARMOR.slice(0,4).map(s=>s&&s.id),shield:shieldUp(),shieldHeld:!!holdingShield()},psk,pbl);
  }
  if(mining.active&&target&&!target.ent){
    const k=clamp(Math.floor(mining.prog*10),0,9),t=CRACK[k],e=0.004;
    pushBox(DYN,mT(mining.x,mining.y,mining.z),-e,-e,-e,1+e,1+e,1+e,[t,t,t,t,t,t],1.15,1,1);
  }
  for(const q of particles){
    if(q.hide)continue;
    const s=q.s,sk=world.skyAt(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z)),base=DYN.nv,pbl=q.glow?1:pbl0;DYN.ensure(4);
    const us=q.smoke||q.full?1:0.25,u0=q.u,v0=q.v,sh=q.full?1.1:q.smoke?0.9*Math.min(1,q.life*1.5):1.15;
    let rx=rt[0]*s,ry=rt[1]*s,rz=rt[2]*s,ux=up[0]*s,uy=up[1]*s,uz=up[2]*s;
    if(q.flat){const c=q.rc===undefined?1:q.rc,sn=q.rs||0;rx=s*c;ry=0;rz=s*sn;ux=-s*sn;uy=0;uz=s*c;}else if(q.sy){ux*=q.sy;uy*=q.sy;uz*=q.sy;}   // ripples lie flat; streaks are drawn long
    DYN.vert(q.x-rx-ux,q.y-ry-uy,q.z-rz-uz,q.tile,u0,v0+us,sh,sk,pbl);
    DYN.vert(q.x+rx-ux,q.y+ry-uy,q.z+rz-uz,q.tile,u0+us,v0+us,sh,sk,pbl);
    DYN.vert(q.x+rx+ux,q.y+ry+uy,q.z+rz+uz,q.tile,u0+us,v0,sh,sk,pbl);
    DYN.vert(q.x-rx+ux,q.y-ry+uy,q.z-rz+uz,q.tile,u0,v0,sh,sk,pbl);
    DYN.quad(base,false);
  }
  dynMesh=uploadMesh(dynMesh,DYN,gl.DYNAMIC_DRAW);
}
let equipP=1;
function buildHand(){
  HAND.reset();if(typeof DUEL!=='undefined'&&DUEL.on&&DUEL.spec){handMesh=uploadMesh(handMesh,HAND,gl.DYNAMIC_DRAW);return;}   // (an empty hand: the old one must not stay on screen)
  const id=heldId(),L=lightAt(player.pos[0],player.pos[1]+1.6,player.pos[2]),sk=L[0],hb=L[1];
  const p=pcLiteOn()?1:swingNow(),s1=Math.sin(p*Math.PI),s2=Math.sin(Math.sqrt(p)*Math.PI),s3=Math.sin(p*p*Math.PI);
  const amp=settings.bob&&!pcLiteOn()?(player.bobAmp||0):0,bs=Math.sin(bob*Math.PI),bob1=bs*0.026*amp,bob2=bs*bs*0.012*amp;
  const eq=pcLiteOn()?1:1-Math.pow(1-clamp(equipP,0,1),3),lift=(1-eq)*0.45;
  if(!id){
    // bare hand: a quick forward jab toward the crosshair, then a short downward follow-through
    const st=SKIN_TILES[skinIdx()]||SKIN_TILES[0],arm=st.cu?[st.armOR,st.armOL,st.armT,st.armU,st.armRB,st.armRF]:[st.armS,st.armS,st.armT,st.armU,st.armS,st.armS];
    // the arm is very close to the camera, so small moves read big: a short jab in (toward the crosshair), a lift, then a downward follow-through
    const M=mChain(mT(0.6+bob1-s2*0.05,-0.78-bob2-lift+s2*0.05-s3*0.04,-0.42-s1*0.14),mRY(0.35+s2*0.3),mRX(1.95+s2*0.2-s3*0.38),mRZ(-s2*0.12),mS(0.06));
    const fp=(st.geo||HG_CLASSIC).fp;if(st.mcf){pushBoxF(HAND,M,...fp,st.mcf.ra,1,sk,hb);if(st.mcf.rao)pushBoxF(HAND,M,...cskInfl(fp,0.25),st.mcf.rao,1,sk,hb);}else pushBox(HAND,M,...fp,arm,1,sk,hb);
  }else{
    const glow=isBlockId(id)&&GLOW[id],s1g=glow?1:sk,b1=glow?1:hb;
    if(isBlockId(id)&&!CROSS[id]&&!SHAPE[id]){
      const M=mChain(mT(0.6+bob1-s2*0.25,-0.5-bob2-lift+s2*0.1-s3*0.12,-1.12-s1*0.25),mRY(-(0.78-s2*0.5)),mRX(0.32-s3*0.7),mRZ(s2*0.15));
      pushBox(HAND,M,-0.16,-0.16,-0.16,0.16,0.16,0.16,blockTiles(id),1,s1g,b1);
    }else{
      const tool=toolOf(id),HP=HELD,k=kindOf(id),hs=(!isBlockId(id)&&ITEMS[id]&&ITEMS[id].hs)||1;let tile=iconTile(id);
      if(k==='bow'){const pp=bowPull();tile=!charge.on?T.BOW:pp<0.34?T.BOW_P0:pp<0.75?T.BOW_P1:T.BOW_P2;}
      if(k==='crossbow')tile=slotLoaded(inv[sel])?T.CROSSBOW_LOADED:(charge.on&&charge.t>0.6?T.CROSSBOW_P1:T.CROSSBOW);
      let M;
      if(k==='spear'||k==='trident'){
        // held pointing ahead; an attack is a jab straight forward; a trident is lifted back before it is thrown
        const raise=k==='trident'&&charge.on?smooth(0,0.35,charge.t):0,jab=Math.sin(Math.min(1,p*1.2)*Math.PI);
        const P=[0.32+bob1-0.06*jab-0.04*raise,-0.31-bob2-lift+0.05*jab+0.16*raise,-0.68-0.34*jab+0.26*raise];
        let D=[-0.36+0.12*raise,0.3+0.22*raise,-1];const l=Math.hypot(D[0],D[1],D[2]);D=[D[0]/l,D[1]/l,D[2]/l];
        M=spriteAlong(P,D,-0.75);
      }else{
        // bow: comes to the middle while drawn, shaking a little at full draw · crossbow: lifted while loading, held ready when loaded
        const dk=k==='bow'&&charge.on?smooth(0,0.18,charge.t):0,full=k==='bow'&&bowPull()>=0.99?1:0;
        const xl=k==='crossbow'&&charge.on?smooth(0,0.2,charge.t):0,xr=k==='crossbow'&&slotLoaded(inv[sel])?1:0;
        const tr=full?Math.sin(gameTime*38)*0.004:0,xs=xl?Math.sin(charge.t*26)*0.012*(charge.t<XB_TIME?1:0):0;
        // eating: the food comes up to the middle of the view and bobs as you chew
        const ek=eating.on?smooth(0,0.22,eating.t):0,chew=eating.on&&eating.t>0.25?-Math.abs(Math.sin((eating.t-0.25)*13))*0.03:0;
        let px=lerp(HP.x+bob1-s2*0.22,0.06,ek),py=lerp(HP.y-bob2-lift+s2*0.12-s3*0.14,-0.24+chew,ek),pz=lerp(HP.z-s1*0.22,-0.62,ek);
        let ry=lerp(HP.ry+s2*0.45,2.75,ek),rx=lerp(HP.rx+s3*1.05,0.32,ek),rz=lerp(HP.rz+(tool?0:0.15)-s2*0.25,-0.05,ek);
        px=lerp(px,0.2,dk)+tr;py=lerp(py,-0.2,dk)+tr*0.7;pz=lerp(pz,-0.7,dk);ry=lerp(ry,2.55,dk);rz=lerp(rz,-0.15,dk);
        px=lerp(px,0.3,Math.max(xr,xl*0.5))+xs;py=lerp(py,-0.24,xr)+xl*0.06;rx=rx+xl*0.5;ry=lerp(ry,2.6,xr);
        M=mChain(mT(px,py,pz),mRY(ry),mRX(rx),mRZ(rz));
      }
      pushSprite(HAND,M,tile,HP.s*(k==='spear'||k==='trident'?1.5:hs),1,LIGHT[id]?1:Math.max(sk,0.35),LIGHT[id]?1:hb);
    }
  }
  handMesh=uploadMesh(handMesh,HAND,gl.DYNAMIC_DRAW);
}
const HELD={x:0.5,y:-0.28,z:-0.82,ry:2.35,rx:0.15,rz:-0.35,s:0.32};
let drawnChunks=0;
const projV=new Float32Array(4);
function project(x,y,z){const m=vp;const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];
  if(cw<=0.05)return null;return[(cx/cw*0.5+0.5)*cssW,(0.5-cy/cw*0.5)*cssH,cw];}
// night / dark-place brightness: follows how dark it is where you stand, slowly, like eyes adjusting
let adaptV=0,adaptT0=0;
function updateAdapt(sky){
  const now=performance.now(),dt=Math.min(0.2,adaptT0?(now-adaptT0)/1000:0.016);adaptT0=now;
  let target=0;
  if(settings.nightAdapt){
    let lit=1;
    if(state!=='title'){const x=Math.floor(eye[0]),y=Math.floor(eye[1]),z=Math.floor(eye[2]);lit=Math.max(world.skyAt(x,y,z)*sky.dayLight,world.blockLightAt(x,y,z)*0.85);}
    else lit=sky.dayLight;
    target=clamp((0.62-lit)/0.5,0,1);
  }
  adaptV=lerp(adaptV,target,1-Math.exp(-dt/(target>adaptV?2.2:0.8)));
  return adaptV;
}
function render(){
  perfRenderTick();
  if(realOn()&&realInit()){
    try{renderReal();return;}
    catch(e){console.warn('リアルMod を止めました',e);REAL.failed=true;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.depthRange(0,1);gl.disable(gl.POLYGON_OFFSET_FILL);
      if(typeof syncModUI==='function')syncModUI();if(typeof toast==='function')toast('この端末ではリアルModを表示できませんでした');}
  }
  resize();
  gl.viewport(0,0,canvas.width,canvas.height);
  const aspect=canvas.width/canvas.height;
  setupCamera();
  const still=pcLiteOn(),fovT=((state==='play'&&!still&&player.sprint&&Math.hypot(player.vel[0],player.vel[2])>5)?settings.fov*1.12:settings.fov)*(still?1:1-0.14*bowPull())*(spyglassOn?0.2:1)*zoomFov();
  fovCur=still?fovT:lerp(fovCur,fovT,0.15);
  M4.perspective(proj,fovCur*Math.PI/180,aspect,0.05,1200);
  M4.view(view,eye,fw,rt,up);M4.mul(vp,proj,view);extractPlanes(vp);
  const sky=skyState();
  const under=state!=='title'&&player.headWater&&camMode===0,inLava=state!=='title'&&camMode===0&&world.getBlock(Math.floor(eye[0]),Math.floor(eye[1]),Math.floor(eye[2]))===B.LAVA;
  const R=state==='title'?Math.min(curRD(),5):curRD();
  const blind=player.fx&&(player.fx.blindness||player.fx.darkness)&&state!=='title';
  let fogEnd=inLava?3:under?22:blind?7:curDim===1?Math.min(R*16-2,72):R*16-2,fogStart=inLava?0:under?2:fogEnd*0.55,fogCol=inLava?[0.8,0.25,0.02]:under?[0.06,0.18,0.42]:sky.hor;
  if(typeof wpFog==='function'&&state!=='title'){const F=wpFog(fogStart,fogEnd,fogCol,inLava||blind,under);fogStart=F[0];fogEnd=F[1];fogCol=F[2];}   // the world types of the 統合MOD
  view[12]=view[13]=view[14]=0;M4.mul(tmpM,proj,view);M4.invert(skyInv,tmpM);
  // PC超軽量: no sky picture (clouds, sun, stars cost a lot per pixel): the fog colour fills the background
  if(pcLiteOn()){gl.clearColor(fogCol[0],fogCol[1],fogCol[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}else{
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  gl.useProgram(progS.p);const us=progS.u;
  gl.uniformMatrix4fv(us.uInvVP,false,skyInv);gl.uniform3fv(us.uSunDir,sunDir);gl.uniform3fv(us.uZenith,sky.zen);gl.uniform3fv(us.uHorizon,sky.hor);
  gl.uniform3fv(us.uCam,eye);gl.uniform1f(us.uDay,sky.day);gl.uniform1f(us.uTime,gameTime);gl.uniform1f(us.uSunset,sky.sunset);gl.uniform1f(us.uCloudY,CLOUD_Y);gl.uniform1f(us.uUnder,under?1:0);gl.uniform1f(us.uDim,skyDim());gl.uniform1f(us.uRain,curDim===0?weather.rain:0);
  gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);}
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
  gl.useProgram(progT.p);const u=progT.u;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(u.uTex,0);
  gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform1f(u.uTime,pcLiteOn()?0:gameTime);gl.uniform3fv(u.uFogColor,fogCol);gl.uniform2f(u.uFog,fogStart,fogEnd);
  gl.uniform3fv(u.uCam,eye);gl.uniform4fv(u.uDyn,dynLightUniform());gl.uniform1f(u.uDay,sky.dayLight);gl.uniform3fv(u.uSkyTint,sky.tint);gl.uniform1f(u.uAlphaMode,0);
  gl.uniform1f(u.uWaterTile,T.WATER);gl.uniform1f(u.uLavaTile,T.LAVA);
  gl.uniform3fv(u.uSunDir,sunDir);gl.uniform1f(u.uSunAmt,0.85*smooth(0.05,0.6,sky.day));gl.uniform1f(u.uSunset,sky.sunset);gl.uniform1f(u.uMinL,dimMinL());gl.uniform1f(u.uAdapt,updateAdapt(sky));
  const maxD=(R+1)*16,waters=drawWorldChunks(R,maxD);
  buildDynamic();
  if(dynMesh){gl.disable(gl.CULL_FACE);gl.bindVertexArray(dynMesh.vao);gl.drawElements(gl.TRIANGLES,dynMesh.count,gl.UNSIGNED_INT,0);gl.enable(gl.CULL_FACE);}
  if(target&&!target.ent&&state==='play'&&!player.dead){
    const e=0.003,ins=CROSS[target.id]?0.2:0;let x0=target.x+ins-e,y0=target.y-e,z0=target.z+ins-e,x1=target.x+1-ins+e,y1=target.y+1-ins+e,z1=target.z+1-ins+e;
    if(SHAPE[target.id]){const bs=worldBoxes(target.id,target.x,target.y,target.z,false);if(bs&&bs.length){x0=Math.min(...bs.map(b=>b[0]))-e;y0=Math.min(...bs.map(b=>b[1]))-e;z0=Math.min(...bs.map(b=>b[2]))-e;x1=Math.max(...bs.map(b=>b[3]))+e;y1=Math.max(...bs.map(b=>b[4]))+e;z1=Math.max(...bs.map(b=>b[5]))+e;}}
    const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
    const E=[0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7];
    for(let i=0;i<24;i++)lineData.set(P[E[i]],i*3);
    gl.useProgram(progL.p);gl.uniformMatrix4fv(progL.u.uVP,false,vp);gl.uniform4f(progL.u.uColor,0.05,0.05,0.05,1);
    gl.bindVertexArray(lineVAO);gl.bindBuffer(gl.ARRAY_BUFFER,lineVBO);gl.bufferData(gl.ARRAY_BUFFER,lineData,gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINES,0,24);
    gl.useProgram(progT.p);
  }
  buildBlobs();
  if(blobMesh){
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);gl.uniform1f(u.uAlphaMode,2);
    gl.bindVertexArray(blobMesh.vao);gl.drawElements(gl.TRIANGLES,blobMesh.count,gl.UNSIGNED_INT,0);
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.uniform1f(u.uAlphaMode,0);
  }
  if(waters.length){
    waters.sort((a,b)=>b[0]-a[0]);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    gl.uniform1f(u.uAlphaMode,1);
    drawWaterList(waters);
    gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.uniform1f(u.uAlphaMode,0);
  }
  if((state==='play'||state==='paused'||state==='inventory'||state==='chat')&&camMode===0&&!player.dead){
    buildHand();
    if(handMesh){
      gl.clear(gl.DEPTH_BUFFER_BIT);
      M4.perspective(tmpM,70*Math.PI/180,aspect,0.01,10);
      gl.uniformMatrix4fv(u.uVP,false,tmpM);gl.uniform3f(u.uCam,0,0,0);gl.uniform2f(u.uFog,1000,2000);
      gl.uniform3f(u.uSunDir,rt[0]*sunDir[0]+rt[1]*sunDir[1]+rt[2]*sunDir[2],up[0]*sunDir[0]+up[1]*sunDir[1]+up[2]*sunDir[2],-(fw[0]*sunDir[0]+fw[1]*sunDir[1]+fw[2]*sunDir[2]));
      // whatever is in your hand stays readable even in a dark cave
      gl.uniform1f(u.uMinL,0.3);
      gl.disable(gl.CULL_FACE);gl.bindVertexArray(handMesh.vao);gl.drawElements(gl.TRIANGLES,handMesh.count,gl.UNSIGNED_INT,0);gl.enable(gl.CULL_FACE);
    }
  }
  gl.bindVertexArray(null);
  $('water-overlay').classList.toggle('hidden',!under);
  $('lava-overlay').classList.toggle('hidden',!inLava);
  $('hurt-overlay').style.opacity=player.hurtT>0?String(player.hurtT/0.35*0.55):'0';
  if(typeof updateNameplates==='function')updateNameplates();
}

// ================================================================ ocean physics (part of the Real Mod): Gerstner swell on deep water, boats that ride it
// the same eight waves drive the GPU surface and the CPU buoyancy. [direction°, wavelength m, steepness share]; only the first five move the mesh
const OCEAN_WAVES=[[8,46,0.20],[-24,31,0.17],[33,21,0.14],[-50,13.5,0.12],[61,8.8,0.10],[-12,5.9,0.08],[78,3.7,0.06],[-68,2.3,0.05]];
const OCEAN={u:new Float32Array(32),amp:0,h:0.6};
const OCEAN_H=[0.32,0.62,1.0];   // calm / normal / storm
function oceanOn(){return realOn()&&settings.mod.water&&settings.mod.ocean&&curDim===0;}
function oceanUpdate(){
  const M=settings.mod,base=OCEAN_H[clamp(M.oh|0,0,2)],storm=(typeof weather!=='undefined')?Math.max(weather.rain*0.25,weather.thunder*0.45):0;
  const h=Math.min(1,base+storm);OCEAN.h=h;OCEAN.amp=oceanOn()?1:0;
  OCEAN_WAVES.forEach(([deg,L,s],i)=>{const a=deg*Math.PI/180;OCEAN.u[i*4]=Math.cos(a);OCEAN.u[i*4+1]=Math.sin(a);OCEAN.u[i*4+2]=2*Math.PI/L;OCEAN.u[i*4+3]=s*h*(i<3?1:0.55+0.45*h);});
}
// deep-water factor of a world column corner (mirrors oceanCorner in the mesher)
function oceanCornerW(cx,y,cz){let f=1;
  for(let dz=-1;dz<=0;dz++)for(let dx=-1;dx<=0;dx++){const X=cx+dx,Z=cz+dz;if(world.getBlock(X,y,Z)!==B.WATER)return 0;
    let d=1;while(d<11&&y-d>=0&&world.getBlock(X,y-d,Z)===B.WATER)d++;f=Math.min(f,clamp((d-3)/6,0,1));if(!f)return 0;}
  return f;}
// the water block whose surface is under (x,z) near height y, or -1
function surfaceY(x,z,y){const X=Math.floor(x),Z=Math.floor(z);for(let yy=Math.floor(y)+2;yy>=Math.floor(y)-4;yy--){if(world.getBlock(X,yy,Z)===B.WATER&&world.getBlock(X,yy+1,Z)!==B.WATER)return yy;}return-1;}
function oceanFactor(x,z,sy){const X=Math.floor(x),Z=Math.floor(z),fx=x-X,fz=z-Z;
  const a=oceanCornerW(X,sy,Z),b=oceanCornerW(X+1,sy,Z),c=oceanCornerW(X,sy,Z+1),d=oceanCornerW(X+1,sy,Z+1);
  return(a*(1-fx)+b*fx)*(1-fz)+(c*(1-fx)+d*fx)*fz;}
const _oo=[0,0,0];
function oceanOffset(x,z,t,of,out){let ox=0,oy=0,oz=0;const u=OCEAN.u;
  for(let i=0;i<5;i++){const k=u[i*4+2],s=u[i*4+3]*of,a=s/k,ph=k*(u[i*4]*x+u[i*4+1]*z)-Math.sqrt(9.81*k)*t,c=Math.cos(ph);ox+=u[i*4]*a*c;oz+=u[i*4+1]*a*c;oy+=a*Math.sin(ph);}
  out[0]=ox;out[1]=oy;out[2]=oz;return out;}
// height of the sea surface at a world point (undo the horizontal push with a few fixed-point steps)
function oceanHeight(x,z,t,sy,of){let px=x,pz=z;for(let i=0;i<4;i++){oceanOffset(px,pz,t,of,_oo);px=x-_oo[0];pz=z-_oo[2];}oceanOffset(px,pz,t,of,_oo);return sy+0.875+_oo[1];}
// ---- boats: float on five sample points, spring towards the slope of the swell, row with animated oars
function oceanBoats(dt){
  if(!oceanOn())return;const t=gameTime;
  for(const m of mobs){if(!m.def||!m.def.boat||m.deathT>0)continue;
    if(m.sunk){m.vel[1]=0;m.vel[0]*=0.9;m.vel[2]*=0.9;if(!SOLID[world.getBlock(Math.floor(m.pos[0]),Math.floor(m.pos[1]-0.05),Math.floor(m.pos[2]))])m.pos[1]-=1.1*dt;m.bPitch=lerp(m.bPitch||0,-0.35,dt);continue;}
    const sy=surfaceY(m.pos[0],m.pos[2],m.pos[1]);if(sy<0){m.oceanW=false;m.bPitch=(m.bPitch||0)*0.9;m.bRoll=(m.bRoll||0)*0.9;continue;}
    const of=oceanFactor(m.pos[0],m.pos[2],sy);m.oceanW=true;
    const fx=Math.sin(m.yaw),fz=-Math.cos(m.yaw),rx=Math.cos(m.yaw),rz=Math.sin(m.yaw);
    const H=(dx,dz)=>oceanHeight(m.pos[0]+dx,m.pos[2]+dz,t,sy,oceanFactor(m.pos[0]+dx,m.pos[2]+dz,sy));
    const hb=H(fx*0.85,fz*0.85),hs=H(-fx*0.85,-fz*0.85),hr=H(rx*0.5,rz*0.5),hl=H(-rx*0.5,-rz*0.5),hc=H(0,0);
    m.bilge=m.bilge||0;const target=(hc*2+hb+hs+hr+hl)/6-0.1-m.bilge*0.3-(m.sinking?m.sinkT*0.9:0);
    if(m.by===undefined){m.by=m.pos[1];m.bvy=0;m.bPitch=0;m.bvp=0;m.bRoll=0;m.bvr=0;m.lastOff=null;}
    m.bvy+=((target-m.by)*14-m.bvy*3.0)*dt;m.by+=m.bvy*dt;
    if(Math.abs(m.by-m.pos[1])>3)m.by=target;
    m.pos[1]=m.by;m.vel[1]=0;
    const tp=Math.atan2(hb-hs,1.7)-(m.sinking?Math.min(0.5,m.sinkT*0.4):0),tr=Math.atan2(hr-hl,1.0);
    // water spills over the rails wherever the sea stands higher than the side of the boat
    const rail=m.by+0.5,sp=Math.sin(m.bPitch),sr=Math.sin(m.bRoll);
    const over=Math.max(0,hb-(rail+sp*0.85))+Math.max(0,hs-(rail-sp*0.85))+Math.max(0,hr-(rail+sr*0.45))+Math.max(0,hl-(rail-sr*0.45));
    const before=m.bilge;m.bilge=Math.min(1,m.bilge+over*0.12*dt+(typeof weather!=='undefined'?weather.rain*0.0015*dt:0));
    if(over>0.02&&Math.random()<dt*8)oceanSpray(m.pos[0],m.by+0.45,m.pos[2],3,1.2);
    if(m.rider===player){if(before<0.25&&m.bilge>=0.25)toast('ボートに水が入ってきた！');if(before<0.7&&m.bilge>=0.7)toast('このままだと沈む！ バケツで水をくみ出そう');}
    if(m.bilge>=1&&!m.sinking){m.sinking=true;m.sinkT=0;if(m.rider===player)toast('ボートが沈んでいく…');sfx.splash&&sfx.splash(true);}
    if(m.sinking){m.sinkT+=dt;if(m.sinkT>1.2&&m.rider===player)dismount();if(m.sinkT>2.6){m.sunk=true;m.sinking=false;continue;}}
    m.bvp+=((tp-m.bPitch)*20-m.bvp*4.2)*dt;m.bPitch+=m.bvp*dt;m.bvr+=((tr-m.bRoll)*22-m.bvr*4.6)*dt;m.bRoll+=m.bvr*dt;
    // the orbit of the water rocks the boat back and forth
    oceanOffset(m.pos[0],m.pos[2],t,of,_oo);if(m.lastOff){const ddx=(_oo[0]-m.lastOff[0])*0.5,ddz=(_oo[2]-m.lastOff[1])*0.5;
      if(!SOLID[world.getBlock(Math.floor(m.pos[0]+ddx),Math.floor(m.pos[1]+0.3),Math.floor(m.pos[2]+ddz))]){m.pos[0]+=ddx;m.pos[2]+=ddz;}}
    m.lastOff=[_oo[0],_oo[2]];
    // rowing: the stroke runs while the rider is moving; a slam into a wave throws spray off the bow
    const k=m.ctl&&m.rider===player?Math.hypot(m.ctl.x,m.ctl.z):0;m.rowP=(m.rowP||0)+dt*(k>0.1?5.2:0.0);m.rowK=lerp(m.rowK||0,k>0.1?1:0,1-Math.exp(-4*dt));
    const inW=Math.cos(m.rowP)<0&&m.rowK>0.5;if(inW&&!m.oarIn){for(const s of[-1,1])oceanSpray(m.pos[0]+rx*s*1.35,hc,m.pos[2]+rz*s*1.35,8,1.4);}m.oarIn=inW;
    m.slamT=(m.slamT||0)-dt;const bowY=m.by+Math.sin(m.bPitch)*0.85;
    if(m.slamT<=0&&(m.bvy<-1.4||hb-bowY>0.42)){m.slamT=0.4;m.bilge=Math.min(1,m.bilge+0.006+OCEAN.h*0.012);if(m.rider===player&&camMode===0)waterDrops(0.5+OCEAN.h*0.5);oceanSpray(m.pos[0]+fx*0.95,hb,m.pos[2]+fz*0.95,18+OCEAN.h*26,2.2+OCEAN.h*1.4);}
  }
}
function oceanSpray(x,y,z,n,up){for(let i=0;i<n;i++){if(particles.length>900)particles.shift();
  particles.push({x:x+(Math.random()-0.5)*0.4,y:y+0.05,z:z+(Math.random()-0.5)*0.4,vx:(Math.random()-0.5)*2.2,vy:up*(0.45+Math.random()*0.7),vz:(Math.random()-0.5)*2.2,life:0.5+Math.random()*0.5,tile:T.SNOW,u:0.5,v:0.5,s:0.035+Math.random()*0.03,smoke:false});}}

// bailing: a bucket takes water out of the boat
function bailBoat(m){if(!m||!m.def||!m.def.boat||!(m.bilge>0.03)||m.sunk)return false;m.bilge=Math.max(0,m.bilge-0.22);swapHeld(I.WATER_BUCKET);sfx.splash&&sfx.splash(false);
  oceanSpray(m.pos[0],m.pos[1]+0.6,m.pos[2],10,2);toast('ボートの水をくみ出した（残り '+Math.round(m.bilge*100)+'%）');startSwing();return true;}
// ---------------------------------------------------------------- first person: water drops on the screen when spray or a wave hits your face
const DROPS={cv:null,g:null,list:[],film:0,wasUnder:false,wasWet:false,sprayCD:0,s:1};
function dropsCanvas(){
  if(!DROPS.cv){const c=document.createElement('canvas');c.id='drops';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';document.body.appendChild(c);DROPS.cv=c;DROPS.g=c.getContext('2d');}
  const c=DROPS.cv,k=Math.min(1,devicePixelRatio||1),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}DROPS.s=Math.max(w,h)/1280;
}
function waterDrops(k){
  if(camMode!==0)return;dropsCanvas();const W=DROPS.cv.width,H=DROPS.cv.height,s=DROPS.s,n=Math.round(8+k*38);
  for(let i=0;i<n&&DROPS.list.length<160;i++){const big=Math.random()<0.18+0.25*k,r=(big?9+Math.random()*16:2.5+Math.random()*6)*s*(0.7+0.5*k);
    DROPS.list.push({x:Math.random()*W,y:Math.random()*H*0.95,r,vy:0,life:2.2+Math.random()*3.5,stick:big?0.15+Math.random()*0.6:99,trail:0,wob:Math.random()*6.28,sq:0.8+Math.random()*0.35,rot:(Math.random()-0.5)*0.8});}
  DROPS.film=Math.max(DROPS.film,0.35+0.55*k);
}
function tickDrops(dt){
  const p=player;
  if(state==='play'&&world&&!p.dead){
    const under=!!p.headWater;if(DROPS.wasUnder&&!under)waterDrops(0.75);DROPS.wasUnder=under;
    if(oceanOn()&&!under&&camMode===0){const e=eyePos([0,0,0]),sy=surfaceY(e[0],e[2],e[1]-1);
      if(sy>=0){const h=oceanHeight(e[0],e[2],gameTime,sy,oceanFactor(e[0],e[2],sy)),wet=e[1]<h+0.08;if(wet&&!DROPS.wasWet)waterDrops(1);DROPS.wasWet=wet;if(wet)DROPS.film=Math.max(DROPS.film,0.85);}
      DROPS.sprayCD-=dt;if(DROPS.sprayCD<=0)for(const q of particles){if(q.tile!==T.SNOW||q.vy<-0.5)continue;const dx=q.x-e[0],dy=q.y-e[1],dz=q.z-e[2];if(dx*dx+dy*dy+dz*dz<0.45){waterDrops(0.22);DROPS.sprayCD=0.35;break;}}}
  }
  if(!DROPS.cv)return;const g=DROPS.g,W=DROPS.cv.width,H=DROPS.cv.height,s=DROPS.s;
  g.clearRect(0,0,W,H);
  if(camMode!==0||state==='title'){DROPS.list.length=0;DROPS.film=0;return;}
  if(state!=='play')dt=0;
  if(DROPS.film>0.005){const a=DROPS.film;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(205,232,240,${a*0.12})`);gr.addColorStop(1,`rgba(150,195,210,${a*0.22})`);g.fillStyle=gr;g.fillRect(0,0,W,H);DROPS.film=Math.max(0,DROPS.film-dt*0.45);}
  const L=DROPS.list;
  for(let i=L.length-1;i>=0;i--){const d=L[i];d.life-=dt;
    // big drops cling for a moment, then run down the glass leaving a thin trail
    if(d.stick<99){d.stick-=dt;if(d.stick<=0){d.vy+=(70+d.r*9)*s*dt;d.vy*=0.985;d.y+=d.vy*dt;d.x+=Math.sin(d.y*0.05+d.wob)*0.35*s;d.trail=Math.min(d.trail+d.vy*dt,260*s);
        if(Math.random()<dt*6&&L.length<200)L.push({x:d.x+(Math.random()-0.5)*d.r*0.4,y:d.y-d.r*1.2,r:d.r*(0.18+Math.random()*0.16),vy:0,life:1+Math.random()*1.5,stick:99,trail:0,wob:0});}}
    const a=Math.min(1,d.life/0.9);if(d.life<=0||d.y-d.trail>H+d.r){L.splice(i,1);continue;}
    if(d.trail>2){const tw=d.r*0.42;g.fillStyle=`rgba(210,235,245,${0.10*a})`;g.beginPath();g.moveTo(d.x-tw,d.y);g.lineTo(d.x-tw*0.5,d.y-d.trail);g.lineTo(d.x+tw*0.5,d.y-d.trail);g.lineTo(d.x+tw,d.y);g.fill();}
    // a drop works like a tiny lens: it shows the scene upside down, dark sea on top, bright sky below
    const rx=d.r*(d.sq||1),ry=d.r*(d.vy>5?1.3:1)/(d.sq||1)*1.05,rot=d.vy>5?0:(d.rot||0);
    g.save();g.translate(d.x,d.y);g.rotate(rot);
    const lg=g.createLinearGradient(0,-ry,0,ry);lg.addColorStop(0,`rgba(16,46,58,${0.30*a})`);lg.addColorStop(0.45,`rgba(60,110,125,${0.16*a})`);lg.addColorStop(0.8,`rgba(225,242,248,${0.26*a})`);lg.addColorStop(1,`rgba(240,250,252,${0.12*a})`);
    g.fillStyle=lg;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();
    const rg=g.createRadialGradient(0,0,Math.min(rx,ry)*0.55,0,0,Math.max(rx,ry));rg.addColorStop(0,'rgba(10,30,38,0)');rg.addColorStop(0.85,`rgba(10,30,38,${0.18*a})`);rg.addColorStop(1,'rgba(10,30,38,0)');
    g.fillStyle=rg;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();
    g.fillStyle=`rgba(255,255,255,${0.75*a})`;g.beginPath();g.ellipse(-rx*0.34,-ry*0.42,Math.max(0.8,rx*0.16),Math.max(0.6,ry*0.1),-0.6,0,6.2832);g.fill();
    g.fillStyle=`rgba(255,255,255,${0.28*a})`;g.beginPath();g.ellipse(rx*0.1,ry*0.62,rx*0.45,ry*0.16,0,0,6.2832);g.fill();
    if(d.vy>5){g.fillStyle=`rgba(40,80,95,${0.2*a})`;g.beginPath();g.moveTo(-rx*0.5,-ry*0.7);g.quadraticCurveTo(0,-ry*1.9,rx*0.5,-ry*0.7);g.fill();}
    g.restore();}
}
// 影法師 trail violet sparks so they read as a creature even from behind, not as a broken shadow
function mobAuraFx(dt){
  for(const m of mobs){if(m.type!=='shadow'||m.deathT>0)continue;const dx=m.pos[0]-player.pos[0],dz=m.pos[2]-player.pos[2];if(dx*dx+dz*dz>40*40)continue;
    if(Math.random()<dt*7){if(particles.length>900)particles.shift();
      particles.push({x:m.pos[0]+(Math.random()-0.5)*0.9,y:m.pos[1]+0.3+Math.random()*2.2,z:m.pos[2]+(Math.random()-0.5)*0.9,vx:(Math.random()-0.5)*0.6,vy:-0.2-Math.random()*0.4,vz:(Math.random()-0.5)*0.6,life:0.9+Math.random()*0.6,tile:T.SHADOW_PEARL,u:0.4,v:0.4,s:0.045,smoke:false,glow:true});}}
}

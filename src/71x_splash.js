// ================================================================ water hitting blocks: 12 ways to splash (飛び散る) and 12 ways to bounce (跳ねる)
// Where water meets a block something moves: a waterfall landing on stone, a flood front running into a wall, waves
// slapping a shore, a rock or the edge of sea ice. Each time one of 24 different motions is played, never the same one twice
// in a row in the same place, and each motion is its own: crowns, jets, fans, mist, spirals, skipping and splitting drops...
MODHOOK.tex.push(()=>{
  sprite('WD_DROP',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,(y-8.2)*0.92);if(d<5.6)S.set(x,y,d<1.6&&x<8&&y<8?[250,252,255]:d<3.8?[176,214,252]:[120,172,236]);}S.set(6,5,[255,255,255]);});
  sprite('WD_STREAK',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const w=y<12?2.2*(y/12):2.2*(1-(y-12)/4);if(Math.abs(x-7.5)<w)S.set(x,y,y<4?[236,246,255]:[150,196,246]);}});
  sprite('WD_FOAM',S=>{const rr=mulberry32(771);for(let k=0;k<26;k++){const a=rr()*Math.PI*2,d=rr()*5,x=7.5+Math.cos(a)*d,y=7.5+Math.sin(a)*d,c=rr()<0.3?[214,230,240]:[246,250,252];S.set(x,y,c);S.set(x+1,y,c);S.set(x,y+1,c);S.set(x+1,y+1,c);}});
  sprite('WD_MIST',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d<3.5||(d<6.8&&((x+y)&1)===0&&hash3(x,y,0,772)<1-(d-3.5)/3.6))S.set(x,y,[226,238,248]);}});
  sprite('WD_RING',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d>5.6&&d<7.4)S.set(x,y,d<6.5?[236,246,255]:[170,210,246]);}});
  sprite('WD_BUBBLE',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d>4.4&&d<6.2)S.set(x,y,[210,236,252]);}S.set(5,5,[255,255,255]);S.set(6,5,[255,255,255]);S.set(5,6,[255,255,255]);});
});
const WFX={t:0,falls:new Map(),seen:new Map(),lastS:-1,lastH:-1,count:[new Array(12).fill(0),new Array(12).fill(0)]};
const WR=Math.random,WSC=2.2;   // WSC: drops are drawn a little larger than life so that they read on screen
function wq(o){const lim=(typeof LITH!=='undefined'&&LITH.on)?450:900;if(particles.length>lim)particles.shift();
  const q=Object.assign({life:1,s:0.06,tile:T.WD_DROP,u:0,v:0,full:true,vx:0,vy:0,vz:0,g:16,dr:0,fl:null,b:0.5,nb:0,bf:0.8,t:0},o);q.s*=WSC;if(q.grow)q.grow*=WSC;if(!q.fn)q.fn=wBall;particles.push(q);return q;}
const wSolid=(x,y,z)=>SOLID[world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z))];
// the usual motion: gravity and drag; it bounces off its floor (the water surface or the ground) and off blocks, nb more times
function wBall(q,dt){q.t+=dt;if(q.delay>0){q.delay-=dt;q.hide=q.delay>0;if(q.hide)return;}
  const k=q.dr?Math.exp(-q.dr*dt):1;q.vx*=k;q.vz*=k;q.vy=q.vy*k-q.g*dt;if(q.pre)q.pre(q,dt);
  const nx=q.x+q.vx*dt;if(wSolid(nx,q.y,q.z)){q.vx=-q.vx*(q.b||0.4);if(q.onW)q.onW(q);}else q.x=nx;
  const nz=q.z+q.vz*dt;if(wSolid(q.x,q.y,nz)){q.vz=-q.vz*(q.b||0.4);if(q.onW)q.onW(q);}else q.z=nz;
  const ny=q.y+q.vy*dt,land=q.vy<0&&((q.fl!==null&&ny<q.fl)||wSolid(q.x,ny,q.z));
  if(land){if(q.nb>0){q.nb--;q.vy=-q.vy*q.b;q.vx*=q.bf;q.vz*=q.bf;if(q.fl!==null)q.y=Math.max(q.y,q.fl);if(q.onB)q.onB(q);}else{q.life=0;if(q.onL)q.onL(q);}}
  else q.y=ny;
  if(q.grow)q.s=Math.max(0.005,q.s+q.grow*dt);}
// a ripple ring spreading on the surface
function wRing(x,y,z,s0,grow,life){wq({x,y:y+0.012,z,s:s0,tile:T.WD_RING,flat:true,life:life||0.6,fn:(q,dt)=>{q.s+=grow*WSC*dt;}});}
function wDir(dx,dz){if(!dx&&!dz){const a=WR()*Math.PI*2;return[Math.cos(a),Math.sin(a)];}const L=Math.hypot(dx,dz);return[dx/L,dz/L];}
const rot=(d,a)=>[d[0]*Math.cos(a)-d[1]*Math.sin(a),d[0]*Math.sin(a)+d[1]*Math.cos(a)];

// ---------------- 飛び散る: twelve splashes
const SPLASH=[
  // 1 crown: a ring of drops thrown out and up evenly
  (x,y,z,d,fl)=>{for(let i=0;i<16;i++){const a=i/16*Math.PI*2,sp=1.6+WR()*0.25;wq({x:x+Math.cos(a)*0.12,y,z:z+Math.sin(a)*0.12,vx:Math.cos(a)*sp,vy:3.1+WR()*0.3,vz:Math.sin(a)*sp,fl,nb:0,life:1.2,s:0.055});}wRing(x,fl,z,0.1,0.9,0.7);},
  // 2 jet: a tight column shooting straight up and falling back
  (x,y,z,d,fl)=>{for(let i=0;i<10;i++)wq({x:x+(WR()-0.5)*0.1,y,z:z+(WR()-0.5)*0.1,vx:d[0]*0.25+(WR()-0.5)*0.2,vy:3.2+i*0.42,vz:d[1]*0.25+(WR()-0.5)*0.2,fl,tile:T.WD_STREAK,sy:1.9,s:0.045+i*0.003,life:1.8});},
  // 3 fan: a flat fan of spray thrown away from the block
  (x,y,z,d,fl)=>{for(let i=0;i<14;i++){const e=rot(d,(i/13-0.5)*2.1),sp=2.4+WR()*1.1;wq({x,y,z,vx:e[0]*sp,vy:1.4+WR()*0.7,vz:e[1]*sp,fl,s:0.05,life:1.1,dr:0.6});}},
  // 4 mist: soft puffs that drift up and away and fade
  (x,y,z,d,fl)=>{for(let i=0;i<12;i++)wq({x:x+(WR()-0.5)*0.5,y:y+WR()*0.3,z:z+(WR()-0.5)*0.5,vx:d[0]*0.5+(WR()-0.5)*0.6,vy:0.3+WR()*0.4,vz:d[1]*0.5+(WR()-0.5)*0.6,g:-0.35,dr:1.4,tile:T.WD_MIST,s:0.1+WR()*0.08,grow:0.09,life:1.4+WR()*0.8});},
  // 5 burst: a fast spray in every direction, stopped short by the air
  (x,y,z,d,fl)=>{for(let i=0;i<20;i++){const a=WR()*Math.PI*2,e=WR()*1.3,sp=4.2+WR()*1.2;wq({x,y,z,vx:Math.cos(a)*Math.cos(e)*sp,vy:Math.sin(e)*sp+0.6,vz:Math.sin(a)*Math.cos(e)*sp,dr:3.6,g:11,fl,s:0.032,life:0.75});}},
  // 6 sheet: a curtain of drops rising along the face of the block
  (x,y,z,d,fl)=>{const t=[-d[1],d[0]];for(let i=0;i<12;i++){const o=(i/11-0.5)*0.9;wq({x:x+t[0]*o,y,z:z+t[1]*o,vx:d[0]*(0.7+WR()*0.3),vy:2.6+WR()*0.7,vz:d[1]*(0.7+WR()*0.3),fl,s:0.05,life:1.2});}},
  // 7 spiral: drops winding outward as they rise
  (x,y,z,d,fl)=>{const a0=WR()*Math.PI*2;for(let i=0;i<14;i++){const ph=a0+i*0.45;wq({x,y,z,cx:x,cz:z,r:0.05,a:ph,vy:2.4+i*0.07,g:6,s:0.05,life:1.1,delay:i*0.03,fl,
      pre:(q,dt)=>{q.a+=7*dt;q.r+=0.9*dt;q.vx=(q.cx+Math.cos(q.a)*q.r-q.x)/dt;q.vz=(q.cz+Math.sin(q.a)*q.r-q.z)/dt;}});}},
  // 8 double crown: a wide crown, then a smaller, taller one inside it
  (x,y,z,d,fl)=>{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;wq({x,y,z,vx:Math.cos(a)*2,vy:2.4,vz:Math.sin(a)*2,fl,s:0.05,life:1.1});}
    for(let i=0;i<8;i++){const a=(i+0.5)/8*Math.PI*2;wq({x,y,z,vx:Math.cos(a)*0.9,vy:4.1,vz:Math.sin(a)*0.9,fl,s:0.06,life:1.4,delay:0.16});}},
  // 9 side lash: spray swept sideways in long arcs, as if by wind
  (x,y,z,d,fl)=>{const s=WR()<0.5?1:-1,w=rot(d,s*1.1);for(let i=0;i<12;i++){const sp=2.8+WR()*1.6;wq({x,y,z,vx:w[0]*sp,vy:1.8+WR()*1.1,vz:w[1]*sp,g:9,fl,s:0.045,life:1.4,pre:(q,dt)=>{q.vx+=w[0]*1.5*dt;q.vz+=w[1]*1.5*dt;}});}},
  // 10 foam spatter: lumps of foam thrown out that settle on the water and fade away
  (x,y,z,d,fl)=>{for(let i=0;i<8;i++){const e=rot(d,(WR()-0.5)*2.6),sp=0.9+WR()*0.9;wq({x,y,z,vx:e[0]*sp,vy:1.3+WR()*0.6,vz:e[1]*sp,fl,tile:T.WD_FOAM,s:0.08+WR()*0.06,life:2.2,nb:0,
      onL:q=>{wq({x:q.x,y:fl+0.014,z:q.z,s:q.s/WSC*1.4,tile:T.WD_FOAM,flat:true,life:1.3,vx:q.vx*0.4,vz:q.vz*0.4,fn:(p,dt)=>{p.x+=p.vx*dt;p.z+=p.vz*dt;p.vx*=0.94;p.vz*=0.94;p.s=Math.max(0.01,p.s-0.09*WSC*dt);}});}});}},
  // 11 star: six arms of drops shooting out flat, each arm a line of drops
  (x,y,z,d,fl)=>{const a0=WR();for(let k=0;k<6;k++){const a=a0+k*Math.PI/3;for(let j=0;j<4;j++){const sp=2.4+j*0.45;wq({x,y,z,vx:Math.cos(a)*sp,vy:1.0+j*0.12,vz:Math.sin(a)*sp,g:10,fl,s:0.04-j*0.004,life:0.9});}}},
  // 12 umbrella: all rise together, open out at the top and come down in a ring
  (x,y,z,d,fl)=>{const a0=WR();for(let i=0;i<16;i++){const a=a0+i/16*Math.PI*2;wq({x,y,z,vx:0,vy:4.3,vz:0,g:12,fl,s:0.05,life:1.6,open:a,
      pre:(q,dt)=>{if(q.open!==null&&q.vy<0.7){q.vx=Math.cos(q.open)*1.6;q.vz=Math.sin(q.open)*1.6;q.open=null;}}});}},
];
// ---------------- 跳ねる: twelve bounces
const HOP=[
  // 1 skipping stone: one drop skims along, each hop shorter, leaving rings
  (x,y,z,d,fl)=>{wq({x,y,z,vx:d[0]*3.0,vy:1.7,vz:d[1]*3.0,fl,b:0.55,bf:0.72,nb:4,s:0.07,life:3,onB:q=>wRing(q.x,fl,q.z,0.05,0.7,0.5)});},
  // 2 ping-pong: bounces up and down on the spot, lower each time
  (x,y,z,d,fl)=>{wq({x,y,z,vy:3.1,fl,b:0.62,nb:5,s:0.075,life:4,onB:q=>wRing(q.x,fl,q.z,0.04,0.5,0.4)});},
  // 3 cascade: hops away and down, as if down a flight of steps
  (x,y,z,d,fl)=>{wq({x,y,z,vx:d[0]*1.3,vy:2.2,vz:d[1]*1.3,fl,b:0.6,bf:0.95,nb:4,s:0.065,life:3,onB:q=>{q.fl-=0.22;}});},
  // 4 split: a drop bounces and splits in two, and the two split again
  (x,y,z,d,fl)=>{const sp=(q,n)=>{for(const s of[-1,1]){const e=rot([q.vx||d[0],q.vz||d[1]],s*0.7),L=Math.hypot(e[0],e[1])||1;wq({x:q.x,y:q.y,z:q.z,vx:e[0]/L*1.2,vy:2.1-n*0.5,vz:e[1]/L*1.2,fl,b:0.5,nb:n>0?1:0,s:q.s/WSC*0.72,life:2,onB:n>0?(p=>{p.nb=0;sp(p,n-1);p.life=0;}):null});}};
    wq({x,y,z,vx:d[0]*0.8,vy:2.8,vz:d[1]*0.8,fl,b:0.5,nb:1,s:0.09,life:2,onB:q=>{sp(q,1);q.life=0;}});},
  // 5 circling hop: a drop hops round in a circle about where the water struck
  (x,y,z,d,fl)=>{const a0=Math.atan2(d[1],d[0]);wq({x:x+Math.cos(a0)*0.45,y,z:z+Math.sin(a0)*0.45,vy:2.0,fl,b:1,nb:5,s:0.06,life:3.5,cx:x,cz:z,a:a0,
      pre:(q,dt)=>{q.a+=3.2*dt;q.vx=(q.cx+Math.cos(q.a)*0.45-q.x)/dt;q.vz=(q.cz+Math.sin(q.a)*0.45-q.z)/dt;},onB:q=>{q.vy=Math.min(q.vy,2.0)*0.85;}});},
  // 6 a swarm of tiny hops
  (x,y,z,d,fl)=>{for(let i=0;i<10;i++){const a=WR()*Math.PI*2,sp=0.5+WR()*0.8;wq({x,y,z,vx:Math.cos(a)*sp,vy:1.3+WR()*0.5,vz:Math.sin(a)*sp,fl,b:0.5,nb:3,g:18,s:0.028,life:2});}},
  // 7 one high bounce: a big drop goes high, lands, rebounds once and ends in a little crown
  (x,y,z,d,fl)=>{wq({x,y,z,vx:d[0]*0.35,vy:5.0,vz:d[1]*0.35,fl,b:0.36,nb:1,s:0.11,life:3,onL:q=>{for(let i=0;i<6;i++){const a=i/6*Math.PI*2;wq({x:q.x,y:fl,z:q.z,vx:Math.cos(a)*0.9,vy:1.6,vz:Math.sin(a)*0.9,fl,s:0.035,life:0.8});}}});},
  // 8 zigzag: each hop turns the other way
  (x,y,z,d,fl)=>{wq({x,y,z,vx:d[0]*1.7,vy:1.8,vz:d[1]*1.7,fl,b:0.62,bf:1,nb:5,s:0.06,life:3.5,side:1,onB:q=>{const e=rot([q.vx,q.vz],q.side*1.2);q.vx=e[0]*0.85;q.vz=e[1]*0.85;q.side=-q.side;}});},
  // 9 rolling: a drop slides over the surface, then hops once and is gone in a ring
  (x,y,z,d,fl)=>{wq({x,y:fl+0.04,z,vx:d[0]*1.9,vy:0,vz:d[1]*1.9,s:0.07,life:2.2,fn:(q,dt)=>{q.t+=dt;if(q.t<0.7){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vx*=0.985;q.vz*=0.985;q.y=fl+0.04+Math.abs(Math.sin(q.t*18))*0.02;return;}
      if(!q.hop){q.hop=1;q.vy=2.2;}q.vy-=16*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;if(q.y<fl&&q.vy<0){q.life=0;wRing(q.x,fl,q.z,0.05,0.8,0.6);}}});},
  // 10 rebound: thrown at the block, it bounces back off its face and lands
  (x,y,z,d,fl)=>{wq({x:x+d[0]*0.3,y:y+0.1,z:z+d[1]*0.3,vx:-d[0]*2.6,vy:1.9,vz:-d[1]*2.6,fl,b:0.55,nb:1,s:0.07,life:2.5,onW:q=>{q.vy=Math.max(q.vy,1.2);}});},
  // 11 chain: every landing kicks a smaller drop on further ahead
  (x,y,z,d,fl)=>{const kick=(px,pz,n,s)=>wq({x:px,y:fl+0.02,z:pz,vx:d[0]*(1.1+0.25*n),vy:1.5+0.2*n,vz:d[1]*(1.1+0.25*n),fl,nb:0,s,life:1.6,onL:q=>{wRing(q.x,fl,q.z,0.04,0.6,0.45);if(n>0)kick(q.x,q.z,n-1,s*0.8);}});kick(x,z,3,0.08);},
  // 12 bubble: a light bubble of foam bounces softly, wobbling, then pops
  (x,y,z,d,fl)=>{const s0=0.1;wq({x,y,z,vx:d[0]*0.6,vy:1.4,vz:d[1]*0.6,g:4,fl,b:0.72,nb:4,tile:T.WD_BUBBLE,s:s0,life:3.5,pre:(q,dt)=>{q.s=s0*WSC*(1+0.18*Math.sin(q.t*22));},
      onL:q=>{for(let i=0;i<7;i++){const a=i/7*Math.PI*2;wq({x:q.x,y:q.y,z:q.z,vx:Math.cos(a)*1.4,vy:0.9+WR()*0.4,vz:Math.sin(a)*1.4,dr:2,g:8,fl,s:0.025,life:0.5});}}});},
];
// play one of the twelve of a kind, never the same one twice in a row
function wPlay(kind,x,y,z,dx,dz,fl){const L=kind?HOP:SPLASH,last=kind?WFX.lastH:WFX.lastS;let i=(WR()*12)|0;if(i===last)i=(i+1+((WR()*11)|0))%12;
  if(kind)WFX.lastH=i;else WFX.lastS=i;WFX.count[kind][i]++;L[i](x,y,z,wDir(dx,dz),fl);return i;}
function wNear(x,y,z,r){const p=player.pos;return Math.abs(x-p[0])<r&&Math.abs(z-p[2])<r&&Math.abs(y-p[1])<r;}
// hooked into the flow: a new waterfall landing, or a flood front running into a block
function waterFx(w,x,y,z,t,kind){if(kind!=='new'||!wNear(x,y,z,36))return;
  const below=w.getBlock(x,y-1,z);
  if(t===9&&SOLID[below]){WFX.falls.set(wKey(x,y,z),{x,y,z,next:0});wPlay(0,x+0.5,y+0.05,z+0.5,0,0,y+0.02);return;}
  if(t>=1&&t<=7)for(const[dx,dz]of FH4){if(SOLID[w.getBlock(x+dx,y,z+dz)]&&!SOLID[w.getBlock(x-dx,y,z-dz)]){const h=waterH(x,y,z);if(WR()<0.55)wPlay(1,x+0.5+dx*0.4,y+h,z+0.5+dz*0.4,-dx,-dz,y+h);return;}}
}
// every frame: keep known waterfalls splashing, and look round for water meeting blocks (shores, rocks, sea ice, walls)
function tickWaterFx(dt){if(!world||state!=='play'||curDim===1)return;WFX.t-=dt;if(WFX.t>0)return;WFX.t=0.1;
  const now=performance.now()/1000,p=player.pos;let budget=3;
  for(const[k,f]of WFX.falls){if(!wNear(f.x,f.y,f.z,40)||wLevel(world,f.x,f.y,f.z)===0||!SOLID[world.getBlock(f.x,f.y-1,f.z)]||world.getBlock(f.x,f.y+1,f.z)!==B.WATER){WFX.falls.delete(k);continue;}
    if(now<f.next||budget<=0)continue;f.next=now+0.28+WR()*0.4;budget--;wPlay(WR()<0.72?0:1,f.x+0.5+(WR()-0.5)*0.3,f.y+0.05,f.z+0.5+(WR()-0.5)*0.3,0,0,f.y+0.02);}
  const ocean=typeof oceanOn==='function'&&oceanOn();
  for(let s=0;s<22&&budget>0;s++){const x=Math.floor(p[0]+(WR()-0.5)*36),z=Math.floor(p[2]+(WR()-0.5)*36);
    let y=-1;for(let yy=Math.floor(p[1])+10;yy>Math.floor(p[1])-16&&yy>1;yy--){if(world.getBlock(x,yy,z)===B.WATER){y=yy;break;}}if(y<0)continue;
    const up=world.getBlock(x,y+1,z);if(up===B.WATER||SOLID[up])continue;
    // a waterfall's foot found by chance: remember it
    if(wLevel(world,x,y,z)===9){let yb=y;while(yb>1&&world.getBlock(x,yb-1,z)===B.WATER)yb--;if(SOLID[world.getBlock(x,yb-1,z)])WFX.falls.set(wKey(x,yb,z),{x,y:yb,z,next:0});continue;}
    for(const[dx,dz]of FH4){const n=world.getBlock(x+dx,y,z+dz),n2=world.getBlock(x+dx,y+1,z+dz);
      if(!(SOLID[n]||SOLID[n2])||n===B.WATER)continue;
      const k=wKey(x,y,z),last=WFX.seen.get(k)||0;if(now-last<1.2)break;
      if(WR()>(ocean?0.5:0.3))break;WFX.seen.set(k,now);if(WFX.seen.size>400)WFX.seen.clear();
      const h=waterH(x,y,z),wave=ocean&&y>=SEA-1;budget--;
      wPlay(wave?(WR()<0.55?0:1):(WR()<0.35?0:1),x+0.5+dx*0.42,y+h,z+0.5+dz*0.42,-dx,-dz,y+h);break;}}
}

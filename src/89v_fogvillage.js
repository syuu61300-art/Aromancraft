// ================================================================ 統合MOD 6 (horror): 霧の村 (The Fog Village)
// A flat, dead moor under fog that never lifts. Bare trees, crumbling stone walls, puddles of mud. In the middle
// stands an abandoned village: broken houses with holes in their roofs and cobwebs in the corners, a well,
// a church tower with a bell, a graveyard, a few blue lanterns still burning. A bell tolls from somewhere.
// Horror mobs:
//   ササヤキ (the Whisperer) — a tall, thin, pale figure in the fog. It does not move while you look at it.
//     Look away, and it comes closer, fast. If it reaches you, it strikes and is gone. Stare at it long enough
//     and it gives up and slips back into the fog.
//   カラッポ (the Hollow) — the villagers that stayed. Slow, empty, they walk the streets at night and attack.
MODHOOK.tex.push(()=>{
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_whisper',{skin:(x,y,r)=>tnz(hash3(x,y,1,6701)<0.15?C(190,192,196):C(216,218,222),r,6),
    face:(x,y,r)=>{const eye=(y===3||y===4)&&(x===2||x===5);const mouth=y===6&&x>1&&x<6;return eye||mouth?C(6,6,8):tnz(C(214,216,220),r,5);},
    robe:(x,y,r)=>tnz(hash3(x>>1,y,2,6702)<0.3?C(40,40,46):C(58,58,64),r,6)});
  tiles('wp_hollow',{skin:(x,y,r)=>tnz(C(120,124,110),r,8),face:(x,y,r)=>{const eye=(y===3)&&(x===2||x===5);return eye?C(10,10,10):tnz(C(126,128,112),r,6);},
    cloth:(x,y,r)=>tnz(hash3(x>>1,y>>1,3,6711)<0.4?C(70,60,48):C(92,80,62),r,8),lamp:(x,y,r)=>C(120,200,255)});
  eggTex('wp_whisper',[216,218,222],[40,40,46]);eggTex('wp_hollow',[92,80,62],[120,124,110]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_whisper','ササヤキ',{hp:60,hw:0.35,hh:2.7,spd:0,kind:'passive',move:'none',model:'wp_whisper',egg:false,drops:[],voice:'none',horror:1,wpOnly:1});
  mdef('wp_hollow','カラッポ',{hp:20,hw:0.3,hh:1.9,spd:0.95,kind:'hostile',dmg:4,move:'walk',sight:14,model:'wp_hollow',egg:false,drops:[[I.ROTTEN,0,2],[I.STRING,0,1]],voice:'groan',burn:true,horror:1,wpOnly:1});
});
MODHOOK.model.wp_whisper=(buf,m,fl,L)=>{const t=MT.wp_whisper,R=mobRoot(m,1),tw=Math.sin(m.t*7)*0.03;
  MB(buf,R,-3,0,-1.5,3,30,1.5,t.robe,fl,L);MB(buf,R,-2.5,30,-1.5,2.5,36,1.5,t.robe,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3.4,35,0),mRZ(s*(0.06+tw)),mRX(0.08)),-0.7,-26,-0.7,0.7,0,0.7,t.skin,fl,L);
  const H=mChain(R,mT(0,36,0),mRZ(0.15+tw),mRY(-clamp(m.headYaw||0,-0.6,0.6)));MB(buf,H,-2.6,0,-2.6,2.6,7,2.6,F6(t.skin,t.face),fl,L);};
MODHOOK.model.wp_hollow=(buf,m,fl,L)=>{const t=MT.wp_hollow,R=mobRoot(m,1),la=legSwing(m,0.5);
  const Bd=mChain(R,mT(0,12,0),mRX(0.18));MB(buf,Bd,-3.5,0,-2,3.5,11,2,t.cloth,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*1.8,12,0),mRX(la*s)),-1.4,-12,-1.4,1.4,0,1.4,t.cloth,fl,L);
  MB(buf,mChain(Bd,mT(-4.5,10,0),mRX(-0.2-la*0.5)),-1.2,-11,-1.2,1.2,0,1.2,t.skin,fl,L);
  const A=mChain(Bd,mT(4.5,10,0),mRX(-1.1));MB(buf,A,-1.2,-11,-1.2,1.2,0,1.2,t.skin,fl,L);MB(buf,mChain(A,mT(0,-12,0)),-1.5,-2.5,-1.5,1.5,0,1.5,t.lamp,fl,L);
  const H=headM(Bd,m,0,11,0,0.3);MB(buf,H,-3.5,0,-3.5,3.5,7,3.5,F6(t.skin,t.face),fl,L);};

function fvGround(w,wx,wz){const n=WPG.N(w,61);return Math.round(SEA+4+WPG.fbm(n,wx,wz,3,1/120)*5+n.noise2(wx/19,wz/19));}
// one village in every 160×160; the one at the centre is always there
function fvVillage(w,gx,gz){const K=gx*100003+gz,C=w._fvV||(w._fvV=new Map());if(C.has(K))return C.get(K);
  const s=(w.seed|0)+6801,r=k=>hash2(gx*19+k*13,gz*23-k*29,s);let V=null;
  if((gx===0&&gz===0)||r(1)<0.45){const cx=gx===0&&gz===0?0:Math.round(gx*160+80+(r(2)-0.5)*60),cz=gx===0&&gz===0?0:Math.round(gz*160+80+(r(3)-0.5)*60);
    V={x:cx,z:cz,houses:[],graves:[],k:r(4)};const n=8+((r(5)*5)|0);
    for(let i=0;i<n;i++){const a=i/n*6.283+r(10+i)*0.4,d=15+r(30+i)*22,hx=Math.round(cx+Math.cos(a)*d),hz=Math.round(cz+Math.sin(a)*d);
      const wd=5+((r(50+i)*3)|0),dp=5+((r(70+i)*4)|0);V.houses.push({x:hx,z:hz,w:wd,d:dp,a,k:r(90+i),g:fvGround(w,hx,hz)});}
    V.church={x:cx+6,z:cz-9,g:fvGround(w,cx+6,cz-9)};V.well={x:cx-3,z:cz+3,g:fvGround(w,cx-3,cz+3)};
    for(let i=0;i<14;i++)V.graves.push({x:cx+12+(i%5)*2,z:cz-16+Math.floor(i/5)*3,k:r(110+i)});}
  C.set(K,V);return V;}
function fvHouse(w,c,h,s){const x0=h.x-(h.w>>1),z0=h.z-(h.d>>1),x1=x0+h.w-1,z1=z0+h.d-1,y0=h.g,wall=h.k<0.5?B.SPRUCE_PLANKS:B.DARK_OAK_PLANKS,R=(a,b,cc)=>hash3(a,b,cc,s+77);
  const door=Math.abs(Math.cos(h.a))>Math.abs(Math.sin(h.a))?(Math.cos(h.a)>0?'w':'e'):(Math.sin(h.a)>0?'n':'s');
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    WPG.set(c,x,y0,z,R(x,y0,z)<0.15?B.COARSE_DIRT:wall);for(let y=y0-3;y<y0;y++)WPG.set(c,x,y,z,B.COBBLE);
    for(let y=y0+1;y<=y0+4;y++)WPG.set(c,x,y,z,0);
    const edge=x===x0||x===x1||z===z0||z===z1,corner=(x===x0||x===x1)&&(z===z0||z===z1);
    if(edge)for(let y=y0+1;y<=y0+3;y++){
      const isDoor=y<y0+3&&((door==='w'&&x===x0&&z===h.z)||(door==='e'&&x===x1&&z===h.z)||(door==='n'&&z===z0&&x===h.x)||(door==='s'&&z===z1&&x===h.x));if(isDoor)continue;
      if(!corner&&R(x,y,z)<0.17-(y===y0+1?0.1:0))continue;   // broken walls
      const win=!corner&&y===y0+2&&((x+z)%3===0);WPG.set(c,x,y,z,corner?B.DARK_OAK_LOG:y===y0+1?B.COBBLE:win?(R(x,y+9,z)<0.5?B.GLASS_PANE:0):wall);}
    if(R(x,y0+4,z)>0.28)WPG.set(c,x,y0+4,z,B.SPRUCE_P_SLAB);   // a roof with holes in it
    if(!edge&&corner===false&&(x===x0+1||x===x1-1)&&(z===z0+1||z===z1-1)&&R(x,z,3)<0.6)WPG.set(c,x,y0+3,z,B.COBWEB);}
  if(h.k>0.6)WPG.set(c,x0+1,y0+1,z0+1,B.BARREL);if(h.k<0.25)WPG.set(c,x1-1,y0+1,z1-1,B.CRAFT);}
wpDef({id:'fog',cat:'horror',name:'霧の村',icon:'eye',
  desc:'晴れることのない霧に包まれた、枯れた荒れ野の廃村。屋根に穴のあいた家、教会の鐘楼、井戸と墓地。どこかで鐘が鳴る。[[eye]] ササヤキ：見ている間は動かないが、目を離すと一気に近づいてきて襲う。じっと見つめ続けると霧に消える。夜は空っぽの村人「カラッポ」が通りを歩き回る。',
  opts:[{k:'thick',label:'霧の濃さ',def:'mid',vals:[['low','薄い'],['mid','濃い'],['high','とても濃い']]},
        {k:'freq',label:'ササヤキの出現',def:'mid',vals:[['low','たまに'],['mid','ふつう'],['high','よく']]},
        {k:'hollow',label:'カラッポ',def:'on',vals:[['on','出る'],['off','出ない']]}],
  noVanilla:true,biome:()=>BI.PLAINS,
  spawn(w){const V=fvVillage(w,0,0);return[V.x+0.5,fvGround(w,V.x,V.z)+1,V.z+0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,62),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,g=fvGround(w,wx,wz),pat=n.noise2(wx/15,wz/15);BL[bidx(x,0,z)]=B.BEDROCK;
      for(let y=1;y<=g;y++)BL[bidx(x,y,z)]=y===g?(pat>0.45?B.MUD:pat>0.1?B.GRASS_DRY:pat>-0.25?B.COARSE_DIRT:B.PODZOL):y>g-3?B.DIRT:w.ore(wx,y,wz);
      if(pat>0.62)BL[bidx(x,g,z)]=B.WATER;
      const f=hash2(wx,wz,s+1);if(g+1<H&&pat<=0.62){if(f<0.07)BL[bidx(x,g+1,z)]=B.DEAD_BUSH;else if(f<0.13)BL[bidx(x,g+1,z)]=B.TALLGRASS;}}
    // dead trees and old field walls
    WPG.cells(c,14,4,(gx,gz)=>{const r=k=>hash2(gx*5+k,gz*7+k,s+3);if(r(1)>0.45)return;const tx=gx*14+((r(2)*12)|0),tz=gz*14+((r(3)*12)|0),g=fvGround(w,tx,tz),h=5+((r(4)*5)|0);
      for(let y=1;y<=h;y++)WPG.set(c,tx,g+y,tz,B.DARK_OAK_LOG);
      for(let k=0;k<3;k++){const a=r(5+k)*6.283,by=g+3+k*Math.max(1,(h-3)/3|0);for(let i=1;i<=2+((r(8+k)*2)|0);i++)WPG.set(c,tx+Math.round(Math.cos(a)*i),by+Math.round(i*0.6),tz+Math.round(Math.sin(a)*i),B.STRIP_DARK_OAK_LOG,true);}});
    WPG.cells(c,40,20,(gx,gz)=>{const r=k=>hash2(gx*9+k,gz*3+k,s+4);if(r(1)>0.5)return;const x0=gx*40+((r(2)*30)|0),z0=gz*40+((r(3)*30)|0),along=r(4)<0.5;
      for(let i=0;i<20;i++){if(hash2(x0+i,z0,s+5)<0.2)continue;const x=along?x0+i:x0,z=along?z0:z0+i;if(!WPG.inChunk(c,x,z))continue;WPG.set(c,x,fvGround(w,x,z)+1,z,hash2(x,z,s+6)<0.4?B.MOSSY_WALL:B.COBBLE_WALL);}});
    // the village
    WPG.cells(c,160,70,(gx,gz)=>{const V=fvVillage(w,gx,gz);if(!V||Math.abs(V.x-bx-8)>70||Math.abs(V.z-bz-8)>70)return;
      for(const h of V.houses){for(let i=0;i<=40;i++){const f=i/40,px=Math.round(V.x+(h.x-V.x)*f),pz=Math.round(V.z+(h.z-V.z)*f);if(WPG.inChunk(c,px,pz)){const g=fvGround(w,px,pz);WPG.set(c,px,g,pz,hash2(px,pz,s+7)<0.5?B.GRAVEL:B.DIRT_PATH);WPG.set(c,px,g+1,pz,0);}}}
      for(const h of V.houses)if(Math.abs(h.x-bx-8)<14&&Math.abs(h.z-bz-8)<14)fvHouse(w,c,h,s);
      const ch=V.church;for(let y=-3;y<=16;y++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=ch.x+dx,z=ch.z+dz,edge=Math.abs(dx)===2||Math.abs(dz)===2,yy=ch.g+y;
        if(y<=0){WPG.set(c,x,yy,z,B.STONEBRICK);continue;}const open=(y===1||y===2)&&dx===0&&dz===2,win=(y%5===3)&&(dx===0||dz===0)&&edge;
        WPG.set(c,x,yy,z,edge&&!open?(win?B.IRON_BARS:hash3(x,yy,z,s+8)<0.3?B.MOSSY_STONEBRICK:hash3(x,yy,z,s+9)<0.2?B.CRACKED_STONEBRICK:B.STONEBRICK):(y===16?B.STONEBRICK_SLAB:0));}
      WPG.set(c,ch.x,ch.g+14,ch.z,B.BELL);for(let i=1;i<=13;i++)WPG.set(c,ch.x+1,ch.g+i,ch.z+1,(BLOCKS[B.LADDER].vars||[B.LADDER])[0]);
      const we=V.well;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=we.x+dx,z=we.z+dz;if(dx||dz){WPG.set(c,x,we.g+1,z,B.MOSSY);}else for(let y=we.g-5;y<=we.g;y++)WPG.set(c,x,y,z,B.WATER);}
      for(const gv of V.graves){const g=fvGround(w,gv.x,gv.z);WPG.set(c,gv.x,g,gv.z,B.COARSE_DIRT);WPG.set(c,gv.x,g,gv.z+1,B.COARSE_DIRT);if(gv.k<0.85)WPG.set(c,gv.x,g+1,gv.z,gv.k<0.5?B.COBBLE_WALL:B.STONE_SLAB);}
      for(let i=0;i<6;i++){const a=i/6*6.283+V.k,lx=Math.round(V.x+Math.cos(a)*10),lz=Math.round(V.z+Math.sin(a)*10);if(hash2(lx,lz,s+11)<0.4)continue;const g=fvGround(w,lx,lz);
        WPG.set(c,lx,g+1,lz,B.DARK_OAK_FENCE);WPG.set(c,lx,g+2,lz,B.DARK_OAK_FENCE);WPG.set(c,lx,g+3,lz,B.SOUL_LANTERN);}});
    c.spawns=[];},
  sky(b){const g=0.42*b.dayLight+0.02;b.zen=mixc(b.zen,[g,g,g*1.04],0.8);b.hor=mixc(b.hor,[g*1.05,g*1.05,g*1.08],0.85);b.dayLight*=0.72;b.sunset*=0.2;},
  fog(s,e,col){const k=wpOpt('fog','thick'),end=k==='high'?15:k==='low'?34:22,d=skyState().day,c=mixc([0.02,0.02,0.025],[0.52,0.54,0.56],d);return[1,Math.min(e,end),c,6];},
  light(amb,lc){const m=(amb[0]+amb[1]+amb[2])/3*0.8;amb[0]=m;amb[1]=m;amb[2]=m*1.05;lc[0]*=0.6;lc[1]*=0.6;lc[2]*=0.62;},
  vignette:()=>0.55,
  tick(dt){const p=player.pos,day=skyState().day;
    // the bell
    FVT.bell-=dt;if(FVT.bell<=0){FVT.bell=45+Math.random()*80;const a=Math.random()*6.283,q=[p[0]+Math.cos(a)*40,p[1]+12,p[2]+Math.sin(a)*40];
      for(let i=0;i<3;i++)wpSnd(q,[{type:'sine',f:196,dur:4,g:0.16,at:i*2.4},{type:'sine',f:392.5,dur:2.6,g:0.06,at:i*2.4},{type:'sine',f:587,dur:1.6,g:0.03,at:i*2.4},{type:'triangle',f:99,dur:3.5,g:0.08,at:i*2.4}],0.9);}
    // whispers in the fog, footsteps that are not yours
    FVT.wh-=dt;if(FVT.wh<=0){FVT.wh=8+Math.random()*16;const a=Math.random()*6.283,q=[p[0]+Math.cos(a)*6,p[1]+1.5,p[2]+Math.sin(a)*6];
      wpSnd(q,[{n:1,buf:'white',type:'bandpass',f:1800,f2:900,q:6,dur:0.5,g:0.05,a:0.12},{n:1,buf:'white',type:'bandpass',f:2400,f2:1300,q:7,dur:0.4,g:0.04,a:0.1,at:0.55},{n:1,buf:'white',type:'bandpass',f:1500,f2:2100,q:6,dur:0.6,g:0.04,a:0.15,at:1.0}],0.6);}
    const moving=Math.hypot(player.vel[0],player.vel[2])>1;if(moving)FVT.walk=1.2;else if(FVT.walk>0){FVT.walk-=dt;if(FVT.walk<=0&&Math.random()<0.25){const b=[p[0]-Math.sin(player.yaw)*4,p[1],p[2]+Math.cos(player.yaw)*4];
      for(let i=0;i<3;i++)wpSnd(b,[{n:1,buf:'brown',type:'lowpass',f:420,dur:0.12,g:0.22,at:i*0.55}],0.2);}}
    fvWhisperer(dt,day);},
  mobs(dt,sky){FVT.s-=dt;if(FVT.s>0)return;FVT.s=5;if(!gameRules.doMobSpawning||difficulty===0)return;
    if(wpOpt('fog','hollow')==='on'&&sky.day<0.35&&wpCount(m=>m.type==='wp_hollow',50)<5){const q=wpGroundNear(16,30);if(q)addMob('wp_hollow',q[0],q[1],q[2]);}},
});
const FVT={bell:20,wh:6,walk:0,s:3,next:30};
function fvWhisperer(dt,day){const fr=wpOpt('fog','freq'),base=fr==='high'?28:fr==='low'?110:60;
  let W=null;for(const m of mobs)if(m.type==='wp_whisper'&&m.deathT<=0){W=m;break;}
  if(!W){FVT.next-=dt*(day<0.35?1.6:1);if(FVT.next>0||player.dead||difficulty===0)return;FVT.next=base*(0.7+Math.random()*0.6);
    // appear behind you, at the edge of what the fog lets you see
    for(let k=0;k<12;k++){const a=player.yaw+Math.PI+(Math.random()-0.5)*2.2,d=15+Math.random()*7,x=player.pos[0]+Math.sin(a)*d,z=player.pos[2]-Math.cos(a)*d,y=wpGroundY(x,z);
      if(y<2||world.getBlock(Math.floor(x),y,Math.floor(z))||world.getBlock(Math.floor(x),y+2,Math.floor(z)))continue;W=addMob('wp_whisper',x,y,z);if(W){W.persist=true;W.wpSeen=0;}break;}return;}
  const dx=player.pos[0]-W.pos[0],dz=player.pos[2]-W.pos[2],d=Math.hypot(dx,dz);W.yaw=Math.atan2(dx,-dz);W.headYaw=0;
  const seen=wpLooking([W.pos[0],W.pos[1]+2.2,W.pos[2]],0.82)&&d<30;
  if(seen){W.wpSeen+=dt;if(W.wpSeen>(d<8?2.2:4)){wpSnd(W.pos,[{n:1,buf:'white',type:'bandpass',f:3000,f2:600,q:3,dur:0.9,g:0.12,a:0.05}],0.6);puff(W.pos[0],W.pos[1]+1,W.pos[2],12,0.1);W.deathT=0.01;mobs.splice(mobs.indexOf(W),1);FVT.next=base*0.5;}
    return;}
  W.wpSeen=Math.max(0,W.wpSeen-dt*0.5);if(d>60){mobs.splice(mobs.indexOf(W),1);return;}
  // it moves only while you are not looking: in quick, silent steps
  const sp=d>10?9:6.5,st=Math.min(d-1.1,sp*dt);if(st>0){const nx=W.pos[0]+dx/d*st,nz=W.pos[2]+dz/d*st,ny=wpGroundY(nx,nz);if(ny>0&&Math.abs(ny-W.pos[1])<4){W.pos[0]=nx;W.pos[2]=nz;W.pos[1]=ny;}}
  if(d<1.6&&!player.dead){W.deathT=0.01;mobs.splice(mobs.indexOf(W),1);FVT.next=base;wpFlash('235,235,240',1.4);
    wpSnd(null,[{n:1,buf:'white',type:'bandpass',f:2600,f2:900,q:2,dur:0.8,g:0.4,a:0.01},{type:'sawtooth',f:740,f2:180,dur:0.7,g:0.12,bp:1400,q:2},{type:'square',f:93,f2:60,dur:0.6,g:0.1}],0.4);
    if(mode==='survival'&&typeof hurt==='function')hurt(difficulty>=3?9:6,'mob');}
  else if(d<12&&Math.random()<dt*0.8)wpSnd(W.pos,[{n:1,buf:'white',type:'bandpass',f:2000+Math.random()*800,q:8,dur:0.35,g:0.06,a:0.1}],0.5);}

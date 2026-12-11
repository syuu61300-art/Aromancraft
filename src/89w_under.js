// ================================================================ 統合MOD 7 (horror): 無限の地下 (The Endless Underground)
// There is no surface: a bedrock roof closes the world and below it everything is rock, hollowed into huge
// caverns, winding tunnels and bottomless chasms. Underground lakes, lava at the very bottom, forests of dripstone,
// patches of sculk, amethyst geodes, old mine corridors with rails and rotten posts, and here and there a cluster of
// glowing mushrooms — the only light there is. You start in a small lit room with a few torches.
// Horror mobs:
//   キキミミ (the Listener) — blind, it hunts by sound. Running, jumping, digging and fighting carry far;
//     walking carries a little; sneaking makes no sound at all. It clicks as it moves, so you can hear it coming.
//     It squeezes through rock when it has to.
//   ムシクイ (Rock-eaters) — small grey crawlers that come out of the dark in groups.
MODHOOK.tex.push(()=>{
  P('WP_GLOWSHROOM_T',(x,y,r)=>{const cap=y<7&&Math.abs(x-7.5)<6-y*0.4,st=y>=7&&y<15&&x>=7&&x<=8;if(cap)return tnz(hash3(x,y,1,6901)<0.25?[220,255,250]:[90,230,210],r,10);if(st)return[200,220,200];
    const cap2=y>=8&&y<11&&Math.abs(x-3)<2.5-(y-8)*0.6,st2=y>=10&&y<15&&x===3;if(cap2)return[90,230,210];if(st2)return[200,220,200];return CLEAR;});
  P('WP_DUST',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[170,170,160,Math.round(110*(1-d))];});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_listener',{skin:(x,y,r)=>tnz(hash3(x>>1,y>>1,2,6911)<0.3?C(150,140,132):C(176,166,156),r,8),
    face:(x,y,r)=>{const m=y>=4&&y<=6&&x>=1&&x<=6;return m?(x%2?C(240,236,220):C(40,10,10)):tnz(C(170,160,150),r,6);},ribs:(x,y,r)=>tnz(y%3===0?C(110,100,96):C(176,166,156),r,6)});
  tiles('wp_bug',{body:(x,y,r)=>tnz(((x+y)>>1)%2?C(110,112,116):C(140,142,146),r,8),face:faceOf(C(120,122,126),C(200,40,40),{ey:3,ex:2})});
  eggTex('wp_listener',[176,166,156],[40,10,10]);eggTex('wp_bug',[140,142,146],[200,40,40]);
});
MODHOOK.items.push(()=>{mk('WP_GLOWSHROOM','光るキノコ',plant({tiles:T.WP_GLOWSHROOM_T,light:8,glow:true}));});
MODHOOK.mobs.push(()=>{
  mdef('wp_listener','キキミミ',{hp:70,hw:0.5,hh:2.3,spd:0,kind:'passive',move:'none',model:'wp_listener',egg:false,drops:[[I.BONE,2,5],[I.ECHO_SHARD||I.FLINT,0,1]],voice:'none',horror:1,wpOnly:1});
  mdef('wp_bug','ムシクイ',{hp:6,hw:0.3,hh:0.35,spd:1.6,kind:'hostile',dmg:2,move:'walk',sight:12,model:'wp_bug',egg:false,drops:[[I.FLINT,0,1]],voice:'click',horror:1,wpOnly:1});
});
MODHOOK.model.wp_listener=(buf,m,fl,L)=>{const t=MT.wp_listener,R=mobRoot(m,1),la=Math.sin(m.walk*1.6)*0.6*Math.min(1,m.wpSpd||0),hunt=m.wpHunt?1:0;
  const Bd=mChain(R,mT(0,18,0),mRX(0.55+hunt*0.25));MB(buf,Bd,-5,0,-3,5,14,3,[t.ribs,t.ribs,t.skin,t.skin,t.skin,t.ribs],fl,L);
  for(const s of[-1,1]){MB(buf,mChain(R,mT(s*3,18,1),mRX(la*s)),-1.5,-18,-1.5,1.5,0,1.5,t.skin,fl,L);
    const A=mChain(Bd,mT(s*6,13,0),mRX(-0.9-la*s*0.8),mRZ(s*0.15));MB(buf,A,-1.2,-20,-1.2,1.2,0,1.2,t.skin,fl,L);for(const k of[-1,0,1])MB(buf,mChain(A,mT(k*0.8,-20,0),mRX(0.3)),-0.3,-5,-0.3,0.3,0,0.3,t.ribs,fl,L);}
  const open=m.wpClick>0?0.5:0.08;const H=mChain(Bd,mT(0,14,-1),mRX(-0.6-hunt*0.2),mRY(Math.sin(m.t*5)*0.25*(m.wpHunt?0:1)));
  MB(buf,H,-3.5,0,-4,3.5,6,3,F6(t.skin,t.face),fl,L);MB(buf,mChain(H,mT(0,0,-3),mRX(open)),-3.2,-2.5,-1,3.2,0,4,t.ribs,fl,L);
  for(const s of[-1,1])MB(buf,mChain(H,mT(s*3.5,4,0),mRZ(s*-0.4)),-0.5,0,-2.5,0.5,5,2.5,t.skin,fl,L);};
MODHOOK.model.wp_bug=(buf,m,fl,L)=>{const t=MT.wp_bug,R=mobRoot(m,1);let S=mChain(R,mT(0,0,-3));
  for(let i=0;i<4;i++){const w=2.2-i*0.35;MB(buf,S,-w,0,0,w,2.4-i*0.3,2,i===0?F6(t.body,t.face):t.body,fl,L);for(const s of[-1,1])MB(buf,mChain(S,mT(s*w,0.5,1),mRZ(s*(0.4+Math.sin(m.walk*3+i)*0.3))),s>0?0:-1.6,-0.2,-0.2,s>0?1.6:0,0.2,0.2,t.body,fl,L);
    S=mChain(S,mT(0,0,2),mRY(Math.sin(m.walk*2-i)*0.25));}};

// the hollows: big caverns ("cheese"), long tunnels ("spaghetti") and chasms; sampled every 4 blocks and blended,
// the same way the usual caves are, so a chunk is quick to make
const UGA=new Float32Array(25*CNY),UGB=new Float32Array(25*CNY),UGC=new Float32Array(25*CNY);
function ugGrid(w,bx,bz){const n=WPG.N(w,71),m=WPG.N(w,72),t=WPG.N(w,73);
  for(let iy=0;iy<CNY;iy++)for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++){const wx=bx+ix*4,y=iy*4,wz=bz+iz*4,k=(iy*5+iz)*5+ix,mid=1-Math.abs(y-58)/62;
    UGA[k]=n.noise3(wx/52,y/30,wz/52)+0.45*n.noise3(wx/19,y/13,wz/19)+mid*0.22;
    UGB[k]=Math.abs(m.noise3(wx/44,y/34,wz/44))+Math.abs(m.noise3(wx/44+100,y/34,wz/44-100));UGC[k]=t.noise3(wx/24,y/16,wz/24);}}
function ugAir(w,wx,y,wz){if(y<=2||y>=118)return false;const n=WPG.N(w,71),m=WPG.N(w,72),mid=1-Math.abs(y-58)/62;
  if(n.noise3(wx/52,y/30,wz/52)+0.45*n.noise3(wx/19,y/13,wz/19)+mid*0.22>0.48)return true;
  if(Math.abs(m.noise3(wx/44,y/34,wz/44))+Math.abs(m.noise3(wx/44+100,y/34,wz/44-100))<0.085)return true;
  return Math.abs(n.noise2(wx/110+50,wz/110-30))<0.018&&y>6&&y<112;}
const UG_ROOM={x:0,y:60,z:0};
wpDef({id:'under',cat:'horror',name:'無限の地下',icon:'search',
  desc:'地上のない世界。岩盤の天井の下はすべて岩で、巨大な空洞と曲がりくねったトンネル、底の見えない裂け目が続く。地底湖、鍾乳石の森、スカルク、アメジストの晶洞、古い坑道。明かりは光るキノコだけ。小さな部屋と松明から始まる。[[search]] キキミミ：目がなく音で狩る。走る・跳ぶ・掘る・戦う音は遠くまで届き、しゃがみ歩きなら気づかれない。カチカチと音を立てて近づき、岩をすり抜けることもある。ムシクイの群れも闇から現れる。',
  opts:[{k:'ear',label:'キキミミの耳',def:'mid',vals:[['mid','ふつう'],['keen','鋭い']]},
        {k:'glow',label:'光るキノコ',gen:1,def:'mid',vals:[['few','少ない'],['mid','ふつう'],['many','多い']]},
        {k:'bugs',label:'ムシクイ',def:'on',vals:[['on','出る'],['off','出ない']]}],
  biome:()=>BI.STONY,
  spawn(w){return[UG_ROOM.x+0.5,UG_ROOM.y+1,UG_ROOM.z+0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,73),s=w.seed|0,gl=wpWO(w,'glow'),gp=gl==='many'?0.04:gl==='few'?0.008:0.018;
    ugGrid(w,bx,bz);const n0=WPG.N(w,71);
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,ix=x>>2,fx=(x&3)/4,iz=z>>2,fz=(z&3)/4,chasm=Math.abs(n0.noise2(wx/110+50,wz/110-30))<0.018;
      for(let y=0;y<H;y++){let id;const iy=y>>2,fy=(y&3)/4;
        if(y===0||y>=H-2)id=B.BEDROCK;
        else if(y>2&&y<118&&(tri(UGA,ix,iy,iz,fx,fy,fz)>0.48||tri(UGB,ix,iy,iz,fx,fy,fz)<0.085||(chasm&&y>6&&y<112)))id=y<=7?B.LAVA:y<=17?B.WATER:0;
        else{const o=w.ore(wx,y,wz);id=y<40&&o===B.STONE?B.DEEPSLATE:o;if(o===B.STONE||o===B.DEEPSLATE||id===B.DEEPSLATE){const v=tri(UGC,ix,iy,iz,fx,fy,fz);if(v>0.55)id=B.TUFF;else if(v<-0.62)id=B.CALCITE;}}
        BL[bidx(x,y,z)]=id;}
      // the floor and roof of each hollow: dripstone, sculk, moss, glowing mushrooms
      for(let y=3;y<H-3;y++){const i=bidx(x,y,z);if(BL[i])continue;const below=BL[bidx(x,y-1,z)],above=BL[bidx(x,y+1,z)];
        const zone=n.noise2(wx/70+y/40,wz/70);
        if(SOLID[below]&&below!==B.LAVA&&below!==B.WATER){const f=hash3(wx,y,wz,s+1);
          if(zone>0.35){BL[bidx(x,y-1,z)]=B.DRIPSTONE;if(f<0.08)BL[i]=B.POINTED_DRIPSTONE;}
          else if(zone<-0.45&&y<36){BL[bidx(x,y-1,z)]=B.SCULK;if(f<0.01)BL[bidx(x,y-1,z)]=B.SCULK_CATALYST;}
          else if(zone>0.1&&zone<0.2){BL[bidx(x,y-1,z)]=B.MOSS;if(f<0.12)BL[i]=B.MOSS_CARPET;}
          else if(f<gp)BL[i]=B.WP_GLOWSHROOM;}
        if(SOLID[above]&&above!==B.BEDROCK){const f=hash3(wx,y,wz,s+2);if(zone>0.35&&f<0.1)BL[i]=B.POINTED_DRIPSTONE;else if(zone>0.1&&zone<0.2&&f<0.05)BL[i]=B.CAVE_VINES;}}}
    // amethyst geodes
    WPG.cells(c,48,8,(gx,gz)=>{const r=k=>hash2(gx*7+k,gz*11+k,s+5);if(r(1)>0.3)return;const cx=gx*48+((r(2)*40)|0),cz=gz*48+((r(3)*40)|0),cy=14+((r(4)*70)|0),R=4+r(5)*2;
      for(let y=Math.floor(cy-R);y<=cy+R;y++)for(let z=Math.floor(cz-R);z<=cz+R;z++)for(let x=Math.floor(cx-R);x<=cx+R;x++){const d=Math.hypot(x-cx,y-cy,z-cz);if(d>R)continue;
        WPG.set(c,x,y,z,d>R-1?B.SMOOTH_BASALT:d>R-2?B.CALCITE:d>R-2.8?(hash3(x,y,z,s+6)<0.2?B.AMETHYST_BUD:B.AMETHYST):0);}});
    // old mine corridors along x and along z
    for(const along of[0,1]){const lane=along?Math.floor(bx/64):Math.floor(bz/64);for(const L of[lane]){const fixed=L*64+32,yy=36+((hash2(L,along,s+7)*40)|0);
      for(let i=0;i<16;i++){const wx=along?fixed:bx+i,wz=along?bz+i:fixed;if(!WPG.inChunk(c,wx,wz,1))continue;const k=along?wz:wx;
        for(let dy=0;dy<3;dy++)for(let o=-1;o<=1;o++){const x=along?wx+o:wx,z=along?wz:wz+o;WPG.set(c,x,yy+dy,z,0);}
        for(let o=-1;o<=1;o++){const x=along?wx+o:wx,z=along?wz:wz+o;if(!SOLID[WPG.get(c,x,yy-1,z)])WPG.set(c,x,yy-1,z,B.OAK_PLANKS);}
        if(hash2(k,along,s+8)<0.7)WPG.set(c,wx,yy,wz,B.RAIL);
        if(((k%6)+6)%6===0){for(const o of[-1,1]){const x=along?wx+o:wx,z=along?wz:wz+o;WPG.set(c,x,yy,z,B.OAK_FENCE);WPG.set(c,x,yy+1,z,B.OAK_FENCE);}
          for(let o=-1;o<=1;o++){const x=along?wx+o:wx,z=along?wz:wz+o;WPG.set(c,x,yy+2,z,B.OAK_PLANKS);}}
        if(hash2(k,along,s+9)<0.08)WPG.set(c,along?wx+1:wx,yy+2,along?wz:wz+1,B.COBWEB);}}}
    // the starting room
    const R0=UG_ROOM;if(Math.abs(R0.x-bx-8)<20&&Math.abs(R0.z-bz-8)<20){
      for(let y=R0.y-1;y<=R0.y+4;y++)for(let z=R0.z-4;z<=R0.z+4;z++)for(let x=R0.x-4;x<=R0.x+4;x++){const wall=Math.abs(x-R0.x)===4||Math.abs(z-R0.z)===4||y===R0.y-1||y===R0.y+4;WPG.set(c,x,y,z,wall?(y===R0.y-1?B.SPRUCE_PLANKS:B.COBBLED_DEEPSLATE):0);}
      for(const[dx,dz]of[[-3,-3],[3,-3],[-3,3],[3,3]])WPG.set(c,R0.x+dx,R0.y,R0.z+dz,B.TORCH);
      for(let i=4;i<=24;i++)for(let dy=0;dy<3;dy++)WPG.set(c,R0.x+i,R0.y+dy,R0.z,0);WPG.set(c,R0.x+2,R0.y,R0.z-3,B.CRAFT);WPG.set(c,R0.x-2,R0.y,R0.z-3,B.FURNACE);}
    c.spawns=[];},
  sky(b){b.zen=[0,0,0];b.hor=[0.01,0.01,0.012];b.dayLight=0.05;b.sunset=0;b.day=0;},
  fog(s,e,col){return[s*0.35,e*0.7,[0.005,0.005,0.007],2];},
  light(amb,lc){amb[0]=0.004;amb[1]=0.004;amb[2]=0.006;lc[0]=lc[1]=lc[2]=0;},
  vignette:()=>0.5,
  tick(dt){const p=player.pos;
    if(Math.random()<dt*2)wpMote({r:12,dy:-1,hy:5,q:{tile:T.WP_DUST,u:0,v:0,full:true,s:0.03,life:5,vy:-0.05,wob:0.15}});
    UGT.amb-=dt;if(UGT.amb<=0){UGT.amb=3+Math.random()*7;const a=Math.random()*6.283,q=[p[0]+Math.cos(a)*12,p[1]+3,p[2]+Math.sin(a)*12];
      if(Math.random()<0.6)sfx.drip&&sfx.drip(q);else wpSnd(q,[{n:1,buf:'brown',type:'lowpass',f:120,f2:60,dur:2.5,g:0.2,a:0.6}],0.9);}
    ugListener(dt);},
  mobs(dt,sky){UGT.s-=dt;if(UGT.s>0)return;UGT.s=6;if(!gameRules.doMobSpawning||difficulty===0)return;
    if(wpOpt('under','bugs')==='on'&&wpCount(m=>m.type==='wp_bug',40)<6){for(let k=0;k<8;k++){const x=Math.floor(player.pos[0]+(Math.random()-0.5)*40),y=Math.floor(player.pos[1]+(Math.random()-0.5)*16),z=Math.floor(player.pos[2]+(Math.random()-0.5)*40);
      if(Math.hypot(x-player.pos[0],z-player.pos[2])<12||world.getBlock(x,y,z)||!SOLID[world.getBlock(x,y-1,z)]||world.blockLightAt(x,y,z)>0.25)continue;for(let i=0;i<3;i++)addMob('wp_bug',x+0.5,y,z+0.5);break;}}},
});
const UGT={amb:2,s:4,next:40,noise:0};
// starting torches when a world of this kind is made
{const _snw=startNewWorld;startNewWorld=function(){const r=_snw.apply(this,arguments);try{if(world&&world.wtype==='under'&&mode==='survival'){addItem(B.TORCH,24,0);addItem(I.BREAD||I.APPLE,6,0);}}catch(e){}return r;};}
function ugListener(dt){const p=player,ear=wpOpt('under','ear')==='keen'?40:28;
  // how much noise you are making right now
  const sp=Math.hypot(p.vel[0],p.vel[2]);let nz=p.sneak?0:sp>5?1:sp>2?0.4:0.05;if(!p.onGround&&p.vel[1]>3)nz=Math.max(nz,0.9);if(typeof mining!=='undefined'&&mining.active)nz=Math.max(nz,0.85);if(p.swingT>0||(typeof swingT!=='undefined'&&swingT>0))nz=Math.max(nz,0.7);
  UGT.noise=Math.max(nz,UGT.noise-dt*0.8);
  let Lm=null;for(const m of mobs)if(m.type==='wp_listener'&&m.deathT<=0){Lm=m;break;}
  if(!Lm){UGT.next-=dt;if(UGT.next>0||difficulty===0||player.dead)return;UGT.next=90;
    for(let k=0;k<30;k++){const a=Math.random()*6.283,d=34+Math.random()*16,x=Math.floor(p.pos[0]+Math.cos(a)*d),z=Math.floor(p.pos[2]+Math.sin(a)*d);
      for(let y=Math.floor(p.pos[1])-12;y<p.pos[1]+12;y++){if(!world.getChunk(x>>4,z>>4))break;if(!world.getBlock(x,y,z)&&!world.getBlock(x,y+1,z)&&!world.getBlock(x,y+2,z)&&SOLID[world.getBlock(x,y-1,z)]){Lm=addMob('wp_listener',x+0.5,y,z+0.5);if(Lm){Lm.persist=true;Lm.wpT=null;}break;}}if(Lm)break;}return;}
  const L=Lm,dx=p.pos[0]-L.pos[0],dy=p.pos[1]-L.pos[1],dz=p.pos[2]-L.pos[2],d=Math.hypot(dx,dy,dz);L.wpClick=Math.max(0,(L.wpClick||0)-dt);L.wpCD=Math.max(0,(L.wpCD||0)-dt);
  if(d>90){mobs.splice(mobs.indexOf(L),1);UGT.next=20;return;}
  // it hears you: it goes to where the sound came from
  if(UGT.noise*ear>d){L.wpT=[p.pos[0],p.pos[1],p.pos[2]];L.wpHunt=true;}
  const tgt=L.wpT;let spd=0;
  if(tgt){const tx=tgt[0]-L.pos[0],ty=tgt[1]-L.pos[1],tz=tgt[2]-L.pos[2],td=Math.hypot(tx,tz);
    if(td<1.2&&Math.abs(ty)<2.5){L.wpT=null;L.wpHunt=false;L.wpWait=3+Math.random()*3;}
    else{spd=L.wpHunt?5.2:1.6;const ux=tx/(td||1),uz=tz/(td||1);L.yaw=Math.atan2(ux,-uz);
      const step=spd*dt,nx=L.pos[0]+ux*step,nz=L.pos[2]+uz*step,fy=Math.floor(L.pos[1]);
      const free=(x,y,z)=>!SOLID[world.getBlock(Math.floor(x),y,Math.floor(z))]&&!SOLID[world.getBlock(Math.floor(x),y+1,Math.floor(z))];
      if(free(nx,fy,nz)){L.pos[0]=nx;L.pos[2]=nz;L.wpStuck=0;}else if(free(nx,fy+1,nz)){L.pos[0]=nx;L.pos[2]=nz;L.pos[1]=fy+1;L.wpStuck=0;}
      else if(free(nx,fy+2,nz)&&free(L.pos[0],fy+2,L.pos[2])){L.pos[0]=nx;L.pos[2]=nz;L.pos[1]=fy+2;L.wpStuck=0;}
      else{L.wpStuck=(L.wpStuck||0)+dt;if(L.wpStuck>0.8){const bs=L.wpHunt?2.8:1.2;L.pos[0]+=ux*dt*bs;L.pos[2]+=uz*dt*bs;L.pos[1]+=clamp(ty,-1,1)*dt;if(Math.random()<dt*6)wpSnd(L.pos,[{n:1,buf:'brown',type:'lowpass',f:300,dur:0.3,g:0.3}],0.5);}}
      // fall to the floor
      if(!SOLID[world.getBlock(Math.floor(L.pos[0]),Math.floor(L.pos[1]-0.1),Math.floor(L.pos[2]))]&&(L.wpStuck||0)<0.8)L.pos[1]-=dt*8;}}
  else{L.wpWait=(L.wpWait||0)-dt;if(L.wpWait<=0){L.wpWait=5+Math.random()*6;const a=Math.random()*6.283;L.wpT=[L.pos[0]+Math.cos(a)*10,L.pos[1],L.pos[2]+Math.sin(a)*10];L.wpHunt=false;}}
  L.wpSpd=spd/5;L.walk+=spd*dt*0.8;L.walkAmp=Math.min(1,spd/3);
  // the clicks you can hear it by
  L.wpCk=(L.wpCk||0)-dt;if(L.wpCk<=0){L.wpCk=L.wpHunt?0.35+Math.random()*0.3:1.2+Math.random()*1.5;L.wpClick=0.15;
    wpSnd([L.pos[0],L.pos[1]+2,L.pos[2]],[{type:'square',f:2600,f2:1800,dur:0.025,g:0.12},{type:'square',f:2300,f2:1500,dur:0.025,g:0.1,at:0.07},{type:'square',f:2500,f2:1700,dur:0.02,g:0.08,at:0.13}],0.7);}
  // the strike
  if(d<1.7&&L.wpCD<=0&&!player.dead){L.wpCD=2;wpFlash('120,10,10',0.9);wpSnd(L.pos,[{type:'sawtooth',f:220,f2:70,dur:0.6,g:0.25,bp:700,q:2},{n:1,buf:'white',type:'bandpass',f:1500,q:1.2,dur:0.4,g:0.3}],0.4);
    if(mode==='survival'&&typeof hurt==='function'){hurt(difficulty>=3?12:8,'mob');player.vel[0]+=dx/d*6;player.vel[2]+=dz/d*6;player.vel[1]=4;}}}

// ================================================================ アスレMOD: 150 levels of parkour on a map of its own
// Turn the mod on and you are taken to the parkour map (creative rules: no damage or hunger; but no flying and no
// building, since this is parkour). The course is laid out once, from a fixed seed, as one long corridor along +x:
// level n starts on its checkpoint platform (an arch with the level number over it) and ends on the next one.
// Every jump is checked against what the player can actually do (jump 1.25 blocks high; a sprint jump clears a
// 4-block gap on the level with room to spare, never 5), with a safety margin that shrinks as the levels go up:
// level 1 is easy, level 50 normal, and from level 100 it gets properly hard. Every 15 levels the scenery changes.
const ATH_N=150,ATH_SEED=771120,ATH_FY=44,ATH_WTOP=92,ATH_ROOM=[-208,100,-8];   // floor height, wall top, clear room corner
const ATH={on:false,lv:1,t:0,falls:0,done:false,L:null,cache:new Map(),hud:null,saveT:0,shownStart:false,rules:null,lvT:0,lvFalls:0};
// (アスレMOD is now the first mode of the parkour pack: see 89za_pkcore.js)
if(settings.mod&&settings.mod.x)settings.mod.x.athletic=false;   // never starts by itself when the page opens

// ---- the ten sceneries, 15 levels each
const ATH_TH=[
  {name:'草原',time:0.24,floor:'GRASS',base:'DIRT',wa:'STONEBRICK',wb:'MOSSY_STONEBRICK',band:'CHISELED_STONEBRICK',pil:'LOG',top:'LEAVES',light:'LANTERN',plat:['GRASS','PLANKS'],slab:'STONEBRICK',fence:'OAK_FENCE',edge:'CHISELED_STONEBRICK',arch:'STONEBRICK',dig:'GOLD_BLOCK',deco:'plains'},
  {name:'ジャングル',time:0.16,floor:'GRASS_LUSH',base:'DIRT',wa:'MOSSY',wb:'JUNGLE_PLANKS',band:'MOSSY_STONEBRICK',pil:'JUNGLE_LOG',top:'JUNGLE_LEAVES',light:'LANTERN',plat:['MOSS','JUNGLE_PLANKS'],slab:'JUNGLE_PLANKS',fence:'JUNGLE_FENCE',edge:'JUNGLE_LOG',arch:'JUNGLE_LOG',dig:'GLOWSTONE',deco:'jungle'},
  {name:'砂漠',time:0.25,floor:'SAND',base:'SANDSTONE',wa:'SANDSTONE',wb:'CUT_SANDSTONE',band:'CHISELED_SANDSTONE',pil:'SMOOTH_SANDSTONE',top:'CUT_SANDSTONE',light:'LANTERN',plat:['SANDSTONE','SMOOTH_SANDSTONE'],slab:'SANDSTONE',fence:'ACACIA_FENCE',edge:'CHISELED_SANDSTONE',arch:'CUT_SANDSTONE',dig:'TERRA_ORANGE',deco:'desert',stripe:'TERRA_ORANGE'},
  {name:'雪山',time:0.31,floor:'SNOW',base:'PACKED_ICE',wa:'PACKED_ICE',wb:'SNOW',band:'BLUE_ICE',pil:'SPRUCE_LOG',top:'SNOW',light:'LANTERN',plat:['SNOW','SPRUCE_PLANKS'],slab:'SPRUCE_PLANKS',fence:'SPRUCE_FENCE',edge:'SPRUCE_LOG',arch:'SPRUCE_LOG',dig:'LAPIS_BLOCK',deco:'snow'},
  {name:'海',time:0.21,floor:'WATER',base:'SAND',wa:'PRISMARINE_BRICKS',wb:'PRISMARINE',band:'DARK_PRISMARINE',pil:'DARK_PRISMARINE',top:'PRISMARINE',light:'SEA_LANTERN',plat:['PRISMARINE','DARK_PRISMARINE'],slab:'PRISMARINE',fence:'MANGROVE_FENCE',edge:'SEA_LANTERN',arch:'PRISMARINE_BRICKS',dig:'SEA_LANTERN',deco:'ocean'},
  {name:'荒野',time:0.4,floor:'RED_SAND',base:'RED_SANDSTONE',wa:'TERRACOTTA',wb:'TERRA_ORANGE',band:'TERRA_YELLOW',pil:'RED_SANDSTONE',top:'CUT_RED_SANDSTONE',light:'LANTERN',plat:['TERRACOTTA','RED_SANDSTONE'],slab:'RED_SANDSTONE',fence:'ACACIA_FENCE',edge:'CHISELED_RED_SANDSTONE',arch:'CUT_RED_SANDSTONE',dig:'TERRA_WHITE',deco:'badlands',bands:['TERRA_ORANGE','TERRA_YELLOW','TERRACOTTA','TERRA_RED','TERRA_WHITE','TERRA_BROWN']},
  {name:'キノコの森',time:0.45,floor:'MYCELIUM',base:'DIRT',wa:'MUSH_STEM',wb:'MUSH_CAP_B',band:'MUSH_CAP_R',pil:'MUSH_STEM',top:'MUSH_CAP_R',light:'SHROOMLIGHT',plat:['MUSH_CAP_R','MUSH_CAP_B'],slab:'DARK_OAK_PLANKS',fence:'DARK_OAK_FENCE',edge:'SHROOMLIGHT',arch:'MUSH_STEM',dig:'SHROOMLIGHT',deco:'mushroom'},
  {name:'洞窟',time:0.47,floor:'STONE',base:'STONE',wa:'DEEPSLATE',wb:'COBBLED_DEEPSLATE',band:'TUFF',pil:'P_DEEPSLATE',top:'DS_TILES',light:'LANTERN',plat:['COBBLED_DEEPSLATE','P_DEEPSLATE'],slab:'COBBLED_DEEPSLATE',fence:'DARK_OAK_FENCE',edge:'DS_TILES',arch:'DS_BRICKS',dig:'AMETHYST',deco:'cave',ores:['DS_DIAMOND','DS_GOLD','DS_IRON','DS_EMERALD','DS_LAPIS','DS_REDSTONE']},
  {name:'ネザー',time:0.52,floor:'LAVA',base:'NETHERRACK',wa:'NETHER_BRICKS',wb:'RED_NETHER_BRICKS',band:'P_BLACKSTONE',pil:'P_BASALT',top:'CHISELED_NETHER_BRICKS',light:'GLOWSTONE',plat:['NETHERRACK','BLACKSTONE'],slab:'NETHER_BRICKS',fence:'CRIMSON_FENCE',edge:'GILDED_BS',arch:'NETHER_BRICKS',dig:'GLOWSTONE',deco:'nether'},
  {name:'天空',time:0.04,floor:null,base:null,wa:'QUARTZ_BRICKS',wb:'SMOOTH_QUARTZ',band:'GOLD_BLOCK',pil:'QUARTZ_PILLAR',top:'CHISELED_QUARTZ',light:'END_ROD',plat:['PURPUR','END_BRICKS'],slab:'PURPUR',fence:'BIRCH_FENCE',edge:'GOLD_BLOCK',arch:'QUARTZ_PILLAR',dig:'GOLD_BLOCK',deco:'sky',win:'SGLASS_LIGHT_BLUE'},
];
function athB(k){const id=B[k];return id===undefined?B.STONE:id;}
function athSlab(k){const F=FAMILY[athB(k)];return F&&F.slab?F.slab:(FAMILY[B.STONEBRICK]||{}).slab||B.STONEBRICK;}
// ---- the two special blocks: checkpoint floor and goal floor
MODHOOK.tex.push(()=>{
  P('ATH_CP_T',(x,y,r)=>{const edge=x===0||y===0||x===15||y===15;if(edge)return nz([60,74,84],r,6);const cx=Math.abs(x-7.5),chev=Math.abs((y+cx)%8-3.5)<1.2&&cx<5.5;return nz(chev?[150,255,214]:[86,110,120],r,chev?4:8);});
  P('ATH_GOAL_T',(x,y,r)=>{const c=((x>>2)+(y>>2))&1;const st=Math.abs(x-7.5)+Math.abs(y-7.5)<3.6;return nz(st?[255,250,190]:c?[250,206,60]:[250,248,236],r,6);});
});
MODHOOK.items.push(()=>{
  mk('ATH_CP','アスレのチェックポイント',{tiles:T.ATH_CP_T,light:9,glow:true,hard:-1,inv:false,drop:null,cat:'build'});
  mk('ATH_GOAL','アスレのゴール',{tiles:T.ATH_GOAL_T,light:14,glow:true,hard:-1,inv:false,drop:null,cat:'build'});
});

// ---- what the player can do (must match updatePlayer: gravity 28, jump 1.25 high, walk 4.4, sprint jump 6.9, hitbox 0.6 wide)
const ATH_V0=Math.sqrt(70),ATH_GR=28;
function athDiff(n){return n<=50?0.4*(n-1)/49:n<=100?0.4+0.2*(n-50)/50:0.6+0.4*(n-100)/50;}
function athReach(s,dyS){const q=ATH_V0*ATH_V0-2*ATH_GR*dyS;return q<0?-1:s*(ATH_V0+Math.sqrt(q))/ATH_GR;}   // centre travel until the feet come down to dyS
function athMargin(d){return d<=0.4?1.2-d:d<=0.6?0.8-(d-0.4):0.6-0.85*(d-0.6);}                      // 1.2 → 0.8 (Lv50) → 0.6 (Lv100) → 0.26 (Lv150)
const ATH_SURF={block:1,slab:0.5,fence:1,ice:1,slime:1,cp:1};   // (a fence post is 1 block tall to stand on in this game)
// the widest gap (edge to edge, in blocks) allowed for a jump of height dyS between two kinds of platform
function athMaxGap(d,dyS,from,to,run){const s=d<0.2?4.4:SPRINT_AIR;let D=athReach(s,dyS)+0.6-athMargin(d);
  if(to==='fence')D-=0.35;if(from==='fence')D-=0.6;if(from==='ice'||to==='ice')D-=0.15;if(run<2&&d<0.7)D=Math.min(D,2.2);
  const cap=d<0.15?2:d<0.6?3:4;return Math.min(D,cap+0.001);}   // 4-block gaps only from level 100
// ---- the course is built in 89m_athcourse.js (gimmicks, five phases, set pieces)
function athLevelAt(x){const L=athLayout();let lo=0,hi=L.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(L[m].cp.x0<=x)lo=m;else hi=m-1;}return L[lo];}
function athEndX(){const L=athLayout();return L[L.length-1].cp.x1;}
// ---- the map
function athWall(T,wx,y,inner,side){
  if(y>ATH_WTOP)return y===ATH_WTOP+1&&(wx&1)?athB(T.top):0;
  if(y===ATH_WTOP)return athB(T.top);
  if((wx&7)===0)return athB(T.pil);
  if(inner&&(wx&7)===4&&(y-ATH_FY)%8===6)return athB(T.light);
  if(T.win&&inner&&y>ATH_FY+18&&y<ATH_WTOP-3&&(wx&7)>=2&&(wx&7)<=6&&(y-ATH_FY)%8<5)return athB(T.win);
  if(T.bands)return athB(T.bands[((y>>1)+((wx>>4)&1))%T.bands.length]);
  if((y-ATH_FY)%10===0)return athB(T.band);
  if(T.ores&&hash3(wx,y,side,1501)<0.04)return athB(T.ores[(hash3(wx,y,side,1502)*T.ores.length)|0]);
  if(T.stripe&&(y-ATH_FY)%10===5)return athB(T.stripe);
  return hash3(wx,y,side,1503)<(y<ATH_FY+6?0.55:0.22)?athB(T.wb):athB(T.wa);}
// structures on the floor, drawn column by column round anchor points (so they cross chunk edges cleanly)
function athAnchors(wx,wz,grid,seed,p,fn){const gx=Math.floor(wx/grid),gz=Math.floor(wz/grid);
  for(let i=gx-1;i<=gx+1;i++)for(let j=gz-1;j<=gz+1;j++){if(hash3(i,j,0,seed)>p)continue;const ax=i*grid+Math.floor(hash3(i,j,1,seed)*grid),az=j*grid+Math.floor(hash3(i,j,2,seed)*grid);
    if(az<-6||az>5)continue;fn(wx-ax,wz-az,hash3(i,j,3,seed));}}
function athDeco(T,wx,wz,set){const F=ATH_FY,h=hash3(wx,0,wz,1511);
  const tree=(log,leaf,ht,rad)=>athAnchors(wx,wz,7,1512,0.7,(dx,dz,v)=>{const H=ht+Math.floor(v*2),r2=dx*dx+dz*dz;if(!dx&&!dz)for(let y=F+1;y<=F+H;y++)set(y,log);
      for(let y=F+H-2;y<=F+H+1;y++){const rr=rad-(y>F+H-1?1:0);if(r2<=rr*rr&&(dx||dz||y>F+H))set(y,leaf);}});
  switch(T.deco){
    case'plains':if(h<0.12)set(F+1,B.TALLGRASS);else if(h<0.16)set(F+1,h<0.14?B.FLOWER_Y:B.FLOWER_R);tree(B.LOG,B.LEAVES,4,2);break;
    case'jungle':if(h<0.15)set(F+1,B.FERN);else if(h<0.18){const t=3+Math.floor(h*60)%4;for(let y=F+1;y<=F+t;y++)set(y,B.BAMBOO);}tree(B.JUNGLE_LOG,B.JUNGLE_LEAVES,6,3);break;
    case'desert':if(h<0.012){for(let y=F+1;y<=F+3;y++)set(y,B.CACTUS);}else if(h<0.04)set(F+1,B.DEAD_BUSH);break;
    case'snow':tree(B.SPRUCE_LOG,B.SPRUCE_LEAVES,5,2);break;
    case'ocean':if(h<0.1)set(F,[B.CORAL_TUBE,B.CORAL_BRAIN,B.CORAL_BUBBLE,B.CORAL_FIRE,B.CORAL_HORN][(h*50)|0]);else if(h<0.13)set(F,B.SEA_PICKLE);break;
    case'badlands':if(h<0.03)set(F+1,B.DEAD_BUSH);athAnchors(wx,wz,9,1513,0.5,(dx,dz,v)=>{if(dx*dx+dz*dz<=1){const t=3+Math.floor(v*4);for(let y=F+1;y<=F+t;y++)set(y,athB(['TERRA_ORANGE','TERRA_RED','TERRA_YELLOW','TERRA_WHITE'][(y+Math.floor(v*4))%4]));}});break;
    case'mushroom':if(h<0.05)set(F+1,h<0.025?B.MUSH_R:B.MUSH_B);athAnchors(wx,wz,8,1514,0.6,(dx,dz,v)=>{const H=4+Math.floor(v*3),r2=dx*dx+dz*dz;if(!dx&&!dz)for(let y=F+1;y<F+H;y++)set(y,B.MUSH_STEM);
      if(r2<=5)set(F+H,v<0.5?B.MUSH_CAP_R:B.MUSH_CAP_B);else if(r2<=8)set(F+H-1,v<0.5?B.MUSH_CAP_R:B.MUSH_CAP_B);});break;
    case'cave':if(h<0.05)set(F,B.GRAVEL);else if(h<0.065)set(F+1,B.AMETHYST_CLUSTER);athAnchors(wx,wz,9,1515,0.5,(dx,dz,v)=>{if(!dx&&!dz){const t=2+Math.floor(v*4);for(let y=F+1;y<=F+t;y++)set(y,y===F+t?B.POINTED_DRIPSTONE:B.DRIPSTONE);}});break;
    case'nether':if(h<0.08)set(F,B.MAGMA);athAnchors(wx,wz,8,1516,0.55,(dx,dz,v)=>{if(dx*dx+dz*dz<=1){const t=2+Math.floor(v*6);for(let y=F;y<=F+t;y++)set(y,B.BASALT);}});break;
    case'sky':athAnchors(wx,wz,11,1517,0.6,(dx,dz,v)=>{const rr=(dx*dx)/9+(dz*dz)/4;if(rr<=1){set(F-4,B.WOOL_W);if(rr<0.5)set(F-3,B.WOOL_W);}});break;
  }}
function athGen(w,c){
  const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,set=(x,y,z,id)=>{if(y>=0&&y<H)BL[bidx(x,y,z)]=id;};
  const X0=-12,X1=athEndX()+14,[RX,RY,RZ]=ATH_ROOM;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;
    // the clear room, high up and far away
    if(wx>=RX&&wx<=RX+16&&wz>=RZ&&wz<=RZ+16){athRoomCol(wx-RX,wz-RZ,(y,id)=>set(x,y,z,id));continue;}
    if(wx<X0||wx>X1||wz<-10||wz>9)continue;
    const T=ATH_TH[athLevelAt(Math.max(0,wx)).th],cs=(y,id)=>set(x,y,z,id);
    const cap=wx===X0||wx===X1,wall=wz>=8||wz<=-9;
    if(cap||wall){const inner=!cap&&(wz===8||wz===-9);for(let y=ATH_FY-4;y<=ATH_WTOP+1;y++)cs(y,athWall(T,wx,y,inner||cap,wz>0?1:2));continue;}
    if(T.base){for(let y=ATH_FY-4;y<ATH_FY;y++)cs(y,athB(T.base));cs(ATH_FY,athB(T.floor));if(T.floor==='WATER'||T.floor==='LAVA')cs(ATH_FY-1,athB(T.base));}
    athDeco(T,wx,wz,cs);
  }
  // the course itself
  const L=athLayout();
  for(const lv of L){if(lv.xmin>bx+15||lv.xmax<bx)continue;
    const a=athBlocks(lv.n);for(let i=0;i<a.length;i+=4){const x=a[i]-bx,z=a[i+2]-bz;if(x>=0&&x<16&&z>=0&&z<16)set(x,a[i+1],z,a[i+3]);}}
  c.spawns=[];
}
// the clear room: quartz and gold, glass roof, a beacon on a podium, lanterns, banners of every colour
function athRoomCol(x,z,set){const Y=ATH_ROOM[1],edge=x===0||z===0||x===16||z===16;
  set(Y,(x+z)&1?B.GOLD_BLOCK:B.QUARTZ_BRICKS);for(let y=Y-3;y<Y;y++)set(y,B.QUARTZ_BRICKS);
  if(edge){for(let y=Y+1;y<=Y+7;y++)set(y,(x%4===0&&z%4===0)?B.QUARTZ_PILLAR:(y>=Y+3&&y<=Y+5&&(x+z)%4===2)?B.SGLASS_LIGHT_BLUE:B.QUARTZ_BRICKS);set(Y+8,B.CHISELED_QUARTZ);return;}
  set(Y+8,B.GLASS);
  if(Math.abs(x-8)<=1&&Math.abs(z-8)<=1){set(Y+1,B.DIAMOND_BLOCK);if(x===8&&z===8)set(Y+2,B.BEACON);}
  if((x===2||x===14)&&(z===2||z===14)){set(Y+1,B.GOLD_BLOCK);set(Y+2,B.LANTERN);}
  if((x===1||x===15)&&z%3===0)for(let y=Y+3;y<=Y+5;y++)set(y,[B.WOOL_R,B.WOOL_O,B.WOOL_Y,B.WOOL_G,B.WOOL_LB,B.WOOL_B,B.WOOL_P][(z/3+(x>8?3:0))%7|0]);
}
{const _gen=World.prototype.generate;World.prototype.generate=function(c){if(!this.parkour)return _gen.apply(this,arguments);
  athGen(this,c);const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)c.blocks[i]=id;this.finalize(c);};}

// ---- playing
function athSaveP(){try{const o=athLoadP();Object.assign(o,{lv:ATH.lv,t:ATH.t,falls:ATH.falls});localStorage.setItem('aro_ath',JSON.stringify(o));}catch(e){}}
function athLoadP(){try{const o=JSON.parse(localStorage.getItem('aro_ath')||'{}');return{lv:Math.max(1,Math.min(ATH_N,o.lv|0||1)),t:+o.t||0,falls:o.falls|0,best:o.best||null,clears:o.clears|0};}catch(e){return{lv:1,t:0,falls:0,best:null,clears:0};}}
function athCpPos(n){const cp=athLayout()[n-1].cp;return[cp.x0+2.5,cp.y+1.02,(cp.z0+cp.z1+1)/2];}
function athPut(n){const p=player;p.pos=athCpPos(n);p.vel=[0,0,0];p.yaw=Math.PI/2;p.pitch=-0.12;p.fall=0;p.flying=false;spawnPoint=p.pos.slice();
  dayTime=ATH_TH[athLayout()[n-1].th].time;}
function athStart(){
  if(ATH.on)return;
  try{if(world&&curWorldId&&state!=='title'&&!(world.arena||world.parkour))saveGame();}catch(e){}
  try{if(typeof MP!=='undefined'&&MP.active&&typeof mpLeave==='function')mpLeave(true);}catch(e){}
  ATH.on=true;ATH.rules=Object.assign({},gameRules);Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:false,keepInventory:true,mobGriefing:false});
  curWorldId=null;newWorld(ATH_SEED);world.parkour=true;mode='creative';Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:false,keepInventory:true,mobGriefing:false});if(typeof weather!=='undefined'){weather.kind='clear';weather.rain=0;weather.thunder=0;}
  const P=athLoadP();ATH.lv=P.lv;ATH.t=P.t;ATH.falls=P.falls;ATH.done=false;ATH.shownStart=false;ATH.lvT=0;ATH.lvFalls=0;
  resetPlayer();for(let i=0;i<inv.length;i++)inv[i]=null;athPut(ATH.lv);
  document.body.classList.add('ath-on');athUI();
  beginLoading(ATH.lv>1?'アスレ：レベル'+ATH.lv+'から続けます…':'アスレのコースを準備中…');
}
function athCleanup(){if(!ATH.on)return;ATH.on=false;athSaveP();
  if(ATH.rules){Object.assign(gameRules,ATH.rules);ATH.rules=null;}
  if(settings.mod&&settings.mod.x){settings.mod.x.athletic=false;saveSettings();if(typeof syncXmod==='function')syncXmod();}
  document.body.classList.remove('ath-on');if(ATH.hud)ATH.hud.root.style.display='none';
  if(state==='overlay'&&OVL.id==='ath-res'){state='title';OVL.id=null;}
  if(world&&world.parkour){try{const w=typeof worldsList==='function'&&worldsList().find(v=>!v.friend);newWorld(w?w.seed|0:seedFromString(''));titleCam.x=spawnPoint[0];titleCam.z=spawnPoint[2];titleCam.y=Math.max(spawnPoint[1]+18,SEA+30);}catch(e){console.warn(e);}}
  resetPlayer();mode='survival';
}
function athStop(){if(!ATH.on)return;if(state==='title'||state==='loading'){athCleanup();showScreen('title');return;}quitToTitle();}
function athRestart(){ATH.lv=1;ATH.t=0;ATH.falls=0;ATH.done=false;ATH.lvT=0;ATH.lvFalls=0;athSaveP();athPut(1);if(ATH.hud)ATH.hud.res.style.display='none';
  if(state==='overlay'||state==='paused'){state='play';OVL.id=null;showScreen('hud');requestLock();}athTelop(1);}
function athScore(){let base=0;for(let n=1;n<=ATH_N;n++)base+=100+Math.round(300*athDiff(n));return Math.max(0,base-ATH.falls*20-Math.floor(ATH.t/2));}
function athRank(s){return s>=32000?'S':s>=27000?'A':s>=20000?'B':'C';}
function athFmt(t){const m=Math.floor(t/60),s=t-m*60;return(m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):m)+':'+s.toFixed(1).padStart(4,'0');}
function athClear(){ATH.done=true;const score=athScore(),P=athLoadP();ATH.final={score,t:ATH.t,falls:ATH.falls};const best=P.best;const nb=!best||score>best.score;
  try{const o=JSON.parse(localStorage.getItem('aro_ath')||'{}');o.clears=(o.clears|0)+1;if(nb)o.best={score,t:ATH.t,falls:ATH.falls};o.lv=1;o.t=0;o.falls=0;localStorage.setItem('aro_ath',JSON.stringify(o));}catch(e){}
  const[RX,RY,RZ]=ATH_ROOM;player.pos=[RX+8.5,RY+1.02,RZ+4.5];player.vel=[0,0,0];player.yaw=0;player.pitch=0;player.yaw=Math.PI;spawnPoint=player.pos.slice();dayTime=0.27;
  const u=ATH.hud,b=best&&!nb?best:ATH.final;
  u.res.innerHTML=`<div style="font-size:15px;letter-spacing:.2em;color:#ffe9a0">全${ATH_N}レベル クリア！</div><h2 style="margin:6px 0 2px;font-size:30px">おめでとう！</h2>
    <div style="font-size:54px;font-weight:900;color:#ffd23a;line-height:1.1">${athRank(score)}</div>
    <table style="margin:8px auto 12px;font-size:16px;border-spacing:14px 4px"><tr><td>スコア</td><td style="text-align:right;font-weight:bold">${score.toLocaleString()}</td></tr>
    <tr><td>タイム</td><td style="text-align:right;font-weight:bold">${athFmt(ATH.final.t)}</td></tr><tr><td>落下回数</td><td style="text-align:right;font-weight:bold">${ATH.final.falls}</td></tr>
    <tr><td>${nb?'自己ベスト更新！':'自己ベスト'}</td><td style="text-align:right">${b.score.toLocaleString()}（${athFmt(b.t)}）</td></tr></table>
    <button id="ath-again">もう一度（レベル1から）</button> <button id="ath-quit">アスレをやめる</button>`;
  u.res.style.display='block';u.res.querySelector('#ath-again').onclick=()=>athRestart();u.res.querySelector('#ath-quit').onclick=()=>{u.res.style.display='none';athStop();};
  ATH.lv=1;ATH.t=0;ATH.falls=0;
  ATH.fwT=0.3;setTimeout(()=>{if(ATH.on&&ATH.done&&state==='play'){stopActions&&stopActions();state='overlay';OVL.id='ath-res';OVL.onClose=null;if(isLocked())document.exitPointerLock();}},2200);
}
function athRespawn(kind){ATH.falls++;ATH.lvFalls++;const lv=athLayout()[ATH.lv-1];if(typeof athDynReset==='function')athDynReset(lv);athPut(ATH.lv);
  athFlash((kind==='lava'?'溶岩に触れた！':kind==='water'?'水に落ちた！':'落下！')+' レベル'+ATH.lv+'のスタートへ');}
// the telop names the level's gimmick (a preview), and the first time a gimmick appears a hint says how it works
function athAnnounce(n,area){const lv=athLayout()[n-1],g=typeof athGimName==='function'?athGimName(lv):'';athTelop(n,[area,g].filter(Boolean).join('　'));
  const P=lv.plan||[];if(P.intro&&ATH_GIM[P.intro]){const G=ATH_GIM[P.intro];setTimeout(()=>{if(ATH.on&&ATH.lv===n)message('はじめての仕掛け：'+G.name+(G.hint?'　'+G.hint:'')+'（下に足場があるので安心して試そう）',5200);},2100);}
  else if(lv.color)setTimeout(()=>{if(ATH.on&&ATH.lv===n)message(lv.color+'のブロックだけが本物です',3600);},2100);}
function athLevelUp(){ATH.lv++;ATH.lvT=0;ATH.lvFalls=0;
  if(ATH.lv>ATH_N){ATH.lv=ATH_N;athTelop(0);athClear();return;}
  const prevTh=athLayout()[ATH.lv-2].th,th=athLayout()[ATH.lv-1].th;dayTime=ATH_TH[th].time;spawnPoint=athCpPos(ATH.lv);
  athAnnounce(ATH.lv,th!==prevTh?ATH_TH[th].name+'エリア':'');athSaveP();try{sfx.pop&&sfx.pop(player.pos.slice());}catch(e){}}
// ---- the screen: the level telop, the HUD, the results panel, two buttons in the pause menu
function athUI(){if(ATH.hud){ATH.hud.root.style.display='block';return;}
  const st=document.createElement('style');st.textContent=`
#ath-root{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:inherit}
#ath-telop{position:absolute;left:50%;top:15%;transform:translateX(-50%);color:#fff;font-weight:900;font-size:clamp(36px,7.5vw,72px);letter-spacing:.1em;white-space:nowrap;
  text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 22px rgba(0,0,0,.5);opacity:0;text-align:center}
#ath-telop small{display:block;font-size:.34em;letter-spacing:.3em;margin-top:2px;font-weight:700}
#ath-telop.go{animation:athTelop 2s cubic-bezier(.22,.9,.3,1) forwards}
@keyframes athTelop{0%{opacity:0;transform:translate(-50%,-140px) scale(1.3)}15%{opacity:1;transform:translate(-50%,10px) scale(1)}24%{transform:translate(-50%,0) scale(1)}
  82%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-34px) scale(.96)}}
#ath-hud{position:absolute;right:12px;top:34px;text-align:right;font-size:13px;line-height:1.45;color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums;
  text-shadow:0 1px 3px rgba(0,0,0,.55)}
#ath-hud b{font-size:15px}#ath-hud .dif{font-weight:bold}
body.ath-on #fpsbox{top:calc(var(--tb,64px) + 104px)!important}
#ath-flash{position:absolute;left:50%;top:40%;transform:translateX(-50%);color:#ffdddd;font-weight:bold;font-size:20px;text-shadow:0 2px 6px rgba(0,0,0,.7);opacity:0;transition:opacity .3s}
#ath-res{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:30;display:none;pointer-events:auto;text-align:center;color:#fff;background:rgba(20,16,4,.82);border:2px solid #d6b24a;
  border-radius:12px;padding:18px 26px;min-width:300px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
body.ath-on #hint{display:none}
body.ath-on #msg{top:auto;bottom:22%;background:none;text-shadow:0 1px 3px rgba(0,0,0,.7)}`;
  document.head.appendChild(st);
  const root=document.createElement('div');root.id='ath-root';root.innerHTML='<div id="ath-hud"></div><div id="ath-telop"></div><div id="ath-flash"></div><div id="ath-res"></div>';
  document.body.appendChild(root);
  ATH.hud={root,hud:root.querySelector('#ath-hud'),telop:root.querySelector('#ath-telop'),flash:root.querySelector('#ath-flash'),res:root.querySelector('#ath-res')};
  // pause menu: start over / leave the parkour
  const pan=document.querySelector('#pause .panel');if(pan){const a=document.createElement('button');a.id='btn-ath-restart';a.textContent='アスレを最初からやり直す';a.onclick=()=>athRestart();
    const b=document.createElement('button');b.id='btn-ath-quit';b.textContent='アスレをやめる';b.onclick=()=>athStop();const q=document.getElementById('btn-quit');pan.insertBefore(a,q);pan.insertBefore(b,q);}
}
function athTelop(n,sub){const u=ATH.hud;if(!u)return;const e=u.telop;e.classList.remove('go');void e.offsetWidth;
  e.innerHTML=n?`レベル ${n}${sub?`<small>${sub}</small>`:''}`:`ゴール！<small>全${ATH_N}レベル クリア</small>`;e.classList.add('go');}
function athFlash(t){const u=ATH.hud;if(!u)return;u.flash.textContent=t;u.flash.style.opacity=1;clearTimeout(ATH.flT);ATH.flT=setTimeout(()=>{u.flash.style.opacity=0;},1300);}
function athDifName(d){return d<0.2?['かんたん','#9cf08a']:d<0.45?['ふつう','#8fd2ff']:d<0.62?['むずかしい','#ffc46b']:['超むずかしい','#ff8a7a'];}
XMOD_TICK.push(dt=>{
  if(!ATH.on){if(ATH.hud&&!ATH.hidBtns){ATH.hidBtns=true;for(const id of['btn-ath-restart','btn-ath-quit']){const b=document.getElementById(id);if(b)b.style.display='none';}
      const m=document.getElementById('btn-open-mp');if(m)m.style.display='';}return;}
  ATH.hidBtns=false;
  const u=ATH.hud;if(u){const show=state!=='title'&&state!=='loading';u.root.style.display=show?'block':'none';
    for(const id of['btn-ath-restart','btn-ath-quit']){const b=document.getElementById(id);if(b)b.style.display='';}
    const btnMp=document.getElementById('btn-open-mp');if(btnMp)btnMp.style.display='';}
  if(state!=='play'||!world||!world.parkour)return;
  const p=player;if(p.flying)p.flying=false;
  if(!ATH.shownStart){ATH.shownStart=true;if(ATH.lv===1)setTimeout(()=>{if(ATH.on)message('ダッシュジャンプ（W＋Shift＋スペース）で先へ進もう。落ちたらそのレベルのスタートに戻ります',3600);},2300);athAnnounce(ATH.lv,ATH_TH[athLayout()[ATH.lv-1].th].name+'エリア');}
  if(ATH.done){ATH.fwT-=dt;if(ATH.fwT<=0&&typeof wq==='function'){ATH.fwT=0.5+Math.random()*0.5;const[RX,RY,RZ]=ATH_ROOM,x=RX+3+Math.random()*11,z=RZ+3+Math.random()*11,
      cols=[T.CONCRETE_RED,T.CONCRETE_YELLOW,T.CONCRETE_LIME,T.CONCRETE_LIGHT_BLUE,T.CONCRETE_MAGENTA,T.CONCRETE_ORANGE].filter(v=>v!==undefined),tl=cols[(Math.random()*cols.length)|0];
      for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.4-0.2,sp=3+Math.random()*1.5;wq({x,y:RY+6.5,z,vx:Math.cos(a)*Math.cos(e)*sp,vy:Math.sin(e)*sp,vz:Math.sin(a)*Math.cos(e)*sp,g:4,dr:1.6,tile:tl,s:0.05,life:1.4,glow:true});}}
    if(u)u.hud.innerHTML=`<div><b>クリア！</b></div><div>スコア ${ATH.final.score.toLocaleString()}</div><div>${athFmt(ATH.final.t)}</div>`;return;}
  ATH.t+=dt;ATH.lvT+=dt;
  const L=athLayout(),lv=L[ATH.lv-1],nx=L[ATH.lv].cp;
  const hit=typeof athDynTick==='function'?athDynTick(dt):null;if(typeof athAmbient==='function')athAmbient(dt,lv.th);
  if(hit)athRespawn(hit);
  else if(p.onGround&&p.pos[0]>=nx.x0&&p.pos[0]<nx.x1+1&&p.pos[2]>=nx.z0&&p.pos[2]<nx.z1+1&&Math.abs(p.pos[1]-(nx.y+1))<0.3)athLevelUp();
  else if(p.pos[1]<lv.minY-4||p.pos[1]<ATH_FY+1.5)athRespawn();
  ATH.saveT-=dt;if(ATH.saveT<=0){ATH.saveT=5;athSaveP();}
  if(u){const[dn,dc]=athDifName(lv.d);u.hud.innerHTML=`<div>レベル <b>${ATH.lv}</b> / ${ATH_N}</div><div>${ATH_TH[lv.th].name}・<span class="dif" style="color:${dc}">${dn}</span></div><div>${athFmt(ATH.t)}　落下 ${ATH.falls}</div>`;}
});
// ---- the rules of the parkour map: no building, no flying, no commands; leaving tidies everything up
if(typeof placeBlock==='function'){const _pb=placeBlock;placeBlock=function(){if(world&&world.parkour)return false;return _pb.apply(this,arguments);};}
if(typeof creativeBreak==='function'){const _cb=creativeBreak;creativeBreak=function(){if(world&&world.parkour)return;return _cb.apply(this,arguments);};}
if(typeof useItemSpecial==='function'){const _ui=useItemSpecial;useItemSpecial=function(){if(world&&world.parkour)return false;return _ui.apply(this,arguments);};}
if(typeof toggleFly==='function'){const _tf=toggleFly;toggleFly=function(){if(world&&world.parkour){toast('アスレ中は飛べません');return;}return _tf.apply(this,arguments);};}
if(typeof execCommand==='function'){const _ec=execCommand;execCommand=function(){if(world&&world.parkour&&ATH.on){toast('アスレ中はコマンドを使えません');return;}return _ec.apply(this,arguments);};}
if(typeof saveGame==='function'){const _sg=saveGame;saveGame=function(){if(world&&world.parkour){athSaveP();return;}return _sg.apply(this,arguments);};}
if(typeof quitToTitle==='function'){const _qt=quitToTitle;quitToTitle=function(){const was=ATH.on;const r=_qt.apply(this,arguments);if(was)athCleanup();return r;};}
// ---- no button on the title screen: the 150 levels are played from the card of アスレMOD in the Mod screen
{const old=document.getElementById('btn-athletic');if(old)old.remove();}

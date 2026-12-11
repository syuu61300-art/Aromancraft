// ================================================================ アスレMOD: 天空の塔 (50 floors up five towers) and ギミック迷宮 (a chain of puzzle rooms)

// ---------------------------------------------------------------- 5. 天空の塔
// Five towers, ten floors each. A floor is a room 13×13 inside and 10 blocks high: from its floor you climb the
// platforms that run round the walls, from the last one you take the ladder through the ceiling and come out on
// the next floor. Falling just drops you back to the floor of the room you are in (in the lava tower: back to the
// start of the floor). On the roof of each tower a gate of light takes you to the next, higher in the sky.
const TW={S:5,F:10,FH:10,Y0:12};
function twX(s){return 2000+s*64;}
function twY(f){return TW.Y0+f*TW.FH;}
// the ring of cells one block in from the walls, 40 of them, clockwise; local (u,v) in 0..12
function twRing(i){i=((i%40)+40)%40;if(i<10)return[1+i,1];if(i<20)return[11,1+(i-10)];if(i<30)return[11-(i-20),11];return[1,11-(i-30)];}
const TW_DIR=[[1,0],[0,1],[-1,0],[0,-1]];   // the way the ring runs on each side (u,v)
const TW_ST=[
  {name:'石の塔',time:0.22,wall:'STONEBRICK',wall2:'MOSSY_STONEBRICK',band:'CHISELED_STONEBRICK',floor:'COBBLE',plat:['STONEBRICK','COBBLE'],light:'LANTERN',win:'GLASS',fence:'OAK_FENCE',base:'grass'},
  {name:'木と蔦の塔',time:0.3,wall:'SPRUCE_PLANKS',wall2:'SPRUCE_LOG',band:'LOG',floor:'PLANKS',plat:['PLANKS','LOG'],light:'LANTERN',win:'GLASS',fence:'SPRUCE_FENCE',base:'cloud'},
  {name:'氷の塔',time:0.4,wall:'PACKED_ICE',wall2:'SNOW',band:'BLUE_ICE',floor:'SNOW',plat:['PACKED_ICE','SNOW'],light:'SEA_LANTERN',win:'SGLASS_LIGHT_BLUE',fence:'SPRUCE_FENCE',base:'cloud'},
  {name:'溶岩の塔',time:0.5,wall:'NETHER_BRICKS',wall2:'RED_NETHER_BRICKS',band:'GILDED_BS',floor:'BLACKSTONE',plat:['BLACKSTONE','P_BLACKSTONE'],light:'SHROOMLIGHT',win:'GLASS',fence:'CRIMSON_FENCE',base:'cloud',lava:true},
  {name:'星の塔',time:0.62,wall:'QUARTZ_BRICKS',wall2:'SMOOTH_QUARTZ',band:'GOLD_BLOCK',floor:'GLASS',plat:['PURPUR','END_BRICKS'],light:'END_ROD',win:'GLASS',fence:'BIRCH_FENCE',base:'cloud'},
];
// the platforms of one floor. i0 = where you come up (a ring index); returns the floor and the ring index you leave by
function twFloor(s,f,i0,seed){
  const g=s*10+f,d=Math.min(0.9,0.05+0.85*g/49),R=mulberry32((seed|0)+g*7349+17),y0=twY(f),X=twX(s),ST=TW_ST[s];
  const W=(u,v)=>[X+1+u,-6+v],cellAt=i=>W(...twRing(i)),bl=[],dyn=[],path=[];let mat=0;
  const P=(x,y,z,id)=>bl.push(x,y,z,id);
  const surf={block:1,slab:0.5,fence:1,ice:1,magma:1,blink:1,crumble:1,mover:1,soul:0.875};
  const kinds=s===0?(f<3?['block']:['block','block','slab']):s===1?['block','slab','fence','block']:s===2?['ice','ice','block','blink']:s===3?['block','magma','crumble','blink']:['block','mover','blink','crumble','fence'];
  const pid=k=>k==='slab'?athSlab(ST.plat[0]):k==='fence'?athB(ST.fence):k==='ice'?(d>0.5?B.BLUE_ICE:B.PACKED_ICE):k==='magma'?B.MAGMA:k==='soul'?B.SOUL_SAND:athB(ST.plat[(mat++)&1]);
  const dist=(A,Bc)=>{let best=1e9;for(const p of A)for(const q of Bc){const gx=Math.max(0,Math.abs(p[0]-q[0])-1),gz=Math.max(0,Math.abs(p[1]-q[1])-1);best=Math.min(best,Math.hypot(gx,gz));}return best;};
  const side=i=>Math.floor((((i%40)+40)%40)/10);
  let i=i0+2,h=0,prev=null,usedLad=false,usedMover=0;const END=i0+33;
  while(h<6){const need=6-h,left=END-i,tight=left<=need*2+7;
    // a ladder up the face of a pillar (wooden tower): three rises at once
    if(!tight&&s===1&&!usedLad&&prev&&need>=3&&R()<0.6&&side(i)===side(i+1)&&(i%10)!==9){usedLad=true;
      const L=cellAt(i),Pc=cellAt(i+1),dir=TW_DIR[side(i)],f0=dir[0]>0?0:dir[0]<0?1:dir[1]>0?2:3,lad=BLOCKS[B.LADDER].vars?BLOCKS[B.LADDER].vars[f0]:B.LADDER;
      for(let y=y0+h+1;y<=y0+h+3;y++)P(L[0],y,L[1],lad);for(let y=y0+1;y<=y0+h+3;y++)P(Pc[0],y,Pc[1],athB(ST.wall2));
      h+=3;prev={cells:[Pc],h,k:'block',len:1};path.push({cells:[Pc],h,k:'block',lad:L});i+=2;continue;}
    // a moving platform along a straight side (star tower)
    if(!tight&&s===4&&usedMover<2&&prev&&prev.k!=='blink'&&prev.k!=='crumble'&&prev.k!=='magma'&&R()<0.45){const T=2+(R()<0.5?1:0),sd=side(i+1);if(side(i+T+4)===sd&&(i+1)%10<=10-(T+5)&&(i+1)%10>=0&&left>T+8){usedMover++;
      const a=cellAt(i+1),b=cellAt(i+2),dir=TW_DIR[sd],ax=dir[0]!==0?0:2,dr=dir[0]!==0?dir[0]:dir[1],id=athB(ST.plat[1]);
      P(a[0],y0+h,a[1],id);P(b[0],y0+h,b[1],id);dyn.push({t:'mv',o:[a[0],y0+h,a[1]],cells:[[0,0,0],[b[0]-a[0],0,b[1]-a[1]]],axis:ax,dir:dr,len:T,st:0.5,pause:0.9,ph:R(),id});
      path.push({cells:[a,b],h,k:'mover'});prev={cells:[cellAt(i+1+T),cellAt(i+2+T)],h,k:'block',len:2,mover:true};i=i+3+T;continue;}}
    let r=!prev?1:tight?1:(R()<0.42+need*2/Math.max(1,left)?1:0);
    let k=!prev?'block':kinds[(R()*kinds.length)|0];if(tight&&(k==='fence'||k==='magma'))k='block';if(k==='fence'&&!tight)r=0;   // onto a fence post only on the level
    if(prev&&(k==='blink'||k==='crumble')&&(prev.k==='blink'||prev.k==='crumble'||prev.mover))k='block';   // never two vanishing platforms in a row
    if(prev&&prev.k==='magma'&&k!=='block'&&k!=='fence')k='block';   // no waiting on hot magma
    let len=k==='fence'?1:k==='ice'?2+(R()<0.4?1:0):(k==='blink'||k==='crumble')?2:(d<0.25?2:(R()<0.5?1:2));if(tight&&k!=='blink'&&k!=='crumble')len=1;if(k==='mover')k='block';
    const fromK=prev?(prev.k==='slab'?'slab':prev.k==='fence'?'fence':prev.k==='ice'?'ice':'block'):'block',toK=k==='slab'?'slab':k==='fence'?'fence':k==='ice'?'ice':'block';
    let hs=h+r,dyS=(hs-1+(surf[k]||1))-(prev?prev.h-1+(surf[prev.k]||1):0);
    if(dyS>1.0001){r=0;hs=h;dyS=(hs-1+(surf[k]||1))-(prev?prev.h-1+(surf[prev.k]||1):0);}   // from a half block, a whole block one higher is out of reach
    let gap=1;
    if(prev){let D=athMaxGap(d,dyS,fromK,toK,prev.len);D=Math.min(D,dyS>0.4?1.6:2.6);if(prev.len===1||k==='ice'||prev.k==='ice')D=Math.min(D,dyS>0.4?1.25:2.2);   // the room is small: no long run-ups
      const gmax=Math.max(0,Math.floor(D+1e-6));gap=tight?Math.min(1,gmax):Math.max(Math.min(1,gmax),Math.min(gmax,1+Math.floor(R()*Math.min(3,gmax))));
      while(gap>0&&dist(prev.cells,[cellAt(i+gap)])>D+1e-6)gap--;}
    const cells=[];for(let q=0;q<len;q++)cells.push(cellAt(i+gap+q));
    const id=pid(k),y=y0+hs-(k==='slab'?0:0);for(const c of cells)P(c[0],y0+hs,c[1],id);
    if(k==='blink')dyn.push({t:'blink',P:3.2,ph:R(),on:0.7,cells:cells.map(c=>[c[0],y0+hs,c[1]]),id});
    if(k==='crumble')dyn.push({t:'crumble',cells:cells.map(c=>[c[0],y0+hs,c[1]]),id,delay:0.8,back:2.4});
    path.push({cells,h:hs,k});prev={cells,h:hs,k,len,id};h=hs;i=i+gap+len;}
  // the last platform runs on until the ladder and its support stand in a straight line with it
  while(((i%10)+10)%10===0||((i%10)+10)%10===9){const c=cellAt(i);P(c[0],y0+h,c[1],prev.id&&prev.k!=='blink'&&prev.k!=='crumble'&&prev.k!=='magma'?prev.id:athB(ST.plat[0]));prev.cells.push(c);i++;}
  const Lc=cellAt(i),Sc=cellAt(i+1),dir=TW_DIR[side(i)],f0=dir[0]>0?0:dir[0]<0?1:dir[1]>0?2:3,lad=BLOCKS[B.LADDER].vars?BLOCKS[B.LADDER].vars[f0]:B.LADDER;
  for(let y=y0+h+1;y<=y0+FHtop();y++)P(Lc[0],y,Lc[1],lad);for(let y=y0+h+1;y<y0+TW.FH;y++)P(Sc[0],y,Sc[1],athB(ST.wall2));
  path.push({cells:[Sc],h:TW.FH,k:'exit',lad:Lc});
  return{s,f,g,y0,E:i0,Ec:cellAt(i0),hole:Lc,exitI:i+1,blocks:bl,dyn,regions:[],minY:y0,path,d};}
function FHtop(){return TW.FH;}
function twBuild(seed){const out=[];for(let s=0;s<TW.S;s++){const fl=[];let i0=0;for(let f=0;f<TW.F;f++){const F=twFloor(s,f,i0,seed);fl.push(F);i0=F.exitI;}
  const idx=pkIndex([].concat(...fl.map(F=>F.blocks)));const holes=new Map();fl.forEach(F=>holes.set(F.f+1,F.hole));out.push({s,floors:fl,idx,holes});}return out;}
function twStartPos(S,s,f){const F=S.T[s].floors[f],c=F.Ec;return[c[0]+0.5,F.y0+1.02,c[1]+0.5];}
function twGen(w,c){const S=PK.st;if(!S.T)return;const bx=c.cx*16,bz=c.cz*16;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,s=Math.round((wx-2000-7)/64);if(s<0||s>=TW.S)continue;
    const X=twX(s),ST=TW_ST[s],TT=S.T[s],cs=(y,id)=>{if(y>=0&&y<H)c.blocks[bidx(x,y,z)]=id;};
    const cx=X+7,dx=wx-cx,r2=dx*dx+wz*wz;
    // what the tower stands on: a grassy island, or a bank of cloud
    if(ST.base==='grass'){if(r2<=26*26+hash2(wx,wz,41)*60){const top=TW.Y0-1;cs(top,B.GRASS);for(let y=top-3;y<top;y++)cs(y,B.DIRT);for(let y=top-7;y<top-3;y++)cs(y,B.STONE);
        if(r2>11*11&&hash2(wx,wz,42)<0.03&&(Math.abs(dx)>9||Math.abs(wz)>9)){cs(top+1,B.LEAVES);if(hash2(wx,wz,46)<0.5)cs(top+2,B.LEAVES);}else if(r2>9*9&&hash2(wx,wz,43)<0.18)cs(top+1,hash2(wx,wz,44)<0.2?B.FLOWER_Y:B.TALLGRASS);}}
    else{const n=hash2(wx>>2,wz>>2,45);if(r2<=18*18||(r2<=30*30&&n<0.4))cs(TW.Y0-2,B.WOOL_W);if(r2<=12*12)cs(TW.Y0-3,B.WOOL_W);}
    if(wx<X||wx>X+14||wz<-7||wz>7)continue;
    const wall=wx===X||wx===X+14||wz===-7||wz===7,corner=(wx===X||wx===X+14)&&(wz===-7||wz===7);
    if(wall){for(let y=TW.Y0;y<=twY(TW.F)+1;y++){const fy=(y-TW.Y0)%TW.FH;let id=athB(ST.wall);
        if(corner)id=athB(ST.wall2);else if(fy===0)id=athB(ST.band);else if(fy>=3&&fy<=6&&((wx+wz)&3)===1)id=athB(ST.win);else if((fy===5||fy===8||fy===2)&&((wx+wz)&3)===3)id=athB(ST.light==='END_ROD'?'SEA_LANTERN':ST.light==='LANTERN'?'GLOWSTONE':ST.light);
        else if(hash3(wx,y,wz,4401)<0.18)id=athB(ST.wall2);cs(y,id);}
      if((wx+wz)&1)cs(twY(TW.F)+2,athB(ST.wall));continue;}
    for(let f=0;f<=TW.F;f++){const y=twY(f),hole=TT.holes.get(f);if(hole&&hole[0]===wx&&hole[1]===wz)continue;
      let id=f===TW.F?athB(ST.wall2):athB(ST.floor);if(f===TW.F&&wx>=X+6&&wx<=X+8&&wz>=-1&&wz<=1)id=B.ATH_GOAL;cs(y,id);
      if(ST.lava&&f<TW.F){const F=TT.floors[f],e=F.Ec;if(Math.abs(wx-e[0])>2||Math.abs(wz-e[1])>2)cs(y+1,B.LAVA);}}
    if(wx===X+6||wx===X+8)if(wz===-1||wz===1)cs(twY(TW.F)+1,B.END_ROD);}
  for(const T of S.T)pkPutIdx(c,T.idx);}
function twStart(fromStage){if(!pkEnter('tower',8800))return;const S=PK.st;S.seed=424242;S.T=twBuild(S.seed);
  const s=Math.max(0,Math.min(TW.S-1,fromStage|0));S.s=s;S.f=0;S.top=s*10;S.t=0;S.falls=0;S.fromS=s;S.ph='wait';S.done=false;
  pkPut(twStartPos(S,s,0));dayTime=TW_ST[s].time;beginLoading('天空の塔：'+TW_ST[s].name+'（'+(s*10+1)+'階）');}
function twRecSave(){const S=PK.st;pkRecPut(o=>{const r=o.tower=o.tower||{};r.top=Math.max(r.top|0,S.top+1);});}
function twNextStage(){const S=PK.st;if(S.s>=TW.S-1){twClear();return;}S.s++;S.f=0;S.top=Math.max(S.top,S.s*10);twRecSave();
  const p=twStartPos(S,S.s,0);pkPut(p);dayTime=TW_ST[S.s].time;pkTelop(TW_ST[S.s].name,(S.s*10+1)+'階から');try{sfx.pop&&sfx.pop(p);}catch(e){}
  if(typeof wq==='function')for(let i=0;i<40;i++)wq({x:p[0]+(Math.random()-0.5)*2,y:p[1]+Math.random()*2,z:p[2]+(Math.random()-0.5)*2,vx:(Math.random()-0.5)*2,vy:1+Math.random()*2,vz:(Math.random()-0.5)*2,g:-0.5,tile:T.ATH_GOAL_T,s:0.05,life:1.2,glow:true});}
function twClear(){const S=PK.st;if(S.done)return;S.done=true;S.top=TW.S*TW.F-1;const full=S.fromS===0;let best=null,nb=false;
  pkRecPut(o=>{const r=o.tower=o.tower||{};r.top=TW.S*TW.F;r.clears=(r.clears|0)+1;if(full){nb=!(r.t>0)||S.t<r.t;if(nb)r.t=S.t;}best=r.t;});
  const p=player.pos;pkFireworks(p[0],p[1]+4,p[2],5);pkTelop('頂上！','全50階 クリア');
  const rows=[['タイム',pkFmt(S.t)+(full?'':'（途中から）')],['落ちた回数',S.falls+' 回'],[full?(nb?'自己ベスト更新！':'自己ベスト'):'自己ベスト',pkFmt(best)]];
  setTimeout(()=>{if(!PK.on||PK.id!=='tower')return;pkResults(pkResHTML('天空の塔','[[crown|#ffd23a]] 頂上にたどり着いた！',rows,'#ffe3a6'),[['1階からもう一度',()=>twStart(0)],['アスレをやめる',()=>pkStop()]]);},1800);}
pkDef({id:'tower',name:'天空の塔',icon:'tower',col:'#8fe0a0',
  desc:'5つの塔をつないだ全50階の縦のアスレです。部屋の壁ぞいの足場を登り、天井のはしごから上の階へ。石・木と蔦・氷・溶岩・星の塔と、上に行くほど空が暮れていきます。落ちてもその階の床に戻るだけ。',
  buttons:[['1階から',0],['つづきから',1]],
  rec(){const r=pkRec().tower||{};return(r.t>0?'ベスト '+pkFmt(r.t)+'<br>':'')+(r.top?'最高 '+Math.min(50,r.top)+'階':'');},
  play(a){const r=pkRec().tower||{},top=Math.min(49,Math.max(0,(r.top|0)-1));twStart(a===1?Math.floor(top/10):0);},
  restart(){const S=PK.st;S.f=0;pkPut(twStartPos(S,S.s,0));pkFlash('この塔の1階からやり直し');},
  gen(w,c){twGen(w,c);},
  tick(dt){const S=PK.st;if(!S.T||S.done)return;const p=player;
    if(S.ph==='wait'){S.ph='run';pkTelop(TW_ST[S.s].name,(S.s*10+1)+'階　頂上をめざせ！');}
    S.t+=dt;const TT=S.T[S.s],X=twX(S.s);
    const inside=p.pos[0]>X&&p.pos[0]<X+14&&p.pos[2]>-7&&p.pos[2]<7;
    if(inside){const fy=Math.floor((p.pos[1]-TW.Y0-0.5)/TW.FH),f=Math.max(0,Math.min(TW.F,fy));
      if(f>S.f&&p.onGround){S.f=f;const g=S.s*10+f;if(g>S.top){S.top=g;twRecSave();}
        if(f<TW.F){spawnPoint=twStartPos(S,S.s,f);pkFlash((g+1)+'階','#c8ffd0');try{sfx.pop&&sfx.pop(p.pos.slice());}catch(e){}if((g+1)%5===0)pkTelop((g+1)+'階',TW_ST[S.s].name);}
        else pkFlash('屋上！ 光の門へ','#ffe9a0');}
      else if(f<S.f&&p.onGround){S.f=f;}}
    // the roof: the gate of light in the middle
    if(S.f>=TW.F&&p.onGround){const bx=Math.floor(p.pos[0]),bz=Math.floor(p.pos[2]),by=Math.floor(p.pos[1]-0.1);if(world.getBlock(bx,by,bz)===B.ATH_GOAL){twNextStage();return;}}
    if(S.f<TW.F){const hit=pkDyn(TT.floors,S.f,dt);if(hit){S.falls++;pkDynReset(TT.floors[S.f]);pkPut(twStartPos(S,S.s,S.f));pkFlash((PK_HIT[hit]||'アウト！')+' '+(S.s*10+S.f+1)+'階のはじめへ');}}
    if(p.pos[1]<TW.Y0-6){pkPut(twStartPos(S,S.s,S.f));}
    // a fall: landing on the floor of the room after having climbed three blocks or more
    if(S.f<TW.F){const fl=twY(S.f)+1;S.hi=Math.max(S.hi||0,p.pos[1]-fl);if(p.onGround&&p.pos[1]-fl<0.2){if(S.hi>3)S.falls++;S.hi=0;}}
    const g=Math.min(TW.S*TW.F,S.s*10+S.f+1);pkProg(true,(S.s*10+S.f)/(TW.S*TW.F),null,null);
    const u=PK.hud;if(u)u.hud.innerHTML=`<div>${ico('tower')} 天空の塔・${TW_ST[S.s].name}</div><div class="big">${S.f>=TW.F?'屋上':g+'階'}<span style="font-size:14px"> / 50階</span></div><div>${pkFmt(S.t)}　落下 ${S.falls}</div><div>最高 ${S.top+1}階</div>`;},
  stop(){pkProg(false);}});

// ---------------------------------------------------------------- 6. ギミック迷宮
// A row of sealed rooms, each with a lock on its far door: levers to set, a plate to race from, buttons to press in the
// order you were shown, platforms that vanish, a dark maze, a key to fetch ... the last door opens on the treasure.
const MZ={FY:60,N:11};
function mzX(k){return 3000+k*14;}
// a room's local cell (u 0..12 across, v 0..12 deep, y above the floor) in the world
function mzW(k,u,y,v){return[mzX(k)+1+u,MZ.FY+y,-6+v];}
const MZ_DOOR=[[0,1],[0,2],[0,3]].flatMap(([_,y])=>[[y,5],[y,6]]);   // (y, v) of the 6 cells of a door
const MZ_ROOMS=[
  {name:'はじまりの部屋',hint:'レバーを右クリックすると扉が開きます'},
  {name:'3本のレバー',hint:'扉の上のランプと同じになるようにレバーを切りかえよう'},
  {name:'感圧板ダッシュ',hint:'奥の感圧板を踏むと扉が少しだけ開きます。急げ！'},
  {name:'消える足場',hint:'点滅する足場が消える前に渡ろう。溶岩に落ちると部屋の入口へ'},
  {name:'ボタンの順番',hint:'まん中の感圧板を踏むと光る順番が見えます。同じ順にボタンを押そう'},
  {name:'高いところのボタン',hint:'柱を登って、天井近くのボタンを押そう'},
  {name:'暗闇の迷路',hint:'光るキノコをたよりに出口を探そう'},
  {name:'動く橋',hint:'動く足場に乗って溶岩を渡ろう'},
  {name:'2つのレバー',hint:'レバーは6秒で戻ります。両方を同時に入れよう'},
  {name:'鍵の部屋',hint:'高い台の上の鍵を取って（右クリック）、扉を右クリックしよう'},
  {name:'最後の試練',hint:'柱の上の3本のレバーを、扉の上のランプと同じにしよう'},
];
function mzBuild(seed){const R=mulberry32(seed|0),rooms=[],bl=[];const P=(a,id)=>bl.push(a[0],a[1],a[2],id);
  const wall=B.DS_BRICKS!==undefined?B.DS_BRICKS:B.STONEBRICK,wall2=B.P_DEEPSLATE!==undefined?B.P_DEEPSLATE:B.STONE,gold=B.GOLD_BLOCK,lamp=B.REDSTONE_LAMP,lampOn=B.REDSTONE_LAMP_ON;
  for(let k=0;k<=MZ.N;k++){const rm={k,dyn:[],regions:[],minY:MZ.FY-2,st:{}};rooms.push(rm);const W=(u,y,v)=>mzW(k,u,y,v);
    // the shell: floor, ceiling, walls with a band and lights; doors in the east and west walls
    for(let u=-1;u<=13;u++)for(let v=-1;v<=13;v++){P(W(u,0,v),u===-1||u===13||v===-1||v===13?wall2:((u+v)&1?wall:wall2));P(W(u,9,v),wall2);P(W(u,-1,v),wall2);}
    for(let y=1;y<=8;y++)for(let t=-1;t<=13;t++){const id=y===4?(B.CHISELED_STONEBRICK||wall):((t*7+y*3)%11===0?(B.CRACKED_STONEBRICK||wall):wall);
      P(W(t,y,-1),id);P(W(t,y,13),id);if(k===0)P(W(-1,y,t),id);P(W(13,y,t),id);}
    if(k!==6){for(const[u,v]of[[2,-1],[10,-1],[2,13],[10,13],[6,-1],[6,13]])for(const y of[3,6])P(W(u,y,v),B.SHROOMLIGHT||B.GLOWSTONE);for(const u of[2,6,10])for(const v of[2,6,10])P(W(u,9,v),B.GLOWSTONE);}
    rm.door=MZ_DOOR.map(([y,v])=>W(13,y,v));rm.entry=[mzX(k)+1.5,MZ.FY+1.02,0.0];
    if(k<MZ.N)for(const c of rm.door)P(c,B.IRON_BARS);
    // the room's own puzzle
    if(k===0){rm.lev=[W(12,2,8)];P(rm.lev[0],B.LEVER);P(W(12,1,8),gold);}
    if(k===1||k===10){const n=3;rm.lev=[];rm.lamp=[];rm.goal=[];do{rm.goal=[0,0,0].map(()=>R()<0.5);}while(!rm.goal.some(Boolean));
      for(let j=0;j<n;j++){const lu=3+j*3,lv=k===1?12:[3,6,8][j];
        if(k===10){const hgt=2+j;for(let y=1;y<=hgt;y++)P(W(lu,y,lv),wall);rm.lev.push(W(lu,hgt+1,lv));}else rm.lev.push(W(lu,2,lv));
        P(rm.lev[j],B.LEVER);const lp=W(12,6,4+j*2);rm.lamp.push(lp);P(lp,rm.goal[j]?lampOn:lamp);P(W(12,5,4+j*2),gold);}
      if(k===10){for(let u=1;u<=11;u++)for(let v=0;v<=12;v++){if(u>=2&&u<=10)P(W(u,0,v),B.LAVA);}rm.regions.push({t:'lava'});
        // stepping stones to each pillar
        for(const[u,v]of[[2,6],[5,4],[5,8],[8,6],[11,6]])P(W(u,0,v),wall2);}}
    if(k===2){const pl=W(1,0,11);P(pl,B.ATH_PLATE);for(let v=0;v<=12;v++){P(W(6,0,v),B.LAVA);P(W(7,0,v),B.LAVA);}
      for(let v=0;v<=12;v++)if(v%4!==1)P(W(9,1,v),wall);for(let v=3;v<=9;v++)P(W(3,1,v),wall);
      rm.dyn.push({t:'gate',plate:[pl],cells:rm.door,id:B.IRON_BARS,dur:6.5});}
    if(k===3||k===7){for(let u=2;u<=10;u++)for(let v=0;v<=12;v++){P(W(u,0,v),B.LAVA);P(W(u,-1,v),wall2);}
      for(const u of[0,1,11,12])for(let v=0;v<=12;v++)P(W(u,1,v),wall);
      if(k===3){let ph=0;for(let u=2;u<=10;u+=2){const cells=[W(u,1,5),W(u,1,6),W(u+1,1,5),W(u+1,1,6)].filter(c=>c[0]<=mzX(k)+11);for(const c of cells)P(c,B.ATH_GLOW);
          rm.dyn.push({t:'blink',P:3.0,ph:ph,on:0.58,cells,id:B.ATH_GLOW});ph+=0.27;}}
      else{const a=W(2,1,5),id=B.PURPUR!==undefined?B.PURPUR:wall;P(a,id);P(W(2,1,6),id);rm.dyn.push({t:'mv',o:a,cells:[[0,0,0],[0,0,1]],axis:0,dir:1,len:3,st:0.5,pause:1.0,ph:0,id});
        for(let v=4;v<=7;v++){P(W(6,1,v),wall);}const b=W(7,1,5);P(b,id);P(W(7,1,6),id);rm.dyn.push({t:'mv',o:b,cells:[[0,0,0],[0,0,1]],axis:0,dir:1,len:3,st:0.45,pause:0.8,ph:0.5,id});}}
    if(k===4){rm.btn=[];rm.wool=[];const cols=[B.WOOL_R,B.WOOL_Y,B.WOOL_G,B.WOOL_B];for(let j=0;j<4;j++){const b=W(2+j*3,2,12);rm.btn.push(b);P(b,B.BUTTON);const wl=W(2+j*3,3,12);rm.wool.push([wl,cols[j]]);P(wl,cols[j]);}
      rm.plate=W(6,0,6);P(rm.plate,B.ATH_PLATE);rm.seq=[0,1,2,3].map(()=>(R()*4)|0);}
    if(k===5){const route=[[2,6,1],[4,7,2],[6,6,3],[8,7,4],[10,6,5],[11,9,6]];for(const[u,v,hh]of route)for(let y=1;y<=hh;y++)P(W(u,y,v),y===hh?gold:wall);
      rm.btn=[W(11,8,12)];P(rm.btn[0],B.BUTTON);P(W(11,7,12),gold);
      for(let u=8;u<=12;u++)for(let v=8;v<=12;v++)if(!(u===11&&v===9))P(W(u,0,v),B.LAVA);}   // no standing under the button
    if(k===6){// a maze 6×6 (corridors on odd cells), 3 high, lit by glowing mushrooms
      const G=6,seen=new Set(),open=new Set(),stack=[[0,2]],key=(a,b)=>a+','+b;seen.add(key(0,2));
      while(stack.length){const[a,b]=stack[stack.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([p,q])=>[a+p,b+q]).filter(([p,q])=>p>=0&&q>=0&&p<G&&q<G&&!seen.has(key(p,q)));
        if(!nb.length){stack.pop();continue;}const n=nb[(R()*nb.length)|0];seen.add(key(n[0],n[1]));open.add(key(a*2+1+(n[0]-a),b*2+1+(n[1]-b)));stack.push(n);}
      for(let u=0;u<=12;u++)for(let v=0;v<=12;v++){const cell=(u&1)&&(v&1),isOpen=cell||open.has(key(u,v));if(isOpen)continue;if((u===0||u===12)&&(v===5||v===6))continue;for(let y=1;y<=3;y++)P(W(u,y,v),wall);}
      const glow=B.WP_GLOWSHROOM!==undefined?B.WP_GLOWSHROOM:B.LANTERN;for(let u=1;u<=11;u+=2)for(let v=1;v<=11;v+=2)if(R()<0.3)P(W(u,1,v),glow);
      P(W(1,1,5),0);P(W(11,1,5),0);}
    if(k===8){for(let u=5;u<=7;u++)for(let v=0;v<=12;v++){P(W(u,0,v),B.LAVA);P(W(u,-1,v),wall2);}
      // stepping stones over the lava, and a lever at each end of the room
      for(const v of[2,5,8,11])P(W(6,0,v),wall2);rm.lev=[W(1,2,12),W(11,2,0)];P(rm.lev[0],B.LEVER);P(rm.lev[1],B.LEVER);P(W(1,1,12),gold);P(W(11,1,0),gold);rm.regions.push({t:'lava'});}
    if(k===9){const route=[[3,2,1],[5,3,2],[7,2,3],[9,3,4],[10,6,5],[8,8,6]];for(const[u,v,hh]of route)for(let y=1;y<=hh;y++)P(W(u,y,v),wall);
      rm.ped=W(6,8,9);for(let y=1;y<=7;y++)P(W(6,y,9),wall);P(rm.ped,gold);for(const c of rm.door)P(c,B.IRON_BLOCK);
      for(let u=4;u<=8;u++)for(let v=7;v<=11;v++)if(!(u===6&&v===9)&&!(u===8&&v===8))P(W(u,0,v),B.LAVA);}   // the key can only be reached from the top
    if(k===MZ.N){for(let u=2;u<=10;u++)for(let v=2;v<=10;v++)P(W(u,0,v),(u+v)&1?gold:B.QUARTZ_BRICKS||gold);
      for(const[u,v]of[[2,2],[10,2],[2,10],[10,10]]){P(W(u,1,v),B.DIAMOND_BLOCK);P(W(u,2,v),B.LANTERN);}for(const c of[W(5,1,11),W(7,1,11)])P(c,B.CHEST);
      for(let u=5;u<=7;u++)for(let v=5;v<=7;v++)P(W(u,0,v),B.ATH_GOAL);}}
  return{rooms,idx:pkIndex(bl)};}
function mzRoomAt(x){return Math.max(0,Math.min(MZ.N,Math.floor((x-mzX(0)-1)/14)));}
function mzOpen(rm,quiet){if(rm.opened)return;rm.opened=true;for(const c of rm.door)athSet(c[0],c[1],c[2],0);if(!quiet){pkFlash('扉が開いた！','#c8ffd0');try{sfx.lever&&sfx.lever(rm.door[0],1);sfx.pop&&sfx.pop(rm.door[0]);}catch(e){}}}
function mzSame(a,b){return a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];}
function mzStart(){if(!pkEnter('maze',9900))return;const S=PK.st;S.seed=mpxSeedOr(((Date.now()/1000)|0)%100000);Object.assign(S,mzBuild(S.seed));S.k=0;S.t=0;S.falls=0;S.ph='wait';S.key=false;S.done=false;
  pkPut(S.rooms[0].entry);dayTime=0.3;beginLoading('ギミック迷宮：からくりを組み立てています…');}
function mzClear(){const S=PK.st;if(S.done)return;S.done=true;let best=null,nb=false;
  pkRecPut(o=>{const r=o.maze=o.maze||{};r.clears=(r.clears|0)+1;nb=!(r.t>0)||S.t<r.t;if(nb)r.t=S.t;best=r.t;});
  const p=player.pos;pkFireworks(p[0],p[1]+3,p[2],5);pkTelop('宝物の部屋！','迷宮を突破した');
  setTimeout(()=>{if(!PK.on||PK.id!=='maze')return;pkResults(pkResHTML('ギミック迷宮',nb?'自己ベスト！':'突破！',[['タイム',pkFmt(S.t)],['部屋',MZ.N+' 部屋'],['落ちた回数',S.falls+' 回'],[nb?'自己ベスト更新！':'自己ベスト',pkFmt(best)]],'#ffe3a6'),
    [['もう一度（からくりが変わります）',()=>mzStart()],['アスレをやめる',()=>pkStop()]]);},1600);}
// levers and buttons of the maze
function mzSwitch(x,y,z,id){const S=PK.st;if(!S.rooms)return;const rm=S.rooms[S.k],c=[x,y,z];if(!rm||rm.opened)return;const on=id===B.LEVER_ON||id===B.BUTTON_ON;
  const li=(rm.lev||[]).findIndex(a=>mzSame(a,c)),bi=(rm.btn||[]).findIndex(a=>mzSame(a,c));
  if(rm.k===0&&li===0&&on)mzOpen(rm);
  if((rm.k===1||rm.k===10)&&li>=0){const st=rm.lev.map(a=>world.getBlock(a[0],a[1],a[2])===B.LEVER_ON);if(st.every((v,j)=>v===rm.goal[j]))mzOpen(rm);}
  if(rm.k===4&&bi>=0&&on){if(!rm.shown){pkFlash('まず感圧板を踏んで順番を見よう');return;}const want=rm.seq[rm.got|0];
    if(bi===want){rm.got=(rm.got|0)+1;try{sfx.click&&sfx.click();}catch(e){}if(rm.got>=rm.seq.length)mzOpen(rm);else pkFlash(rm.got+' / '+rm.seq.length,'#c8ffd0');}
    else{rm.got=0;pkFlash('ちがう！ 最初から','#ffb0a0');try{sfx.deny&&sfx.deny();}catch(e){}}}
  if(rm.k===5&&bi===0&&on)mzOpen(rm);
  if(rm.k===8&&li>=0&&on){rm.st['t'+li]=6;const both=rm.lev.every(a=>world.getBlock(a[0],a[1],a[2])===B.LEVER_ON);if(both)mzOpen(rm);else pkFlash('のこり 6 秒！ もう1本へ','#ffe9a0');}}
function mzUse(x,y,z,id){const S=PK.st;if(!S.rooms)return false;const rm=S.rooms[S.k];if(!rm)return false;const c=[x,y,z];
  if(rm.k===9&&rm.ped&&mzSame(rm.ped,c)&&!S.key){S.key=true;athSet(x,y,z,B.STONEBRICK);pkFlash('[[key|#ffd23a]] 鍵を手に入れた！ 扉を右クリック','#ffe9a0');try{sfx.pop&&sfx.pop([x+0.5,y+0.5,z+0.5]);}catch(e){}return true;}
  if(rm.k===9&&!rm.opened&&rm.door.some(d=>mzSame(d,c))){if(S.key)mzOpen(rm);else pkFlash('[[lock]] 鍵がかかっている。鍵はどこ？');return true;}
  return false;}
{const _us=useSwitch;useSwitch=function(x,y,z,id){const r=_us.apply(this,arguments);if(PK.on&&PK.id==='maze'){try{mzSwitch(x,y,z,world.getBlock(x,y,z));}catch(e){console.warn(e);}}return r;};}
{const _u5=useBlock5;useBlock5=function(x,y,z,id){if(PK.on&&PK.id==='maze'){try{if(mzUse(x,y,z,id))return true;}catch(e){console.warn(e);}}return _u5.apply(this,arguments);};}
pkDef({id:'maze',name:'ギミック迷宮',icon:'maze',col:'#ffd65a',
  desc:'謎解きとアスレがまざった部屋が11つながった迷宮です。レバー・感圧板・ボタンの順番・消える足場・暗闇の迷路・鍵……扉を開けて奥の宝物の部屋をめざします。遊ぶたびに答えが変わります。',
  buttons:[['入る',null]],
  rec(){const r=pkRec().maze||{};return r.t>0?'ベスト '+pkFmt(r.t)+'<br>突破 '+(r.clears|0)+' 回':'';},
  play(){mzStart();},restart(){const S=PK.st;pkPut(S.rooms[S.k].entry);pkFlash('この部屋の入口へ');},
  gen(w,c){const S=PK.st;if(!S.rooms)return;pkPutIdx(c,S.idx);},
  tick(dt){const S=PK.st;if(!S.rooms||S.done)return;const p=player;
    if(S.ph==='wait'){S.ph='run';pkTelop('ギミック迷宮','扉を開けて奥へ進もう');setTimeout(()=>{if(PK.on&&PK.id==='maze'&&S.k===0)message(MZ_ROOMS[0].hint,4200);},2200);}
    S.t+=dt;const k=mzRoomAt(p.pos[0]);
    if(k!==S.k){if(k>S.k){S.k=k;spawnPoint=S.rooms[k].entry.slice();if(k<MZ.N){pkTelop('部屋 '+(k+1),MZ_ROOMS[k].name);setTimeout(()=>{if(PK.on&&PK.id==='maze'&&S.k===k)message(MZ_ROOMS[k].hint,4600);},1800);}}
      else if(k<S.k){pkPut(S.rooms[S.k].entry);}}
    const rm=S.rooms[S.k];
    const hit=pkDyn(S.rooms,S.k,dt);if(hit){S.falls++;pkDynReset(rm);pkPut(rm.entry);pkFlash((PK_HIT[hit]||'アウト！')+' 部屋の入口へ');}
    if(p.pos[1]<MZ.FY-1){S.falls++;pkPut(rm.entry);}
    if(rm.dyn.some(o=>o.t==='gate')&&!rm.opened&&p.pos[0]>mzX(S.k)+14.2)rm.opened=true;
    if((rm.k===3||rm.k===6||rm.k===7)&&!rm.opened&&p.pos[0]>mzX(rm.k)+11.6)mzOpen(rm);
    // the order of the buttons is shown when you step on the plate
    if(rm.k===4&&!rm.opened){const sc=athStandCell();if(sc&&mzSame(sc,rm.plate)&&!rm.showing){rm.showing=true;rm.got=0;rm.shown=false;let i=0;
        const step=()=>{if(!PK.on||PK.id!=='maze')return;if(i>0){const[w0,c0]=rm.wool[rm.seq[i-1]];athSet(w0[0],w0[1],w0[2],c0);}
          if(i>=rm.seq.length){rm.showing=false;rm.shown=true;pkFlash('さあ、同じ順に押そう！','#c8ffd0');return;}const[w1]=rm.wool[rm.seq[i]];athSet(w1[0],w1[1],w1[2],B.ATH_GLOW);try{sfx.click&&sfx.click();}catch(e){}i++;setTimeout(step,750);};
        pkFlash('よく見て…','#ffe9a0');setTimeout(step,500);}}
    // the two levers that spring back
    if(rm.k===8&&!rm.opened)for(let j=0;j<2;j++){const t=rm.st['t'+j];if(t>0){rm.st['t'+j]=t-dt;if(t-dt<=0){const a=rm.lev[j];athSet(a[0],a[1],a[2],B.LEVER);pkFlash('レバーが戻った…');}}}
    if(rm.k===MZ.N&&p.onGround){const sc=athStandCell();if(sc&&world.getBlock(sc[0],sc[1],sc[2])===B.ATH_GOAL){mzClear();return;}}
    pkProg(true,S.k/MZ.N,null,null);
    const u=PK.hud;if(u)u.hud.innerHTML=`<div>${ico('maze')} ギミック迷宮</div><div class="big">部屋 ${Math.min(S.k+1,MZ.N+1)}<span style="font-size:14px"> / ${MZ.N+1}</span></div><div>${S.k<MZ.N?MZ_ROOMS[S.k].name:'宝物の部屋'}</div><div>${pkFmt(S.t)}${S.key?'　'+ico('key','#ffd23a'):''}</div>`;},
  stop(){pkProg(false);}});

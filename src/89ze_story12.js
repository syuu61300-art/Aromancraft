// ================================================================ 『星をなくした島』 第1章・第2章

// ---------------------------------------------------------------- 第1章 目覚めの浜辺
// An island in the morning sea: the beach with the wreck you came on, meadows and woods, a rocky hill with a cave of coal,
// and on the western cliff the lighthouse that went dark the night the star fell. Its keeper, old Jin, lives beside it.
const C1={sea:40,keeper:[-32.5,55,13.5],lamp:[-48,74,8],wreck:[12,0,60],cave:[41,51,-31]};
function c1H(w,x,z){const N=WPG.N(w,101),r=Math.hypot(x,z*1.12),edge=74+WPG.fbm(N,x,z,3,0.02)*12;
  let h=40+(edge-r)*0.32;h=Math.min(h,48+WPG.fbm(N,x+300,z,3,0.03)*3);
  const hd=Math.hypot(x-38,z+28);if(hd<27)h=Math.max(h,48+(27-hd)*0.8+WPG.fbm(N,x,z+90,2,0.08)*2);
  const ld=Math.hypot(x+46,z-10);if(ld<19)h=Math.max(h,54-(ld>14?(ld-14)*1.6:0));
  return Math.floor(Math.max(26,h));}
function c1Cave(x,y,z){// the tunnel into the hill and the chamber at its end
  const ax=24,az=-12,bx=40,bz=-30,vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz))),d=Math.hypot(x-(ax+vx*t),z-(az+vz*t));
  if(d<1.7&&y>=50&&y<=52)return true;const cd=Math.hypot((x-41)/6,(y-51.5)/3.2,(z+31)/6);return cd<1;}
stDef({n:1,name:'目覚めの浜辺',seed:51001,biome:'PLAINS',time:0.06,yaw:-0.9,
  after:'灯台に光がもどった。ジンはつぶやいた。\n「くだけた星のかけらは四つ。ひとつは、森の民が守る沈んだ遺跡に落ちたと聞く……」\nきみは北の森へ向かう。',
  intro:[['','……波の音がする。'],['','嵐の夜、船はこわれ、きみは浜辺に打ち上げられた。'],['','見上げた空には、あるはずの星がひとつ足りない。'],['','遠くの崖の上に、灯りの消えた灯台が見える。']],
  kit(){addItem(I.COOKED_BEEF,2,0);addItem(I.APPLE,3,0);},
  cp(){return[12.5,c1H(world,12,56)+1.05,56.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=c1H(w,wx,wz);
      const beach=h<=42,rock=h>=58;stCol(c,x,z,h,beach?B.SAND:rock?B.STONE:B.GRASS,beach?B.SAND:B.DIRT,C1.sea);
      if(!beach&&!rock&&h<56&&hash2(wx,wz,1101)<0.09)BL[bidx(x,h+1,z)]=hash2(wx,wz,1102)<0.15?(hash2(wx,wz,1103)<0.5?B.FLOWER_Y:B.FLOWER_R):B.TALLGRASS;
      for(let y=48;y<=56;y++)if(c1Cave(wx,y,wz)){BL[bidx(x,y,z)]=0;}
      else if(y<=h&&y>=48&&y<=55){let n=0;for(const[a,b,cc]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(c1Cave(wx+a,y+b,wz+cc))n++;if(n&&hash3(wx,y,wz,1104)<0.3)BL[bidx(x,y,z)]=B.COAL_ORE;}}
    // woods in the middle of the island
    WPG.cells(c,8,3,(gx,gz)=>{if(hash2(gx,gz,1110)>0.55)return;const tx=gx*8+Math.floor(hash2(gx,gz,1111)*8),tz=gz*8+Math.floor(hash2(gx,gz,1112)*8),h=c1H(w,tx,tz);
      if(h<44||h>55||Math.hypot(tx+46,tz-10)<20||Math.hypot(tx-12,tz-58)<10||Math.hypot(tx-38,tz+28)<20)return;WPG.tree(w,c,hash2(gx,gz,1113)<0.3?1:0,tx,h+1,tz);});},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id);
    // the lighthouse: white and red rings, a glass lantern room on top
    const lx=-48,lz=8,y0=55;for(let y=y0-2;y<=y0+17;y++)for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const d=Math.hypot(x,z);if(d>3.3)continue;
      P(lx+x,y,lz+z,d>2.2?(Math.floor((y-y0)/3)%2?B.WOOL_R:B.QUARTZ_BRICKS):y===y0-2||y===y0+17?B.STONEBRICK:0);}
    for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const d=Math.hypot(x,z);if(d<=3.3)P(lx+x,y0+18,lz+z,B.STONEBRICK);if(d<=2.4){P(lx+x,y0+22,lz+z,B.DS_TILES||B.STONEBRICK);if(d>1.5)for(let y=y0+19;y<=y0+21;y++)P(lx+x,y,lz+z,B.GLASS);}}
    P(lx,y0+19,lz,B.REDSTONE_LAMP);P(lx,y0+23,lz,B.LIGHTNING_ROD||B.IRON_BARS);
    for(let y=y0-1;y<=y0+1;y++)for(let z=0;z<=1;z++)P(lx+3,y,lz+z,0);   // the door
    // the keeper's hut
    const hx=-40,hz=13,hy=54;stShell(P,hx,hy,hz-3,hx+6,hy+4,hz+3,B.PLANKS,B.PLANKS,B.SPRUCE_PLANKS);for(const[a,b]of[[hx,hz-3],[hx+6,hz-3],[hx,hz+3],[hx+6,hz+3]])for(let y=hy+1;y<=hy+3;y++)P(a,y,b,B.LOG);
    for(let y=hy+1;y<=hy+2;y++)P(hx+6,y,hz,0);P(hx+2,hy+1,hz+2,B.CRAFT);P(hx+4,hy+1,hz+2,B.FURNACE);P(hx+1,hy+1,hz-2,B.CAMPFIRE||B.TORCH);P(hx+3,hy+3,hz,B.LANTERN);
    // the wreck on the beach
    const wx=C1.wreck[0],wz=C1.wreck[2],wy=41;for(let i=-4;i<=4;i++){P(wx+i,wy,wz,B.SPRUCE_PLANKS);if(Math.abs(i)<4)P(wx+i,wy,wz+1,B.DARK_OAK_PLANKS);if(i%2===0)P(wx+i,wy+1,wz-1,B.SPRUCE_PLANKS);}
    for(let k=0;k<5;k++)P(wx+2+k,wy+1+(k>>1),wz+2,B.SPRUCE_LOG);P(wx-3,wy+1,wz+1,B.BARREL||B.CHEST);
    // torches in the cave
    for(const[a,b,cc]of[[33,50,-21],[38,50,-27],[44,50,-34],[37,50,-34]])P(a,b,cc,B.TORCH);
    return bl;},
  setup(S){stNpc('st_jin',C1.keeper[0],c1H(world,-33,13)+1,C1.keeper[2],Math.PI/2);if(ST.stage>=5)c1Light();},
  stages:[
    {t:'浜辺を歩いて、崖の上の灯台へ行ってみよう',at:()=>[C1.keeper[0],55,C1.keeper[2]],check:()=>stNear(C1.keeper,8),diary:'嵐の夜、船がこわれて浜辺に流れ着いた。空から星がひとつ消えていた。'},
    {t:'灯台のそばの老人に話しかけよう（右クリック）',at:()=>[C1.keeper[0],55,C1.keeper[2]],check:S=>S.flags.jin1,diary:'灯台守のジンに出会った。星が消えた夜から、灯台は光らなくなったという。'},
    {t:'木を切って原木を4個集めよう',check:()=>stCount([B.LOG,B.BIRCH_LOG,B.SPRUCE_LOG])>=4,diary:'木を切って原木を集めた。'},
    {t:'作業台を作って、木のツルハシを作ろう',check:()=>stCount(I.WOOD_PICK)>=1,diary:'作業台を組み立て、木のツルハシを作った。'},
    {t:'北東の丘の洞窟で、石炭を3個掘ろう',at:()=>[26,51,-13],check:()=>stCount(I.COAL)>=3,diary:'丘の洞窟で石炭を掘り出した。'},
    {t:'ジンに石炭を届けよう',at:()=>[C1.keeper[0],55,C1.keeper[2]],check:S=>S.flags.jin2,diary:'灯台にふたたび火がともった。ジンは「星のかけら」の話をしてくれた。'},
  ],
  talk:{st_jin(S){const st=ST.stage;
    if(st<=1)return{lines:[['灯台守ジン','おお……生きておったか。嵐の夜に流れ着いたんじゃな。'],['灯台守ジン','わしはジン。この灯台の番をしておる。'],['灯台守ジン','あの夜、空でいちばん明るい「ミラの星」が落ちてな。くだけて島じゅうに散ってしもうた。'],
      ['灯台守ジン','星が消えてから、灯台の火もつかんのじゃ。船は迷い、森も山も元気をなくしておる。'],['灯台守ジン','すまんが手を貸してくれんか。灯台を燃やす石炭がいる。まずは木を切って、ツルハシを作るんじゃ。']],done:()=>{S.flags.jin1=true;}};
    if(st===2)return[['灯台守ジン','島のまん中の林で、木を4本ぶんほど切ってくるとええ。']];
    if(st===3)return[['灯台守ジン','原木を板にして、作業台を組むんじゃ。棒と板で木のツルハシができる。']];
    if(st===4)return[['灯台守ジン','石炭は北東の丘の洞窟じゃ。たいまつの明かりをたどるとええ。']];
    if(st===5){if(stCount(I.COAL)<3)return[['灯台守ジン','石炭が足りんようじゃ。あと少し掘ってきておくれ。']];
      return{lines:[['灯台守ジン','おお、石炭じゃ！ よし、火を入れるぞ……！'],['','――灯台に、あたたかい光がともった。'],['灯台守ジン','ありがとう。だが、これは星のかわりにはならん。'],['灯台守ジン','くだけた星のかけらは四つ。ひとつは北の森、森の民が守る沈んだ遺跡に落ちたと聞く。'],['灯台守ジン','かけらを集めて、星を空に返してやってくれ。きみなら、きっとできる。']],
        done:()=>{stTake(I.COAL,3);c1Light();S.flags.jin2=true;}};}
    return[['灯台守ジン','森の民の長、ユラを訪ねるんじゃ。気をつけてな。']];}},
});
function c1Light(){const[x,y,z]=C1.lamp;athSet(x,y,z,B.GLOWSTONE);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])athSet(x+a,y+1,z+b,B.LANTERN);
  if(typeof wq==='function')for(let i=0;i<40;i++)wq({x:x+0.5,y:y+0.5,z:z+0.5,vx:(Math.random()-0.5)*4,vy:Math.random()*3,vz:(Math.random()-0.5)*4,g:-0.5,tile:T.ATH_GOAL_T,s:0.06,life:1.6,glow:true});}

// ---------------------------------------------------------------- 第2章 沈んだ森の遺跡
// A misty swamp forest. The forest people live in huts on stilts; to the north a temple sinks into the bog:
// a hall, a room of levers, a room with a plate and a door that shuts again, the arena of its guardian, and the shard.
const C2={sea:41,yura:[0.5,43,27.5],gate:[0,43,-30],fy:42};
function c2H(w,x,z){const N=WPG.N(w,202);let h=41+WPG.fbm(N,x,z,3,0.04)*3.2+0.6;
  if(Math.abs(x)<=14&&z<=-26&&z>=-84)h=42;if(Math.hypot(x,z-32)<14)h=Math.max(h,42.4);return Math.floor(h);}
stDef({n:2,name:'沈んだ森の遺跡',seed:52002,biome:'SWAMP',time:0.22,yaw:0,
  after:'星のかけらをひとつ手に入れた。遺跡を出ると、ユラが待っていた。\n「ふたつめのかけらは、北の雪の峠に落ちたらしい。山の吹雪は人を迷わせる……気をつけて」',
  intro:[['','北の森は、霧と沼におおわれていた。'],['','木の上の小屋から、だれかがこちらを見ている。']],
  fog(s,e,col){return[Math.min(s,10),Math.min(e,62),[0.55,0.66,0.55],1.2];},
  kit(){addItem(I.COOKED_BEEF,3,0);},
  cp(){return[0.5,43.05,62.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=c2H(w,wx,wz),wet=h<=C2.sea;
      stCol(c,x,z,h,wet?B.MUD||B.DIRT:(hash2(wx,wz,2201)<0.5?B.MOSS:B.GRASS),B.DIRT,C2.sea);
      if(!wet&&hash2(wx,wz,2202)<0.1)BL[bidx(x,h+1,z)]=hash2(wx,wz,2203)<0.3?B.FERN||B.TALLGRASS:B.TALLGRASS;}
    WPG.cells(c,7,3,(gx,gz)=>{if(hash2(gx,gz,2210)>0.62)return;const tx=gx*7+Math.floor(hash2(gx,gz,2211)*7),tz=gz*7+Math.floor(hash2(gx,gz,2212)*7),h=c2H(w,tx,tz);
      if(h<=C2.sea||(Math.abs(tx)<=17&&tz<=-22&&tz>=-88)||Math.hypot(tx,tz-32)<16||Math.abs(tx)<3)return;WPG.tree(w,c,hash2(gx,gz,2213)<0.25?2:0,tx,h+1,tz);});},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),Y=C2.fy,st=ST.stage;
    const W=B.MOSSY_STONEBRICK,W2=B.STONEBRICK,W3=B.CRACKED_STONEBRICK||B.STONEBRICK,lamp=B.SEA_LANTERN;
    const wall=(x,y,z)=>P(x,y,z,hash3(x,y,z,2220)<0.45?W:hash3(x,y,z,2221)<0.3?W3:W2);
    // the village: three huts on stilts round a fire
    for(const[hx,hz]of[[-9,28],[8,26],[0,40]]){for(const[a,b]of[[0,0],[4,0],[0,4],[4,4]])for(let y=42;y<=45;y++)P(hx+a,y,hz+b,B.JUNGLE_LOG||B.LOG);
      stShell(P,hx,46,hz,hx+4,49,hz+4,B.JUNGLE_PLANKS||B.PLANKS,B.JUNGLE_PLANKS||B.PLANKS,B.LEAVES);P(hx+2,47,hz,0);P(hx+2,48,hz,0);P(hx+2,47,hz+2,B.LANTERN);
      for(let y=43;y<=46;y++)P(hx+2,y,hz-1,(BLOCKS[B.LADDER].vars||[B.LADDER])[2]);}
    P(0,43,30,B.CAMPFIRE||B.TORCH);
    // the temple: outer shell from z -26 to -84
    for(let x=-13;x<=13;x++)for(let z=-84;z<=-26;z++){P(x,Y,z,W2);if(x===-13||x===13||z===-84||z===-26)for(let y=Y+1;y<=Y+9;y++)wall(x,y,z);P(x,Y+10,z,(x+z)&1?W:W2);}
    for(let x=-12;x<=12;x++)for(let z=-83;z<=-27;z++)for(let y=Y+1;y<=Y+9;y++)P(x,y,z,0);   // nothing growing inside
    for(let y=Y+1;y<=Y+3;y++)for(const x of[-1,0])P(x,y,-26,0);
    // inner walls between the rooms (z = -38 hall|levers, -50 levers|plate, -60 plate|arena, -76 arena|shard) and the side walls of the narrow rooms
    for(const zw of[-38,-50,-60,-76])for(let x=-12;x<=12;x++)for(let y=Y+1;y<=Y+9;y++)wall(x,y,zw);
    for(let z=-59;z<=-27;z++)for(const x of[-7,7])for(let y=Y+1;y<=Y+9;y++)wall(x,y,z);
    // lights
    for(const[x,z]of[[-5,-30],[5,-30],[-5,-45],[5,-45],[-5,-55],[5,-55],[-9,-64],[9,-64],[-9,-72],[9,-72],[0,-80]])P(x,Y+9,z,lamp);
    // the hall → levers: open doorway
    for(let y=Y+1;y<=Y+3;y++)for(const x of[-1,0])P(x,y,-38,0);
    // the room of levers: three levers on the north wall, the lamps above show how they must be set; the door is to the east
    const goal=C2_GOAL;for(let j=0;j<3;j++){const x=-5+j*2;P(x,Y+2,-49,B.LEVER);P(x,Y+1,-49,B.GOLD_BLOCK);P(x,Y+5,-49,goal[j]?B.REDSTONE_LAMP_ON:B.REDSTONE_LAMP);}
    for(let y=Y+1;y<=Y+3;y++)for(const x of[3,4])P(x,y,-50,st>=4?0:B.IRON_BARS);
    // the room of the plate: a channel of water across, the plate by the way in, the door to the arena in the middle
    for(let x=-6;x<=6;x++)for(const z of[-54,-55]){P(x,Y,z,B.WATER);P(x,Y-1,z,B.WATER);P(x,Y-2,z,W2);}
    P(-5,Y,-51,B.ATH_PLATE);for(let y=Y+1;y<=Y+3;y++)for(const x of[-1,0])P(x,y,-60,st>=5?0:B.IRON_BARS);
    // the arena: pillars, broken floor
    for(const[x,z]of[[-7,-64],[7,-64],[-7,-72],[7,-72]])for(let y=Y+1;y<=Y+9;y++)P(x,y,z,B.CHISELED_STONEBRICK||W2);
    for(let y=Y+1;y<=Y+3;y++)for(const x of[-1,0])P(x,y,-76,st>=6?0:B.IRON_BARS);
    // the shard on its pedestal
    P(0,Y+1,-80,B.CHISELED_STONEBRICK||W2);P(0,Y+2,-80,st>=7?W2:B.AMETHYST);for(const[x,z]of[[-2,-80],[2,-80]])P(x,Y+1,z,B.LANTERN);
    return bl;},
  setup(S){stNpc('st_yura',C2.yura[0],43,C2.yura[2],Math.PI);},
  tick(S,dt){if(ST.stage===4)pkDyn([c2Room()],0,dt);},
  use(S,x,y,z,id){if(ST.stage===6&&x===0&&y===C2.fy+2&&z===-80&&id===B.AMETHYST){athSet(x,y,z,B.STONEBRICK);S.flags.shard1=true;stFlash('星のかけらを手に入れた！');
      if(typeof wq==='function')for(let i=0;i<30;i++)wq({x:0.5,y:y+0.6,z:-79.5,vx:(Math.random()-0.5)*3,vy:1+Math.random()*2,vz:(Math.random()-0.5)*3,g:-0.6,tile:T.AMETHYST||T.ATH_GOAL_T,s:0.05,life:1.4,glow:true});return true;}return false;},
  sw(S,x,y,z,id){if(ST.stage===3&&z===-49&&y===C2.fy+2){const st=[0,1,2].map(j=>world.getBlock(-5+j*2,C2.fy+2,-49)===B.LEVER_ON);if(st.every((v,j)=>v===C2_GOAL[j])){S.flags.levers=true;for(let yy=C2.fy+1;yy<=C2.fy+3;yy++)for(const xx of[3,4])athSet(xx,yy,-50,0);stFlash('扉が開いた！');try{sfx.lever&&sfx.lever([3,43,-50],1);}catch(e){}}}},
  stages:[
    {t:'森の民の村へ行こう',at:()=>[0.5,43,27.5],check:()=>stNear(C2.yura,9),diary:'霧の森で、木の上に住む森の民の村を見つけた。'},
    {t:'森の長ユラに話しかけよう',at:()=>[0.5,43,27.5],check:S=>S.flags.yura1,diary:'森の長ユラから、遺跡の番人の話を聞いた。石の剣を借りた。'},
    {t:'北の沈んだ遺跡に入ろう',at:()=>[0,43,-30],check:()=>player.pos[2]<-31&&Math.abs(player.pos[0])<12,diary:'沼に沈みかけた遺跡に入った。'},
    {t:'レバーの部屋：上のランプと同じになるように、レバーを切りかえよう',at:()=>[-3,44,-48],check:S=>S.flags.levers,diary:'レバーの謎を解いた。ランプの光が答えだった。'},
    {t:'感圧板を踏むと奥の扉が少しだけ開く。閉まる前に抜けよう',at:()=>[-5,43,-51],check:()=>player.pos[2]<-61,diary:'閉まる扉をすりぬけて、遺跡の奥へ進んだ。'},
    {t:'遺跡の番人を倒そう',start(S){const m=addMob('st_guard',0.5,43,-70.5,{persist:true});if(m){m.persist=true;ST.boss=m;S.boss=m;}},check:S=>!S.boss||S.boss.deathT>0||S.boss.hp<=0||!mobs.includes(S.boss),
      done(S){ST.boss=null;for(let y=C2.fy+1;y<=C2.fy+3;y++)for(const x of[-1,0])athSet(x,y,-76,0);stTelop('遺跡の番人','たおした！');},diary:'苔むした石の番人と戦い、たおした。'},
    {t:'奥の台座から星のかけらを取ろう（右クリック）',at:()=>[0.5,44,-79.5],check:S=>S.flags.shard1,diary:'ひとつめの星のかけらを手に入れた。手の中で、かすかにあたたかい。'},
  ],
  talk:{st_yura(S){const st=ST.stage;
    if(st<=1)return{lines:[['森の長ユラ','……海から来た人ね。ジンから聞いているわ。'],['森の長ユラ','星のかけらは、北の遺跡の奥に落ちた。でも遺跡には、石の番人がいるの。'],['森の長ユラ','遺跡の謎は、光を見ればわかる。そして、閉まる扉は待ってくれない。'],['森の長ユラ','この剣を持っていって。わたしたちの森を、どうか。']],
      done:()=>{S.flags.yura1=true;stGive(I.STONE_SWORD,1);stGive(I.COOKED_BEEF,2);}};
    return[['森の長ユラ','遺跡は北よ。霧が深いから、道をはずれないで。']];}},
});
const C2_GOAL=[true,false,true];
let C2_ROOM=null;function c2Room(){return C2_ROOM||(C2_ROOM={dyn:[{t:'gate',plate:[[-5,42,-51]],cells:[[-1,43,-60],[0,43,-60],[-1,44,-60],[0,44,-60],[-1,45,-60],[0,45,-60]],id:B.IRON_BARS,dur:6}],regions:[],minY:0});}

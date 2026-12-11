// ================================================================ 『星をなくした島』 第3章・第4章・第5章

// ---------------------------------------------------------------- 第3章 雪の峠
// A valley climbing north into the mountains through a blizzard: a log hut halfway up, a cave in the west wall
// where the girl Mina is lost, the pass at the top with the shard, and down the far side the rock shelter to run to
// when the snow comes down.
const C3={hut:[11.5,64,10.5],garo:[15.5,64,10.5],mina:[-24.5,71,-9.5],summit:[0,90,-62],shelter:[0.5,66,-114.5],ped:[0,90,-62]};
function c3B(z){return z>40?52:z>-60?52+(40-z)*0.36:Math.max(64,88-(-60-z)*0.42);}
function c3H(w,x,z){const ax=Math.abs(x),N=WPG.N(w,303);let h=c3B(z)+Math.max(0,ax-8)*1.3+WPG.fbm(N,x,z,3,0.05)*(ax<8?0.6:2.4);
  if(Math.hypot(x-15,z-10)<8)h=63.4;if(Math.hypot(x,z+62)<5)h=Math.max(h,88.4);
  return Math.floor(Math.min(122,h));}
function c3Cave(x,y,z){if(z<-12||z>-7||x>-7||x<-28)return false;return y>=71&&y<=73;}
stDef({n:3,name:'雪の峠',seed:53003,biome:'SNOWTAIGA',time:0.3,yaw:0.2,
  after:'岩屋で出会った旅人レンは、地下に眠る古い都市の話をした。\n「三つめのかけらは、地下都市の書庫にある。……僕も、星をさがしているんだ」\nふたりは地下へ向かう。',
  intro:[['','北の峠は、吹雪の中にあった。'],['','白い風の向こうに、小さな山小屋の灯りが見える。']],
  fog(s,e,col){return[2,34,[0.86,0.9,0.95],1.6];},
  kit(){addItem(I.COOKED_BEEF,3,0);},
  cp(){return[0.5,c3H(world,0,58)+1.05,58.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=c3H(w,wx,wz);stCol(c,x,z,h,h>100?B.STONE:B.SNOW,B.DIRT,0);
      if(h<=100&&hash2(wx,wz,3301)<0.5&&Math.abs(wx)>2)BL[bidx(x,h+1,z)]=B.SNOW_LAYER;
      for(let y=70;y<=74;y++)if(c3Cave(wx,y,wz))BL[bidx(x,y,z)]=0;}
    WPG.cells(c,6,3,(gx,gz)=>{if(hash2(gx,gz,3310)>0.5)return;const tx=gx*6+Math.floor(hash2(gx,gz,3311)*6),tz=gz*6+Math.floor(hash2(gx,gz,3312)*6),h=c3H(w,tx,tz);
      if(Math.abs(tx)<12||h>96||Math.hypot(tx-15,tz-10)<10||(tz<-6&&tz>-14&&tx<0))return;WPG.tree(w,c,2,tx,h+1,tz);});},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id);
    // the hut of the mountain family
    const x0=12,z0=7,y0=63;stShell(P,x0,y0,z0,x0+7,y0+5,z0+6,B.SPRUCE_PLANKS,B.SPRUCE_PLANKS,B.SPRUCE_LOG);for(const[a,b]of[[x0,z0],[x0+7,z0],[x0,z0+6],[x0+7,z0+6]])for(let y=y0+1;y<=y0+4;y++)P(a,y,b,B.SPRUCE_LOG);
    for(let y=y0+1;y<=y0+2;y++)P(x0,y,z0+3,0);P(x0+6,y0+1,z0+1,B.CAMPFIRE||B.TORCH);P(x0+3,y0+4,z0+3,B.LANTERN);P(x0+6,y0+1,z0+5,B.BARREL||B.CHEST);
    for(let x=x0-1;x<=x0+8;x++)P(x,y0+6,z0+3,B.SPRUCE_PLANKS);
    // a few torches along the cave, the shrine at the pass, the rock shelter on the far side
    for(const x of[-12,-18,-24])P(x,71,-12,B.TORCH);
    P(0,89,-62,B.CALCITE||B.QUARTZ_BRICKS);P(0,90,-62,ST.stage>=7?B.CALCITE||B.QUARTZ_BRICKS:B.AMETHYST);for(const[a,b]of[[-2,-62],[2,-62]])for(let y=89;y<=91;y++)P(a,y,b,y===91?B.LANTERN:B.STONEBRICK);
    const sy=c3H(world,0,-114);for(let x=-5;x<=5;x++)for(let z=-120;z<=-109;z++){const edge=x===-5||x===5||z===-120;for(let y=sy+1;y<=sy+5;y++)P(x,y,z,edge?B.STONE:0);P(x,sy+6,z,B.STONE);P(x,sy,z,B.STONE);}
    P(0,sy+1,-118,B.CAMPFIRE||B.TORCH);
    return bl;},
  setup(S){stNpc('st_garo',C3.garo[0],64,C3.garo[2],-Math.PI/2);const m=stNpc('st_mina',ST.stage>=5?13.5:C3.mina[0],ST.stage>=5?64:71,ST.stage>=5?12.5:C3.mina[2],Math.PI/2);
    if(ST.stage>=8){const y=c3H(world,0,-114)+1;stNpc('st_ren',C3.shelter[0],y,C3.shelter[2],0);}S.av={on:false,z:-52,wait:0};if(typeof weather!=='undefined'){weather.kind='rain';weather.rain=1;}},
  tick(S,dt){const p=player;
    // the blizzard: snow driven sideways past you
    if(typeof wq==='function'){const n=Math.random()<dt*70?3:0;for(let i=0;i<n;i++)wq({x:p.pos[0]-10+Math.random()*12,y:p.pos[1]-1+Math.random()*6,z:p.pos[2]+(Math.random()-0.5)*14,vx:7+Math.random()*3,vy:-1.6,vz:(Math.random()-0.5),g:0,tile:T.SNOW,s:0.025,life:1.4});}
    const mina=stNpcBy('st_mina');
    if(mina&&S.flags.follow){mina.stNpc.walking=true;if(Math.hypot(mina.pos[0]-p.pos[0],mina.pos[2]-p.pos[2])>16){mina.pos=[p.pos[0]-1,p.pos[1],p.pos[2]-1];}stWalk(mina,p.pos[0],p.pos[2],4.6,dt,2.0);}
    else if(mina&&S.flags.home&&mina.stNpc.walking){const d=stWalk(mina,13.5,12.5,3,dt,0.3);if(d<0.4)mina.stNpc.walking=false;}
    // the avalanche
    const A=S.av;if(A&&A.on){if(A.wait>0){A.wait-=dt;}else{A.z-=4.6*dt;
      if(typeof wq==='function')for(let i=0;i<6;i++){const gx=-12+Math.random()*24;wq({x:gx,y:c3H(world,Math.floor(gx),Math.floor(A.z))+1+Math.random()*5,z:A.z+Math.random()*2,vx:(Math.random()-0.5)*2,vy:Math.random()*2,vz:-3-Math.random()*3,g:3,tile:T.SNOW,s:0.12,life:0.9});}
      A.snd=(A.snd||0)-dt;if(A.snd<=0){A.snd=0.7;try{wpSnd([0,p.pos[1],A.z],[{n:1,type:'lowpass',f:110,dur:0.9,g:0.6}],0.3);}catch(e){}}
      if(p.pos[2]>A.z-0.6){stFlash('雪崩に飲みこまれた！ 峠からやり直し');const q=[0.5,89.1,-58.5];player.pos=q.slice();player.vel=[0,0,0];player.yaw=0;A.z=-52;A.wait=1.4;}}}},
  use(S,x,y,z,id){if(ST.stage===6&&x===0&&y===90&&z===-62&&id===B.AMETHYST){athSet(x,y,z,B.CALCITE||B.QUARTZ_BRICKS);S.flags.shard2=true;stFlash('ふたつめの星のかけらを手に入れた！');return true;}return false;},
  stages:[
    {t:'吹雪の山道を登って、山小屋をめざそう',at:()=>C3.hut,check:()=>stNear(C3.hut,6),diary:'吹雪の峠道を登り、山小屋にたどり着いた。'},
    {t:'山小屋のガロに話しかけよう',at:()=>C3.garo,check:S=>S.flags.garo1,diary:'山小屋のガロの娘、ミナが薪を拾いに出たまま帰らないという。'},
    {t:'西の崖の洞窟で、ミナを探そう',at:()=>C3.mina,check:()=>stNear(C3.mina,4),diary:'たいまつをたどって、西の洞窟へ入った。'},
    {t:'ミナに話しかけよう',at:()=>C3.mina,check:S=>S.flags.follow,diary:'洞窟でミナを見つけた。足をくじいて動けなくなっていた。'},
    {t:'ミナを山小屋へ連れて帰ろう（ついてきます）',at:()=>C3.hut,check:S=>{const m=stNpcBy('st_mina');return m&&Math.hypot(m.pos[0]-C3.hut[0],m.pos[2]-C3.hut[2])<4;},
      done(S){S.flags.follow=false;S.flags.home=true;},diary:'ミナを山小屋に送りとどけた。'},
    {t:'ガロに話しかけよう',at:()=>C3.garo,check:S=>S.flags.garo2,diary:'ガロから鉄の剣をもらった。かけらは峠の祠にあるらしい。'},
    {t:'峠の祠から星のかけらを取ろう（右クリック）',at:()=>C3.summit,check:S=>S.flags.shard2,cp:()=>[0.5,89.1,-58.5],diary:'峠の祠で、ふたつめの星のかけらを見つけた。'},
    {t:'雪崩だ！ 北の岩屋まで走れ！',start(S){S.av.on=true;S.av.z=-52;S.av.wait=1.2;stTelop('！','雪崩だ！');},at:()=>[0.5,68,-114.5],cp:()=>[0.5,89.1,-58.5],
      check:()=>player.pos[2]<-110&&Math.abs(player.pos[0])<5,done(S){S.av.on=false;const y=c3H(world,0,-114)+1;stNpc('st_ren',C3.shelter[0],y,C3.shelter[2],0);},diary:'うしろから雪崩がせまる中、北の岩屋に逃げこんだ。'},
    {t:'岩屋にいた旅人に話しかけよう',at:()=>[0.5,68,-114.5],check:S=>S.flags.ren0,diary:'岩屋で旅人のレンと出会った。地下都市にもかけらがあるという。'},
  ],
  talk:{st_garo(S){const st=ST.stage;
      if(st<=1)return{lines:[['山小屋のガロ','この吹雪の中をよく来たな。……すまん、それどころじゃないんだ。'],['山小屋のガロ','娘のミナが薪を拾いに出たまま、もどらない。西の崖の洞窟のほうへ行ったはずだ。'],['山小屋のガロ','わしは足を痛めていて……たのむ、ミナを探してくれ！']],done:()=>{S.flags.garo1=true;}};
      if(st<5)return[['山小屋のガロ','西の崖の洞窟だ。たいまつが目印になる。']];
      if(st===5)return{lines:[['山小屋のガロ','ミナ！ よかった……本当にありがとう。'],['山小屋のガロ','あんたの探している光る石なら、峠のてっぺんの祠に落ちたのを見た。'],['山小屋のガロ','だが気をつけろ。峠は雪崩が起きやすい。取ったらすぐ、北の岩屋へ逃げこむんだ。'],['山小屋のガロ','これを持っていけ。わしが若いころに使った剣だ。']],done:()=>{S.flags.garo2=true;stGive(I.IRON_SWORD,1);stGive(I.COOKED_MUTTON||I.COOKED_BEEF,3);}};
      return[['山小屋のガロ','峠は北だ。雪崩には気をつけろよ。']];},
    st_mina(S){const st=ST.stage;
      if(st<=3)return{lines:[['ミナ','……だれ？ お父さんにたのまれたの？'],['ミナ','足をくじいちゃって、もう動けなくて……こわかった。'],['ミナ','いっしょに帰ってくれる？ ゆっくりなら、歩けると思う。']],done:()=>{S.flags.follow=true;}};
      if(st===4)return[['ミナ','うん、ついていくよ。']];
      return[['ミナ','助けてくれて、ありがとう。星、見つかるといいね。']];},
    st_ren(S){return ST.stage===8?{lines:[['旅人','……雪崩の音がしたと思ったら、君か。無事でよかった。'],['旅人レン','僕はレン。君も、星のかけらを探しているんだね。'],['旅人レン','三つめのかけらは、この山の下に眠る古い地下都市の書庫にあるらしい。'],['旅人レン','あそこは影の見張りがうろついている。……一緒に行かないか？']],done:()=>{S.flags.ren0=true;}}:[['旅人レン','行こう。地下都市は、すぐそこだ。']];}},
});

// ---------------------------------------------------------------- 第4章 地下都市の影
// A cavern under the mountain with the ruins of a city in it: a wide avenue down the middle, streets across, narrow alleys
// between the houses, and at the far end the archive. Shadow watchmen walk the streets; sneak past them.
const C4={FY:40,ent:[0.5,41,40.5],arch:[0.5,41,-86.5],ped:[0,42,-96],lever:[-11,42,-94],exit:[21.5,41,-109.5]};
const C4_ROWS=[32,12,2,-8,-28,-38,-48,-68,-78],C4_COLS=[-22,-12,12,22];
function c4Ceil(w,x,z){return 72+Math.floor(WPG.fbm(WPG.N(w,404),x,z,2,0.05)*6);}
stDef({n:4,name:'地下都市の影',seed:54004,biome:'DARK',time:0.5,yaw:0,
  after:'レンは三つめのかけらを持って、星の塔へ消えた。\n書庫の壁画には、星を呑みこむ黒い影――「夜喰い」が描かれていた。\nきみは最後の地、海の上の星の塔へ向かう。',
  intro:[['','山の下には、光のとどかない大きな空洞が広がっていた。'],['','くずれた家々のあいだを、黒い影がゆっくり歩いている。']],
  fog(s,e,col){return[8,56,[0.07,0.08,0.13],1];},
  kit(){addItem(I.COOKED_BEEF,2,0);addItem(B.TORCH,6,0);},
  cp(){return C4.ent.slice();},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks,F=C4.FY;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,inside=Math.abs(wx)<=32&&wz<=46&&wz>=-116;
      BL[bidx(x,0,z)]=B.BEDROCK;const top=inside?c4Ceil(w,wx,wz):96;
      for(let y=1;y<=96;y++){if(inside&&y>F&&y<top)continue;BL[bidx(x,y,z)]=y===F&&inside?(hash2(wx,wz,4401)<0.3?B.GRAVEL:B.DS_TILES||B.DEEPSLATE):(y<70?B.DEEPSLATE:B.STONE);}
      if(inside&&hash2(wx,wz,4402)<0.01&&Math.abs(wx)>7)BL[bidx(x,top-1,z)]=B.POINTED_DRIPSTONE||B.STONE;}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),F=C4.FY,st=ST.stage;const R=mulberry32(4411);
    const W=B.DS_BRICKS||B.STONEBRICK,W2=B.STONEBRICK,W3=B.CRACKED_STONEBRICK||B.STONEBRICK;
    // the houses: broken walls, doorways to the street, half a roof
    for(const zc of C4_ROWS)for(const xc of C4_COLS){const hh=4+((R()*3)|0);
      for(let x=xc-3;x<=xc+3;x++)for(let z=zc-3;z<=zc+3;z++){const edge=x===xc-3||x===xc+3||z===zc-3||z===zc+3;
        if(edge)for(let y=F+1;y<=F+hh;y++){if(R()<0.08+0.05*(y-F))continue;P(x,y,z,R()<0.5?W:R()<0.5?W2:W3);}
        if(R()<0.4)P(x,F+hh+1,z,W2);}
      const dx=xc<0?xc+3:xc-3;for(let y=F+1;y<=F+2;y++)P(dx,y,zc,0);if(R()<0.6)P(xc,F+1,zc,B.BARREL||B.CHEST);}
    // lamps on posts along the avenue, mushrooms in the alleys
    for(let z=36;z>=-82;z-=8)for(const x of[-6,6]){for(let y=F+1;y<=F+3;y++)P(x,y,z,B.DARK_OAK_FENCE||B.OAK_FENCE);P(x,F+4,z,B.LANTERN);}
    const glow=B.WP_GLOWSHROOM!==undefined?B.WP_GLOWSHROOM:B.LANTERN;for(let k=0;k<60;k++){const x=[-17,-7,7,17][(R()*4)|0]+((R()*3)|0)-1,z=40-((R()*120)|0);P(x,F+1,z,glow);}
    // the archive: a great hall of shelves at the north end
    for(let x=-12;x<=12;x++)for(let z=-101;z<=-88;z++){const edge=x===-12||x===12||z===-101||z===-88;P(x,F,z,B.DARK_OAK_PLANKS);
      for(let y=F+1;y<=F+8;y++)P(x,y,z,edge?(y===F+4?B.CHISELED_STONEBRICK||W2:W):0);P(x,F+9,z,W);}
    for(const x of[-9,-6,6,9])for(let z=-99;z<=-91;z++)if(z!==-95)for(let y=F+1;y<=F+3;y++)P(x,y,z,B.BOOKSHELF);
    for(let z=-100;z<=-89;z++)for(let y=F+1;y<=F+4;y++)P(-11,y,z,B.BOOKSHELF);
    P(C4.lever[0],C4.lever[1],C4.lever[2],st>=4?B.LEVER_ON:B.LEVER);P(-10,F+1,-94,glow);
    for(const[x,z]of[[-3,-90],[3,-90],[-3,-99],[3,-99]])P(x,F+8,z,B.LANTERN);
    P(0,F+1,-96,B.CHISELED_STONEBRICK||W2);P(0,F+2,-96,st>=3?W2:B.AMETHYST);
    for(let y=F+1;y<=F+3;y++)for(const x of[0,1])P(x,y,-88,st===3?B.IRON_BARS:0);
    // the mural of the night eater on the east wall
    for(let y=F+2;y<=F+6;y++)for(let z=-99;z<=-92;z++){const v=Math.hypot(z+95.5,(y-F-4)*1.3);P(11,y,z,v<1.4?B.AMETHYST:v<2.8?B.OBSIDIAN:B.WOOL_K||W);}
    // the way out: a tunnel in the north-east corner
    for(let z=-116;z<=-102;z++)for(let x=19;x<=23;x++)for(let y=F+1;y<=F+3;y++)P(x,y,z,(x===19||x===23)?W:0);for(let z=-116;z<=-102;z+=4)P(21,F+3,z,B.LANTERN);
    return bl;},
  setup(S){stNpc('st_ren',2.5,41,38.5,Math.PI);S.g=[];const routes=[[[-20,41,20],[20,41,20],2.1],[[0,41,30],[0,41,-40],1.8],[[20,41,-20],[-20,41,-20],2.2],[[3,41,-42],[3,41,-82],1.9],[[-20,41,-60],[20,41,-60],2.3]];
    for(const[a,b,spd]of routes){const m=stNpc('st_watch',a[0]+0.5,a[1],a[2]+0.5,0);if(m){m.stNpc.walking=true;S.g.push({m,a,b,spd,u:Math.random()});}}},
  tick(S,dt){const p=player,st=ST.stage;
    // the watchmen walk their streets; if one sees you, you are sent back to the entrance
    for(const g of S.g||[]){const m=g.m;if(!mobs.includes(m))continue;const L=Math.hypot(g.b[0]-g.a[0],g.b[2]-g.a[2]);g.u+=g.spd*dt/L;const f=g.u%2,t=f<1?f:2-f,dir=f<1?1:-1;
      const x=g.a[0]+(g.b[0]-g.a[0])*t+0.5,z=g.a[2]+(g.b[2]-g.a[2])*t+0.5;stFace(m,x+(g.b[0]-g.a[0])*dir,z+(g.b[2]-g.a[2])*dir,dt*3);m.pos[0]=x;m.pos[2]=z;m.walkAmp=1;m.walk=(m.walk||0)+g.spd*dt*1.6;
      if(st===1&&!S.caughtT){const dx=p.pos[0]-x,dz=p.pos[2]-z,D=Math.hypot(dx,dz),range=p.sneak?4.5:8.5;
        if(D<range){const fa=Math.atan2(dx,-dz),da=Math.abs(Math.atan2(Math.sin(fa-m.yaw),Math.cos(fa-m.yaw)));
          if((da<0.95||D<1.6)&&c4Sees(x,41.6,z,p.pos[0],p.pos[1]+1.2,p.pos[2])){S.caughtT=1.2;stFlash('見つかった！ 入口へもどされた');try{sfx.deny&&sfx.deny();}catch(e){}
            if(typeof wq==='function')for(let i=0;i<10;i++)wq({x,y:43.6,z,vx:(Math.random()-0.5)*2,vy:2,vz:(Math.random()-0.5)*2,g:4,tile:T.CONCRETE_RED,s:0.06,life:0.8,glow:true});}}}}
    if(S.caughtT){S.caughtT-=dt;if(S.caughtT<=0){S.caughtT=0;player.pos=C4.ent.slice();player.vel=[0,0,0];player.yaw=0;for(const g of S.g)g.u=Math.random();}}
    // Ren
    const ren=stNpcBy('st_ren');
    if(ren&&S.renGo){ren.stNpc.walking=true;const T=S.renGo;const d=stWalk(ren,T[0],T[2],6.5,dt,0.5);if(d<0.8){S.renGo=null;if(S.renAfter)S.renAfter();}}},
  use(S,x,y,z,id){if(ST.stage===2&&x===C4.ped[0]&&y===C4.ped[1]&&z===C4.ped[2]&&id===B.AMETHYST){athSet(x,y,z,B.STONEBRICK);S.flags.shard3=true;return true;}return false;},
  sw(S,x,y,z,id){if(ST.stage===3&&x===C4.lever[0]&&y===C4.lever[1]&&z===C4.lever[2]&&id===B.LEVER_ON){S.flags.secret=true;for(let yy=C4.FY+1;yy<=C4.FY+3;yy++)for(const xx of[0,1])athSet(xx,yy,-88,0);stFlash('本棚の奥で何かが動いた……扉が開いた！');}},
  stages:[
    {t:'入口にいるレンに話しかけよう',at:()=>[2.5,41,38.5],check:S=>S.flags.ren1,diary:'レンと地下都市に入った。黒い影の見張りが歩いている。'},
    {t:'見張りに見つからないように、北の書庫へ忍びこもう（しゃがむと見つかりにくい）',at:()=>C4.arch,cp:()=>C4.ent.slice(),check:()=>player.pos[2]<-88.5&&Math.abs(player.pos[0])<12,diary:'見張りの目をぬけて、北の書庫にたどり着いた。'},
    {t:'書庫の奥の台座から、星のかけらを取ろう（右クリック）',at:()=>[0.5,42,-95.5],cp:()=>[0.5,41,-90.5],check:S=>S.flags.shard3,
      done(S){const ren=stNpcBy('st_ren');if(ren){ren.pos=[0.5,41,-89.5];ren.stNpc.walking=true;}},diary:'三つめのかけらを手に入れた――はずだった。'},
    {t:'閉じこめられた！ 書庫から出る方法を探そう',at:null,cp:()=>[0.5,41,-93.5],start(S){
        stSay([['旅人レン','……ごめん。そのかけら、僕がもらっていく。'],['旅人レン','夜喰いに、妹を影にされたんだ。かけらを持っていけば、妹を返すって……'],['旅人レン','本当に、ごめん。'],['','レンはかけらをうばい、書庫の扉を閉めて走り去った。']],
          ()=>{S.renGo=[0.5,41,-84];S.renAfter=()=>{for(let y=C4.FY+1;y<=C4.FY+3;y++)for(const x of[0,1])athSet(x,y,-88,B.IRON_BARS);S.renGo=[21.5,41,-112];S.renAfter=()=>{const r=stNpcBy('st_ren');if(r)r.deathT=0.01,r.hp=0,r.remove=true,mobs.splice(mobs.indexOf(r),1);};};});},
      check:S=>S.flags.secret,diary:'レンにかけらをうばわれ、書庫に閉じこめられた。本棚の奥の隠しレバーで外へ出た。'},
    {t:'レンを追いかけよう（北東のトンネル）',at:()=>C4.exit,cp:()=>[0.5,41,-86.5],check:()=>stNear(C4.exit,4),
      done(S){stSay([['','トンネルの先に、レンの姿はもうなかった。'],['','地面に紙きれが落ちている。'],['レンの手紙','「星の塔で待ってる。ごめん。――レン」']]);},diary:'レンは星の塔へ向かった。書庫の壁画には、星を呑む影「夜喰い」が描かれていた。'},
  ],
  talk:{st_ren(S){const st=ST.stage;
    if(st===0)return{lines:[['旅人レン','ここが地下都市だ。むかしは星を祭る人たちが住んでいたらしい。'],['旅人レン','見張りの影は、前しか見ていない。うしろや、家のかげを通るんだ。'],['旅人レン','しゃがめば足音も小さくなる。僕は外で見張っているよ。書庫は北のいちばん奥だ。']],done:()=>{S.flags.ren1=true;}};
    return[['旅人レン','気をつけて。']];}},
});
function c4Sees(x0,y0,z0,x1,y1,z1){const D=Math.hypot(x1-x0,y1-y0,z1-z0),n=Math.ceil(D/0.4);for(let i=1;i<n;i++){const t=i/n,id=world.getBlock(Math.floor(x0+(x1-x0)*t),Math.floor(y0+(y1-y0)*t),Math.floor(z0+(z1-z0)*t));if(id&&SOLID[id])return false;}return true;}

// ---------------------------------------------------------------- 第5章 星の塔
// Night over the sea. A stone bridge runs out to the island of the star tower; a stair winds up inside the tower to the
// roof, where the altar of the star stands. Ren waits there, and so does what swallowed the star.
const C5={door:[0.5,43,10.5],top:113,altar:[0,114,0]};
function c5H(w,x,z){const N=WPG.N(w,505),r1=Math.hypot(x,z-72),r0=Math.hypot(x,z);let h=30+WPG.fbm(N,x,z,2,0.04)*3;
  if(r1<12)h=Math.max(h,43-Math.max(0,r1-8)*1.5);if(r0<16)h=Math.max(h,42-Math.max(0,r0-12)*1.5);return Math.floor(h);}
function c5Step(x,z){const r=Math.hypot(x+0.5,z+0.5);if(r<5.2||r>8.4)return null;let a=Math.atan2(x+0.5,z+0.5)/(2*Math.PI);if(a<0)a+=1;return a;}
stDef({n:5,name:'星の塔',seed:55005,biome:'OCEAN',time:0.6,yaw:0,
  intro:[['','夜の海の上に、星の塔が立っていた。'],['','塔のてっぺんで、かすかな光がゆれている。']],
  fog(s,e,col){return[s,Math.min(e,110),[0.05,0.07,0.16],1];},
  kit(){addItem(I.COOKED_BEEF,4,0);},
  cp(){return[0.5,44.05,70.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=c5H(w,wx,wz);stCol(c,x,z,h,h>=41?B.GRASS:B.SAND,h>=41?B.DIRT:B.SAND,40);
      // the tower: a round wall, a winding stair inside, the roof with its rail
      const r=Math.hypot(wx+0.5,wz+0.5);if(r>9.7)continue;
      if(r>=8.5){for(let y=42;y<=112;y++){let id=(Math.floor(y/4)+(wx+wz))%7===0?B.SMOOTH_QUARTZ||B.QUARTZ_BRICKS:B.QUARTZ_BRICKS;if(y%12===6&&((wx+wz)&3)===0)id=B.SEA_LANTERN;else if(y%12>=2&&y%12<=4&&((wx*3+wz)&7)===1)id=B.GLASS;BL[bidx(x,y,z)]=id;}
        if(wz>=8&&Math.abs(wx)<=1)for(let y=43;y<=45;y++)BL[bidx(x,y,z)]=0;
        BL[bidx(x,113,z)]=B.BIRCH_FENCE||B.OAK_FENCE;continue;}
      BL[bidx(x,42,z)]=B.QUARTZ_BRICKS;for(let y=43;y<112;y++)BL[bidx(x,y,z)]=0;
      const a=c5Step(wx,wz);if(a!==null)for(let k=0;k<3;k++){const y=43+Math.floor((k+a)*23);if(y<=112)BL[bidx(x,y,z)]=(k+(a*44|0))%2?B.PURPUR||B.QUARTZ_BRICKS:B.END_BRICKS||B.STONEBRICK;}
      BL[bidx(x,112,z)]=a!==null&&a>0.9?0:(Math.hypot(wx+0.5,wz+0.5)<2.5?B.GOLD_BLOCK:B.QUARTZ_BRICKS);
      if(a!==null&&a>0.97)BL[bidx(x,112,z)]=B.END_BRICKS||B.STONEBRICK;}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id);
    // the stone bridge from the start island to the tower door, with arches down to the sea floor
    for(let z=14;z<=64;z++){for(let x=-1;x<=1;x++)P(x,43,z,B.STONEBRICK);for(const x of[-2,2]){P(x,43,z,B.STONEBRICK);P(x,44,z,B.OAK_FENCE||B.STONEBRICK);}
      if(z%8===0)for(let y=30;y<43;y++)for(const x of[-2,2])P(x,y,z,B.STONEBRICK);if(z%8===4)P(0,44,z,0);}
    for(const z of[20,36,52])for(const x of[-2,2])P(x,45,z,B.LANTERN);
    // the altar on the roof
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)P(x,113,z,B.QUARTZ_PILLAR||B.QUARTZ_BRICKS);P(0,114,0,ST.stage>=5?B.AMETHYST:B.QUARTZ_BRICKS);
    return bl;},
  setup(S){if(ST.stage<=4){const m=stNpc('st_ren',0.5,113.05,-4.5,0);}},
  tick(S,dt){const p=player,b=ST.boss;
    if(b&&mobs.includes(b)&&b.hp>0){const f=b.hp/b.def.hp;for(const[k,th]of[[1,0.66],[2,0.33]])if(f<th&&!S['ph'+k]){S['ph'+k]=true;stFlash('夜喰いが影を呼んだ！');
        for(let i=0;i<2;i++){const a=Math.random()*6.28,m=addMob('wp_ghoul',Math.cos(a)*5+0.5,113.05,Math.sin(a)*5+0.5,{persist:true});if(m)m.persist=true;}}}
    if(S.rise){S.rise-=dt;if(typeof wq==='function')for(let i=0;i<4;i++)wq({x:0.5+(Math.random()-0.5)*1.5,y:115,z:0.5+(Math.random()-0.5)*1.5,vx:(Math.random()-0.5)*1.5,vy:8+Math.random()*6,vz:(Math.random()-0.5)*1.5,g:0,tile:T.ATH_GOAL_T,s:0.07,life:2.5,glow:true});
      dayTime=Math.min(0.995,dayTime+dt*0.05);}},
  use(S,x,y,z,id){if(ST.stage===5&&x===0&&y===114&&z===0){S.flags.star=true;S.rise=8;stTelop('[[starF|#ffe066]]','星が空にもどっていく……');athSet(0,114,0,B.GOLD_BLOCK);try{sfx.pop&&sfx.pop([0.5,114.5,0.5]);}catch(e){}return true;}return false;},
  stages:[
    {t:'石の橋をわたって、星の塔へ入ろう',at:()=>C5.door,check:()=>stNear(C5.door,4)||(Math.hypot(player.pos[0],player.pos[2])<8&&player.pos[1]<60),diary:'夜の海にかかる石橋をわたり、星の塔に入った。'},
    {t:'らせん階段で、塔のてっぺんまで登ろう',at:()=>[0.5,113,0.5],start(S){for(const[y,a]of[[55,0.5],[78,0.5],[96,0.25]]){const x=Math.sin(a*6.283)*6.8,z=Math.cos(a*6.283)*6.8;const m=addMob('wp_ghoul',x,y+1.05,z,{persist:true});if(m)m.persist=true;}},
      check:()=>player.pos[1]>112.5&&player.onGround,diary:'影の亡者をしりぞけながら、らせん階段を登りきった。'},
    {t:'祭壇のそばのレンに話しかけよう',at:()=>[0.5,113,-4.5],cp:()=>[0.5,113.05,5.5],check:S=>S.flags.ren5,diary:'塔のてっぺんでレンが待っていた。'},
    {t:'夜喰いを倒そう',cp:()=>[0.5,113.05,5.5],start(S){const m=addMob('st_night',0.5,113.05,-6.5,{persist:true});if(m){m.persist=true;ST.boss=m;S.boss=m;}stTelop('夜喰い','星を呑んだ影');},
      check:S=>!S.boss||S.boss.deathT>0||S.boss.hp<=0||!mobs.includes(S.boss),done(S){ST.boss=null;stTelop('夜喰い','たおした！');for(const m of mobs)if(m.type==='wp_ghoul')m.hp=0,m.deathT=0.01;},diary:'星を呑んだ影「夜喰い」をたおした。'},
    {t:'レンに話しかけよう',at:()=>[0.5,113,-4.5],cp:()=>[0.5,113.05,5.5],check:S=>S.flags.ren6,done(S){athSet(0,114,0,B.AMETHYST);},diary:'レンはかけらを返し、あやまった。影が消え、妹も目を覚ますはずだという。'},
    {t:'星の祭壇に、四つのかけらをささげよう（右クリック）',at:()=>[0.5,114,0.5],cp:()=>[0.5,113.05,5.5],check:S=>S.flags.star&&S.rise<=0.3,diary:'四つのかけらがひとつになり、星は空へ帰っていった。'},
  ],
  talk:{st_ren(S){const st=ST.stage;
    if(st<=2)return{lines:[['旅人レン','……来てくれたんだね。'],['旅人レン','かけらを渡せば妹を返すと、あいつは言った。でも、うそだった。'],['旅人レン','あいつはかけらを呑んで、もっと大きくなろうとしている。島じゅうの夜を、呑みこむつもりなんだ。'],['旅人レン','君にひどいことをした。でも……たのむ。いっしょに、あいつを止めてくれ！'],['','――塔の上の闇が、ふくれあがった。']],done:()=>{S.flags.ren5=true;}};
    if(st===3)return[['旅人レン','あいつの影の手下に気をつけて！']];
    if(st===4)return{lines:[['旅人レン','……やった。夜喰いが、消えた。'],['旅人レン','これを。うばったかけらと、あいつが呑んでいたかけらだ。'],['旅人レン','妹も、きっと目を覚ます。……ありがとう。そして、ごめん。'],['旅人レン','さあ、祭壇へ。四つそろえば、星は空へ帰れるはずだ。']],done:()=>{S.flags.ren6=true;}};
    return[['旅人レン','祭壇へ。君の手で、星を返してあげて。']];}},
});

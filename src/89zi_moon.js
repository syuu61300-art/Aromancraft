// ================================================================ ストーリーMOD 『月影の里』 (和風ファンタジー, five chapters)
// For three nights the moon has not risen over the hidden village of Tsukikage. The shrine maiden Hinata sees in her
// mirror the moon princess Tsukuyo shut in her palace. To open the road to the moon you gather three treasures: the
// bamboo flute, the drum of the oni island, the tengu's feather.
stStory({id:'moon',title:'月影の里',genre:'和風ファンタジー',icon:'moon',col:'#e8c86a',
  desc:'三日のあいだ、月がのぼらない。かくれ里「月影の里」をたずねたきみは、狐の子こはくと巫女ひなたに出会う。月の姫を救い出すため、竹の笛・鬼の太鼓・天狗の羽の三つの宝を集め、月の御殿をめざす。',
  ending:'月の御殿に、やわらかな光がもどった。\nつくよ姫が手をかざすと、大きな月がゆっくりと夜空にのぼっていく。\n\n里の灯籠がいっせいにゆれ、竹林のほたるが舞い、\n鬼が島からは祝いの太鼓が、雲の上からは天狗の笛が聞こえてきた。\n\n「ありがとう。あなたのことは、月がずっと見ています」\nこはくは、きみの肩の上で、まんまるな月を見上げていた。\n\n『月影の里』　おしまい'});
const MO_SKY=(zen,hor,k)=>b=>{b.zen=mixc(b.zen,zen,k);b.hor=mixc(b.hor,hor,k);};
function moTorii(P,x,y,z,ax){const R=B.CONCRETE_RED,K=B.BLACKSTONE;for(let k=1;k<=5;k++){P(ax?x-2:x,y+k,ax?z:z-2,R);P(ax?x+2:x,y+k,ax?z:z+2,R);}
  for(let d=-3;d<=3;d++){P(ax?x+d:x,y+6,ax?z:z+d,K);if(Math.abs(d)<=2)P(ax?x+d:x,y+4,ax?z:z+d,R);}}
function moHouse(P,x0,y,z0,w,d,doorSide){stShell(P,x0,y,z0,x0+w,y+4,z0+d,B.DARK_OAK_PLANKS,B.SPRUCE_PLANKS,null);for(const[a,b]of[[x0,z0],[x0+w,z0],[x0,z0+d],[x0+w,z0+d]])for(let k=1;k<=4;k++)P(a,y+k,b,B.SPRUCE_LOG);
  for(let x=x0-1;x<=x0+w+1;x++)for(let z=z0-1;z<=z0+d+1;z++)P(x,y+5,z,B.DS_TILES||B.BLACKSTONE);for(let x=x0+1;x<=x0+w-1;x++)for(let z=z0+1;z<=z0+d-1;z++)P(x,y+6,z,B.DS_TILES||B.BLACKSTONE);
  const dx=doorSide===0?x0+(w>>1):doorSide===1?x0+w:x0+(w>>1),dz=doorSide===0?z0+d:doorSide===1?z0+(d>>1):z0;for(let k=1;k<=2;k++)P(dx,y+k,dz,0);P(x0+1,y+3,z0+1,B.LANTERN);}
function moTree(w,c,x,y,z){for(let k=1;k<=4;k++)WPG.set(c,x,y+k-1,z,B.CHERRY_LOG||B.LOG);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=3;dy<=5;dy++){if(Math.abs(dx)+Math.abs(dz)+(dy===5?1:0)>3)continue;WPG.set(c,x+dx,y+dy,z+dz,B.CHERRY_LEAVES||B.LEAVES,true);}}

// ---------------------------------------------------------------- 第1章 月影の里
function m1H(w,x,z){const N=WPG.N(w,711);let h=46+WPG.fbm(N,x,z,3,0.03)*2;const ax=Math.abs(x);if(ax>34)h+=(ax-34)*0.8;
  if(z<-24)h=Math.max(h,Math.min(56,46+(-24-z)*0.8));if(z<-36)h=Math.max(h,56);return Math.floor(h);}
const MN1={lan:null};
stDef({story:'moon',n:1,name:'月影の里',seed:71001,time:0.47,biome:'CHERRY',yaw:0,
  after:'鏡の中に、月の御殿にとじこめられた姫の姿が見えた。\nひなたは言った。「月への道をひらくには、三つの宝が要ります。竹の笛、鬼の太鼓、天狗の羽……」\nこはくといっしょに、まずは西の竹林へ。',
  intro:[['','夕暮れの山あいに、ちいさな里があった。'],['','鳥居の向こうで、灯籠の灯りが消えている。今夜も、月はのぼらないらしい。']],
  sky:MO_SKY([0.3,0.24,0.46],[0.98,0.58,0.42],0.4),
  kit(){addItem(I.COOKED_BEEF,3,0);addItem(I.APPLE,2,0);},
  cp(){return[0.5,m1H(world,0,44)+1.05,44.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=m1H(w,wx,wz);let top=B.GRASS;
      const paddy=wx>14&&wx<32&&wz>-14&&wz<26&&((wx-14)%6!==0)&&((wz+14)%6!==0);if(paddy)top=B.WATER;if(Math.abs(wx)<=2&&wz>-12&&wz<44)top=B.GRAVEL;
      stCol(c,x,z,h,top,B.DIRT,0);if(top===B.GRASS&&hash2(wx,wz,7101)<0.06)BL[bidx(x,h+1,z)]=hash2(wx,wz,7102)<0.3?B.FLOWER_R:B.TALLGRASS;}
    WPG.cells(c,11,3,(gx,gz)=>{if(hash2(gx,gz,7110)>0.5)return;const tx=gx*11+Math.floor(hash2(gx,gz,7111)*11),tz=gz*11+Math.floor(hash2(gx,gz,7112)*11);
      if(Math.abs(tx)<16&&tz>-50&&tz<46)return;if(tx>12&&tx<34&&tz>-16&&tz<28)return;moTree(w,c,tx,m1H(w,tx,tz)+1,tz);});},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),w=world;
    moTorii(P,0,m1H(w,0,30),30,true);
    for(const[x,z]of[[-13,2],[7,2],[-13,14],[7,16],[-13,-8]])moHouse(P,x,m1H(w,x+3,z+2),z,6,5,x<0?1:3);
    // four stone lanterns round the square, out
    MN1.lan=[[-4,8],[4,8],[-4,20],[4,20]].map(([x,z])=>{const y=m1H(w,x,z);P(x,y+1,z,B.STONEBRICK);P(x,y+2,z,B.STONEBRICK);P(x,y+4,z,athSlab('STONEBRICK'));return[x,y+3,z];});
    MN1.lan.forEach((p,i)=>P(p[0],p[1],p[2],stPicked(ST.S,'lan',i)?B.GLOWSTONE:B.COBBLE));
    // the shrine on the hill: a stair, a torii, the hall with the moon-viewing mirror
    for(let z=-39;z<=-12;z++){const y=m1H(w,0,z);for(let x=-1;x<=1;x++){P(x,y,z,B.STONEBRICK);for(let k=1;k<=4;k++)P(x,y+k,z,0);}}
    moTorii(P,0,m1H(w,0,-14),-14,true);const sy=m1H(w,0,-44);MN1S.sy=sy;
    for(let x=-5;x<=5;x++)for(let z=-50;z<=-40;z++){P(x,sy,z,B.SPRUCE_PLANKS);for(let k=1;k<=5;k++)P(x,sy+k,z,(Math.abs(x)===5||z===-50)&&!(z===-40)?(Math.abs(x)===5&&(z===-50||z===-40||z===-45)?B.CONCRETE_RED:B.DARK_OAK_PLANKS):0);}
    for(let x=-6;x<=6;x++)for(let z=-51;z<=-39;z++)P(x,sy+6,z,B.DS_TILES||B.BLACKSTONE);for(const x of[-5,5])for(let k=1;k<=5;k++)P(x,sy+k,-40,B.CONCRETE_RED);
    P(0,sy+1,-48,B.GOLD_BLOCK);P(0,sy+2,-48,ST.stage>=5?B.GLOWSTONE:B.GLASS);for(const x of[-2,2])P(x,sy+1,-48,B.LANTERN);
    return bl;},
  setup(S){stNpc('st_kohaku',1.5,m1H(world,1,27)+1,27.5,Math.PI);stNpc('st_hinata',0.5,MN1S.sy+1,-44.5,Math.PI);},
  tick(S,dt){stFollow('st_kohaku',dt,ST.stage>=2);if(ST.stage===3)stSparkle(S,'lan',MN1.lan,dt,T.GLOWSTONE);
    if(typeof wq==='function'&&Math.random()<dt*6){const p=player.pos;wq({x:p[0]+(Math.random()-0.5)*16,y:p[1]+4+Math.random()*4,z:p[2]+(Math.random()-0.5)*16,vx:0.6,vy:-0.5,vz:0.3,g:0,tile:T.CHERRY_LEAVES||T.LEAVES,s:0.03,life:4});}},
  use(S,x,y,z,id){
    if(ST.stage===3&&id===B.COBBLE){const i=MN1.lan.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z);if(i>=0){stPick(S,'lan',MN1.lan,x,y,z,'灯籠',4,T.GLOWSTONE);athSet(x,y,z,B.GLOWSTONE);return true;}}
    if(ST.stage===4&&id===B.GLASS&&x===0&&z===-48){S.flags.mirror=true;athSet(x,y,z,B.GLOWSTONE);stBurst(0.5,y+0.5,-47.5,T.GLOWSTONE,40);return true;}return false;},
  stages:[
    stgReach('里の入口の赤い鳥居まで行こう',[0.5,47,30.5],5,'夕暮れの山あいで、月影の里を見つけた。'),
    stgTalk('st_kohaku','koh1','鳥居のそばの子どもに話しかけよう','狐の耳をした子ども、こはくと出会った。'),
    stgTalk('st_hinata','hin1','丘の上の神社にいる巫女に話しかけよう','巫女のひなたから、月がのぼらなくなった話を聞いた。'),
    stgCount('lan',4,'里の広場の、消えた灯籠を4つともそう（右クリック）','消えていた里の灯籠を、4つともした。'),
    {t:'神社の月見の鏡をのぞこう（右クリック）',at:()=>[0.5,MN1S.sy+2,-47.5],check:S=>!!S.flags.mirror,done(S){stSay([['','鏡が白く光り、どこか遠くの景色が映った。'],['','雲より高い空にうかぶ、白い御殿。その奥で、銀色の髪の姫が格子の中にいる。'],['巫女ひなた','月の姫、つくよさま……！ 御殿にとじこめられて、月をのぼらせられないのですね。'],['巫女ひなた','月への道をひらくには、三つの宝が要ります。竹の笛、鬼の太鼓、天狗の羽。どうか、力を貸してください。']]);},diary:'月見の鏡に、御殿にとじこめられた月の姫が映った。'},
  ],
  talk:{st_kohaku(S){const st=ST.stage;
      if(st<=1)return{lines:[['こはく','わっ、人間だ！ ……あ、こわくないよ。ぼくはこはく。この里の狐の子なんだ。'],['こはく','月がね、もう三日ものぼらないの。夜になっても、まっくらで。'],['こはく','神社のひなたねえちゃんなら、何か知ってるかも。いっしょに行こう！']],done:()=>{S.flags.koh1=true;}};
      return[['こはく',st===3?'灯籠は広場の四すみにあるよ。':'ひなたねえちゃん、何かわかったかな。']];},
    st_hinata(S){const st=ST.stage;
      if(st<=2)return{lines:[['巫女ひなた','旅のかた……こはくが連れてきてくれたのですね。'],['巫女ひなた','月がのぼらないと、里の灯りも力をなくしてしまいます。広場の灯籠まで消えてしまいました。'],['巫女ひなた','まずは灯籠を四つ、もう一度ともしてくださいませんか。そうすれば、月見の鏡がはたらくはずです。']],done:()=>{S.flags.hin1=true;}};
      if(st===3)return[['巫女ひなた','灯籠のあかりは、灯籠の中の石にふれればともります。']];
      return[['巫女ひなた','さあ、月見の鏡をのぞいてみてください。']];}},
});
const MN1S={sy:56};

// ---------------------------------------------------------------- 第2章 竹林のあやかし
// a bamboo wood with three forks: follow the white fox-fire, not the red; past them, an old man with a riddle
function m2H(w,x,z){return Math.floor(46+WPG.fbm(WPG.N(w,721),x,z,2,0.03)*1.5);}
const MN2={forks:[24,4,-16],bad:[1,-1,1]};
function m2Path(x,z){if(Math.abs(x)<=1.5&&(z>23||z<-28))return true;for(let k=0;k<3;k++){const z0=MN2.forks[k];if(z>z0+1||z<z0-13)continue;
    for(const s of[-1,1]){const segs=[[0,z0,8*s,z0-6],[8*s,z0-6,0,z0-12]];for(const[a,b,c,d]of segs){const vx=c-a,vz=d-b,t=Math.max(0,Math.min(1,((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz))),dd=Math.hypot(x-(a+vx*t),z-(b+vz*t));if(dd<1.6)return true;}}}
  for(let k=0;k<2;k++){const za=MN2.forks[k]-12,zb=MN2.forks[k+1];if(z<=za+1&&z>=zb-1&&Math.abs(x)<=1.5)return true;}
  if(z<=-28&&z>=-56&&Math.hypot(x,z+44)<13)return true;return false;}
stDef({story:'moon',n:2,name:'竹林のあやかし',seed:72002,time:0.6,biome:'JUNGLE',yaw:0,
  after:'竹の笛は、吹くと月の光の色をしていた。\nこはくが言う。「次は鬼が島だね。こわい鬼がいるって、みんな言うけど……」',
  intro:[['','夜の竹林は、風もないのにざわざわと鳴っていた。'],['こはく','ここは「迷いの竹林」。あやかしが、人を化かして迷わせるんだ。']],
  sky:MO_SKY([0.02,0.06,0.05],[0.06,0.14,0.1],0.5),fog(s,e,col){return[6,46,[0.05,0.12,0.08],1];},
  kit(){addItem(I.COOKED_BEEF,2,0);addItem(I.STONE_SWORD,1,0);},
  cp(){return[0.5,m2H(world,0,40)+1.05,40.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=m2H(w,wx,wz),path=m2Path(wx,wz);stCol(c,x,z,h,path?B.GRAVEL:(hash2(wx,wz,7201)<0.5?B.MOSS:B.GRASS),B.DIRT,0);
      if(!path){BL[bidx(x,h+1,z)]=B.BAMBOO_BLOCK||B.JUNGLE_LOG;BL[bidx(x,h+2,z)]=B.BAMBOO_BLOCK||B.JUNGLE_LOG;if(hash2(wx,wz,7202)<0.6){const t=4+Math.floor(hash2(wx,wz,7203)*6);for(let y=h+3;y<=h+t;y++)BL[bidx(x,y,z)]=B.BAMBOO;}}}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),w=world;
    // fox-fires at each fork: white on the true way, red on the false
    for(let k=0;k<3;k++){const z0=MN2.forks[k];for(const s of[-1,1]){const x=8*s,z=z0-6,y=m2H(w,x,z);P(x,y+1,z,B.SPRUCE_FENCE||B.OAK_FENCE);P(x,y+2,z,s===MN2.bad[k]?B.REDSTONE_LAMP_ON:B.SEA_LANTERN);}}
    // the clearing: the old man's place, three levers on coloured blocks for his riddle, the bamboo altar with the flute
    const cy=m2H(w,0,-44);const cols=[B.WOOL_R,B.WOOL_LB,B.WOOL_W];for(let j=0;j<3;j++){const x=-4+j*4;P(x,cy+1,-50,cols[j]);P(x,cy+2,-50,B.LEVER);}
    P(0,cy+1,-54,B.SPRUCE_PLANKS);P(0,cy+2,-54,ST.stage>=6?B.SPRUCE_PLANKS:B.EMERALD_BLOCK);for(const x of[-2,2])P(x,cy+1,-54,B.LANTERN);
    return bl;},
  setup(S){stNpc('st_kohaku',1.5,m2H(world,1,38)+1,38.5,Math.PI);if(ST.stage<=3)stNpc('st_okina',0.5,m2H(world,0,-42)+1,-42.5,Math.PI);},
  tick(S,dt){const p=player;stFollow('st_kohaku',dt,ST.stage>=1);
    if(typeof wq==='function'&&Math.random()<dt*14)wq({x:p.pos[0]+(Math.random()-0.5)*14,y:p.pos[1]+Math.random()*3,z:p.pos[2]+(Math.random()-0.5)*14,vx:(Math.random()-0.5)*0.4,vy:0.1,vz:(Math.random()-0.5)*0.4,g:0,tile:T.GLOWSTONE,s:0.02,life:2.5,glow:true});
    // taken in by the spirits: a red fox-fire sends you back to where its fork began
    if(ST.stage<=1)for(let k=0;k<3;k++){const z0=MN2.forks[k],x=8*MN2.bad[k];if(Math.hypot(p.pos[0]-x,p.pos[2]-(z0-6))<2.2){p.pos=[0.5,m2H(world,0,z0+3)+1.05,z0+3.5];p.vel=[0,0,0];stFlash('あやかしに化かされた！ 分かれ道にもどされた');try{sfx.eerie&&sfx.eerie(p.pos.slice());}catch(e){}}}},
  sw(S,x,y,z,id){if(ST.stage!==3||id!==B.LEVER_ON||z!==-50)return;const j=(x+4)/4;if(j===0){S.flags.riddle=true;}else{stFlash('「ちがうのう、ほっほっ」');athSet(x,y,z,B.LEVER);}},
  use(S,x,y,z,id){if(ST.stage===5&&id===B.EMERALD_BLOCK&&x===0&&z===-54){athSet(x,y,z,B.SPRUCE_PLANKS);S.flags.flute=true;stBurst(0.5,y+0.5,-53.5,T.EMERALD_BLOCK,40);return true;}return false;},
  stages:[
    stgTalk('st_kohaku','koh2','こはくに話しかけよう','迷いの竹林に入った。'),
    stgReach('白い狐火を追って、竹林の奥の広場へ出よう',[0.5,47,-38.5],6,'白い狐火を追って、迷いの竹林をぬけた。',{cp:()=>[0.5,m2H(world,0,40)+1.05,40.5]}),
    stgTalk('st_okina','oki1','広場の老人に話しかけよう','広場で、竹の翁という老人に出会った。'),
    {t:'翁のなぞなぞに、レバーで答えよう（赤＝灯籠／水色＝ほたる／白＝鏡）',at:()=>[0.5,47,-49.5],check:S=>!!S.flags.riddle,diary:'なぞなぞの答えは「灯籠」だった。'},
    stgBoss('st_tanuki',[0.5,0,-44.5],'正体をあらわした化け狸をこらしめよう','翁の正体は化け狸だった。こらしめると、竹の笛のありかを白状した。',{begin(S){S.boss.pos[1]=m2H(world,0,-44)+1.05;const o=stNpcBy('st_okina');if(o){mobs.splice(mobs.indexOf(o),1);stBurst(o.pos[0],o.pos[1]+1,o.pos[2],T.SNOW,40);}},telop:['化け狸','翁に化けていたあやかし']}),
    {t:'竹の台から竹の笛を取ろう（右クリック）',at:()=>[0.5,48,-53.5],check:S=>!!S.flags.flute,diary:'竹の笛を手に入れた。'},
  ],
  talk:{st_kohaku(S){return ST.stage===0?{lines:[['こはく','この竹林では、狐火が道を教えてくれる。白い狐火はほんもの、赤い狐火はあやかしのいたずらだよ。'],['こはく','赤いほうへ行くと、化かされて道をもどされちゃう。白いほうだけを追いかけよう！']],done:()=>{S.flags.koh2=true;}}:[['こはく','白い狐火、白い狐火……']];},
    st_okina(S){return ST.stage===2?{lines:[['竹の翁','ほっほっ、よくここまで来たのう。竹の笛がほしいのじゃな？'],['竹の翁','ならば、わしのなぞなぞに答えてみよ。'],['竹の翁','「月がなくても、里の夜を照らしたものは、なあに？」'],['竹の翁','赤は灯籠、水色はほたる、白は鏡。答えのレバーを入れるのじゃ。']],done:()=>{S.flags.oki1=true;}}:[['竹の翁','ほっほっ。']];}},
});

// ---------------------------------------------------------------- 第3章 鬼が島
// stepping stones over the sea to a red island, a fortress with a gate opened by two drums, the oni and their chief
function m3H(w,x,z){const r=Math.hypot(x,z),r2=Math.hypot(x,z-62);let h=30+WPG.fbm(WPG.N(w,731),x,z,2,0.05)*2;if(r<30)h=Math.max(h,41+Math.min(5,(30-r)*0.5));if(r2<8)h=Math.max(h,42);return Math.floor(h);}
const MN3={stones:[[0,52],[3,48],[0,44],[-3,40],[0,36],[2,32]],drums:[[-4,18],[4,18]]};
stDef({story:'moon',n:3,name:'鬼が島',seed:73003,time:0.46,biome:'BADLANDS',yaw:0,
  after:'ゴウは大きな太鼓を差し出した。「闇狐め、わしらをだましおって。この太鼓で、月への道をひらけ」\n残る宝は、天狗の羽。雲の上の社へ向かう。',
  intro:[['','夕焼けの海に、赤い岩の島が浮かんでいた。'],['こはく','あれが鬼が島……。岩を跳んで渡れそうだよ。']],
  sky:MO_SKY([0.4,0.18,0.2],[1.0,0.45,0.28],0.5),
  kit(){addItem(I.COOKED_BEEF,3,0);},
  cp(){return[0.5,43.05,62.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=m3H(w,wx,wz);stCol(c,x,z,h,h>=41?(hash2(wx,wz,7301)<0.5?B.TERRA_RED:B.TERRA_ORANGE):B.SAND,h>=41?B.TERRACOTTA:B.SAND,40);}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id);
    for(const[x,z]of MN3.stones)for(let dx=0;dx<=1;dx++)for(let dz=0;dz<=1;dz++)for(let y=32;y<=41;y++)P(x+dx,y,z+dz,y===41?B.STONE:B.COBBLE);
    // the fortress: walls of black stone and dark wood, a gate of bars, two great drums beside it, the throne at the back
    const Y=46;for(let x=-16;x<=16;x++)for(let z=-20;z<=16;z++)for(let y=38;y<Y;y++)P(x,y,z,B.BLACKSTONE);
    for(let x=-16;x<=16;x++)for(let z=-20;z<=16;z++){const edge=Math.abs(x)===16||z===-20||z===16;P(x,Y,z,B.BLACKSTONE);
      if(edge)for(let y=Y+1;y<=Y+7;y++)P(x,y,z,y===Y+7?((x+z)&1?B.BLACKSTONE:0):(y%3===0?B.DARK_OAK_PLANKS:B.P_BLACKSTONE||B.BLACKSTONE));else for(let y=Y+1;y<=Y+7;y++)P(x,y,z,0);}
    for(let x=-2;x<=1;x++)for(let y=Y+1;y<=Y+4;y++)P(x,y,16,ST.stage>=2?0:B.IRON_BARS);
    for(const[x,z]of MN3.drums){for(let y=40;y<=Y;y++)P(x,y,z,B.STONEBRICK);P(x,Y+1,z,B.DARK_OAK_PLANKS);P(x,Y+2,z,ST.stage>=2?B.DARK_OAK_PLANKS:B.NOTE_BLOCK);}
    for(let x=-4;x<=4;x++)for(let z=-19;z<=-14;z++)P(x,Y+1,z,B.CONCRETE_RED);for(let x=-2;x<=2;x++)P(x,Y+2,-18,B.GOLD_BLOCK);
    for(const[x,z]of[[-12,12],[12,12],[-12,-16],[12,-16],[-6,0],[6,0]]){P(x,Y+1,z,B.STONEBRICK);P(x,Y+2,z,B.CAMPFIRE||B.TORCH);}
    for(let z=17;z<=30;z++){const cy=41+Math.round((30-z)/13*5);for(let x=-2;x<=1;x++){for(let y=33;y<=cy;y++)P(x,y,z,y===cy?B.STONEBRICK:B.COBBLE);for(let y=cy+1;y<=cy+4;y++)P(x,y,z,0);}}
    return bl;},
  setup(S){stNpc('st_kohaku',1.5,43,60.5,Math.PI);if(ST.stage>=4)stNpc('st_gou',0.5,48,-15.5,0);},
  tick(S,dt){stFollow('st_kohaku',dt,ST.stage<1);if(ST.stage===1)stSparkle(S,'drum',MN3.drums.map(([x,z])=>[x,48,z]),dt,T.GOLD_BLOCK);},
  use(S,x,y,z,id){if(ST.stage===1&&id===B.NOTE_BLOCK){const sp=MN3.drums.map(([a,b])=>[a,48,b]);const i=sp.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z);if(i>=0){stPick(S,'drum',sp,x,y,z,'太鼓',2,T.GOLD_BLOCK);athSet(x,y,z,B.DARK_OAK_PLANKS);
      try{wpSnd([x,y,z],[{type:'sine',f:70,f2:48,dur:0.5,g:0.9},{n:1,type:'lowpass',f:160,dur:0.3,g:0.5}],0.4);}catch(e){}
      if((S.flags.drum|0)>=2){for(let xx=-2;xx<=1;xx++)for(let yy=47;yy<=50;yy++)athSet(xx,yy,16,0);stFlash('ドーン！ 門が開いた！');}return true;}}return false;},
  stages:[
    stgReach('岩を跳んで、鬼が島の門の前まで渡ろう',[-0.5,47,20.5],6,'海の岩を跳びついで、鬼が島に渡った。'),
    stgCount('drum',2,'門の左右の大太鼓を、両方たたこう（右クリック）','門の左右の大太鼓を鳴らすと、鬼の城の門が開いた。'),
    stgFoes('st_oni',[[-8,47,6],[8,47,6],[0,47,-4]],'城の中の青鬼をたおそう（3体）','青鬼たちをたおした。',{cp:()=>[-0.5,47.05,20.5]}),
    stgBoss('st_gouboss',[0.5,47.05,-12.5],'鬼の大将、赤鬼のゴウとたたかおう','鬼の大将、赤鬼のゴウに勝った。',{cp:()=>[-0.5,47.05,10.5],telop:['赤鬼のゴウ','鬼が島の大将'],after(S){stNpc('st_gou',0.5,48,-15.5,0);}}),
    stgTalk('st_gou','gou1','ゴウに話しかけよう','ゴウは闇狐にだまされていた。ゴウから鬼の太鼓をもらった。',{cp:()=>[-0.5,47.05,10.5]}),
  ],
  talk:{st_kohaku(S){return[['こはく','岩から岩へ、ジャンプだよ！']];},
    st_gou(S){return ST.stage===4?{lines:[['赤鬼のゴウ','……ぐぬぬ、まいった。おまえ、つよいな。'],['赤鬼のゴウ','月の姫をさらったのは、わしらではない。闇狐だ。'],['赤鬼のゴウ','「月がなければ鬼の力は夜じゅう続く」と、あやつにそそのかされて、御殿への道を見張っておったのだ。'],['赤鬼のゴウ','すまなんだ。この太鼓を持っていけ。月への道をひらく音が出る。']],done:()=>{S.flags.gou1=true;}}:[['赤鬼のゴウ','闇狐に気をつけろ。']];}},
});

// ---------------------------------------------------------------- 第4章 雲の上の社
// a mountain of steep terraces with a winding road of stone and red gates up to the clouds; a race with the tengu
const MN4={pts:null,grid:null};
function m4Road(){if(MN4.pts)return MN4.pts;const pts=[];for(let i=0;i<=900;i++){const t=i/900,th=t*Math.PI*3.2,r=58-53*t;pts.push([Math.sin(th)*r,Math.cos(th)*r,46+0.9*(60-r)]);}
  const grid=new Map();pts.forEach((p,i)=>{const k=Math.floor(p[0]/4)+','+Math.floor(p[1]/4);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);});MN4.pts=pts;MN4.grid=grid;return pts;}
function m4Near(x,z){m4Road();let best=null,bd=9;const gx=Math.floor(x/4),gz=Math.floor(z/4);for(let a=gx-1;a<=gx+1;a++)for(let b=gz-1;b<=gz+1;b++){const L=MN4.grid.get(a+','+b);if(!L)continue;for(const i of L){const p=MN4.pts[i],d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best=i;}}}return best===null?null:[best,bd];}
function m4H(w,x,z){const r=Math.hypot(x,z);if(r>62)return 45+Math.floor(WPG.fbm(WPG.N(w,741),x,z,2,0.04)*2);const raw=46+0.9*(60-Math.max(r,4));return Math.floor(46+Math.floor((raw-46)/4)*4);}
const M4_START=0.36;
stDef({story:'moon',n:4,name:'雲の上の社',seed:74004,time:0.2,biome:'MEADOW',yaw:0,
  after:'くろばは、黒い羽を一本ぬいてくれた。「おぬしの足、天狗にも負けぬわ」\n三つの宝がそろった。月の御殿への道をひらく時だ。',
  intro:[['','朝もやの向こうに、雲をつきぬける山がそびえていた。'],['こはく','赤い鳥居の道が、ぐるぐる山を回って上まで続いてるよ。']],
  sky:MO_SKY([0.36,0.56,0.86],[0.92,0.86,0.8],0.3),
  kit(){addItem(I.COOKED_BEEF,2,0);},
  cp(){const p=m4Road()[6];return[p[0]+0.5,Math.floor(p[2])+1.05,p[1]+0.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;let h=m4H(w,wx,wz),top=h>90?B.SNOW:h>70?B.STONE:B.GRASS;const nr=Math.hypot(wx,wz)<=62?m4Near(wx+0.5,wz+0.5):null;
      if(nr&&nr[1]<2.1){h=Math.floor(MN4.pts[nr[0]][2]);top=B.STONEBRICK;}
      stCol(c,x,z,h,top,h>70?B.STONE:B.DIRT,0);for(let y=h+1;y<=Math.min(H-1,h+7);y++)BL[bidx(x,y,z)]=0;
      if(top===B.GRASS&&hash2(wx,wz,7401)<0.05)BL[bidx(x,h+1,z)]=B.TALLGRASS;
      const r=Math.hypot(wx,wz);if(r>14&&r<44&&hash2(wx>>2,wz>>2,7402)<0.35&&!(nr&&nr[1]<5)){const cy=88+Math.floor(hash2(wx>>3,wz>>3,7403)*3);if(cy>h+1)BL[bidx(x,cy,z)]=B.WOOL_W;}}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),pts=m4Road();
    for(let k=1;k<10;k++){const i=Math.floor(k/10*900),p=pts[i],q=pts[Math.min(900,i+3)],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,y=Math.floor(p[2]);
      for(const s of[-2.6,2.6]){const x=Math.round(p[0]+nx*s),z=Math.round(p[1]+nz*s);for(let k2=1;k2<=4;k2++)P(x,y+k2,z,B.CONCRETE_RED);}
      for(let s=-3;s<=3;s++){const x=Math.round(p[0]+nx*s),z=Math.round(p[1]+nz*s);P(x,y+5,z,B.BLACKSTONE);}}
    // the shrine on the top, and the feather on its altar
    const ty=Math.floor(pts[900][2]);MN4.top=[0.5,ty+1,0.5];for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){P(x,ty,z,B.SPRUCE_PLANKS);if(Math.abs(x)===4&&Math.abs(z)===4)for(let k=1;k<=4;k++)P(x,ty+k,z,B.CONCRETE_RED);P(x,ty+5,z,B.DS_TILES||B.BLACKSTONE);}
    P(0,ty+1,-3,B.SPRUCE_PLANKS);P(0,ty+2,-3,ST.stage>=4?B.SPRUCE_PLANKS:B.OBSIDIAN);
    return bl;},
  setup(S){const p=m4Road()[Math.floor(M4_START*900)];stNpc('st_kuroba',p[0]+0.5,Math.floor(p[2])+1,p[1]+0.5,0);stNpc('st_kohaku',1.5,47,52.5,Math.PI);},
  tick(S,dt){const pts=m4Road(),p=player;stFollow('st_kohaku',dt,ST.stage<2);
    if(ST.stage===2&&S.race){const R=S.race;if(R.cd>0){R.cd-=dt;const n=Math.ceil(R.cd);if(n!==R.n){R.n=n;if(n>0)stFlash(String(n));else stFlash('はじめ！');}return;}
      const kb=stNpcBy('st_kuroba');if(kb&&!R.done){R.u=Math.min(900,R.u+3.5*dt/0.35);const q=pts[Math.floor(R.u)];kb.stNpc.walking=true;stFace(kb,q[0]+0.5,q[1]+0.5,dt*4);kb.pos=[q[0]+0.5,Math.floor(q[2])+1.02,q[1]+0.5];kb.walkAmp=1;kb.walk=(kb.walk||0)+dt*6;
        if(R.u>=900){R.done=true;stFlash('くろばの勝ち！ 「まだまだじゃな」 もう一度');setTimeout(()=>{if(ST.on&&ST.stage===2)m4RaceStart(S);},1800);}}
      if(Math.hypot(p.pos[0],p.pos[2])<4.5&&p.pos[1]>pts[900][2]&&!R.done){R.done=true;S.flags.win=true;}}},
  use(S,x,y,z,id){if(ST.stage===3&&id===B.OBSIDIAN&&x===0&&z===-3){athSet(x,y,z,B.SPRUCE_PLANKS);S.flags.feather=true;stBurst(0.5,y+0.5,-2.5,T.OBSIDIAN,30);return true;}return false;},
  stages:[
    {t:'鳥居の道を登って、天狗の待つ岩まで行こう',at:()=>{const q=m4Road()[Math.floor(M4_START*900)];return[q[0],q[2]+1,q[1]];},check:()=>{const q=m4Road()[Math.floor(M4_START*900)];return stNear([q[0],q[2]+1,q[1]],5);},diary:'鳥居の道を登ると、岩の上で天狗が待っていた。'},
    stgTalk('st_kuroba','kur1','天狗に話しかけよう','天狗のくろばに、雲の上の社までの競走をいどまれた。'),
    {t:'天狗くろばより先に、山のてっぺんの社に着こう',at:()=>MN4.top,start(S){m4RaceStart(S);},check:S=>!!S.flags.win,done(S){const kb=stNpcBy('st_kuroba');if(kb){kb.pos=[3.5,MN4.top[1],2.5];kb.stNpc.walking=false;}stTelop('勝った！','天狗より先に着いた');},diary:'天狗との競走に勝った。'},
    {t:'社の祭壇から天狗の羽を取ろう（右クリック）',at:()=>[0.5,MN4.top[1]+1,-2.5],check:S=>!!S.flags.feather,diary:'天狗の羽を手に入れた。三つの宝がそろった。'},
  ],
  talk:{st_kuroba(S){const st=ST.stage;
      if(st<=1)return{lines:[['天狗くろば','ほう、人の子が、ここまで登ってきたか。'],['天狗くろば','天狗の羽がほしいとな。ならば、わしと競走じゃ。'],['天狗くろば','このてっぺんの雲の社まで、わしより先に着いてみせよ。……いくぞ！']],done:()=>{S.flags.kur1=true;}};
      return[['天狗くろば',st===2?'ほれほれ、置いていくぞ！':'羽は社の祭壇じゃ。持っていけ。']];},
    st_kohaku(S){return[['こはく','ぐるぐる道だね。てっぺんは雲の上だよ！']];}},
});
function m4RaceStart(S){const pts=m4Road(),i=Math.floor(M4_START*900),q=pts[i];S.race={u:i,cd:3.2,n:0,done:false};S.flags.win=false;
  player.pos=[q[0]+0.5,Math.floor(q[2])+1.05,q[1]+0.5];player.vel=[0,0,0];const kb=stNpcBy('st_kuroba');if(kb){const r=pts[i+3];kb.pos=[r[0]+0.5,Math.floor(r[2])+1.02,r[1]+0.5];}}

// ---------------------------------------------------------------- 第5章 月の御殿
// a peak with a small shrine; the three treasures raise a bridge of light to the moon palace floating in the night sky
function m5H(w,x,z){const r=Math.hypot(x,z);let h=40+WPG.fbm(WPG.N(w,751),x,z,3,0.03)*6;if(r<30)h=Math.max(h,70-r*0.8);if(r<8)h=70;return Math.floor(h);}
const MN5={P:[0,96,-64]};
stDef({story:'moon',n:5,name:'月の御殿',seed:75005,time:0.72,biome:'SNOWY',yaw:0,
  intro:[['','月のない夜。山のてっぺんの社で、ひなたが待っていた。'],['巫女ひなた','三つの宝を祭壇にささげれば、月への橋がかかるはずです。']],
  sky(b){b.zen=mixc(b.zen,[0.01,0.01,0.04],0.6);b.hor=mixc(b.hor,[0.04,0.03,0.1],0.6);if(ST.S&&ST.S.flags&&ST.S.flags.tsu1){b.dayLight=Math.max(b.dayLight,0.55);b.zen=mixc(b.zen,[0.1,0.12,0.26],0.7);WPMOON.size=2.4;WPMOON.col=[1,0.93,0.62];}},
  kit(){addItem(I.COOKED_BEEF,3,0);addItem(I.IRON_SWORD,1,0);},
  cp(){return[0.5,71.05,6.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16;for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=m5H(w,wx,wz);stCol(c,x,z,h,h>60?B.SNOW:B.GRASS,h>60?B.STONE:B.DIRT,0);}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),[px,py,pz]=MN5.P;
    // the shrine of the peak and its altar
    for(let x=-3;x<=3;x++)for(let z=-6;z<=-2;z++){P(x,70,z,B.SPRUCE_PLANKS);P(x,75,z,B.DS_TILES||B.BLACKSTONE);}for(const[x,z]of[[-3,-6],[3,-6],[-3,-2],[3,-2]])for(let k=1;k<=4;k++)P(x,70+k,z,B.CONCRETE_RED);
    P(0,71,-5,B.GOLD_BLOCK);P(0,72,-5,ST.stage>=1?B.GLOWSTONE:B.CALCITE);
    // the bridge of light (only once the treasures are offered)
    if(ST.stage>=1)for(const c of m5Bridge())P(c[0],c[1],c[2],c[3]);
    // the palace: white walls, gold, windows of violet glass, a throne room with the princess in a cage
    for(let x=-14;x<=14;x++)for(let z=pz-26;z<=pz+12;z++){const edge=Math.abs(x)===14||z===pz-26||z===pz+12;P(x,py,z,(x+z)&1?B.QUARTZ_BRICKS:B.SMOOTH_QUARTZ);
      for(let y=py+1;y<=py+9;y++)P(x,y,z,edge?(y%4===0?B.GOLD_BLOCK:(y>=py+3&&y<=py+6&&(x+z)%4===0?B.SGLASS_PURPLE||B.GLASS:B.QUARTZ_BRICKS)):0);P(x,py+10,z,B.QUARTZ_BRICKS);
      for(let y=py-4;y<py;y++)if(Math.hypot(x,(z-pz+7)*0.7)<12-(py-y)*2)P(x,y,z,B.QUARTZ_BRICKS);}
    for(let x=-1;x<=1;x++)for(let y=py+1;y<=py+3;y++)P(x,y,pz+12,0);
    for(const[x,z]of[[-8,pz+4],[8,pz+4],[-8,pz-8],[8,pz-8],[-8,pz-18],[8,pz-18]])for(let y=py+1;y<=py+9;y++)P(x,y,z,y===py+5?B.SEA_LANTERN:B.QUARTZ_PILLAR||B.QUARTZ_BRICKS);
    const cz=pz-22;for(let x=-2;x<=2;x++)for(let z=cz-2;z<=cz+2;z++)for(let y=py+1;y<=py+4;y++){const edge=Math.abs(x)===2||Math.abs(z-cz)===2||y===py+4;P(x,y,z,edge?(ST.stage>=4?0:B.IRON_BARS):0);}
    P(0,py+1,cz+3,ST.stage>=4?B.QUARTZ_BRICKS:B.GOLD_BLOCK);MN5.lock=[0,py+1,cz+3];MN5.cage=[0.5,py+1,cz+0.5];
    return bl;},
  setup(S){stNpc('st_hinata',2.5,71,-0.5,Math.PI);stNpc('st_kohaku',-1.5,71,2.5,Math.PI);stNpc('st_tsukuyo',MN5.cage[0],MN5.cage[1],MN5.cage[2],0);},
  tick(S,dt){const p=player;stFollow('st_kohaku',dt,ST.stage>=1&&ST.stage!==2);
    if(S.build&&S.build.length){for(let k=0;k<6&&S.build.length;k++){const c=S.build.shift();athSet(c[0],c[1],c[2],c[3]);if(Math.random()<0.2)stBurst(c[0]+0.5,c[1]+1,c[2]+0.5,T.SEA_LANTERN,4);}}
    if(p.pos[1]<45&&ST.stage>=1){const sg=stStage();const q=(sg&&sg.cp?sg.cp(S):null)||spawnPoint;player.pos=q.slice();player.vel=[0,0,0];stFlash('月の光が受けとめてくれた');}
    const b=ST.boss;if(b&&mobs.includes(b)&&b.hp>0){if(b.hp<b.def.hp*0.5&&!S.ph){S.ph=1;stFlash('闇狐が分身を呼んだ！');for(const x of[-6,6]){const m=addMob('st_oni',x+0.5,MN5.P[1]+1.05,MN5.P[2]-10.5,{persist:true});if(m)m.persist=true;}}
      S.tp=(S.tp||4)-dt;if(S.tp<=0&&b.hp<b.def.hp*0.5){S.tp=5;stBurst(b.pos[0],b.pos[1]+1,b.pos[2],T.OBSIDIAN,20);b.pos=[(Math.random()-0.5)*20,MN5.P[1]+1.05,MN5.P[2]-4-Math.random()*16];}}
    if(S.rise){S.rise-=dt;if(typeof wq==='function')for(let i=0;i<3;i++)wq({x:(Math.random()-0.5)*30,y:MN5.P[1]+Math.random()*12,z:MN5.P[2]-Math.random()*30,vx:0,vy:2+Math.random()*2,vz:0,g:0,tile:T.GLOWSTONE,s:0.05,life:2,glow:true});}},
  use(S,x,y,z,id){
    if(ST.stage===0&&x===0&&y===72&&z===-5){S.flags.offer=true;athSet(0,72,-5,B.GLOWSTONE);S.build=m5Bridge().slice();stBurst(0.5,72.5,-4.5,T.GLOWSTONE,60);return true;}
    if(ST.stage===3&&id===B.GOLD_BLOCK&&x===MN5.lock[0]&&y===MN5.lock[1]&&z===MN5.lock[2]){athSet(x,y,z,B.QUARTZ_BRICKS);const[px,py,pz]=MN5.P,cz=pz-22;for(let xx=-2;xx<=2;xx++)for(let zz=cz-2;zz<=cz+2;zz++)for(let yy=py+1;yy<=py+4;yy++)if(world.getBlock(xx,yy,zz)===B.IRON_BARS)athSet(xx,yy,zz,0);S.flags.cage=true;stFlash('格子が開いた！');return true;}
    return false;},
  stages:[
    {t:'祭壇に三つの宝をささげよう（右クリック）',at:()=>[0.5,72,-4.5],check:S=>!!S.flags.offer,diary:'三つの宝をささげると、夜空に光の橋がかかった。'},
    stgReach('光の橋をわたって、月の御殿の門へ行こう',[0.5,MN5.P[1]+1,MN5.P[2]+14.5],5,'光の橋をわたり、空にうかぶ月の御殿に着いた。'),
    stgBoss('st_yami',[0.5,MN5.P[1]+1.05,MN5.P[2]-8.5],'御殿の奥へ。姿をあらわした闇狐をたおそう','月をうばった闇狐をたおした。',{cp:()=>[0.5,MN5.P[1]+1.05,MN5.P[2]+8.5],telop:['闇狐','月を呑もうとした狐'],
      begin(S){stSay([['闇狐','ほう……三つの宝をそろえて、ここまで来たか。'],['闇狐','月がなければ、夜はわたしのもの。この里も、山も、海も、ぜんぶ闇の中だ。'],['こはく','……にいちゃん！ どうしてこんなことするの！'],['闇狐','こはくか。おまえも、闇の側へ来い……！']]);}}),
    {t:'格子の前の金の錠を外して、姫を助けよう（右クリック）',at:()=>MN5.lock,cp:()=>[0.5,MN5.P[1]+1.05,MN5.P[2]+8.5],check:S=>!!S.flags.cage,diary:'格子の錠を外し、つくよ姫を助け出した。'},
    stgTalk('st_tsukuyo','tsu1','つくよ姫に話しかけよう','つくよ姫が月をのぼらせた。三日ぶりの月が、里を照らした。',{cp:()=>[0.5,MN5.P[1]+1.05,MN5.P[2]+8.5],done(S){S.rise=6;stTelop('[[moonF|#ffe9a0]]','月がのぼる');}}),
  ],
  talk:{st_hinata(S){return[['巫女ひなた',ST.stage===0?'祭壇に三つの宝をささげてください。':'どうか、姫を……！']];},
    st_kohaku(S){return[['こはく',ST.stage<=1?'この光の橋、月まで続いてる……！':'姫さまを助けよう！']];},
    st_tsukuyo(S){return ST.stage===4?{lines:[['月の姫つくよ','……ありがとう、勇気ある旅人。そして、こはく。'],['月の姫つくよ','闇狐は、ほんとうはさびしかったのです。月のない夜なら、みんなが自分を見てくれると思って……'],['こはく','にいちゃんは、ぼくがつれて帰るよ。ちゃんと、ごめんなさいさせる。'],['月の姫つくよ','さあ、月をのぼらせましょう。三日ぶんの光を、里へ。']],done:()=>{S.flags.tsu1=true;}}:[['月の姫つくよ','たすけて……！ 錠は格子の前です。']];}},
});
function m5Bridge(){const out=[],[px,py,pz]=MN5.P,z0=-8,z1=pz+13,y0=71;for(let z=z0;z>=z1;z--){const t=(z0-z)/(z0-z1),y=Math.round(y0+(py-y0)*Math.sin(t*Math.PI/2));
    for(let x=-1;x<=1;x++)out.push([x,y,z,(z&3)===0?B.SEA_LANTERN:B.QUARTZ_BRICKS]);for(const x of[-2,2])if((z&1)===0)out.push([x,y+1,z,B.END_ROD]);}return out;}

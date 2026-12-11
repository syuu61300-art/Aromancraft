// ================================================================ ストーリーMOD 『はるかな星の漂流者』 (宇宙SF, five chapters)
// The shuttle of the exploration ship ASTRA crashes on an unknown planet. With the little robot Pico you look for
// what it takes to fly back up: a signal, fuel crystals, the help of a robot city's mind, a gravity core ... and on
// the mother ship, what really brought the shuttle down.
stStory({id:'star',title:'はるかな星の漂流者',genre:'宇宙SF',icon:'rocket',col:'#7fd0ff',
  desc:'探査船アストラ号のシャトルが、見知らぬ惑星ヴェルナに墜落した。小さなロボットのピコといっしょに、軌道上の母船へ帰る方法を探す。結晶の森、ロボットの都市、重力の谷――そして母船の外には、大きな影が泳いでいた。',
  ending:'母船アストラ号のエンジンに、ふたたび青い火がともった。\n星くじらは大きく身をひるがえし、虚無の群れのいない航路へと船を導いていく。\n\n窓の外で、惑星ヴェルナが小さくなっていく。\n結晶の森の光も、ロボットたちの街の灯りも、重力の谷の浮島も。\n\n「また来ようね、隊員さん」とピコが言った。\n星くじらの歌が、船体をやさしくふるわせた。\n\n『はるかな星の漂流者』　おしまい'});
const SF_SKY=(zen,hor,k)=>b=>{b.zen=mixc(b.zen,zen,k);b.hor=mixc(b.hor,hor,k);};

// ---------------------------------------------------------------- 第1章 墜落した宇宙船
function s1H(w,x,z){const N=WPG.N(w,611);let h=46+WPG.fbm(N,x,z,3,0.025)*5+Math.max(0,WPG.fbm(N,x+200,z,2,0.012))*12;
  const d=Math.hypot(x-2,z-2);if(d<13)h-=(13-d)*0.3;return Math.floor(h);}
const SF1={parts:null,want:[1,2,0]};
stDef({story:'star',n:1,name:'墜落した宇宙船',seed:61001,time:0.42,biome:'DESERT',yaw:2.0,
  after:'アンテナが母船の信号をとらえた。母船アストラ号は軌道上で待っている。\n「でもシャトルを飛ばすには燃料がいる。北の森に、強いエネルギーの反応があるよ」とピコ。',
  intro:[['','……警報の音で目を覚ました。'],['','探査船アストラ号のシャトルは、隕石の嵐にまきこまれて、見知らぬ惑星に落ちたらしい。'],['','こわれた壁のすき間から、オレンジ色の空が見える。']],
  sky:SF_SKY([0.42,0.22,0.5],[0.96,0.6,0.42],0.55),fog(s,e,col){return[s,Math.min(e,120),[0.86,0.58,0.46],1];},
  kit(){addItem(I.COOKED_BEEF,3,0);},
  cp(){const y=s1H(world,0,0)+1;return[-2.5,y+0.05,0.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=s1H(w,wx,wz),band=((h>>1)+((wx*7+wz*3)>>5))%3;
      stCol(c,x,z,h,h>52?(band?B.TERRA_ORANGE:B.TERRA_YELLOW):B.RED_SAND,band===0?B.TERRA_ORANGE:B.RED_SANDSTONE||B.TERRA_ORANGE,0);
      const r=hash2(wx,wz,6101);if(r<0.012){BL[bidx(x,h+1,z)]=B.AMETHYST_CLUSTER;}
      else if(r<0.016){for(let y=h+1;y<=h+3;y++)BL[bidx(x,y,z)]=B.END_ROD;BL[bidx(x,h+4,z)]=B.SHROOMLIGHT;}}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),w=world;const SB=s1H(w,0,0);
    // the shuttle, nose down in its crater: a hull of white plates and glass, the cabin inside, a hole torn in its side
    for(let x=-7;x<=7;x++)for(let z=-3;z<=3;z++)for(let y=SB;y<=SB+5;y++){const edge=Math.abs(z)===3||x===-7||x===7||y===SB||y===SB+5;
      let id=edge?((x+y)%5===0?B.IRON_BLOCK:B.SMOOTH_QUARTZ):0;if(edge&&y===SB+3&&Math.abs(z)===3&&x%3===0)id=B.GLASS;P(x,y,z,id);}
    for(let x=1;x<=4;x++)for(let y=SB+1;y<=SB+3;y++)P(x,y,3,0);for(let x=-6;x<=-4;x++)P(x,SB+1,-2,B.SEA_LANTERN);P(-6,SB+1,2,B.BARREL||B.CHEST);P(6,SB+4,0,B.REDSTONE_LAMP);
    for(let k=0;k<6;k++)P(8+k,s1H(w,8+k,1)+1,1+(k&1),k%2?B.IRON_BLOCK:B.SMOOTH_QUARTZ);
    // the parts thrown out in the crash
    SF1.parts=[[18,0,12],[-15,0,14],[4,0,-20]].map(([x,_,z])=>[x,s1H(w,x,z)+1,z]);
    SF1.parts.forEach((p,i)=>{if(!stPicked(ST.S,'part',i))P(p[0],p[1],p[2],B.COPPER_BLOCK);});
    // the antenna: a deck, a mast, three levers on coloured blocks, three lamps that show the order, a button to show it
    const PY=s1H(w,16,-10)+1;SF1.PY=PY;for(let x=11;x<=20;x++)for(let z=-13;z<=-8;z++){P(x,PY,z,B.IRON_BLOCK);for(let y=PY+1;y<=PY+6;y++)P(x,y,z,0);}
    for(let y=PY+1;y<=PY+9;y++)P(19,y,-9,B.IRON_BARS);P(19,PY+10,-9,B.END_ROD);
    const cols=[B.WOOL_R,B.WOOL_B,B.WOOL_G];for(let j=0;j<3;j++){const x=13+j*2;P(x,PY+1,-12,cols[j]);P(x,PY+2,-12,ST.stage>=4?B.LEVER_ON:B.LEVER);P(x,PY+3,-12,B.IRON_BARS);P(x,PY+4,-12,B.REDSTONE_LAMP);}
    P(19,PY+1,-12,B.IRON_BLOCK);P(19,PY+2,-12,B.BUTTON);
    return bl;},
  setup(S){stNpc('st_pico',4.5,s1H(world,4,6)+1,6.5,Math.PI);},
  tick(S,dt){stFollow('st_pico',dt,ST.stage>=2);if(ST.stage===2)stSparkle(S,'part',SF1.parts,dt,T.COPPER_BLOCK);},
  use(S,x,y,z,id){if(ST.stage===2&&id===B.COPPER_BLOCK)return stPick(S,'part',SF1.parts,x,y,z,'部品',3,T.COPPER_BLOCK);return false;},
  sw(S,x,y,z,id){const PY=SF1.PY;
    if(ST.stage===3&&x===19&&y===PY+2&&z===-12&&id===B.BUTTON_ON){S.seq=[];let i=0;stFlash('ランプの光る順番を見て……');const step=()=>{if(!ST.on||ST.stage!==3)return;
        if(i>0)athSet(13+SF1.want[i-1]*2,PY+4,-12,B.REDSTONE_LAMP);if(i>=3){stFlash('同じ順にレバーを入れよう');return;}athSet(13+SF1.want[i]*2,PY+4,-12,B.REDSTONE_LAMP_ON);try{sfx.click&&sfx.click();}catch(e){}i++;setTimeout(step,800);};setTimeout(step,600);return;}
    if(ST.stage===3&&y===PY+2&&z===-12&&(x===13||x===15||x===17)&&id===B.LEVER_ON){const j=(x-13)/2;
      if(!stSeq(S,'seq',SF1.want,j,'アンテナに電気が通った！'))for(let k=0;k<3;k++)athSet(13+k*2,PY+2,-12,B.LEVER);
      else if(S.flags.seq){for(let k=0;k<3;k++)athSet(13+k*2,PY+4,-12,B.REDSTONE_LAMP_ON);stBurst(19.5,PY+10.5,-8.5,T.END_ROD,40);}}},
  stages:[
    {t:'こわれたシャトルの外へ出よう',check:()=>player.pos[2]>3.6||Math.abs(player.pos[0])>8,diary:'シャトルは見知らぬ惑星に墜落していた。空はオレンジ色だった。'},
    stgTalk('st_pico','pico1','そばにいるロボットに話しかけよう（右クリック）','小さなロボットのピコと出会った。'),
    stgCount('part',3,'散らばったシャトルの部品を3つ拾おう（光っている銅のかたまり）','こわれたシャトルの部品を3つ集めた。'),
    {t:'アンテナを直そう：ボタンを押してランプの順番を見て、同じ順にレバーを入れよう',at:()=>[17,SF1.PY+1,-11],check:S=>!!S.flags.seq,diary:'アンテナを直した。ランプの光る順にレバーを入れるのがこつだった。'},
    stgTalk('st_pico','pico2','ピコに話しかけよう','アンテナが母船アストラ号の信号をとらえた。'),
  ],
  talk:{st_pico(S){const st=ST.stage;
    if(st<=1)return{lines:[['ピコ','ピピッ！ 目が覚めましたか、隊員さん！'],['ピコ','ぼくはピコ。アストラ号の小型ロボットです。シャトルは隕石の嵐で、この星に落ちちゃいました。'],['ピコ','母船に連絡したいけど、アンテナがこわれています。まずは飛び散った部品を3つ集めましょう！']],done:()=>{S.flags.pico1=true;}};
    if(st===2)return[['ピコ','銅色の部品が、あちこちで光っているはずです。']];
    if(st===3)return[['ピコ','アンテナの台のボタンを押すと、ランプが順番に光ります。その順にレバーを入れてください！']];
    if(st===4)return{lines:[['ピコ','つながった！ 母船アストラ号の信号です！'],['ピコ','母船は軌道の上で待っています。でもシャトルを飛ばすには燃料がたりません。'],['ピコ','北の森から、強いエネルギーの反応がありますよ。行ってみましょう！']],done:()=>{S.flags.pico2=true;}};
    return[['ピコ','北の森へ行きましょう！']];}},
});

// ---------------------------------------------------------------- 第2章 結晶の森
function s2H(w,x,z){const N=WPG.N(w,621);return Math.floor(45+WPG.fbm(N,x,z,3,0.03)*5);}
const SF2={cry:null,pil:null,order:null};
stDef({story:'star',n:2,name:'結晶の森',seed:62002,time:0.6,biome:'DARK',yaw:0,
  after:'大結晶はあたたかい光を放っている。これならシャトルの燃料になる。\nだが、空へ上がるための機械を動かすには、この星の古い都市の力が必要だと、長老ミズルは言った。',
  intro:[['','北の森は、夜の中で光っていた。'],['','木のかわりに、色とりどりの結晶がのびている。']],
  sky:SF_SKY([0.1,0.04,0.2],[0.3,0.1,0.36],0.6),fog(s,e,col){return[10,80,[0.18,0.08,0.26],1];},
  kit(){addItem(I.COOKED_BEEF,2,0);addItem(I.STONE_SWORD,1,0);},
  cp(){return[0.5,s2H(world,0,60)+1.05,60.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,h=s2H(w,wx,wz);stCol(c,x,z,h,hash2(wx,wz,6201)<0.4?B.MOSS:B.DEEPSLATE,B.DEEPSLATE,0);
      if(hash2(wx,wz,6202)<0.02)BL[bidx(x,h+1,z)]=B.AMETHYST_CLUSTER;}
    // crystal trees: a white trunk, a crown of coloured glass round a light
    WPG.cells(c,9,4,(gx,gz)=>{if(hash2(gx,gz,6210)>0.6)return;const tx=gx*9+Math.floor(hash2(gx,gz,6211)*9),tz=gz*9+Math.floor(hash2(gx,gz,6212)*9);
      if(Math.hypot(tx,tz-28)<14||Math.abs(tx)<3||(Math.abs(tx)<14&&tz<-55&&tz>-90))return;const h=s2H(w,tx,tz),th=4+Math.floor(hash2(gx,gz,6213)*4),col=[B.SGLASS_MAGENTA,B.SGLASS_CYAN,B.SGLASS_LIGHT_BLUE,B.SGLASS_PURPLE][(hash2(gx,gz,6214)*4)|0]||B.GLASS;
      for(let y=h+1;y<=h+th;y++)WPG.set(c,tx,y,tz,B.CALCITE);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=0;dy<=2;dy++){const r=Math.abs(dx)+Math.abs(dz)+dy;if(r>3)continue;WPG.set(c,tx+dx,h+th+dy,tz+dz,r===0&&dy===1?B.SEA_LANTERN:col,true);}});},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),w=world;
    // the village of the Lumina: domes of glass
    for(const[cx,cz]of[[-9,30],[9,30],[0,40]]){const y0=s2H(w,cx,cz);for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,z);if(d>4.4)continue;P(cx+x,y0,cz+z,B.CALCITE);
        for(let y=1;y<=4;y++){const r=Math.hypot(d,y-0.5);P(cx+x,y0+y,cz+z,r>3.6&&r<4.6?B.SGLASS_CYAN:0);}}
      P(cx,y0+1,cz,B.SEA_LANTERN);for(let y=1;y<=2;y++)P(cx,y0+y,cz+(cz>32?-4:4),0);}
    // energy crystals to gather, each on a white stand
    SF2.cry=[[24,0],[-22,-6],[12,-30],[-10,-44]].map(([x,z])=>[x,s2H(w,x,z)+2,z]);SF2.cry.forEach((p,i)=>{P(p[0],p[1]-1,p[2],B.CALCITE);if(!stPicked(ST.S,'cry',i))P(p[0],p[1],p[2],B.AMETHYST);});
    // four pillars that ring when touched from the lowest to the highest; a wall of glass that falls when they all ring
    const hs=[4,2,5,3];SF2.pil=[];const y0=s2H(w,0,-62);for(let j=0;j<4;j++){const x=-6+j*4;for(let y=1;y<=hs[j];y++)P(x,y0+y,-62,B.CALCITE);P(x,y0+hs[j]+1,-62,ST.stage>=4?B.SEA_LANTERN:B.AMETHYST);SF2.pil.push([x,y0+hs[j]+1,-62]);}
    SF2.order=[1,3,0,2];
    const gy=s2H(w,0,-80);for(let x=-13;x<=13;x++)for(let z=-93;z<=-67;z++){const d=Math.hypot(x,z+80);if(d<11.4||d>12.6)continue;const gate=z>=-69&&Math.abs(x)<=1;
      for(let y=gy-6;y<=gy+7;y++)P(x,y,z,gate&&y>gy-6?(ST.stage>=4||y<=s2H(w,x,z)?0:B.SGLASS_MAGENTA):(y>gy+5?B.SEA_LANTERN:(x+z+y)%3?B.AMETHYST:B.CALCITE));}
    const cy=s2H(w,0,-86);P(0,cy+1,-86,B.CALCITE);P(0,cy+2,-86,ST.stage>=6?B.CALCITE:B.DIAMOND_BLOCK);SF2.core=[0,cy+2,-86];
    return bl;},
  setup(S){stNpc('st_mizuru',0.5,s2H(world,0,26)+1,26.5,Math.PI);stNpc('st_pico',2.5,s2H(world,2,58)+1,58.5,Math.PI);},
  tick(S,dt){stFollow('st_pico',dt,true);if(ST.stage===2)stSparkle(S,'cry',SF2.cry,dt,T.AMETHYST);
    if(typeof wq==='function'&&Math.random()<dt*25){const p=player.pos;wq({x:p[0]+(Math.random()-0.5)*20,y:p[1]+Math.random()*5,z:p[2]+(Math.random()-0.5)*20,vx:0,vy:0.3,vz:0,g:0,tile:[T.SGLASS_MAGENTA,T.SGLASS_CYAN,T.SEA_LANTERN][(Math.random()*3)|0],s:0.025,life:2,glow:true});}},
  use(S,x,y,z,id){
    if(ST.stage===2&&id===B.AMETHYST&&SF2.cry.some(p=>p[0]===x&&p[1]===y&&p[2]===z))return stPick(S,'cry',SF2.cry,x,y,z,'エネルギー結晶',4,T.AMETHYST);
    if(ST.stage===3){const j=SF2.pil.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z);if(j>=0){if(stSeq(S,'ring',SF2.order,j,'結晶が共鳴した！ ガラスの壁が消えていく'))athSet(x,y,z,B.SEA_LANTERN);else SF2.pil.forEach(p=>athSet(p[0],p[1],p[2],B.AMETHYST));
      if(S.flags.ring){const gy=s2H(world,0,-80);for(let xx=-1;xx<=1;xx++)for(let zz=-69;zz<=-67;zz++)for(let yy=gy-5;yy<=gy+7;yy++)if(world.getBlock(xx,yy,zz)===B.SGLASS_MAGENTA)athSet(xx,yy,zz,0);}return true;}}
    if(ST.stage===5&&id===B.DIAMOND_BLOCK&&x===0&&z===-86){athSet(x,y,z,B.CALCITE);S.flags.core=true;stBurst(0.5,y+0.5,-85.5,T.DIAMOND_BLOCK,50);return true;}
    return false;},
  stages:[
    stgReach('光る森の村へ行こう',[0.5,46,28.5],9,'夜の森で、結晶のドームが並ぶ村を見つけた。'),
    stgTalk('st_mizuru','miz1','村の長老に話しかけよう','長老ミズルは、森の奥の大結晶の話をしてくれた。'),
    stgCount('cry',4,'森に散らばるエネルギー結晶を4つ集めよう（白い台の上）','エネルギー結晶を4つ集めた。'),
    {t:'4本の結晶の柱を、低いものから高いものへ順に右クリックしよう',at:()=>[0,47,-61],check:S=>!!S.flags.ring,diary:'結晶の柱を低い順に鳴らすと、ガラスの壁が消えた。'},
    stgBoss('st_crys',[0.5,0,-76.5],'結晶の守り手をしずめよう','暴れていた結晶の守り手をしずめた。',{begin(S){S.boss.pos[1]=s2H(world,0,-76)+1.05;},telop:['結晶の守り手','森の奥を守る巨人']}),
    {t:'大結晶を手に入れよう（右クリック）',at:()=>SF2.core,check:S=>!!S.flags.core,diary:'大結晶を手に入れた。これでシャトルの燃料になる。'},
  ],
  talk:{st_mizuru(S){const st=ST.stage;
      if(st<=1)return{lines:[['長老ミズル','……空から落ちてきた旅人ですね。ようこそ、ルミナの村へ。'],['長老ミズル','あなたの船を動かす力なら、森の奥の大結晶にあります。'],['長老ミズル','でも今は、結晶の守り手が目を覚まして暴れています。まずは森に散らばるエネルギー結晶を4つ集めて、道をひらく力にしてください。'],['長老ミズル','奥の柱は、低い音から高い音へ鳴らすのですよ。']],done:()=>{S.flags.miz1=true;}};
      return[['長老ミズル','結晶の柱は、低いものから高いものへ。森があなたを守りますように。']];},
    st_pico(S){return[['ピコ',ST.stage<=2?'白い台の上の結晶です！ キラキラ光ってますよ。':ST.stage===3?'柱の高さを見て！ いちばん低いのはどれかな？':'がんばって、隊員さん！']];}},
});

// ---------------------------------------------------------------- 第3章 ロボットの都市
const SF3={Y:50,tow:[[-30,-20],[30,-20],[0,-50]]};
stDef({story:'star',n:3,name:'ロボットの都市',seed:63003,time:0.28,biome:'PLAINS',yaw:0,
  after:'マザーは言った。「シャトルを空へ運ぶには、重力コアが要ります。東の重力の谷に眠っています」\nボルトが、谷までの地図をくれた。',
  intro:[['','森をぬけると、銀色の都市が広がっていた。'],['','人はいない。動いているのはロボットだけだ。']],
  sky:SF_SKY([0.3,0.5,0.62],[0.75,0.86,0.9],0.4),
  kit(){addItem(I.COOKED_BEEF,2,0);},
  cp(){return[0.5,SF3.Y+1.05,34.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks,Y=SF3.Y;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,road=(Math.abs(wx)<=3)||((wz%24+24)%24<=4),line=road&&((Math.abs(wx)===0&&(wz&3)===0)||((wz%24+24)%24===2&&(wx&3)===0));
      for(let y=1;y<=Y;y++)BL[bidx(x,y,z)]=y===Y?(line?B.QUARTZ_BRICKS:road?B.BLACKSTONE:((wx+wz)&1?B.SMOOTH_QUARTZ:B.QUARTZ_BRICKS)):B.STONE;BL[bidx(x,0,z)]=B.BEDROCK;
      if(road||Math.hypot(wx,wz)<14||Math.abs(wx)>70||wz>40||wz<-110)continue;
      // buildings on every block between the roads
      const gx=Math.floor(wx/12),gz=Math.floor((wz+5)/24),r=hash2(gx,gz,6301),hgt=6+Math.floor(r*16),lx=((wx%12)+12)%12;if(lx>=10||r<0.06)continue;
      if(SF3.tow.some(([tx,tz])=>Math.abs(wx-tx)<=7&&Math.abs(wz-tz)<=7)||(Math.abs(wx)<=12&&wz<-68))continue;
      for(let y=Y+1;y<=Y+hgt;y++){const win=(y-Y)%4===2&&lx%3===1;BL[bidx(x,y,z)]=win?(hash2(wx,y,6302)<0.6?B.SEA_LANTERN:B.GLASS):(y===Y+hgt?B.IRON_BLOCK:B.SMOOTH_QUARTZ);}}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),Y=SF3.Y;
    // three power towers: a ladder up the south face to a lever on top
    const lad=(BLOCKS[B.LADDER].vars||[B.LADDER])[3];SF3.tow.forEach(([tx,tz],j)=>{for(let x=tx-2;x<=tx+2;x++)for(let z=tz-2;z<=tz+2;z++)for(let y=Y+1;y<=Y+12;y++)P(x,y,z,(x+z+y)%4===0?B.SEA_LANTERN:B.IRON_BLOCK);
      for(let y=Y+1;y<=Y+12;y++)P(tx,y,tz+3,lad);P(tx,Y+13,tz,ST.stage>=3?B.LEVER_ON:B.LEVER);for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]])P(tx+a,Y+13,tz+b,B.IRON_BARS);});
    // the dome of Mother: a gate with three lamps over it
    for(let x=-12;x<=12;x++)for(let z=-100;z<=-76;z++){const d=Math.hypot(x,(z+88)*1.0);if(d>12.4)continue;for(let y=1;y<=10;y++){const r=Math.hypot(d,y*1.2);P(x,Y+y,z,r>11.4&&r<12.6?(y%3===0?B.SEA_LANTERN:B.GLASS):0);}}
    for(let y=Y+1;y<=Y+3;y++)for(const x of[0,1])P(x,y,-76,ST.stage>=3?0:B.IRON_BARS);for(let j=0;j<3;j++)P(-1+j,Y+5,-76,ST.stage>=3?B.REDSTONE_LAMP_ON:B.REDSTONE_LAMP);
    P(0,Y+1,-94,B.IRON_BLOCK);P(0,Y+2,-94,B.SEA_LANTERN);
    return bl;},
  setup(S){stNpc('st_bolt',2.5,SF3.Y+1,30.5,Math.PI);stNpc('st_pico',-1.5,SF3.Y+1,32.5,Math.PI);stNpc('st_mother',0.5,SF3.Y+1,-90.5,0);},
  tick(S,dt){stFollow('st_pico',dt,true);},
  sw(S,x,y,z,id){if(ST.stage!==2||id!==B.LEVER_ON||y!==SF3.Y+13)return;const j=SF3.tow.findIndex(([tx,tz])=>tx===x&&tz===z);if(j<0)return;const got=S.flags.pw||(S.flags.pw=[]);if(!got.includes(j))got.push(j);S.flags.pwn=got.length;
    athSet(-1+j,SF3.Y+5,-76,B.REDSTONE_LAMP_ON);stFlash('電源 '+got.length+' / 3');if(got.length>=3){for(let yy=SF3.Y+1;yy<=SF3.Y+3;yy++)for(const xx of[0,1])athSet(xx,yy,-76,0);stFlash('ドームの門が開いた！');}},
  stages:[
    stgTalk('st_bolt','bolt1','都市の入口にいるロボットに話しかけよう','整備ロボのボルトに出会った。マザーが警備ロボを止められなくなっているという。'),
    stgFoes('st_sentry',[[-6,51,4],[6,51,4],[-6,51,-6],[6,51,-6]],'広場の警備ロボを止めよう（4体）','暴走した警備ロボを4体止めた。'),
    stgCount('pwn',3,'3つの電源塔に登って、てっぺんのレバーを入れよう','3つの電源塔のレバーを入れて、マザーのドームの門を開けた。'),
    stgTalk('st_mother','mother1','ドームの中のマザーに話しかけよう','都市の頭脳マザーから、重力コアのことを聞いた。'),
  ],
  talk:{st_bolt(S){const st=ST.stage;
      if(st===0)return{lines:[['整備ロボのボルト','ガガッ……ニンゲン？ ひさしぶりに見た。'],['整備ロボのボルト','この街の頭脳マザーが眠っている。そのせいで警備ロボが、だれかれかまわずおそってくる。'],['整備ロボのボルト','広場の警備ロボを止めて、3つの電源塔のレバーを入れてくれ。そうすればマザーが目を覚ます。']],done:()=>{S.flags.bolt1=true;}};
      return[['整備ロボのボルト',st===1?'警備ロボは広場にいる。気をつけろ！':st===2?'電源塔は、はしごで登れる。':'マザーのドームは北の奥だ。']];},
    st_mother(S){return ST.stage===3?{lines:[['マザー','……システム再起動。あなたが電源を戻してくれたのですね。ありがとう。'],['マザー','あなたのシャトルを空へ運ぶには、重力コアが必要です。'],['マザー','東の重力の谷に眠っています。あの谷では、体が軽くなります。おそれずに跳んでください。']],done:()=>{S.flags.mother1=true;}}:[['マザー','重力の谷は東です。']];},
    st_pico(S){return[['ピコ','ロボットの街、すごいですね！ ぼくの親せきかも？']];}},
});

// ---------------------------------------------------------------- 第4章 重力の谷
// floating islands over a deep valley; the air is thin with gravity, so you jump far. The far half has its field switched off.
const SF4={isl:[[0,70,30,6],[3,71,16,3],[-4,72,5,3],[2,71,-6,3],[0,73,-20,5],[-4,74,-34,3],[2,73,-45,3],[-1,75,-57,3],[3,74,-69,3],[0,74,-86,7]]};
stDef({story:'star',n:4,name:'重力の谷',seed:64004,time:0.5,biome:'PLAINS',yaw:0,
  after:'重力コアは、手の中でふわりと浮いている。\nピコが母船に連絡すると、カナタ艦長の声が返ってきた。「シャトルを打ち上げろ。母船で待っている！」',
  intro:[['','谷の上に、岩の島がいくつも浮かんでいた。'],['ピコ','この谷は重力が弱いみたい。思いきりジャンプしてみて！']],
  sky:SF_SKY([0.14,0.4,0.46],[0.5,0.82,0.78],0.5),fog(s,e,col){return[s,Math.min(e,130),[0.5,0.72,0.74],1];},
  kit(){addItem(I.COOKED_BEEF,2,0);},
  cp(){return[0.5,71.05,32.5];},
  gen(w,c){const bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,ax=Math.abs(wx);let h=22;
      if(ax>34)h=72+Math.min(30,(ax-34)*2.2)+WPG.fbm(WPG.N(w,641),wx,wz,2,0.05)*4;if(wz>34)h=Math.max(h,69);if(wz<-100)h=Math.max(h,75);
      stCol(c,x,z,Math.floor(h),h<30?B.SEA_LANTERN:B.STONE,h<30?B.DEEPSLATE:B.STONE,0);if(h<30&&hash2(wx,wz,6401)<0.3)BL[bidx(x,23,z)]=B.AMETHYST_CLUSTER;}},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id);
    SF4.isl.forEach(([cx,cy,cz,r],i)=>{for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=Math.hypot(x,z);if(d>r+0.3)continue;const depth=Math.max(1,Math.round((r+0.3-d)*1.3));
      for(let y=cy-depth;y<=cy;y++)P(cx+x,y,cz+z,y===cy?(i===9?B.QUARTZ_BRICKS:B.MOSS):B.STONE);if(hash2(cx+x,cz+z,6402)<0.08&&y0ok(x,z,r))P(cx+x,cy+1,cz+z,B.AMETHYST_CLUSTER);}});
    function y0ok(x,z,r){return Math.hypot(x,z)<r-1;}
    // the switch of the far field on the middle island, the core in its shrine on the last
    P(2,74,-20,ST.stage>=3?B.LEVER_ON:B.LEVER);
    for(const[x,z]of[[-3,-89],[3,-89],[-3,-83],[3,-83]])for(let y=75;y<=79;y++)P(x,y,z,B.QUARTZ_PILLAR||B.QUARTZ_BRICKS);for(let x=-3;x<=3;x++)for(let z=-89;z<=-83;z++)P(x,80,z,B.QUARTZ_BRICKS);
    P(0,74,-86,B.SEA_LANTERN);P(0,75,-86,ST.stage>=5?B.QUARTZ_BRICKS:B.BEACON);
    return bl;},
  setup(S){stNpc('st_pico',2.5,71,30.5,Math.PI);},
  tick(S,dt){const p=player;stFollow('st_pico',dt,ST.stage>=1);
    const inV=Math.abs(p.pos[0])<34&&p.pos[2]<36&&p.pos[2]>-100,far=p.pos[2]<-26;
    if(inV&&(!far||S.flags.field2))stLowG(dt,0.34);
    if(typeof wq==='function'&&Math.random()<dt*30){const z=-100+Math.random()*134;if(z>-26||S.flags.field2)wq({x:(Math.random()-0.5)*60,y:30+Math.random()*60,z,vx:0,vy:1.2,vz:0,g:0,tile:T.SEA_LANTERN,s:0.03,life:3,glow:true});}
    if(p.pos[1]<36){const sg=stStage();const q=(sg&&sg.cp?sg.cp(S):null)||spawnPoint;player.pos=q.slice();player.vel=[0,0,0];stFlash('谷底に落ちた！ 島へもどる');}},
  sw(S,x,y,z,id){if(ST.stage===2&&x===2&&y===74&&z===-20&&id===B.LEVER_ON){S.flags.field2=true;stFlash('奥の重力場が動き出した！');}},
  use(S,x,y,z,id){if(ST.stage===4&&x===0&&y===75&&z===-86&&id===B.BEACON){athSet(x,y,z,B.QUARTZ_BRICKS);S.flags.gcore=true;stBurst(0.5,75.5,-85.5,T.SEA_LANTERN,50);return true;}return false;},
  stages:[
    stgTalk('st_pico','pico4','ピコに話しかけよう','重力の谷についた。体がふわりと軽い。'),
    stgReach('浮島を跳んで、谷のまん中の大きな島へ行こう',[0.5,74,-19.5],6,'浮島を跳びついで、谷のまん中の島にたどり着いた。',{cp:()=>[0.5,71.05,32.5]}),
    {t:'島のレバーで、奥の重力場を動かそう',at:()=>[2.5,74,-19.5],cp:()=>[0.5,74.05,-17.5],check:S=>!!S.flags.field2,diary:'レバーを入れると、谷の奥の重力場が動き出した。'},
    stgReach('奥の神殿の島へ渡ろう',[0.5,75,-82.5],6,'奥の神殿の島に渡った。',{cp:()=>[0.5,74.05,-17.5]}),
    {t:'神殿の重力コアを手に入れよう（右クリック）',at:()=>[0.5,75,-85.5],cp:()=>[0.5,75.05,-81.5],check:S=>!!S.flags.gcore,diary:'重力コアを手に入れた。これでシャトルは空へ上がれる。'},
  ],
  talk:{st_pico(S){return ST.stage===0?{lines:[['ピコ','この谷は重力がとても弱いんです。ふだんの3倍は跳べますよ！'],['ピコ','でも奥の半分は、重力場が止まっているみたい。まん中の島のレバーで動かしましょう。'],['ピコ','落ちても、谷底の光から島へ戻れるようにしておきます。いってらっしゃい！']],done:()=>{S.flags.pico4=true;}}:[['ピコ','ジャンプ、ジャンプ！']];}},
});

// ---------------------------------------------------------------- 第5章 母船と星くじら
// the mother ship in orbit: dock, corridor, bridge; an airlock to the hull; the engine at the stern; the star whale outside
const SF5={Y:58,panels:[[-44,62,-3],[-44,62,3],[-46,64,0]]};
stDef({story:'star',n:5,name:'母船と星くじら',seed:65005,time:0.74,biome:'PLAINS',yaw:Math.PI/2,
  intro:[['','シャトルは母船アストラ号のドックにすべりこんだ。'],['','窓の外では、星の海を、大きな何かが泳いでいる。']],
  sky:b=>{b.zen=[0.004,0.006,0.02];b.hor=[0.01,0.012,0.04];b.dayLight=Math.min(b.dayLight,0.35);},fog(s,e,col){return[s,e,[0.01,0.012,0.04],0.6];},
  kit(){addItem(I.COOKED_BEEF,3,0);addItem(I.IRON_SWORD,1,0);},
  cp(){return[-34.5,SF5.Y+1.05,0.5];},
  gen(w,c){},
  build(){const bl=[],P=(x,y,z,id)=>bl.push(x,y,z,id),Y=SF5.Y;
    // the hull: a long box of plates, windows along both sides, lights down the middle
    for(let x=-40;x<=40;x++)for(let z=-6;z<=6;z++)for(let y=Y;y<=Y+8;y++){const shell=y===Y||y===Y+8||Math.abs(z)===6||Math.abs(x)===40;
      let id=shell?((x+y)%6===0?B.IRON_BLOCK:B.SMOOTH_QUARTZ):0;if(shell&&Math.abs(z)===6&&y>=Y+2&&y<=Y+5&&(x&3)!==0)id=B.GLASS;if(y===Y+8&&z===0&&(x&3)===0)id=B.SEA_LANTERN;if(y===Y&&z===0)id=B.QUARTZ_BRICKS;P(x,y,z,id);}
    for(let x=34;x<=39;x++)for(let z=-5;z<=5;z++)if(Math.abs(z)<=2&&x>=36)P(x,Y+1,z,B.IRON_BLOCK);for(let y=Y+2;y<=Y+5;y++)for(let z=-4;z<=4;z++)P(40,y,z,B.GLASS);
    // the airlock: a hatch in the roof over the middle of the ship, a ladder up to it, a button
    const lad=(BLOCKS[B.LADDER].vars||[B.LADDER])[3];for(let y=Y+1;y<=Y+8;y++)P(0,y,-4,lad);for(let y=Y+1;y<=Y+8;y++)P(0,y,-5,B.IRON_BLOCK);
    P(0,Y+8,-4,ST.stage>=2?0:B.IRON_BARS);P(2,Y+2,-5,B.BUTTON);P(2,Y+1,-5,B.IRON_BLOCK);
    // the engine at the stern, with its broken panels
    for(let x=-46;x<=-41;x++)for(let z=-4;z<=4;z++)for(let y=Y+1;y<=Y+7;y++){const d=Math.hypot(z,(y-Y-4)*1.2);if(d<4.6)P(x,y,z,d<2?B.SEA_LANTERN:B.IRON_BLOCK);}
    SF5.panels.forEach((p,i)=>P(p[0],p[1],p[2],stPicked(ST.S,'fix',i)?B.IRON_BLOCK:B.REDSTONE_BLOCK));
    // the deck on the roof to stand and fight on, with a rail
    for(let x=-40;x<=40;x++)for(const z of[-6,6])P(x,Y+9,z,B.IRON_BARS);
    return bl;},
  setup(S){stNpc('st_kanata',37.5,SF5.Y+1,0.5,-Math.PI/2);stNpc('st_pico',-33.5,SF5.Y+1,2.5,Math.PI/2);const wh=stNpc('wp_whale',6,SF5.Y+12,-11,Math.PI/2);if(wh){wh.stNpc.whale=true;}},
  tick(S,dt){const p=player;stFollow('st_pico',dt,ST.stage<2);
    if(p.pos[1]>SF5.Y+8.5)stLowG(dt,0.45);
    if(p.pos[1]<SF5.Y-14){const sg=stStage();const q=(sg&&sg.cp?sg.cp(S):null)||spawnPoint;player.pos=q.slice();player.vel=[0,0,0];stFlash('命綱にひっぱられてもどった');}
    const wh=stNpcBy('wp_whale');if(wh){wh.pos[1]=SF5.Y+12+Math.sin(S.t*0.5)*0.8;}
    if(S.press>0){S.press-=dt;if(S.press<=0){athSet(0,SF5.Y+8,-4,0);stFlash('ハッチが開いた！ はしごで船の外へ');}}
    if(ST.stage===2)stSparkle(S,'fix',SF5.panels,dt,T.REDSTONE_BLOCK);},
  sw(S,x,y,z,id){if(ST.stage===1&&x===2&&y===SF5.Y+2&&z===-5&&id===B.BUTTON_ON&&!(S.press>0)&&world.getBlock(0,SF5.Y+8,-4)){S.press=3;stFlash('エアロック減圧中……3秒');}},
  use(S,x,y,z,id){if(ST.stage===2&&id===B.REDSTONE_BLOCK){const i=SF5.panels.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z);if(i>=0){stPick(S,'fix',SF5.panels,x,y,z,'修理した',3,T.IRON_BLOCK);athSet(x,y,z,B.IRON_BLOCK);return true;}}return false;},
  stages:[
    stgTalk('st_kanata','kan1','艦橋（船の前の端）のカナタ艦長に報告しよう','母船アストラ号にもどり、カナタ艦長に再会した。'),
    {t:'ボタンでエアロックを開けて、はしごで船の外へ出よう',at:()=>[0.5,SF5.Y+9,-3.5],check:()=>player.pos[1]>SF5.Y+8.6,diary:'エアロックをぬけて、船の外へ出た。体がふわりと軽い。'},
    stgCount('fix',3,'船尾のエンジンの、赤く光る壊れたパネルを3つ直そう（右クリック）','船尾のエンジンのパネルを3つ直した。',{cp:()=>[0.5,SF5.Y+9.05,0.5]}),
    stgBoss('st_voidq',[-20,0,0],'虚無の母を倒そう','シャトルを落とした犯人――虚無の母をたおした。',{cp:()=>[0.5,SF5.Y+9.05,0.5],telop:['虚無の母','星を食い荒らす群れの女王'],
      begin(S){S.boss.pos=[-20.5,SF5.Y+9.05,0.5];for(const z of[-3,3]){const m=addMob('st_voidling',-14.5,SF5.Y+9.05,z+0.5,{persist:true});if(m)m.persist=true;}}}),
    stgTalk('wp_whale','whale','船のそばを泳ぐ星くじらに近づいて、話しかけよう（右クリック）','星くじらは、虚無の群れから船を守ろうとしていたのだった。',{cp:()=>[0.5,SF5.Y+9.05,0.5],start(S){setTimeout(()=>{if(ST.on&&ST.stage===4&&!ST.talk){const m=stNpcBy('wp_whale');if(m)stTalkTo(m);}},3000);}}),
  ],
  talk:{st_kanata(S){const st=ST.stage;
      if(st===0)return{lines:[['カナタ艦長','よく戻った！ 通信が途絶えたときは、もうだめかと思ったぞ。'],['カナタ艦長','だが状況は悪い。船尾のエンジンが何かにかじられて、動かない。'],['カナタ艦長','外にいるあの大きな生き物は「星くじら」と呼ばれている。敵か味方か、まだわからん。'],['カナタ艦長','エアロックから外へ出て、エンジンのパネルを直してくれ。たのんだぞ！']],done:()=>{S.flags.kan1=true;}};
      return[['カナタ艦長',st===1?'エアロックは船のまん中だ。ボタンを押してから、はしごを登れ。':'エンジンは船尾、左の端だ。気をつけろ。']];},
    wp_whale(S){return ST.stage===4?{lines:[['星くじら','（低く、やさしい歌が、頭の中にひびいてくる）'],['星くじら','……ちいさな旅人。虚無の群れを追いはらってくれて、ありがとう。'],['星くじら','あの夜、群れに追われていたわたしは、あなたたちの船にぶつかってしまった。ごめんなさい。'],['星くじら','おわびに、群れのいない航路を教えましょう。わたしについてきて。']],done:()=>{S.flags.whale=true;}}:[['星くじら','（大きな目が、じっとこちらを見ている）']];},
    st_pico(S){return[['ピコ','ただいま、アストラ号！']];}},
});

// ================================================================ 新しい動物たち — an original take on the classic "lots of realistic animals" mod
// Ten animals of the real world (original box models and pixel art), each living in its own lands, with their own habits,
// foods and materials: venison, kangaroo meat, bananas from gorillas, crab meat, shark teeth for a fang sword, snake skin.
XMOD_LIST.push(['animals','新しい動物たち','シカ・ヒグマ・ワニ・カンガルー・ゴリラ・ペンギン・カラス・ヘビ・サメ・カニが住みつき、新しい食べ物や素材が手に入る']);
const ANI={
  deer:{name:'シカ',hp:12,hw:0.4,hh:1.6,spd:1.7,kind:'passive',move:'walk',bio:[BI.FOREST,BI.BIRCH,BI.TAIGA,BI.MEADOW,BI.CHERRY],n:[1,3]},
  bear:{name:'ヒグマ',hp:34,hw:0.65,hh:1.4,spd:1.25,kind:'neutral',dmg:6,move:'walk',bio:[BI.TAIGA,BI.FOREST,BI.SNOWTAIGA],n:[1,1]},
  croc:{name:'ワニ',hp:30,hw:0.6,hh:0.55,spd:1.1,kind:'neutral',dmg:6,move:'amph',bio:[BI.SWAMP,BI.RIVER,BI.JUNGLE],n:[1,1]},
  kanga:{name:'カンガルー',hp:20,hw:0.4,hh:1.6,spd:2.0,kind:'neutral',dmg:4,move:'hop',bio:[BI.SAVANNA,BI.BADLANDS],n:[1,3]},
  gorilla:{name:'ゴリラ',hp:30,hw:0.6,hh:1.7,spd:1.1,kind:'neutral',dmg:6,move:'walk',bio:[BI.JUNGLE],n:[1,2]},
  penguin:{name:'ペンギン',hp:8,hw:0.3,hh:0.9,spd:1.0,kind:'passive',move:'amph',bio:[BI.SNOWY,BI.ICESPIKES,BI.FROZENOCEAN],n:[2,4]},
  crow:{name:'カラス',hp:6,hw:0.25,hh:0.6,spd:1.4,kind:'passive',move:'fly',bio:[BI.PLAINS,BI.FOREST,BI.SAVANNA,BI.MEADOW],n:[1,3]},
  snake:{name:'ヘビ',hp:8,hw:0.3,hh:0.3,spd:1.4,kind:'hostile',dmg:2,move:'walk',fx:['poison',1,6],bio:[BI.DESERT,BI.JUNGLE,BI.SWAMP,BI.SAVANNA],n:[1,1]},
  shark:{name:'サメ',hp:22,hw:0.6,hh:0.7,spd:1.8,kind:'hostile',dmg:5,move:'swim',bio:[BI.OCEAN,BI.DEEPOCEAN,BI.WARMOCEAN],n:[1,1]},
  crab:{name:'カニ',hp:6,hw:0.35,hh:0.35,spd:1.0,kind:'passive',move:'amph',bio:[BI.BEACH,BI.SWAMP],n:[1,3]},
};
const ANT=Object.keys(ANI);
// ---------------------------------------------------------------- pixel art
MODHOOK.tex.push(()=>{
  const C=(r,g,b)=>[r,g,b];
  tiles('deer',{body:fur(C(150,98,58),0.12,401),belly:fur(C(226,206,170),0.08,402),face:faceOf(C(154,102,62),C(24,16,12),{ey:3,ex:1}),leg:fur(C(120,80,48),0.1,403),antler:fur(C(214,196,160),0.1,404),tail:fur(C(246,242,232),0.05,405)});
  tiles('bear',{body:fur(C(104,70,44),0.16,411),face:faceOf(C(110,74,46),C(16,10,8),{ey:3,ex:1}),snout:fur(C(166,128,92),0.1,412)});
  tiles('croc',{body:(x,y,r)=>{const v=hash3(x>>1,y>>1,1,421);return tnz(v<0.3?C(58,84,40):v<0.8?C(78,108,52):C(98,128,62),r,10);},belly:fur(C(196,190,130),0.08,422),
    face:faceOf(C(78,108,52),C(220,190,40),{ey:2,ex:1}),teeth:(x,y,r)=>x%2?C(236,232,214):C(78,108,52)});
  tiles('kanga',{body:fur(C(184,120,72),0.1,431),belly:fur(C(230,200,160),0.06,432),face:faceOf(C(186,124,76),C(20,14,10),{ey:3,ex:1}),ear:fur(C(160,100,60),0.1,433)});
  tiles('gorilla',{body:fur(C(44,42,46),0.14,441),face:faceOf(C(70,64,62),C(12,10,10),{ey:3,ex:1,white:C(150,120,100)}),chest:fur(C(84,78,76),0.08,442),silver:fur(C(140,140,146),0.12,443)});
  tiles('penguin',{body:fur(C(30,32,40),0.08,451),belly:fur(C(246,246,248),0.03,452),face:faceOf(C(30,32,40),C(240,240,240),{ey:3,ex:1}),beak:(x,y,r)=>C(240,160,40)});
  tiles('crow',{body:(x,y,r)=>hash3(x,y,2,461)<0.15?C(60,62,80):C(28,28,34),face:faceOf(C(30,30,36),C(220,220,230),{ey:3,ex:1}),beak:(x,y,r)=>C(50,50,56)});
  tiles('snake',{body:(x,y,r)=>{const b=((x+y*2)>>2)%3;return b===0?C(120,150,60):b===1?C(150,170,70):C(70,90,40);},face:faceOf(C(120,150,60),C(230,200,30),{ey:3,ex:1}),belly:fur(C(210,200,140),0.06,471)});
  tiles('shark',{body:fur(C(110,124,140),0.06,481),belly:fur(C(232,236,240),0.03,482),face:faceOf(C(112,126,142),C(10,10,14),{ey:4,ex:1}),teeth:(x,y,r)=>x%2?C(250,250,250):C(150,40,40)});
  tiles('crab',{body:(x,y,r)=>tnz(hash3(x>>1,y>>1,4,491)<0.2?C(170,50,30):C(214,82,46),r,10),face:faceOf(C(214,82,46),C(10,10,10),{ey:2,ex:2,white:C(240,240,240)}),claw:fur(C(232,110,70),0.08,492)});
  const EG={deer:[[150,98,58],[246,242,232]],bear:[[104,70,44],[166,128,92]],croc:[[78,108,52],[196,190,130]],kanga:[[184,120,72],[230,200,160]],gorilla:[[44,42,46],[140,140,146]],
    penguin:[[30,32,40],[246,246,248]],crow:[[28,28,34],[90,90,110]],snake:[[120,150,60],[230,200,30]],shark:[[110,124,140],[232,236,240]],crab:[[214,82,46],[250,200,170]]};
  for(const k in EG)eggTex(k,EG[k][0],EG[k][1]);
  const meat=(name,raw,dk)=>pixelArt(name,['','','','.....oooooo.....','...oommMmmmoo...','..ommMmmmmMmmo..','.omMmmwwmmmmMmo.','.ommmmwwwmmmmmo.','.omMmmmmmmmMmmo.','..ommMmmmmmmmo..','...oommmmMmoo...','.....oooooo.....'],{o:dk,m:raw,M:sh(raw,0.8),w:[240,226,214]});
  meat('VENISON',[178,60,60],[90,30,30]);meat('VENISON_COOKED',[140,86,52],[70,40,22]);meat('KANGA_MEAT',[190,74,70],[96,34,34]);meat('KANGA_COOKED',[150,96,58],[74,44,24]);
  pixelArt('BANANA',['','','..........oo....','.........oyo....','........oyyo....','.......oyyYo....','......oyyYo.....','....ooyyYYo.....','..ooyyyyYo......','.oYyyyYYo.......','..ooYYYo........','....ooo.........'],{o:[90,70,20],y:[250,224,80],Y:[226,186,40]});
  pixelArt('CRAB_MEAT',['','','','','.....oooo.......','...oowwwwoo.....','..owwrwwwrwo....','..owwwwrwwwo....','...oowwwwoo.....','.....oooo.......'],{o:[140,60,40],w:[250,236,226],r:[240,140,120]});
  pixelArt('CRAB_COOKED',['','','','','.....oooo.......','...oowwwwoo.....','..owwrwwwrwo....','..owwwwrwwwo....','...oowwwwoo.....','.....oooo.......'],{o:[120,50,30],w:[250,206,170],r:[230,90,60]});
  pixelArt('SHARK_TOOTH',['','','.......oo.......','......owwo......','......owwo......','.....owwWwo.....','.....owwWwo.....','....owwwWWwo....','....owwwWWwo....','...owwwwWWWwo...','...oooooooooo...'],{o:[120,110,100],w:[250,248,240],W:[214,208,196]});
  pixelArt('SNAKE_SKIN',['','','..........oo....','.........ogGo...','........ogGo....','......oogGo.....','....oogGgo......','...ogGgoo.......','..ogGo..........','..oGo...........','...o............'],{o:[90,90,50],g:[200,196,140],G:[160,156,100]});
  swordSprite('FANG_SWORD',(s,t,x,y)=>{const at=Math.abs(t),W=[246,242,230],WD=[206,198,180];
    if(s>=16&&s<=42){const w=3.6-(s>34?(s-34)*0.45:0)+(Math.floor(s/3)%2?0.7:0)*(t>0?1:0);if(at<=w){let c=SW_N(x,y,31)<0.1?WD:W;if(t>w-1.1)c=sh(c,0.82);if(t<-w+1)c=sh(c,1.04);return c;}}
    if(s>=12&&s<16&&at<=6.5){return Math.floor(at)%3===0?[120,92,60]:[150,116,76];}
    if(s>=4&&s<12&&at<=1.7){return(Math.floor(s)%2)?[230,224,210]:[190,180,164];}
    if(s>=1&&s<4&&at<=2.6)return[214,206,190];return null;});
});
MODHOOK.items.push(()=>{
  idef(ni('VENISON'),'生のシカ肉',T.VENISON,{food:3});idef(ni('VENISON_COOKED'),'焼きシカ肉',T.VENISON_COOKED,{food:8});
  idef(ni('KANGA_MEAT'),'生のカンガルー肉',T.KANGA_MEAT,{food:3});idef(ni('KANGA_COOKED'),'焼きカンガルー肉',T.KANGA_COOKED,{food:7});
  idef(ni('BANANA'),'バナナ',T.BANANA,{food:5});idef(ni('CRAB_MEAT'),'生のカニ肉',T.CRAB_MEAT,{food:2});idef(ni('CRAB_COOKED'),'焼きガニ',T.CRAB_COOKED,{food:6});
  idef(ni('SHARK_TOOTH'),'サメの歯',T.SHARK_TOOTH);idef(ni('SNAKE_SKIN'),'ヘビの抜け殻',T.SNAKE_SKIN);
  idef(ni('FANG_SWORD'),'牙の剣',T.FANG_SWORD,{stack:1,tool:{type:'sword',tier:3,speed:1.6,dur:520,dmg:7}});
  SMELT[I.VENISON]=I.VENISON_COOKED;SMELT[I.KANGA_MEAT]=I.KANGA_COOKED;SMELT[I.CRAB_MEAT]=I.CRAB_COOKED;
});
MODHOOK.mobs.push(()=>{
  const drops={deer:[[I.VENISON,1,3],[I.LEATHER,0,1]],bear:[[I.LEATHER,1,3],[I.SALMON,0,2]],croc:[[I.LEATHER,1,2],[I.BONE,0,2]],kanga:[[I.KANGA_MEAT,1,2],[I.LEATHER,0,2]],
    gorilla:[[I.BANANA,1,3]],penguin:[[I.FEATHER,0,2],[I.COD,0,1]],crow:[[I.FEATHER,1,2]],snake:[[I.SNAKE_SKIN,0,1],[I.SPIDER_EYE,0,1,0.3]],shark:[[I.SHARK_TOOTH,1,2],[I.COD,0,2]],crab:[[I.CRAB_MEAT,1,1]]};
  const voice={deer:'bleat',bear:'moo',croc:'hiss',kanga:'squeak',gorilla:'moo',penguin:'cluck',crow:'tweet',snake:'hiss',shark:'none',crab:'none'};
  const food={deer:[I.APPLE,I.WHEAT],bear:[I.SALMON,I.COD,I.SWEET_BERRIES].filter(x=>x!==undefined),penguin:[I.COD,I.SALMON],gorilla:[I.BANANA],kanga:[I.WHEAT,I.CARROT].filter(x=>x!==undefined),crow:[I.WHEAT_SEEDS||I.SEEDS].filter(x=>x!==undefined)};
  for(const k of ANT){const a=ANI[k];
    mdef(k,a.name,{hp:a.hp,hw:a.hw,hh:a.hh,spd:a.spd,kind:a.kind,dmg:a.dmg||0,move:a.move,fx:a.fx,model:'an_'+k,egg:false,drops:drops[k],voice:voice[k],food:food[k],animal:1});
    idef(ni('EGG_AN_'+k),a.name+'のスポーンエッグ',(MT[k]&&MT[k].egg)||T.EGG,{egg:k,stack:64,cat:'egg'});}
});
MODHOOK.recipes.push(()=>{
  shaped(['T','T','S'],{T:I.SHARK_TOOTH,S:I.STICK},I.FANG_SWORD,1);
  shapeless([I.SNAKE_SKIN],I.STRING,3);
});
// ---------------------------------------------------------------- models
// a four-legged body with a head; returns the root and head matrices for extra parts
function anQuad(buf,m,fl,L,P,t,sc){
  const R=mobRoot(m,sc||1),la=legSwing(m,0.8),bw=P.bw/2,bl=P.bl/2,lw=P.lw/2;
  MB(buf,R,-bw,P.ll,-bl,bw,P.ll+P.bh,bl,[t.body,t.body,t.body,t.belly||t.body,t.body,t.body],fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*(bw-lw-0.3),P.ll,sz*(bl-lw-0.5)),mRX(la*sg)),-lw,-P.ll,-lw,lw,0,lw,t.leg||t.body,fl,L);
  const H=headM(R,m,0,P.hy,P.hz,P.hp||0),hw=P.hw/2,hh=P.hh/2;MB(buf,H,-hw,-hh,-P.hd,hw,hh,0,F6(t.body,t.face),fl,L);
  return{R,H};
}
MODHOOK.model.an_deer=(buf,m,fl,L)=>{const t=MT.deer,P={bw:7,bh:7,bl:15,ll:13,lw:2,hw:5,hh:5,hd:7,hy:25,hz:-7.5};const{R,H}=anQuad(buf,m,fl,L,P,t);
  MB(buf,mChain(R,mT(0,18,-6),mRX(-0.5)),-1.8,0,-1.8,1.8,7,1.8,t.body,fl,L);MB(buf,mChain(R,mT(0,18,7.5),mRX(0.6)),-1.2,0,-0.5,1.2,3,1.5,t.tail,fl,L);
  MB(buf,H,-2,2.5,-6.5,-1,4,-5.5,t.face,fl,L);MB(buf,H,1,2.5,-6.5,2,4,-5.5,t.face,fl,L);
  if(m.uid%2){for(const s of[-1,1]){const A=mChain(H,mT(s*1.6,2.5,-2),mRZ(s*0.35));MB(buf,A,-0.5,0,-0.5,0.5,6,0.5,t.antler,fl,L);MB(buf,mChain(A,mT(0,3,0),mRX(-0.8)),-0.4,0,-0.4,0.4,3,0.4,t.antler,fl,L);MB(buf,mChain(A,mT(0,5.5,0),mRZ(s*0.7)),-0.4,0,-0.4,0.4,2.5,0.4,t.antler,fl,L);}}
};
MODHOOK.model.an_bear=(buf,m,fl,L)=>{const t=MT.bear,P={bw:13,bh:12,bl:22,ll:9,lw:5,hw:9,hh:8,hd:7,hy:18,hz:-11};const{R,H}=anQuad(buf,m,fl,L,P,t);
  MB(buf,H,-2.5,-4,-10,2.5,0,-7,t.snout,fl,L);MB(buf,H,-4.5,4,-3,-2.5,6,-1.5,t.body,fl,L);MB(buf,H,2.5,4,-3,4.5,6,-1.5,t.body,fl,L);MB(buf,R,-6.6,17,-7,6.6,22,4,t.body,fl,L);};
MODHOOK.model.an_croc=(buf,m,fl,L)=>{const t=MT.croc,R=mobRoot(m,1),la=legSwing(m,0.6);
  MB(buf,R,-5,2,-9,5,7,9,[t.body,t.body,t.body,t.belly,t.body,t.body],fl,L);for(let i=0;i<5;i++)MB(buf,R,-3,7,-8+i*3.6,3,8,-6.5+i*3.6,t.body,fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*5.5,3,sz*6),mRX(la*sg)),-1.5,-3,-1.5,1.5,0.5,1.5,t.body,fl,L);
  const open=m.anger>0?0.35+Math.sin(m.t*8)*0.1:0.05;const H=mChain(R,mT(0,4.5,-9),mRY(-clamp(m.headYaw||0,-0.5,0.5)));
  MB(buf,H,-4,0,-11,4,3,0,F6(t.body,t.face),fl,L);MB(buf,mChain(H,mRX(open)),-3.8,-2.5,-11,3.8,0,0,t.body,fl,L);MB(buf,H,-3.6,-0.6,-10.8,3.6,0.2,-1,t.teeth,fl,L);
  let T=mChain(R,mT(0,5,9));for(let i=0;i<3;i++){T=mChain(T,mRY(Math.sin(m.t*2.4-i*0.9)*0.18*(1+m.walkAmp)));const w=4-i*1.2;MB(buf,T,-w,-2+i*0.5,0,w,2-i*0.3,7,t.body,fl,L);T=mChain(T,mT(0,0,7));}};
MODHOOK.model.an_kanga=(buf,m,fl,L)=>{const t=MT.kanga,R=mobRoot(m,1),hop=m.onGround?0:0.5;
  const B=mChain(R,mT(0,8,0),mRX(-0.35-hop*0.3));MB(buf,B,-4,0,-3.5,4,13,3.5,[t.body,t.body,t.body,t.body,t.body,t.belly],fl,L);
  for(const s of[-1,1]){const Lg=mChain(R,mT(s*3,9,1),mRX(0.6-hop*1.2));MB(buf,Lg,-1.5,-6,-2,1.5,0,3,t.body,fl,L);MB(buf,mChain(Lg,mT(0,-6,0)),-1.5,-3,-5,1.5,0,1,t.body,fl,L);
    MB(buf,mChain(B,mT(s*3.5,10,-3),mRX(0.6)),-0.8,-5,-0.8,0.8,0,0.8,t.body,fl,L);}
  MB(buf,mChain(R,mT(0,9,3),mRX(1.0+hop*0.3)),-1.3,0,0,1.3,2.6,12,t.body,fl,L);
  const H=headM(B,m,0,14.5,0,0.3);MB(buf,H,-2.5,-2.5,-5,2.5,2.5,1,F6(t.body,t.face),fl,L);MB(buf,H,-1.5,-2.5,-8,1.5,0.5,-5,t.body,fl,L);
  for(const s of[-1,1])MB(buf,mChain(H,mT(s*1.8,2.5,0),mRZ(s*0.25)),-0.8,0,-0.5,0.8,4.5,0.5,t.ear,fl,L);};
MODHOOK.model.an_gorilla=(buf,m,fl,L)=>{const t=MT.gorilla,R=mobRoot(m,1),la=legSwing(m,0.7),beat=m.anger>0&&Math.floor(m.t*2)%3===0;
  const B=mChain(R,mT(0,10,0),mRX(beat?-0.05:0.45));MB(buf,B,-7,0,-5,7,16,5,[t.body,t.body,t.body,t.body,t.silver,t.chest],fl,L);
  for(const s of[-1,1]){MB(buf,mChain(R,mT(s*4,10,2),mRX(-la*s)),-2.5,-10,-2.5,2.5,0,2.5,t.body,fl,L);
    const A=beat?mChain(B,mT(s*8,13,-3),mRX(-1.4+Math.sin(m.t*20)*0.4*s),mRZ(s*0.5)):mChain(B,mT(s*8.5,14,-1),mRX(la*s*0.8-0.45));MB(buf,A,-2.5,-17,-2.5,2.5,0,2.5,t.body,fl,L);}
  const H=headM(B,m,0,16,-1,-0.4);MB(buf,H,-4,-1,-6,4,7,2,F6(t.body,t.face),fl,L);MB(buf,H,-3,-1,-7,3,2.5,-6,t.chest,fl,L);};
MODHOOK.model.an_penguin=(buf,m,fl,L)=>{const t=MT.penguin,R=mobRoot(m,1),w=Math.sin(m.walk*1.4)*0.15*m.walkAmp,sw=m.inWater?1.4:0;
  const B=mChain(R,mT(0,1,0),mRZ(w),mRX(-sw));MB(buf,B,-3.5,0,-3,3.5,11,3,[t.body,t.body,t.body,t.body,t.body,t.belly],fl,L);
  const H=headM(B,m,0,11,0);MB(buf,H,-3,0,-3,3,5,3,F6(t.body,t.face),fl,L);MB(buf,H,-1,1.5,-5,1,2.5,-3,t.beak,fl,L);
  for(const s of[-1,1]){MB(buf,mChain(B,mT(s*3.5,9,0),mRZ(s*(0.25+(sw?Math.sin(m.t*10)*0.6:Math.abs(w)*2)))),s>0?0:-1,-7,-2,s>0?1:0,0,2,t.body,fl,L);MB(buf,mChain(R,mT(s*1.6,0,-1)),-1.2,0,-2.5,1.2,1,1,t.beak,fl,L);}};
MODHOOK.model.an_crow=(buf,m,fl,L)=>{const t=MT.crow,R=mobRoot(m,1),flap=m.onGround?0.05:Math.sin(m.t*16)*1.0;
  MB(buf,R,-2,2,-3,2,6,3,t.body,fl,L);const H=headM(R,m,0,6,-2.5);MB(buf,H,-1.8,-1,-3,1.8,2.5,0.5,F6(t.body,t.face),fl,L);MB(buf,H,-0.6,0,-5,0.6,1,-3,t.beak,fl,L);
  MB(buf,mChain(R,mT(0,4,3),mRX(-0.3)),-1.5,-0.5,0,1.5,0.5,4,t.body,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*2,5.5,0),mRZ(s*flap)),s>0?0:-6,-0.4,-2.5,s>0?6:0,0.4,2.5,t.body,fl,L);
  if(m.onGround)for(const s of[-1,1])MB(buf,mChain(R,mT(s*1,0,0)),-0.3,0,-0.3,0.3,2,0.3,t.beak,fl,L);};
MODHOOK.model.an_snake=(buf,m,fl,L)=>{const t=MT.snake,R=mobRoot(m,1);let S=mChain(R,mT(0,0,-6));
  const H=mChain(S,mRY(Math.sin(m.t*3)*0.2-clamp(m.headYaw||0,-0.5,0.5)),mRX(m.anger>0||m.def.kind==='hostile'&&m.ai.atk<0.6?-0.3:0));MB(buf,H,-1.8,0,-3.5,1.8,2.4,0,F6(t.body,t.face),fl,L);
  for(let i=0;i<6;i++){S=mChain(S,mRY(Math.sin(m.walk*1.2+m.t*2-i*0.9)*0.35));const w=1.6-i*0.15;MB(buf,S,-w,0,0,w,2-i*0.15,3,[t.body,t.body,t.body,t.belly,t.body,t.body],fl,L);S=mChain(S,mT(0,0,3));}};
MODHOOK.model.an_shark=(buf,m,fl,L)=>{const t=MT.shark,R=mobRoot(m,1),sw=Math.sin(m.t*4)*0.18;
  MB(buf,R,-3.5,1,-8,3.5,8,6,[t.body,t.body,t.body,t.belly,t.body,t.body],fl,L);MB(buf,mChain(R,mT(0,8,-1),mRX(-0.5)),-0.6,0,-1,0.6,6,3,t.body,fl,L);
  const H=mChain(R,mT(0,4.5,-8));MB(buf,H,-3,-3,-6,3,3,0,F6(t.body,t.face),fl,L);MB(buf,H,-2.6,-3.2,-5.8,2.6,-2.4,-1,t.teeth,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3.5,2,-3),mRZ(s*0.9)),s>0?0:-5,-0.5,-1.5,s>0?5:0,0.5,2.5,t.body,fl,L);
  const T=mChain(R,mT(0,4.5,6),mRY(sw));MB(buf,T,-2,-2,0,2,2,6,t.body,fl,L);MB(buf,mChain(T,mT(0,0,6),mRY(sw)),-0.6,-4,-1,0.6,6,2.5,t.body,fl,L);};
MODHOOK.model.an_crab=(buf,m,fl,L)=>{const t=MT.crab,R=mChain(mobRoot(m,1),mRY(Math.PI/2)),la=Math.sin(m.walk*2)*0.5*m.walkAmp;
  MB(buf,R,-4,2,-3,4,5,3,F6(t.body,t.face),fl,L);for(const s of[-1,1])MB(buf,R,s*1.6-0.4,5,-2.6,s*1.6+0.4,6.5,-2.2,t.face,fl,L);
  for(const s of[-1,1])for(let i=0;i<3;i++)MB(buf,mChain(R,mT(s*4,3,-1.5+i*1.5),mRZ(s*(0.6+(i%2?la:-la)))),s>0?0:-3,-0.4,-0.4,s>0?3:0,0.4,0.4,t.body,fl,L);
  for(const s of[-1,1]){const Cl=mChain(R,mT(s*3,3.5,-3),mRY(s*0.4),mRX(Math.sin(m.t*3+s)*0.15));MB(buf,Cl,-1,-1,-4,1,1,0,t.claw,fl,L);MB(buf,mChain(Cl,mT(0,0,-4)),-1.6,-1.2,-2.5,1.6,1.4,0,t.claw,fl,L);}};
// ---------------------------------------------------------------- habits and homes
const ANW={spawnT:5};
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||state==='loading')return;
  const on=xmodOn('animals');
  if(!on)return;
  // habits
  for(const m of mobs){if(!m.def.animal||m.deathT>0)continue;const dx=player.pos[0]-m.pos[0],dz=player.pos[2]-m.pos[2],d=Math.hypot(dx,dz);
    if(m.type==='deer'&&d<8&&!player.sneak&&!m.tame&&mode==='survival')m.ai.flee=Math.max(m.ai.flee,2.5);
    if(m.type==='croc'&&d<4.5&&!player.dead&&mode==='survival'&&(m.inWater||player.inWater))m.anger=Math.max(m.anger,8);
    if(m.type==='shark'&&!player.inWater&&m.anger>0)m.anger=0;}
  // homes: a few of them around you in the right lands
  ANW.spawnT-=dt;if(ANW.spawnT>0)return;ANW.spawnT=9;
  if(curDim!==0||!gameRules.doMobSpawning||player.dead)return;
  let n=0,hostile=0;for(const m of mobs)if(m.def.animal&&Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2])<90){n++;if(m.def.kind==='hostile')hostile++;}if(n>=6)return;
  for(let k=0;k<6;k++){const a=Math.random()*6.283,r=26+Math.random()*28,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
    const c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;const top=c.hmap[((z&15)<<4)|(x&15)];const below=world.getBlock(x,top-1,z);if(world.getBlock(x,top,z))continue;
    const bio=world.biomeAt(x,z);let L=ANT.filter(t=>ANI[t].bio.includes(bio));if(!L.length)continue;
    L=L.filter(t=>(ANI[t].move==='swim')===(below===B.WATER)&&!(ANI[t].kind==='hostile'&&(hostile>=2||difficulty===0)));if(!L.length)continue;
    const t=L[(Math.random()*L.length)|0],A=ANI[t],cnt=A.n[0]+((Math.random()*(A.n[1]-A.n[0]+1))|0);
    let y=top;if(A.move==='swim'){let yy=top-1;while(yy>2&&world.getBlock(x,yy-1,z)===B.WATER)yy--;y=Math.max(yy,top-5);}
    for(let i=0;i<cnt;i++)addMob(t,x+0.5+(Math.random()-0.5)*2,y+0.1,z+0.5+(Math.random()-0.5)*2,{baby:A.kind!=='hostile'&&Math.random()<0.12});return;}
});

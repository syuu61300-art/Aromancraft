// ================================================================ 精霊つかい — an original creature-catching mod (all creatures, names and designs are original)
// Wild 精霊 (spirits) live in their own biomes. Weaken one, throw a 封印の結晶 (sealing crystal) and it may join you.
// Up to 6 travel with you in your party; call one out and it follows you, fights with its element and grows with each win.
// Elements beat each other in a circle of strengths, so choosing the right partner matters.
XMOD_LIST.push(['spirits','精霊つかい','オリジナルの精霊を「封印の結晶」でつかまえて仲間にし、一緒に戦って育てる（Kキー／[[paw]]ボタンでパーティ）']);
const EL={fire:{jp:'火',em:ico('fire','#ff7a3a'),col:'#ff7a3a'},water:{jp:'水',em:ico('drop','#4ab8ff'),col:'#4ab8ff'},grass:{jp:'草',em:ico('leaf','#5adf6a'),col:'#5adf6a'},thunder:{jp:'雷',em:ico('bolt','#ffe04a'),col:'#ffe04a'},rock:{jp:'岩',em:ico('rock','#b8a890'),col:'#b8a890'},ice:{jp:'氷',em:ico('snow','#bfefff'),col:'#bfefff'}};
const EL_STRONG={fire:['grass','ice'],water:['fire','rock'],grass:['water','rock'],thunder:['water','ice'],rock:['fire','thunder','ice'],ice:['grass','thunder']};
function elMul(a,b){if(!a||!b)return 1;if(EL_STRONG[a].includes(b))return 2;if(EL_STRONG[b].includes(a))return 0.5;return 1;}
const SPIRITS={
  hinoko:{name:'ヒノコ',el:'fire',hp:16,dmg:3,spd:1.3,hw:0.3,hh:0.6,move:'walk',desc:'しっぽの炎がゆれる小さなトカゲ。砂漠や荒野で日なたぼっこしている',
    shot:{cd:2.2,dmg:3,speed:15,g:0,tile:'FIREBALL'}},
  minamo:{name:'ミナモ',el:'water',hp:20,dmg:2,spd:1.15,hw:0.32,hh:0.6,move:'amph',desc:'水辺でころころ遊ぶ、ひれのある子ども。水しぶきで相手をはじく',
    shot:{cd:2.0,dmg:2.5,speed:13,g:4,tile:'WATER',push:1.6}},
  kokemaru:{name:'コケマル',el:'grass',hp:22,dmg:2,spd:1.05,hw:0.32,hh:0.6,move:'walk',desc:'背中にこけと小さな芽をはやした丸い生き物。葉っぱを飛ばして少し回復する',
    shot:{cd:2.4,dmg:1.6,speed:12,g:2,tile:'LEAVES',n:3,heal:1}},
  pirika:{name:'ピリカ',el:'thunder',hp:14,dmg:2,spd:1.2,hw:0.3,hh:0.9,move:'fly',desc:'雷をためてふわふわ漂うクラゲの精霊。いなずまは狙ったら外さない',
    shot:{cd:2.6,dmg:3.5,zap:1,tile:'GLOWSTONE_DUST'}},
  gorota:{name:'ゴロタ',el:'rock',hp:30,dmg:4,spd:0.9,hw:0.4,hh:0.75,move:'walk',desc:'背中にアメジストの生えた岩のこども。のんびりだが打たれ強く、岩を投げる',
    shot:{cd:3.0,dmg:4.5,speed:11,g:16,tile:'COBBLE'}},
  fubuki:{name:'フブキ',el:'ice',hp:16,dmg:2,spd:1.3,hw:0.3,hh:0.8,move:'fly',desc:'雪原を見張る白いフクロウ。氷のつぶてで相手の足をにぶらせる',
    shot:{cd:2.2,dmg:2.5,speed:16,g:0,tile:'SNOWBALL',slow:1}},
};
const SP_BIOMES={hinoko:[BI.DESERT,BI.BADLANDS,BI.SAVANNA],minamo:[BI.BEACH,BI.RIVER,BI.SWAMP],kokemaru:[BI.FOREST,BI.BIRCH,BI.DARK,BI.JUNGLE,BI.PLAINS,BI.MEADOW,BI.CHERRY],
  pirika:[BI.PLAINS,BI.MEADOW,BI.STONY,BI.SAVANNA],gorota:[BI.STONY,BI.SNOWPEAK,BI.BADLANDS,BI.MEADOW],fubuki:[BI.SNOWY,BI.ICESPIKES,BI.SNOWTAIGA,BI.TAIGA]};
const SPT=Object.keys(SPIRITS);
// ---------------------------------------------------------------- textures (original pixel art)
MODHOOK.tex.push(()=>{
  const C=(r,g,b)=>[r,g,b];
  tiles('hinoko',{body:fur(C(226,92,40),0.18,301),belly:fur(C(250,196,86),0.12,302),face:faceOf(C(230,98,44),C(30,20,20),{ey:3,ex:1,white:C(255,240,200)}),
    flame:(x,y,r)=>{const v=r();return v<0.3?C(255,236,120):v<0.7?C(255,170,40):C(250,110,30);}});
  tiles('minamo',{body:fur(C(108,182,232),0.12,311),belly:fur(C(236,246,250),0.06,312),face:faceOf(C(112,186,236),C(24,30,60),{ey:3,ex:1,white:C(255,255,255)}),fin:fur(C(70,130,200),0.15,313)});
  tiles('kokemaru',{body:fur(C(140,98,62),0.15,321),moss:(x,y,r)=>{const v=r();return v<0.25?C(60,140,46):v<0.6?C(86,168,58):v<0.9?C(110,190,70):C(200,220,90);},
    face:faceOf(C(196,152,110),C(30,22,16),{ey:3,ex:1,white:C(250,240,220)}),leaf:fur(C(120,206,80),0.1,322)});
  tiles('pirika',{bell:(x,y,r)=>{const v=r();return v<0.2?C(255,246,170):v<0.8?C(250,226,96):C(255,255,220);},
    face:faceOf(C(250,226,96),C(40,30,10),{ey:4,ex:2}),glow:(x,y,r)=>r()<0.5?C(150,230,255):C(230,250,255),tent:fur(C(240,200,70),0.15,331)});
  tiles('gorota',{body:(x,y,r)=>{const v=hash3(x>>1,y>>1,7,341);return v<0.15?C(96,96,100):v<0.85?C(132,130,128):C(160,158,150);},
    face:faceOf(C(140,138,132),C(20,20,24),{ey:3,ex:1,white:C(220,240,255)}),crys:(x,y,r)=>{const v=r();return v<0.3?C(150,100,210):v<0.8?C(186,130,236):C(236,200,255);},moss:fur(C(96,150,70),0.2,342)});
  tiles('fubuki',{body:(x,y,r)=>hash3(x,y,3,351)<0.12?C(150,160,176):C(244,248,252),wing:(x,y,r)=>hash3(x>>1,y,5,352)<0.25?C(176,186,200):C(230,236,244),
    face:faceOf(C(246,250,255),C(240,200,40),{ey:3,ex:1,white:C(20,20,20)})});
  const EGGC={hinoko:[[226,92,40],[250,200,80]],minamo:[[108,182,232],[240,250,255]],kokemaru:[[140,98,62],[96,180,64]],pirika:[[250,226,96],[150,230,255]],gorota:[[132,130,128],[186,130,236]],fubuki:[[244,248,252],[150,160,176]]};
  for(const k in EGGC)eggTex(k,EGGC[k][0],EGGC[k][1]);
  pixelArt('SEAL_CRYSTAL',['','','.......oo.......','......olLo......','.....olLLLo.....','....olLlLLlo....','...olLlLLlLLo...','...oLLlLLLlLo...','...oLlLLLLlLo...','...olLLLlLLlo...','....olLLLlLo....','.....oLlLLo.....','......oLLo......','.......oo.......'],
    {o:[60,40,90],l:[200,170,255],L:[150,110,230]});
  pixelArt('SEAL_CRYSTAL2',['','','.......oo.......','......oyLo......','.....oyLLLo.....','....oyLyLLyo....','...oyLyLLyLLo...','...oLLyLLLyLo...','...oLyLLLLyLo...','...oyLLLyLLyo...','....oyLLLyLo....','.....oLyLLo.....','......oLLo......','.......oo.......'],
    {o:[90,60,20],y:[255,236,140],L:[250,180,60]});
  pixelArt('SPIRIT_SHARD',['','','','','......o.........','.....olo........','....olLlo...o...','....oLLLo..olo..','.....oLo..olLlo.','......o....oLo..','............o...'],{o:[40,80,90],l:[200,255,250],L:[90,210,220]});
});
// ---------------------------------------------------------------- items, creatures, recipes
MODHOOK.items.push(()=>{
  idef(ni('SEAL_CRYSTAL'),'封印の結晶',T.SEAL_CRYSTAL,{stack:16,throw:'seal'});
  idef(ni('SEAL_CRYSTAL2'),'上級封印の結晶',T.SEAL_CRYSTAL2,{stack:16,throw:'seal2'});
  idef(ni('SPIRIT_SHARD'),'精霊のかけら',T.SPIRIT_SHARD);
});
MODHOOK.mobs.push(()=>{
  for(const k of SPT){const s=SPIRITS[k];
    mdef(k,s.name,{hp:s.hp,hw:s.hw,hh:s.hh,model:'sp_'+k,kind:'neutral',move:s.move,dmg:s.dmg,spd:s.spd,egg:false,spirit:k,drops:[[I.SPIRIT_SHARD,0,2]],voice:k==='gorota'?'moo':k==='fubuki'?'cluck':'yip',fireImmune:k==='hinoko'?1:0});
    idef(ni('EGG_SP_'+k),s.name+'のスポーンエッグ',(MT[k]&&MT[k].egg)||T.EGG,{egg:k,stack:64,cat:'egg'});}
});
MODHOOK.recipes.push(()=>{
  shaped([' G ','GCG',' G '],{G:B.GLASS,C:I.COPPER_INGOT},I.SEAL_CRYSTAL,4);
  shaped([' S ','SXS',' S '],{S:I.SPIRIT_SHARD,X:I.SEAL_CRYSTAL},I.SEAL_CRYSTAL2,2);
  shapeless([I.SEAL_CRYSTAL,I.AMETHYST_SHARD,I.GOLD_INGOT],I.SEAL_CRYSTAL2,1);
});
// ---------------------------------------------------------------- models (box models, all original)
function spScale(m){return(1+Math.min(30,(m.lv||1)-1)*0.015)*(m.baby?0.6:1);}
function spRoot(m){const R=mobRoot(m,1);return mMul(R,mS(spScale(m)));}
MODHOOK.model.sp_hinoko=(buf,m,fl,L)=>{
  const t=MT.hinoko,R=spRoot(m),la=legSwing(m,0.9);
  MB(buf,R,-3,3,-5,3,7,5,[t.body,t.body,t.body,t.belly,t.body,t.body],fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*3.2,3.5,sz*3.5),mRX(la*sg)),-1,-3.5,-1,1,0,1,t.body,fl,L);
  const H=headM(R,m,0,6,-5);MB(buf,H,-2.5,-2,-5,2.5,2.5,0,F6(t.body,t.face),fl,L);MB(buf,H,-1.5,-2,-6.5,1.5,0,-5,t.belly,fl,L);
  const sw=Math.sin(m.t*3)*0.25+legSwing(m,0.3);const Tl=mChain(R,mT(0,5.5,5),mRY(sw),mRX(-0.25));MB(buf,Tl,-1.5,-1.5,0,1.5,1.5,5,t.body,fl,L);
  const T2=mChain(Tl,mT(0,0,5),mRX(-0.5+Math.sin(m.t*5)*0.1));MB(buf,T2,-1,-1,0,1,1,3,t.body,fl,L);
  const fk=0.9+Math.sin(m.t*13)*0.15;MB(buf,mChain(T2,mT(0,0.5,3.2)),-1.6*fk,-1,-1.6*fk,1.6*fk,3.4*fk,1.6*fk,t.flame,1.9,[1,1]);
};
MODHOOK.model.sp_minamo=(buf,m,fl,L)=>{
  const t=MT.minamo,R=spRoot(m),wob=Math.sin(m.walk*1.6)*0.12*m.walkAmp;
  const B=mChain(R,mRZ(wob));MB(buf,B,-3.5,0,-5,3.5,6,6,[t.body,t.body,t.body,t.belly,t.body,t.body],fl,L);
  const H=headM(B,m,0,6,-4);MB(buf,H,-3,-1,-5,3,5,0.5,F6(t.body,t.face),fl,L);MB(buf,H,-1.2,-0.5,-6,1.2,1.2,-5,t.belly,fl,L);
  for(const s of[-1,1])MB(buf,mChain(B,mT(s*3.5,1.5,-2),mRZ(s*(0.5+Math.sin(m.t*4+s)*0.2))),s>0?0:-4,-0.5,-1.5,s>0?4:0,0.5,1.5,t.fin,fl,L);
  const Tf=mChain(B,mT(0,2,6),mRX(Math.sin(m.t*5)*0.25));MB(buf,Tf,-1.5,-1,0,1.5,1,3,t.body,fl,L);MB(buf,mChain(Tf,mT(0,0,3)),-4,-0.4,0,4,0.4,2.5,t.fin,fl,L);
};
MODHOOK.model.sp_kokemaru=(buf,m,fl,L)=>{
  const t=MT.kokemaru,R=spRoot(m),la=legSwing(m,0.8);
  MB(buf,R,-4,2,-4.5,4,8,4.5,t.body,fl,L);MB(buf,R,-4.6,5,-3.5,4.6,9.4,5.2,t.moss,fl,L);
  for(let i=0;i<5;i++){const a=i*1.3,x=Math.sin(a)*2.6,z=Math.cos(a)*2.4+0.8;MB(buf,mChain(R,mT(x,9,z),mRX(-0.35+Math.sin(m.t*2+i)*0.05)),-0.8,0,-0.8,0.8,2.2,0.8,t.moss,fl,L);}
  const sp=mChain(R,mT(0,9.6,0),mRZ(Math.sin(m.t*2.2)*0.2));MB(buf,sp,-0.3,0,-0.3,0.3,2.2,0.3,t.leaf,fl,L);MB(buf,mChain(sp,mT(0,2,0),mRZ(0.6)),0,-0.3,-0.8,2.4,0.3,0.8,t.leaf,fl,L);MB(buf,mChain(sp,mT(0,2,0),mRZ(-0.6)),-2.4,-0.3,-0.8,0,0.3,0.8,t.leaf,fl,L);
  const H=headM(R,m,0,5,-4.5);MB(buf,H,-2.5,-2.5,-3,2.5,2.5,0,F6(t.body,t.face),fl,L);MB(buf,H,-0.8,-1.2,-4,0.8,0.2,-3,t.body,fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*2.6,2.5,sz*2.8),mRX(la*sg)),-1,-2.5,-1,1,0,1,t.body,fl,L);
};
MODHOOK.model.sp_pirika=(buf,m,fl,L)=>{
  const t=MT.pirika,bob=Math.sin(m.t*2.4)*1.2,R=mChain(spRoot(m),mT(0,bob,0));
  MB(buf,R,-4,9,-4,4,14,4,[t.bell,t.bell,t.bell,t.glow,t.bell,t.face],fl,L);MB(buf,R,-3,14,-3,3,15.5,3,t.bell,fl,L);MB(buf,R,-2.5,8.2,-2.5,2.5,9,2.5,t.glow,1.7,[1,1]);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+0.4,x=Math.cos(a)*2.6,z=Math.sin(a)*2.6,M=mChain(R,mT(x,9,z),mRX(Math.sin(m.t*3+i)*0.25),mRZ(Math.cos(m.t*2.6+i)*0.25));
    MB(buf,M,-0.4,-4,-0.4,0.4,0,0.4,t.tent,fl,L);MB(buf,mChain(M,mT(0,-4,0),mRZ(Math.sin(m.t*4+i)*0.5)),-0.3,-3.5,-0.3,0.3,0,0.3,t.glow,1.4,[1,1]);}
};
MODHOOK.model.sp_gorota=(buf,m,fl,L)=>{
  const t=MT.gorota,R=spRoot(m),la=legSwing(m,0.6),sway=Math.sin(m.walk*0.9)*0.06*m.walkAmp;
  const B=mChain(R,mRZ(sway));MB(buf,B,-4.5,3,-4.5,4.5,10,4.5,F6(t.body,t.face),fl,L);MB(buf,B,-4.6,9,-2,4.6,10.2,4.6,t.moss,fl,L);
  for(const[x,z,h,a]of[[0,1,4,0],[-2.2,2.5,3,-0.3],[2.3,2.2,3.2,0.35],[0,3.6,2.4,0.1]])MB(buf,mChain(B,mT(x,10,z),mRZ(a),mRX(0.2)),-0.9,0,-0.9,0.9,h,0.9,t.crys,1.25,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*3,3,sz*3),mRX(la*sg)),-1.5,-3,-1.5,1.5,0,1.5,t.body,fl,L);
};
MODHOOK.model.sp_fubuki=(buf,m,fl,L)=>{
  const t=MT.fubuki,R=mChain(spRoot(m),mT(0,Math.sin(m.t*3)*0.5,0)),flap=m.onGround?0.1:Math.abs(Math.sin(m.t*14))*1.1;
  MB(buf,R,-3,2,-3,3,9,3,t.body,fl,L);
  const H=headM(R,m,0,9,1.5);MB(buf,H,-3,0,-4.5,3,5,1.5,F6(t.body,t.face),fl,L);MB(buf,H,-0.6,1,-5.2,0.6,2.4,-4.5,t.wing,fl,L);
  MB(buf,H,-3,5,-1,-1.6,6.6,0.5,t.wing,fl,L);MB(buf,H,1.6,5,-1,3,6.6,0.5,t.wing,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3,8.5,0),mRZ(s*flap)),s>0?0:-1,-6,-2.5,s>0?1:0,0,2.5,t.wing,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*1.3,2,0)),-0.5,-2,-0.8,0.5,0,0.8,t.wing,fl,L);
};
// ---------------------------------------------------------------- party (saved per world)
const SPW={key:null,party:[],box:[],nid:1,out:null,mob:null,hud:null,ui:false,spawnT:4,saveT:0,dirty:false,proj:[]};
function spKey(){return curWorldId?'arom-spirit-'+curWorldId:null;}
function spLoad(){SPW.key=spKey();SPW.party=[];SPW.box=[];SPW.nid=1;SPW.out=null;SPW.mob=null;if(!SPW.key)return;
  try{const s=store(),j=s&&s.getItem(SPW.key);if(j){const d=JSON.parse(j);SPW.party=(d.party||[]).filter(e=>SPIRITS[e.sp]);SPW.box=(d.box||[]).filter(e=>SPIRITS[e.sp]);SPW.nid=d.nid||1;}}catch(e){}}
function spSave(){if(!SPW.key)return;try{const s=store();if(s)s.setItem(SPW.key,JSON.stringify({party:SPW.party,box:SPW.box,nid:SPW.nid}));}catch(e){}SPW.dirty=false;}
function spMaxHp(e){return Math.round(SPIRITS[e.sp].hp+(e.lv-1)*2.5);}
function spNeed(lv){return 8+lv*6;}
function spEntry(sp,lv,hp){const e={id:SPW.nid++,sp,name:SPIRITS[sp].name,lv,xp:0,hp:0};e.hp=hp===undefined?spMaxHp(e):hp;return e;}
function spFind(id){return SPW.party.find(e=>e.id===id)||SPW.box.find(e=>e.id===id);}
// ---- catching
function sealHit(q,pos,mob,great){
  for(let i=0;i<14;i++)fxBits(pos,great?T.SEAL_CRYSTAL2:T.SEAL_CRYSTAL,1,1.6,0.06);sfx.glassBreak&&sfx.glassBreak(pos);
  if(!mob||!mob.def.spirit){return;}
  if(mob.tame){toast('すでに仲間の精霊です');return;}
  const lv=mob.lv||1,ratio=clamp(mob.hp/(mob.maxHp||mob.def.hp),0,1);
  let ch=clamp(0.2+0.72*(1-ratio)-lv*0.015+(great?0.25:0),0.08,0.97);if(mode==='creative')ch=1;
  if(Math.random()<ch){
    const e=spEntry(mob.def.spirit,lv,Math.max(1,Math.ceil(mob.hp)));
    if(SPW.party.length<6)SPW.party.push(e);else SPW.box.push(e);
    for(let i=0;i<24;i++)fxBits([mob.pos[0],mob.pos[1]+mob.hh*0.5,mob.pos[2]],T.SPIRIT_SHARD,1,2.2,0.07);hearts([mob.pos[0],mob.pos[1]+mob.hh,mob.pos[2]]);
    mob.deathT=0.0001;mob.hp=0;mob._caught=true;mobs.splice(mobs.indexOf(mob),1);
    sfx.levelUp?sfx.levelUp():sfx.pop&&sfx.pop();SPW.dirty=true;spSave();
    toast(`${SPIRITS[e.sp].name}（Lv${e.lv}）をつかまえた！`+(SPW.party.length<=6&&SPW.party.includes(e)?'':'（パーティがいっぱいなのでボックスに送りました）'));
  }else{mob.anger=30;toast(`${SPIRITS[mob.def.spirit].name}は結晶から逃げ出した…（弱らせるとつかまえやすい）`);puff(mob.pos[0],mob.pos[1]+0.5,mob.pos[2],8);}
}
if(typeof thrownHit==='function'){const _th=thrownHit;thrownHit=function(q,pos,mob){if(q&&(q.kind2==='seal'||q.kind2==='seal2')){sealHit(q,pos,mob,q.kind2==='seal2');return;}return _th.apply(this,arguments);};}
// ---- calling out / back
function spSummon(id){
  const e=SPW.party.find(x=>x.id===id);if(!e)return;
  if(e.hp<=0){toast(`${e.name}はたおれている。回復してから呼んでね`);return;}
  if(SPW.out)spRecall(true);
  const f=[Math.sin(player.yaw),-Math.cos(player.yaw)],m=addMob(e.sp,player.pos[0]+f[0]*1.5,player.pos[1]+0.3,player.pos[2]+f[1]*1.5,{});if(!m)return;
  m.tame=true;m.persist=true;m.spirit=e.id;m.lv=e.lv;m.maxHp=spMaxHp(e);m.hp=Math.min(e.hp,m.maxHp);m.label=`${e.name} Lv${e.lv}`;
  SPW.out=e.id;SPW.mob=m;for(let i=0;i<16;i++)fxBits([m.pos[0],m.pos[1]+0.4,m.pos[2]],T.SEAL_CRYSTAL,1,1.8,0.06);sfx.pop&&sfx.pop();
  toast(`いけっ、${e.name}！`);
}
function spRecall(quiet){
  const m=SPW.mob,e=SPW.out&&spFind(SPW.out);
  if(m){if(e&&m.deathT<=0)e.hp=Math.max(0,Math.round(m.hp*10)/10);const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);for(let k=0;k<12;k++)fxBits([m.pos[0],m.pos[1]+0.4,m.pos[2]],T.SEAL_CRYSTAL,1,1.4,0.06);}
  SPW.out=null;SPW.mob=null;SPW.dirty=true;if(!quiet&&e)toast(`もどれ、${e.name}`);
}
function spGainXp(e,n){
  e.xp+=n;let up=false;while(e.lv<30&&e.xp>=spNeed(e.lv)){e.xp-=spNeed(e.lv);e.lv++;up=true;}
  if(up){const m=SPW.mob;if(m&&m.spirit===e.id){const old=m.maxHp;m.lv=e.lv;m.maxHp=spMaxHp(e);m.hp=Math.min(m.maxHp,m.hp+(m.maxHp-old)+2);m.label=`${e.name} Lv${e.lv}`;
      for(let i=0;i<20;i++)fxBits([m.pos[0],m.pos[1]+m.hh,m.pos[2]],T.GLOWSTONE_DUST||T.SPIRIT_SHARD,1,1.6,0.06);}
    sfx.levelUp&&sfx.levelUp();toast(`${e.name}はレベル${e.lv}になった！`);}
  SPW.dirty=true;
}
// ---- element attacks
function spShoot(m,tgt){
  const s=SPIRITS[m.def.spirit].shot,e=mobEye(m),tp=[tgt.pos?tgt.pos[0]:tgt[0],(tgt.pos?tgt.pos[1]+(tgt.hh||1.8)*0.6:tgt[1]),tgt.pos?tgt.pos[2]:tgt[2]];
  const dmg=s.dmg+((m.lv||1)-1)*0.3;
  if(s.zap){ // lightning: never misses, drawn as a line of sparks
    const n=10;for(let i=0;i<=n;i++){const k=i/n;fxBits([e[0]+(tp[0]-e[0])*k+(Math.random()-0.5)*0.3,e[1]+(tp[1]-e[1])*k+(Math.random()-0.5)*0.3,e[2]+(tp[2]-e[2])*k+(Math.random()-0.5)*0.3],T[s.tile],1,0.2,0.07);}
    spDamage(m,tgt===player?null:tgt,dmg,[tp[0]-e[0],0,tp[2]-e[2]]);sfx.zap?sfx.zap(tp):sfx.dig&&sfx.dig(B.GLASS,tp);return;}
  for(let i=0;i<(s.n||1);i++){const dx=tp[0]-e[0],dy=tp[1]-e[1],dz=tp[2]-e[2],d=Math.hypot(dx,dy,dz)||1,t=d/s.speed,lift=s.g*t*0.5,spr=s.n>1?0.9:0;
    SPW.proj.push({pos:e.slice(),vel:[dx/d*s.speed+(Math.random()-0.5)*spr,dy/d*s.speed+lift+(Math.random()-0.5)*spr,dz/d*s.speed+(Math.random()-0.5)*spr],g:s.g,owner:m,dmg:dmg/(s.n>1?1:1),s,age:0});}
  if(s.heal&&m.hp<(m.maxHp||m.def.hp))m.hp=Math.min(m.maxHp||m.def.hp,m.hp+s.heal);
  sfx.bowShoot?sfx.bowShoot(0.25):0;
}
function spDamage(own,tgt,dmg,dir){
  const s=SPIRITS[own.def.spirit].shot,l=Math.hypot(dir[0],dir[2])||1,d=[dir[0]/l*0.5*(s.push||1),0,dir[2]/l*0.5*(s.push||1)];
  if(!tgt){if(own.tame)return;hurt(Math.max(1,Math.round(dmg*diffMul())),'mob:'+own.type,own.pos);if(s.slow)addEffect(player,'slowness',0,4);if(own.def.spirit==='hinoko')player.onFire=Math.max(player.onFire||0,2);
    if(s.push){player.vel[0]+=d[0]*6;player.vel[2]+=d[2]*6;}return;}
  const mul=tgt.def.spirit?elMul(SPIRITS[own.def.spirit].el,SPIRITS[tgt.def.spirit].el):1;
  mobHurt(tgt,dmg*mul,d,own);if(tgt.def.spirit&&!tgt.tame&&own.tame)tgt.anger=30;if(mul>1&&tgt.hp>0)spPop(tgt,'こうかばつぐん！','#ffd23a');else if(mul<1)spPop(tgt,'いまひとつ…','#9ab');
  if(s.slow)addEffect(tgt,'slowness',1,4);if(own.def.spirit==='hinoko'&&!tgt.def.fireImmune)tgt.onFire=Math.max(tgt.onFire||0,3);
}
function spPop(m,text,col){if(typeof POPS!=='undefined'&&xmodOn('hpbar'))POPS.push({x:m.pos[0],y:m.pos[1]+m.hh+0.7,z:m.pos[2],t:0,text,col});}
function spProjTick(dt){
  for(let i=SPW.proj.length-1;i>=0;i--){const q=SPW.proj[i];q.age+=dt;q.vel[1]-=q.g*dt;let done=false;
    const steps=Math.max(1,Math.ceil(Math.hypot(q.vel[0],q.vel[1],q.vel[2])*dt/0.25)),h=dt/steps;
    if(Math.random()<0.7)fxBits(q.pos,T[q.s.tile]||T.SMOKE,1,0.15,0.05);
    for(let k=0;k<steps&&!done;k++){const np=[q.pos[0]+q.vel[0]*h,q.pos[1]+q.vel[1]*h,q.pos[2]+q.vel[2]*h];
      if(!q.owner.tame&&!player.dead){const p=player.pos;if(np[0]>p[0]-0.45&&np[0]<p[0]+0.45&&np[2]>p[2]-0.45&&np[2]<p[2]+0.45&&np[1]>p[1]-0.1&&np[1]<p[1]+1.9){spDamage(q.owner,null,q.dmg,q.vel);done=true;break;}}
      for(const m of mobs){if(m===q.owner||m.deathT>0)continue;if(q.owner.tame&&(m.tame||m.def.kind==='passive'&&m!==lastHitMob))continue;if(!q.owner.tame&&m.def.spirit&&!m.tame)continue;
        if(np[0]>m.pos[0]-m.hw-0.1&&np[0]<m.pos[0]+m.hw+0.1&&np[2]>m.pos[2]-m.hw-0.1&&np[2]<m.pos[2]+m.hw+0.1&&np[1]>m.pos[1]&&np[1]<m.pos[1]+m.hh){spDamage(q.owner,m,q.dmg,q.vel);done=true;break;}}
      if(done)break;if(SOLID[world.getBlock(Math.floor(np[0]),Math.floor(np[1]),Math.floor(np[2]))]){done=true;break;}q.pos=np;}
    if(done){for(let k=0;k<5;k++)fxBits(q.pos,T[q.s.tile],1,1.2,0.06);}
    if(done||q.age>4)SPW.proj.splice(i,1);}
}
// ---- the spirits' own thinking, on top of the normal creature behaviour
function spAI(dt){
  for(const m of mobs){if(!m.def.spirit||m.deathT>0)continue;
    m.spCD=(m.spCD===undefined?1+Math.random()*2:m.spCD)-dt;if(m.spCD>0)continue;
    let tgt=null;
    if(m.tame){let foe=null;
      if(lastHitMob&&lastHitMob!==m&&!lastHitMob.tame&&lastHitMob.deathT<=0&&Math.hypot(lastHitMob.pos[0]-m.pos[0],lastHitMob.pos[2]-m.pos[2])<16)foe=lastHitMob;
      foe=foe||nearestHostile(m,12);if(foe)tgt=foe;}
    else if(m.anger>0){const d=Math.hypot(player.pos[0]-m.pos[0],player.pos[2]-m.pos[2]);if(d<12&&!player.dead&&mode!=='creative')tgt=player;
      const c=SPW.mob;if(c&&c.deathT<=0&&Math.hypot(c.pos[0]-m.pos[0],c.pos[2]-m.pos[2])<(tgt?d:12))tgt=c;}
    if(!tgt){m.spCD=0.5;continue;}
    const tp=tgt===player?player.pos:tgt.pos,dist=Math.hypot(tp[0]-m.pos[0],tp[2]-m.pos[2]);
    if(dist>11||dist<1.2&&!SPIRITS[m.def.spirit].shot.zap){m.spCD=0.4;continue;}
    if(!canSee(mobEye(m),[tp[0],tp[1]+1,tp[2]])){m.spCD=0.6;continue;}
    m.yaw=Math.atan2(tp[0]-m.pos[0],-(tp[2]-m.pos[2]));
    spShoot(m,tgt===player?player:tgt);m.spCD=SPIRITS[m.def.spirit].shot.cd*(0.8+Math.random()*0.4);
  }
  // companion: fainting, experience, keeping its numbers
  const c=SPW.mob,e=SPW.out&&spFind(SPW.out);
  if(c&&e){
    if(c.deathT>0||!mobs.includes(c)){e.hp=0;const i=mobs.indexOf(c);if(i>=0)mobs.splice(i,1);puff(c.pos[0],c.pos[1]+0.4,c.pos[2],10);SPW.out=null;SPW.mob=null;SPW.dirty=true;
      toast(`${e.name}はたおれてしまった…（パーティ画面で回復できます）`);}
    else{e.hp=Math.round(c.hp*10)/10;if(Math.hypot(c.pos[0]-player.pos[0],c.pos[2]-player.pos[2])>40&&!player.flying){c.pos=[player.pos[0],player.pos[1]+0.3,player.pos[2]];c.vel=[0,0,0];}}
  }
  for(const m of mobs){if(m.deathT>0&&!m._xpd){m._xpd=true;
    if(c&&e&&m.killer===c){const n=Math.round((m.maxHp||m.def.hp)/2+(m.def.spirit?(m.lv||1)*2:0)+(m.def.kind==='hostile'?3:0));spGainXp(e,n);}}}
}
// ---- wild spirits appear in their own lands
function spWildTick(dt){
  SPW.spawnT-=dt;if(SPW.spawnT>0)return;SPW.spawnT=7;
  if(curDim!==0||!gameRules.doMobSpawning||player.dead)return;
  let n=0;for(const m of mobs)if(m.def.spirit&&!m.tame&&Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2])<80)n++;if(n>=3)return;
  for(let k=0;k<6;k++){const a=Math.random()*6.283,r=22+Math.random()*26,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
    const c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;const top=c.hmap[((z&15)<<4)|(x&15)];
    const below=world.getBlock(x,top-1,z),here=world.getBlock(x,top,z);if(here||!SOLID[below]&&below!==B.WATER)continue;
    const bio=world.biomeAt(x,z),cands=SPT.filter(t=>SP_BIOMES[t].includes(bio));if(!cands.length)continue;
    let t=cands[(Math.random()*cands.length)|0];if(t==='minamo'&&below!==B.WATER&&Math.random()<0.5)continue;if(t==='pirika'&&skyState().day>0.5&&Math.random()<0.6)continue;
    const far=Math.hypot(x-spawnPoint[0],z-spawnPoint[2]),lv=clamp(1+Math.floor(far/250)+((Math.random()*4)|0),1,25);
    const m=addMob(t,x+0.5,top+(below===B.WATER?0.2:0),z+0.5,{});if(!m)return;m.lv=lv;m.maxHp=Math.round(SPIRITS[t].hp+(lv-1)*2.5);m.hp=m.maxHp;m.label=`野生の${SPIRITS[t].name} Lv${lv}`;return;}
}
// ---------------------------------------------------------------- party screen
function spCard(e,where){
  const S=SPIRITS[e.sp],E=EL[S.el],mx=spMaxHp(e),hpF=clamp(e.hp/mx,0,1),out=SPW.out===e.id;
  return `<div style="display:flex;gap:10px;align-items:center;background:#26313a;border-radius:6px;padding:8px;margin:6px 0;border:2px solid ${out?'#9fd':'transparent'}">
   <img src="${ICONS[I['EGG_SP_'+e.sp]]}" style="width:40px;height:40px;image-rendering:pixelated">
   <div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center"><input data-nm="${e.id}" value="${e.name.replace(/"/g,'&quot;')}" maxlength="12" style="width:7.5em;font-size:14px;padding:2px 4px;background:#11181d;border:1px solid #456;color:#fff;border-radius:3px">
     <span style="font-size:12px;color:${E.col}">${E.em}${E.jp}</span><span style="font-size:12px;color:#ccd">Lv${e.lv}</span>${out?'<span style="font-size:11px;color:#9fd">（外に出ている）</span>':''}</div>
    <div style="height:7px;background:#111;border-radius:3px;margin:5px 0 2px;overflow:hidden"><div style="height:100%;width:${hpF*100}%;background:${hpF>0.5?'#5adf6a':hpF>0.2?'#ffd23a':'#ff5a5a'}"></div></div>
    <div style="font-size:11px;color:#9ab">HP ${Math.ceil(e.hp)}/${mx}${e.hp<=0?'・たおれている':''}　けいけん ${e.xp}/${spNeed(e.lv)}</div>
    <div style="height:3px;background:#111;border-radius:2px;margin-top:2px;overflow:hidden"><div style="height:100%;width:${e.xp/spNeed(e.lv)*100}%;background:#4ab8ff"></div></div></div>
   <div style="display:flex;flex-direction:column;gap:4px">${where==='party'?`<button class="xb" style="width:auto!important;max-width:none;flex:none!important;padding:0 8px!important" data-out="${e.id}">${out?'もどす':'よびだす'}</button>`:''}
    <button class="xb" style="width:auto!important;max-width:none;flex:none!important;padding:0 8px!important" data-heal="${e.id}">回復</button>
    <button class="xb" style="width:auto!important;max-width:none;flex:none!important;padding:0 8px!important" data-mv="${e.id}">${where==='party'?'ボックスへ':'パーティへ'}</button>
    <button class="xb" style="width:auto!important;max-width:none;flex:none!important;padding:0 8px!important;background:#6a3a3a" data-rel="${e.id}">にがす</button></div></div>`;
}
function spRender(){
  const el=$('sp-body');if(!el)return;
  let h=`<div style="font-size:13px;color:#9ab;margin-bottom:4px">野生の精霊を弱らせて「封印の結晶」（ガラス4＋銅インゴット）を投げるとつかまえられます。回復にはりんご・パン・ベリーなどの食べ物を1つ使います。</div>`;
  h+=`<div style="font-size:15px;margin-top:8px">パーティ（${SPW.party.length}/6）</div>`+(SPW.party.length?SPW.party.map(e=>spCard(e,'party')).join(''):'<div style="color:#9ab;font-size:13px;margin:6px 0">まだ仲間がいません</div>');
  if(SPW.box.length)h+=`<div style="font-size:15px;margin-top:12px">ボックス（${SPW.box.length}）</div>`+SPW.box.map(e=>spCard(e,'box')).join('');
  h+=`<div style="font-size:15px;margin-top:14px">精霊ずかん</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;margin-top:6px">`+SPT.map(k=>{const S=SPIRITS[k],E=EL[S.el];
    return `<div style="background:#1f2930;border-radius:5px;padding:6px;font-size:12px;display:flex;gap:6px"><img src="${ICONS[I['EGG_SP_'+k]]}" style="width:28px;height:28px;image-rendering:pixelated"><div><b style="font-weight:normal;font-size:13px">${S.name}</b> <span style="color:${E.col}">${E.em}${E.jp}</span><br><span style="color:#aab">${S.desc}</span><br><span style="color:#8c8">つよい相手：${EL_STRONG[S.el].map(x=>EL[x].jp).join('・')}</span></div></div>`;}).join('')+'</div>';
  el.innerHTML=h;
  el.querySelectorAll('input[data-nm]').forEach(inp=>{inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')inp.blur();});inp.addEventListener('change',()=>{const e=spFind(+inp.dataset.nm);if(e){e.name=(inp.value.trim()||SPIRITS[e.sp].name).slice(0,12);SPW.dirty=true;if(SPW.mob&&SPW.out===e.id)SPW.mob.label=`${e.name} Lv${e.lv}`;}});});
  el.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{const id=+b.dataset.out;if(SPW.out===id)spRecall();else spSummon(id);spRender();});
  el.querySelectorAll('[data-heal]').forEach(b=>b.onclick=()=>{const e=spFind(+b.dataset.heal);if(!e)return;const mx=spMaxHp(e);if(e.hp>=mx){toast('元気いっぱいです');return;}
    let slot=-1;for(let i=0;i<inv.length;i++){const s=inv[i];if(s&&ITEMS[s.id]&&ITEMS[s.id].food){slot=i;break;}}
    if(slot<0&&mode!=='creative'){toast('食べ物を持っていません');return;}if(slot>=0&&mode!=='creative'){inv[slot].n--;if(inv[slot].n<=0)inv[slot]=null;invChanged();}
    e.hp=mx;if(SPW.mob&&SPW.out===e.id)SPW.mob.hp=SPW.mob.maxHp;SPW.dirty=true;toast(`${e.name}は元気になった！`);spRender();});
  el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const id=+b.dataset.mv;let i=SPW.party.findIndex(e=>e.id===id);
    if(i>=0){if(SPW.out===id)spRecall(true);SPW.box.push(SPW.party.splice(i,1)[0]);}else{if(SPW.party.length>=6){toast('パーティは6匹までです');return;}i=SPW.box.findIndex(e=>e.id===id);if(i>=0)SPW.party.push(SPW.box.splice(i,1)[0]);}
    SPW.dirty=true;spRender();});
  el.querySelectorAll('[data-rel]').forEach(b=>b.onclick=()=>{const id=+b.dataset.rel,e=spFind(id);if(!e||!confirm(`${e.name}をにがしますか？（もどってきません）`))return;if(SPW.out===id)spRecall(true);
    SPW.party=SPW.party.filter(x=>x.id!==id);SPW.box=SPW.box.filter(x=>x.id!==id);SPW.dirty=true;spRender();});
}
function openParty(){
  if(!xmodOn('spirits'))return;overlayCSS();
  if(!$('spparty')){const o=document.createElement('div');o.id='spparty';o.className='ovl';o.style.display='none';
    o.innerHTML=`<div class="pan" style="width:min(760px,96vw)"><div class="hd"><b>${ico('paw')} 精霊のパーティ</b><span style="flex:1"></span><button class="xb" id="sp-x">${ico('x')}</button></div><div id="sp-body" style="flex:1;overflow-y:auto;padding:10px 12px"></div></div>`;
    document.body.appendChild(o);$('sp-x').onclick=closeOverlay;o.addEventListener('pointerdown',ev=>{if(ev.target===o)closeOverlay();});}
  if(!openOverlay('spparty',()=>{spSave();}))return;spRender();
}
window.addEventListener('keydown',e=>{if(e.code==='KeyK'&&!e.repeat){if(state==='play'&&!(e.target&&e.target.tagName==='INPUT')){e.preventDefault();openParty();}else if(state==='overlay'&&OVL.id==='spparty'&&!(e.target&&e.target.tagName==='INPUT'))closeOverlay();}});
// ---------------------------------------------------------------- per frame
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||state==='loading')return;
  if(spKey()!==SPW.key){if(SPW.mob)spRecall(true);spLoad();}
  const on=xmodOn('spirits');let b=document.getElementById('t-party');
  if(on&&!b)b=addTopButton('t-party','paw','精霊のパーティ',openParty);if(b)b.style.display=on?'':'none';
  if(!on){if(SPW.mob)spRecall(true);return;}
  if(state==='play'||state==='overlay'||state==='inventory'||state==='container'){spProjTick(dt);spAI(dt);spWildTick(dt);}
  // party members resting in their crystals slowly get better; fallen ones wake up after a while
  SPW.regT=(SPW.regT||0)-dt;if(SPW.regT<=0){SPW.regT=8;for(const e of SPW.party.concat(SPW.box)){if(SPW.out===e.id)continue;const mx=spMaxHp(e);if(e.hp<mx){e.hp=e.hp<=0?(e.down=(e.down||0)+8)>=120?(e.down=0,1):0:Math.min(mx,e.hp+1);SPW.dirty=true;}}}
  SPW.saveT-=dt;if(SPW.dirty&&SPW.saveT<=0){SPW.saveT=8;spSave();}
  // little status of the partner on screen
  const c=SPW.mob,e=SPW.out&&spFind(SPW.out);
  if(!SPW.hud){const h=document.createElement('div');h.id='sp-hud';h.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--slot,46px)*2.6 + 18px);z-index:3;pointer-events:none;font-size:12px;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,0.3);padding:2px 8px;border-radius:4px;white-space:nowrap';document.body.appendChild(h);SPW.hud=h;}
  const txt=c&&e&&state!=='title'&&!document.body.classList.contains('nohud')?`${EL[SPIRITS[e.sp].el].em} ${icoEsc(e.name)} Lv${e.lv}　HP ${Math.ceil(c.hp)}/${c.maxHp}　けいけん ${e.xp}/${spNeed(e.lv)}`:'';
  if(SPW.hud._t!==txt){SPW.hud._t=txt;SPW.hud.innerHTML=txt;SPW.hud.style.display=txt?'block':'none';}
});

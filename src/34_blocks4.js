// ================================================================ block families (ids 512+): colours, wood sets, stone sets, copper, minerals, nature, workshop
let NB=512;
function nb(key){const id=NB++;if(key)B[key]=id;return id;}
const SLABMAT={},STRIP={},GROW=new Uint16Array(BLK_MAX),GROWT=new Float32Array(BLK_MAX),FASTFURN={},POWDER2CONC={},FAMILY={};
const COLOR_JP=c=>c[1]+(c[1]==='空色'?'の':'色の');
const WOOL_OF={WHITE:'WOOL_W',ORANGE:'WOOL_O',MAGENTA:'WOOL_M',LIGHT_BLUE:'WOOL_LB',YELLOW:'WOOL_Y',LIME:'WOOL_LM',PINK:'WOOL_PK',GRAY:'WOOL_GR',LIGHT_GRAY:'WOOL_LG',
  CYAN:'WOOL_C',PURPLE:'WOOL_P',BLUE:'WOOL_B',BROWN:'WOOL_BR',GREEN:'WOOL_G',RED:'WOOL_R',BLACK:'WOOL_K'};
const OLD_TERRA={ORANGE:'TERRA_ORANGE',YELLOW:'TERRA_YELLOW',RED:'TERRA_RED',WHITE:'TERRA_WHITE',BROWN:'TERRA_BROWN'};
// a hidden variant of a base block (other facing, open state, upper half...)
function vdef(base,o){const id=nb(),b=BLOCKS[base];def(id,b.name,Object.assign({},b,{id,inv:false,base,drop:b.drop===undefined?base:b.drop,pv:undefined,vars:undefined,onPlace:undefined},o));return id;}
function mk(key,name,o){const id=nb(key);def(id,name,o);return id;}
const SH=(shape,o)=>Object.assign({opaque:false,shape},o);
// ---- shaped families from any material block
function slabOf(mat,key,name){const m=BLOCKS[mat],o={tiles:m.tiles,hard:m.hard,tool:m.tool,tier:m.tier,sound:m.sound,cat:'shape'};
  const bot=mk(key+'_SLAB',name+'のハーフブロック',SH('slab',o));const top=vdef(bot,{shape:'slabtop'});
  BLOCKS[bot].pv=(x,y,z,h)=>h.fy>0.5&&h.ny!==1?top:bot;SLABMAT[bot]=SLABMAT[top]={bot,top,full:mat};
  shaped(['MMM'],{M:mat},bot,6);return bot;}
function stairsOf(mat,key,name){const m=BLOCKS[mat],o={tiles:m.tiles,hard:m.hard,tool:m.tool,tier:m.tier,sound:m.sound,cat:'shape',f:0};
  const s=mk(key+'_STAIRS',name+'の階段',SH('stairs',o)),v=[s];for(let f=1;f<4;f++)v.push(vdef(s,{f}));BLOCKS[s].vars=v;BLOCKS[s].pv=()=>v[yawFacing()];
  shaped(['M  ','MM ','MMM'],{M:mat},s,4);return s;}
function wallOf(mat,key,name){const m=BLOCKS[mat];const w=mk(key+'_WALL',name+'の塀',SH('wall',{tiles:m.tiles,hard:m.hard,tool:m.tool,tier:m.tier,sound:m.sound,cat:'shape'}));
  shaped(['MMM','MMM'],{M:mat},w,6);return w;}
function stoneSet(mat,key,name,wall){FAMILY[mat]={slab:slabOf(mat,key,name),stairs:stairsOf(mat,key,name)};if(wall)FAMILY[mat].wall=wallOf(mat,key,name);}
// ---- doors, trapdoors, gates (open/close by hand; iron ones by redstone)
function doorOf(key,name,tTop,tBot,o){
  const base=mk(key+'_DOOR',name,SH('door',Object.assign({tiles:tBot,icon:tTop,cutout:true,f:0,open:false,half:0,door:true,cat:'shape'},o)));const v=[];
  for(let f=0;f<4;f++)for(let op=0;op<2;op++)for(let half=0;half<2;half++){if(!f&&!op&&!half){v.push(base);continue;}v.push(vdef(base,{f,open:!!op,half,tiles:half?tTop:tBot,drop:half?null:base}));}
  for(const id of v)BLOCKS[id].vars=v;
  BLOCKS[base].pv=(x,y,z)=>{const up=world.getBlock(x,y+1,z);if(y+1>=H||(up&&!CROSS[up]&&!LIQUID[up]))return-1;return v[yawFacing()*4];};
  for(const id of v)if(!BLOCKS[id].half)BLOCKS[id].onPlace=(x,y,z,id)=>{const b=BLOCKS[id];world.setBlock(x,y+1,z,v[b.f*4+(b.open?2:0)+1]);};
  return base;}
function trapOf(key,name,tile,o){
  const base=mk(key+'_TRAPDOOR',name,SH('trapdoor',Object.assign({tiles:tile,icon:tile,cutout:true,f:0,open:false,trap:true,cat:'shape'},o)));const v=[];
  for(let f=0;f<4;f++)for(let op=0;op<2;op++)v.push(!f&&!op?base:vdef(base,{f,open:!!op}));for(const id of v)BLOCKS[id].vars=v;
  BLOCKS[base].pv=()=>v[yawFacing()*2];return base;}
function gateOf(key,name,tile){
  const base=mk(key+'_GATE',name,SH('gate',{tiles:tile,sound:'wood',hard:2,tool:'axe',f:0,open:false,gate:true,cat:'shape'}));
  const v=[base,vdef(base,{open:true}),vdef(base,{f:2}),vdef(base,{f:2,open:true})];for(const id of v)BLOCKS[id].vars=v;
  BLOCKS[base].pv=()=>yawFacing()<2?v[0]:v[2];return base;}
// flip a door / trapdoor / gate
function toggleOpenable(x,y,z,id,silent){
  const b=BLOCKS[id],v=b.vars;if(!v)return false;
  if(b.door){const want=v[b.f*4+(b.open?0:2)+b.half];world.setBlock(x,y,z,want);const oy=b.half?y-1:y+1,o=world.getBlock(x,oy,z);
    if(BLOCKS[o]&&BLOCKS[o].vars===v)world.setBlock(x,oy,z,v[b.f*4+(b.open?0:2)+(1-b.half)]);}
  else if(b.trap)world.setBlock(x,y,z,v[b.f*2+(b.open?0:1)]);
  else if(b.gate){let f=b.f;if(!b.open){f=yawFacing()<2?0:2;}world.setBlock(x,y,z,v[(f?2:0)+(b.open?0:1)]);}
  if(!silent&&sfx.door)sfx.door([x+0.5,y+0.5,z+0.5],!b.open);else if(!silent)sfx.place(id,[x+0.5,y+0.5,z+0.5]);
  return true;}
// iron doors and trapdoors follow redstone
function updateDoorsAround(x,y,z){
  for(let dz=-2;dz<=2;dz++)for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy,Z=z+dz,id=world.getBlock(X,Y,Z),b=BLOCKS[id];
    if(!b||!b.iron||(b.door&&b.half))continue;const p=poweredAt(X,Y,Z)||(b.door&&poweredAt(X,Y+1,Z));if(p!==!!b.open)toggleOpenable(X,Y,Z,id);}
}
// ---- beds: two blocks long (foot where you click, head one block further on), pillow at the far end
const BED_ROT=[1,3,2,0];
function bedOf(k,name){
  const sd=T['BED_SIDE_'+k],tl=(top)=>[sd,sd,top,T.PLANKS,sd,sd];
  const base=mk('BED_'+k,name,SH('bed',{tiles:tl(T['BED_FOOT_'+k]),icon:T['BED_ICON_'+k],sound:'cloth',hard:0.2,bed:true,f:0,head:false,rot:BED_ROT[0],cat:'func'}));const v=[];
  for(let f=0;f<4;f++)for(let h=0;h<2;h++)v.push(!f&&!h?base:vdef(base,{f,head:!!h,rot:BED_ROT[f],tiles:tl(T[(h?'BED_HEAD_':'BED_FOOT_')+k]),drop:base}));
  for(const id of v)BLOCKS[id].vars=v;
  BLOCKS[base].pv=(x,y,z)=>{const f=yawFacing(),[dx,dz]=FDIR[f],c=world.getBlock(x+dx,y,z+dz),under=world.getBlock(x+dx,y-1,z+dz);
    if((c&&!CROSS[c]&&!LIQUID[c])||!SOLID[under]){toast('ベッドを置くには縦に2ブロック分の場所が必要です');return-1;}return v[f*2];};
  for(let f=0;f<4;f++)BLOCKS[v[f*2]].onPlace=(x,y,z)=>{const[dx,dz]=FDIR[f];world.setBlock(x+dx,y,z+dz,v[f*2+1]);};
  return base;}
// the other half of a bed
function bedPartner(x,y,z,id){const b=BLOCKS[id];if(!b||!b.bed)return null;const[dx,dz]=FDIR[b.f],s=b.head?-1:1;return[x+dx*s,y,z+dz*s];}
// ---- blocks with a front face (blast furnace, smoker, carved pumpkin, ...)
function facedBlock(key,name,top,side,front,o){
  const fac=(f)=>{const t=[side,side,top,top,side,side];t[f]=front;return t;};
  const base=mk(key,name,Object.assign({tiles:fac(5),ft:[top,side,front],facing:5},o));const b=BLOCKS[base];b.variants=[base];
  for(const f of[0,4,1]){const id=vdef(base,{tiles:fac(f),facing:f,variants:undefined});b.variants.push(id);}
  return base;}
function defineBlocks4(){
  const N='nature',D='deco',F='func',C='color';
  // ---------------- colours
  def(nb('WOOL_M'),'赤紫色の羊毛',{tiles:T.WOOL_M,sound:'cloth',hard:0.8,cat:C});def(nb('WOOL_LM'),'黄緑色の羊毛',{tiles:T.WOOL_LM,sound:'cloth',hard:0.8,cat:C});
  def(nb('WOOL_LG'),'薄灰色の羊毛',{tiles:T.WOOL_LG,sound:'cloth',hard:0.8,cat:C});def(nb('WOOL_C'),'青緑色の羊毛',{tiles:T.WOOL_C,sound:'cloth',hard:0.8,cat:C});
  for(const k in WOOL_OF)BLOCKS[B[WOOL_OF[k]]].cat=C;
  mk('GLASS_PANE','板ガラス',SH('pane',{tiles:T.GLASS,cutout:true,glassy:true,sound:'glass',hard:0.3,drop:null,cat:D}));
  mk('CANDLE','ろうそく',SH('candle',{tiles:T.CANDLE_PLAIN,icon:T.CANDLE_PLAIN,light:6,sound:'cloth',hard:0.1,cat:D}));
  for(const c of COLORS16){const[k]=c,jp=COLOR_JP(c);
    mk('CONCRETE_'+k,jp+'コンクリート',{tiles:T['CONCRETE_'+k],hard:1.8,tool:'pick',tier:1,cat:C});
    mk('POWDER_'+k,jp+'コンクリートパウダー',{tiles:T['POWDER_'+k],hard:0.5,tool:'shovel',sound:'sand',cat:C});POWDER2CONC[B['POWDER_'+k]]=B['CONCRETE_'+k];
    if(OLD_TERRA[k]){B['TC_'+k]=B[OLD_TERRA[k]];BLOCKS[B[OLD_TERRA[k]]].cat=C;}else mk('TC_'+k,jp+'テラコッタ',{tiles:T['TC_'+k],hard:1.25,tool:'pick',tier:1,cat:C});
    mk('GLAZED_'+k,jp+'彩釉テラコッタ',{tiles:T['GLAZED_'+k],hard:1.4,tool:'pick',tier:1,cat:C});
    mk('SGLASS_'+k,jp+'色付きガラス',{tiles:T['SGLASS_'+k],opaque:false,trans:true,glassy:true,sound:'glass',hard:0.3,drop:null,cat:C});
    mk('SPANE_'+k,jp+'色付き板ガラス',SH('pane',{tiles:T['SGLASS_'+k],cutout:true,glassy:true,sound:'glass',hard:0.3,drop:null,cat:C}));
    mk('CARPET_'+k,jp+'カーペット',SH('carpet',{tiles:T[WOOL_OF[k]]===undefined?T.WOOL_W:T[WOOL_OF[k]],sound:'cloth',hard:0.1,cat:C}));
    bedOf(k,jp+'ベッド');
    mk('CANDLE_'+k,jp+'ろうそく',SH('candle',{tiles:T['CANDLE_'+k],icon:T['CANDLE_'+k],light:6,sound:'cloth',hard:0.1,cat:C}));
  }
  // ---------------- woods
  const WOOD_IDS={OAK:['LOG','PLANKS','LEAVES','LOG_SIDE','LOG_TOP'],SPRUCE:['SPRUCE_LOG','SPRUCE_PLANKS','SPRUCE_LEAVES','SPRUCE_SIDE','SPRUCE_TOP'],BIRCH:['BIRCH_LOG','BIRCH_PLANKS','BIRCH_LEAVES','BIRCH_SIDE','BIRCH_TOP'],
    CRIMSON:['CRIMSON_STEM','CRIMSON_PLANKS',null,'CRIMSON_STEM_SIDE','CRIMSON_STEM_TOP'],WARPED:['WARPED_STEM','WARPED_PLANKS',null,'WARPED_STEM_SIDE','WARPED_STEM_TOP']};
  for(const w of WOODS){const[k,jp]=w;let ids=WOOD_IDS[k];const nether=k==='CRIMSON'||k==='WARPED';
    if(!ids)ids=[k+'_LOG',k+'_PLANKS',k+'_LEAVES',k+'_LOG_SIDE',k+'_LOG_TOP'];
    if(k==='BAMBOO'){mk('BAMBOO_BLOCK','竹ブロック',{tiles:[T.BAMBOO_BLOCK_TOP,T.BAMBOO_BLOCK_TOP,T.BAMBOO_BLOCK_SIDE],sound:'wood',hard:2,tool:'axe',cat:N});
      mk('BAMBOO_PLANKS','竹の板',{tiles:T.BAMBOO_PLANKS,sound:'wood',hard:2,tool:'axe'});mk('BAMBOO_MOSAIC','竹のモザイク',{tiles:T.BAMBOO_MOSAIC,sound:'wood',hard:2,tool:'axe'});
      ids=['BAMBOO_BLOCK','BAMBOO_PLANKS',null,'BAMBOO_BLOCK_SIDE','BAMBOO_BLOCK_TOP'];}
    else if(B[ids[0]]===undefined){
      mk(ids[0],jp+'の原木',{tiles:[T[ids[4]],T[ids[4]],T[ids[3]]],sound:'wood',hard:2,tool:'axe',cat:N});mk(ids[1],jp+'の板',{tiles:T[ids[1]],sound:'wood',hard:2,tool:'axe'});
      mk(ids[2],jp+'の葉',{tiles:T[ids[2]],opaque:false,cutout:true,sound:'grass',hard:0.2,drop:leafDrop(B.SAPLING_OAK,false),cat:N});
      shapeless([B[ids[0]]],B[ids[1]],4);SMELT[B[ids[0]]]=I.COAL;FUEL[B[ids[0]]]=7.5;FUEL[B[ids[1]]]=7.5;}
    const log=B[ids[0]],pl=B[ids[1]],jn=k==='WARPED'?'歪んだ':jp+'の',pn=k==='WARPED'?'歪んだ木材':k==='CRIMSON'?'真紅の木材':jp,stemName=nether?'菌糸':'木',ln=nether?'幹':'原木';
    if(k!=='BAMBOO'){
      const st=mk('STRIP_'+k+'_LOG','樹皮を剥いだ'+jn+ln,{tiles:[T['STRIP_'+k+'_TOP'],T['STRIP_'+k+'_TOP'],T['STRIP_'+k+'_SIDE']],sound:'wood',hard:2,tool:'axe',cat:N});
      const wd=mk(k+'_WOOD',jn+stemName,{tiles:T[ids[3]],sound:'wood',hard:2,tool:'axe',cat:N});
      const sw=mk('STRIP_'+k+'_WOOD','樹皮を剥いだ'+jn+stemName,{tiles:T['STRIP_'+k+'_SIDE'],sound:'wood',hard:2,tool:'axe',cat:N});
      STRIP[log]=st;STRIP[wd]=sw;shaped(['LL','LL'],{L:log},wd,3);shapeless([st],pl,4);shapeless([wd],pl,4);shapeless([sw],pl,4);
      if(!nether){FUEL[st]=FUEL[wd]=FUEL[sw]=7.5;SMELT[st]=SMELT[wd]=SMELT[sw]=I.COAL;}}
    const pt=T[ids[1]];
    const slab=slabOf(pl,k+'_P',pn),stairs=stairsOf(pl,k+'_P',pn);
    const fence=mk(k+'_FENCE',jn+'フェンス',SH('fence',{tiles:pt,sound:'wood',hard:2,tool:'axe',cat:'shape'}));
    const gate=gateOf(k,jn+'フェンスゲート',pt);
    const door=doorOf(k,jn+'ドア',T['DOOR_'+k+'_TOP'],T['DOOR_'+k+'_BOT'],{sound:'wood',hard:3,tool:'axe'});
    const trap=trapOf(k,jn+'トラップドア',T['TRAP_'+k],{sound:'wood',hard:3,tool:'axe'});
    shaped(['PSP','PSP'],{P:pl,S:I.STICK},fence,3);shaped(['SPS','SPS'],{P:pl,S:I.STICK},gate);shaped(['PP','PP','PP'],{P:pl},door,3);shaped(['PPP','PPP'],{P:pl},trap,2);
    if(!nether)for(const id of[slab,stairs,fence,gate,door,trap])FUEL[id]=id===slab?3.75:7.5;
    FAMILY[pl]={slab,stairs,fence,gate,door,trap};if(!PLANKS_ANY.includes(pl))PLANKS_ANY.push(pl);if(!LOG_ANY.includes(log))LOG_ANY.push(log);
  }
  // ---------------- stones
  const st=(key,name,tiles,o)=>mk(key,name,Object.assign({tiles,hard:1.5,tool:'pick',tier:1},o||{}));
  st('ANDESITE','安山岩',T.ANDESITE,{cat:N});st('P_ANDESITE','磨かれた安山岩',T.P_ANDESITE);st('DIORITE','閃緑岩',T.DIORITE,{cat:N});st('P_DIORITE','磨かれた閃緑岩',T.P_DIORITE);
  st('GRANITE','花崗岩',T.GRANITE,{cat:N});st('P_GRANITE','磨かれた花崗岩',T.P_GRANITE);
  st('MOSSY_STONEBRICK','苔むした石レンガ',T.MOSSY_STONEBRICK);st('CRACKED_STONEBRICK','ひび割れた石レンガ',T.CRACKED_STONEBRICK);st('CHISELED_STONEBRICK','模様入りの石レンガ',T.CHISELED_STONEBRICK);
  st('P_DEEPSLATE','磨かれた深層岩',T.P_DEEPSLATE,{hard:3.5});st('DS_BRICKS','深層岩レンガ',T.DS_BRICKS,{hard:3.5});st('CRACKED_DS_BRICKS','ひび割れた深層岩レンガ',T.CRACKED_DS_BRICKS,{hard:3.5});
  st('DS_TILES','深層岩タイル',T.DS_TILES,{hard:3.5});st('CHISELED_DS','模様入りの深層岩',T.CHISELED_DS,{hard:3.5});
  st('P_TUFF','磨かれた凝灰岩',T.P_TUFF);st('TUFF_BRICKS','凝灰岩レンガ',T.TUFF_BRICKS);st('CHISELED_TUFF','模様入りの凝灰岩',T.CHISELED_TUFF);
  st('PACKED_MUD','固めた泥',T.PACKED_MUD,{hard:1,tool:null,tier:0,sound:'grass'});st('MUD_BRICKS','泥レンガ',T.MUD_BRICKS);
  st('P_BLACKSTONE','磨かれたブラックストーン',T.P_BLACKSTONE);st('PB_BRICKS','磨かれたブラックストーンレンガ',T.PB_BRICKS);st('CRACKED_PB_BRICKS','ひび割れたブラックストーンレンガ',T.CRACKED_PB_BRICKS);
  st('CHISELED_PB','模様入りのブラックストーン',T.CHISELED_PB);st('GILDED_BS','きらめくブラックストーン',T.GILDED_BS,{drop:()=>Math.random()<0.1?[[I.GOLD_NUGGET,2+((Math.random()*4)|0)]]:[[B.GILDED_BS,1]]});
  st('RED_SANDSTONE','赤い砂岩',[T.RED_SANDSTONE_TOP,T.RED_SANDSTONE_TOP,T.RED_SANDSTONE_SIDE],{hard:0.8,cat:N});st('CUT_SANDSTONE','研がれた砂岩',T.CUT_SANDSTONE,{hard:0.8});
  st('CUT_RED_SANDSTONE','研がれた赤い砂岩',T.CUT_RED_SANDSTONE,{hard:0.8});st('CHISELED_SANDSTONE','模様入りの砂岩',T.CHISELED_SANDSTONE,{hard:0.8});st('CHISELED_RED_SANDSTONE','模様入りの赤い砂岩',T.CHISELED_RED_SANDSTONE,{hard:0.8});
  st('SMOOTH_SANDSTONE','なめらかな砂岩',T.SMOOTH_SANDSTONE,{hard:2});st('SMOOTH_RED_SANDSTONE','なめらかな赤い砂岩',T.SMOOTH_RED_SANDSTONE,{hard:2});
  st('SMOOTH_QUARTZ','なめらかな石英ブロック',T.SMOOTH_QUARTZ,{hard:2});st('QUARTZ_BRICKS','石英レンガ',T.QUARTZ_BRICKS,{hard:0.8});st('QUARTZ_PILLAR','石英の柱',[T.QUARTZ_PILLAR_TOP,T.QUARTZ_PILLAR_TOP,T.QUARTZ_PILLAR_SIDE],{hard:0.8});
  st('CHISELED_QUARTZ','模様入りの石英ブロック',T.CHISELED_QUARTZ,{hard:0.8});
  st('PRISMARINE','プリズマリン',T.PRISMARINE);st('PRISMARINE_BRICKS','プリズマリンレンガ',T.PRISMARINE_BRICKS);st('DARK_PRISMARINE','ダークプリズマリン',T.DARK_PRISMARINE);
  mk('SEA_LANTERN','シーランタン',{tiles:T.SEA_LANTERN,light:15,sound:'glass',hard:0.3,cat:D});
  st('PURPUR_PILLAR','プルプァの柱',[T.PURPUR_PILLAR_TOP,T.PURPUR_PILLAR_TOP,T.PURPUR_PILLAR_SIDE]);
  st('CRACKED_NETHER_BRICKS','ひび割れたネザーレンガ',T.CRACKED_NETHER_BRICKS,{hard:2});st('CHISELED_NETHER_BRICKS','模様入りのネザーレンガ',T.CHISELED_NETHER_BRICKS,{hard:2});
  st('SMOOTH_BASALT','なめらかな玄武岩',T.SMOOTH_BASALT,{hard:1.25});st('P_BASALT','磨かれた玄武岩',[T.P_BASALT_TOP,T.P_BASALT_TOP,T.P_BASALT_SIDE],{hard:1.25});
  // copper: four ages, cut, grates, bulbs
  const CU_JP=['','風化した','錆びた','酸化した'];B.CU_0=B.COPPER_BLOCK;BLOCKS[B.COPPER_BLOCK].tiles=T.CU_0;
  for(let i=0;i<4;i++){if(i)st('CU_'+i,CU_JP[i]+'銅ブロック',T['CU_'+i],{hard:3,tier:1});st('CUT_CU_'+i,CU_JP[i]+'切り込み入りの銅',T['CUT_CU_'+i],{hard:3,tier:1});
    st('CU_GRATE_'+i,CU_JP[i]+'銅の格子',T['CU_GRATE_'+i],{hard:3,tier:1,opaque:false,cutout:true,cat:D});st('CU_BULB_'+i,CU_JP[i]+'銅の電球',T['CU_BULB_'+i],{hard:3,tier:1,light:[15,12,8,4][i],cat:D});}
  for(let i=0;i<3;i++)for(const k of['CU_','CUT_CU_','CU_GRATE_','CU_BULB_']){GROW[B[k+i]]=B[k+(i+1)];GROWT[B[k+i]]=900;}
  // minerals and ores
  const ORE_T=(o)=>Object.assign({hard:3,tool:'pick',cat:N},o);
  st('EMERALD_BLOCK','エメラルドブロック',T.EMERALD_BLOCK,{hard:5,tier:2});st('LAPIS_BLOCK','ラピスラズリブロック',T.LAPIS_BLOCK,{hard:3,tier:1});st('NETHERITE_BLOCK','ネザライトブロック',T.NETHERITE_BLOCK,{hard:50,tier:3});
  st('RAW_IRON_BLOCK','鉄の原石ブロック',T.RAW_IRON_BLOCK,{hard:5,tier:1});st('RAW_GOLD_BLOCK','金の原石ブロック',T.RAW_GOLD_BLOCK,{hard:5,tier:2});st('RAW_COPPER_BLOCK','銅の原石ブロック',T.RAW_COPPER_BLOCK,{hard:5,tier:1});
  mk('EMERALD_ORE','エメラルド鉱石',ORE_T({tiles:T.EMERALD_ORE,tier:2,drop:()=>[[I.EMERALD,1]]}));mk('LAPIS_ORE','ラピスラズリ鉱石',ORE_T({tiles:T.LAPIS_ORE,tier:1,drop:()=>[[I.LAPIS,4+((Math.random()*5)|0)]]}));
  mk('REDSTONE_ORE','レッドストーン鉱石',ORE_T({tiles:T.REDSTONE_ORE,tier:2,drop:()=>[[I.REDSTONE,4+((Math.random()*2)|0)]]}));
  mk('DS_EMERALD','深層エメラルド鉱石',ORE_T({tiles:T.DS_EMERALD,hard:4.5,tier:2,drop:()=>[[I.EMERALD,1]]}));mk('DS_LAPIS','深層ラピスラズリ鉱石',ORE_T({tiles:T.DS_LAPIS,hard:4.5,tier:1,drop:()=>[[I.LAPIS,4+((Math.random()*5)|0)]]}));
  mk('DS_REDSTONE','深層レッドストーン鉱石',ORE_T({tiles:T.DS_REDSTONE,hard:4.5,tier:2,drop:()=>[[I.REDSTONE,4+((Math.random()*2)|0)]]}));
  DS_ORE[B.EMERALD_ORE]=B.DS_EMERALD;DS_ORE[B.LAPIS_ORE]=B.DS_LAPIS;DS_ORE[B.REDSTONE_ORE]=B.DS_REDSTONE;
  // stone families: slab, stairs (and wall)
  const SETS=[['STONE','石',0],['COBBLE','丸石',1],['MOSSY','苔むした丸石',1],['STONEBRICK','石レンガ',1],['MOSSY_STONEBRICK','苔むした石レンガ',1],['SMOOTH_STONE','なめらかな石',0],['BRICK','レンガ',1],
    ['SANDSTONE','砂岩',1],['SMOOTH_SANDSTONE','なめらかな砂岩',0],['CUT_SANDSTONE','研がれた砂岩',0],['RED_SANDSTONE','赤い砂岩',1],['SMOOTH_RED_SANDSTONE','なめらかな赤い砂岩',0],
    ['ANDESITE','安山岩',1],['P_ANDESITE','磨かれた安山岩',0],['DIORITE','閃緑岩',1],['P_DIORITE','磨かれた閃緑岩',0],['GRANITE','花崗岩',1],['P_GRANITE','磨かれた花崗岩',0],
    ['COBBLED_DEEPSLATE','深層岩の丸石',1],['P_DEEPSLATE','磨かれた深層岩',1],['DS_BRICKS','深層岩レンガ',1],['DS_TILES','深層岩タイル',1],['TUFF','凝灰岩',1],['P_TUFF','磨かれた凝灰岩',1],['TUFF_BRICKS','凝灰岩レンガ',1],
    ['MUD_BRICKS','泥レンガ',1],['BLACKSTONE','ブラックストーン',1],['P_BLACKSTONE','磨かれたブラックストーン',1],['PB_BRICKS','ブラックストーンレンガ',1],['NETHER_BRICKS','ネザーレンガ',1],['RED_NETHER_BRICKS','赤いネザーレンガ',1],
    ['QUARTZ','石英',0],['SMOOTH_QUARTZ','なめらかな石英',0],['PRISMARINE','プリズマリン',1],['PRISMARINE_BRICKS','プリズマリンレンガ',0],['DARK_PRISMARINE','ダークプリズマリン',0],['PURPUR','プルプァ',0],['END_BRICKS','エンドストーンレンガ',1],
    ['CUT_CU_0','切り込み入りの銅',0],['CUT_CU_1','風化した切り込み入りの銅',0],['CUT_CU_2','錆びた切り込み入りの銅',0],['CUT_CU_3','酸化した切り込み入りの銅',0],['BAMBOO_MOSAIC','竹のモザイク',0]];
  for(const[k,jp,w]of SETS)stoneSet(B[k],k,jp,w);
  for(let i=0;i<3;i++)for(const s of['slab','stairs']){const a=FAMILY[B['CUT_CU_'+i]][s],b2=FAMILY[B['CUT_CU_'+(i+1)]][s];GROW[a]=b2;GROWT[a]=900;if(s==='slab'){GROW[SLABMAT[a].top]=SLABMAT[b2].top;GROWT[SLABMAT[a].top]=900;}
    if(s==='stairs')for(let f=1;f<4;f++){GROW[BLOCKS[a].vars[f]]=BLOCKS[b2].vars[f];GROWT[BLOCKS[a].vars[f]]=900;}}
  // ---------------- nature
  mk('DIRT_PATH','土の道',{tiles:[T.PATH_TOP,T.DIRT,T.PATH_SIDE],sound:'grass',hard:0.65,tool:'shovel',drop:B.DIRT,cat:N});
  mk('COARSE_DIRT','粗い土',{tiles:T.COARSE_DIRT,sound:'grass',hard:0.5,tool:'shovel',cat:N});mk('ROOTED_DIRT','根付いた土',{tiles:T.ROOTED_DIRT,sound:'grass',hard:0.5,tool:'shovel',cat:N});
  mk('FARMLAND','耕地',{tiles:[T.FARM_DRY,T.DIRT,T.DIRT],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:N});
  mk('FARMLAND_WET','湿った耕地',{tiles:[T.FARM_WET,T.DIRT,T.DIRT],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,inv:false,base:B.FARMLAND});
  mk('SNOW_LAYER','雪',SH('snow',{tiles:T.SNOW_LAYER,sound:'snow',hard:0.1,tool:'shovel',cat:N}));mk('POWDER_SNOW','粉雪',{tiles:T.POWDER_SNOW,solid:false,sound:'snow',hard:0.25,cat:N});
  mk('BLUE_ICE','青氷',{tiles:T.BLUE_ICE,hard:2.8,tool:'pick',sound:'glass',cat:N});
  mk('HAY','干し草の俵',{tiles:[T.HAY_TOP,T.HAY_TOP,T.HAY_SIDE],sound:'grass',hard:0.5,cat:N});mk('BONE_BLOCK','骨ブロック',{tiles:[T.BONE_TOP,T.BONE_TOP,T.BONE_SIDE],hard:2,tool:'pick',cat:N});
  mk('HONEYCOMB_BLOCK','ハニカムブロック',{tiles:T.HONEYCOMB_BLOCK,hard:0.6,sound:'cloth',cat:N});mk('HONEY_BLOCK','ハチミツブロック',{tiles:T.HONEY_BLOCK,opaque:false,trans:true,glassy:true,hard:0.1,sound:'slime',cat:N});
  mk('SLIME_BLOCK','スライムブロック',{tiles:T.SLIME_BLOCK,opaque:false,trans:true,glassy:true,hard:0.1,sound:'slime',cat:N});
  mk('SPONGE','スポンジ',{tiles:T.SPONGE,hard:0.6,sound:'grass',cat:N});mk('WET_SPONGE','濡れたスポンジ',{tiles:T.WET_SPONGE,hard:0.6,sound:'grass',cat:N});
  mk('COBWEB','クモの巣',plant({tiles:T.COBWEB,hard:4,tool:'sword',drop:()=>[[I.STRING,1]]}));mk('DRIED_KELP_BLOCK','乾燥した昆布ブロック',{tiles:T.KELP_BLOCK,hard:0.5,sound:'grass',cat:N});
  facedBlock('CARVED_PUMPKIN','くり抜かれたカボチャ',T.PUMPKIN_TOP,T.PUMPKIN_SIDE,T.PUMPKIN_CARVED,{sound:'wood',hard:1,tool:'axe',cat:N});
  facedBlock('JACK_O','ジャック・オ・ランタン',T.PUMPKIN_TOP,T.PUMPKIN_SIDE,T.JACK_O,{sound:'wood',hard:1,tool:'axe',light:15,cat:D});
  mk('BERRY_BUSH','スイートベリーの低木',plant({tiles:T.BERRY_BUSH,drop:()=>[[I.SWEET_BERRIES,1+((Math.random()*2)|0)]]}));
  const CROPS=[['WHEAT','小麦',4,()=>I.WHEAT,()=>I.WHEAT_SEEDS],['CARROTS','ニンジン',4,()=>I.CARROT,()=>I.CARROT],['POTATOES','ジャガイモ',4,()=>I.POTATO,()=>I.POTATO],['BEETS','ビートルート',4,()=>I.BEETROOT,()=>I.BEET_SEEDS],['WART','ネザーウォート',3,()=>I.NETHER_WART,()=>I.NETHER_WART]];
  for(const[k,jp,n,ripe,seed]of CROPS){let prev=0;for(let s=0;s<n;s++){const last=s===n-1;
    const id=mk(k+'_'+s,jp+(last?'':'（成長中）'),plant({tiles:T[k+'_'+s],inv:false,crop:k,drop:()=>{if(!last)return[[seed(),1]];const out=[[ripe(),k==='WHEAT'||k==='BEETS'?1:2+((Math.random()*3)|0)]];if(k==='WHEAT'||k==='BEETS')out.push([seed(),1+((Math.random()*3)|0)]);if(k==='WART')out[0][1]=2+((Math.random()*3)|0);return out;}}));
    if(prev){GROW[prev]=id;GROWT[prev]=k==='WART'?70:45;}prev=id;}}
  const tall=(k,jp,o)=>{const lo=mk(k,jp,plant(Object.assign({tiles:T[k+'_L'],icon:T[k+'_U']},o||{})));const up=vdef(lo,{tiles:T[k+'_U'],drop:null,upper:true});
    BLOCKS[lo].pair=up;BLOCKS[up].pair=lo;BLOCKS[lo].pv=(x,y,z)=>{const a=world.getBlock(x,y+1,z);return a&&!CROSS[a]?-1:lo;};BLOCKS[lo].onPlace=(x,y,z)=>world.setBlock(x,y+1,z,up);return lo;};
  tall('SUNFLOWER','ヒマワリ');tall('LILAC','ライラック');tall('ROSE_BUSH','バラの低木');tall('PEONY','ボタン');tall('TALL_GRASS2','背の高い草',{drop:null});tall('LARGE_FERN','大きなシダ',{drop:null});
  for(const[k,jp]of[['BLUE_ORCHID','ヒスイラン'],['AZURE_BLUET','ヒナソウ'],['WITHER_ROSE','黒いバラ'],['TORCHFLOWER','トーチフラワー']])mk(k,jp,plant({tiles:T[k]}));
  mk('SPORE_BLOSSOM','胞子の花',plant({tiles:T.SPORE_BLOSSOM}));mk('HANGING_ROOTS','垂れ根',plant({tiles:T.HANGING_ROOTS}));mk('SEA_PICKLE','シーピクルス',plant({tiles:T.SEA_PICKLE,light:6}));
  mk('MOSS_CARPET','苔のカーペット',SH('carpet',{tiles:T.MOSS,sound:'grass',hard:0.1,cat:N}));
  // ---------------- workshop / decoration
  facedBlock('BLAST_FURNACE','溶鉱炉',T.BLAST_TOP,T.BLAST_SIDE,T.BLAST_FRONT,{hard:3.5,tool:'pick',tier:1,cat:F,furnace:true});FASTFURN[B.BLAST_FURNACE]=2;
  facedBlock('SMOKER','燻製器',T.SMOKER_SIDE,T.SMOKER_SIDE,T.SMOKER_FRONT,{hard:3.5,tool:'pick',tier:1,cat:F,furnace:true});FASTFURN[B.SMOKER]=2;
  mk('BARREL','樽',{tiles:[T.BARREL_TOP,T.BARREL_TOP,T.BARREL_SIDE],sound:'wood',hard:2.5,tool:'axe',cat:F,container:'chest'});
  mk('ENDER_CHEST','虚空のチェスト',SH('chest',{tiles:T.ENDER_CHEST,light:7,hard:22,tool:'pick',tier:1,drop:B.OBSIDIAN,cat:F}));
  mk('ANVIL','金床',SH('anvil',{tiles:T.ANVIL,hard:5,tool:'pick',tier:1,sound:'metal',cat:F}));
  mk('SMITHING','鍛冶台',{tiles:[T.SMITH_TOP,T.PLANKS,T.SMITH_SIDE],sound:'wood',hard:2.5,tool:'axe',cat:F,opens:'craft'});
  mk('STONECUTTER','石切台',SH('low',{tiles:[T.CUTTER_TOP,T.STONE,T.SMOOTH_STONE],hard:3.5,tool:'pick',cat:F,opens:'craft'}));
  mk('LOOM','機織り機',{tiles:[T.LOOM_TOP,T.PLANKS,T.BARREL_SIDE],sound:'wood',hard:2.5,tool:'axe',cat:F,opens:'craft'});
  mk('CARTOGRAPHY','製図台',{tiles:[T.CARTO_TOP,T.PLANKS,T.PLANKS],sound:'wood',hard:2.5,tool:'axe',cat:F,opens:'craft'});
  mk('FLETCHING','矢細工台',{tiles:[T.FLETCH_TOP,T.PLANKS,T.PLANKS],sound:'wood',hard:2.5,tool:'axe',cat:F,opens:'craft'});
  mk('LECTERN','書見台',SH('lectern',{tiles:T.LECTERN,sound:'wood',hard:2.5,tool:'axe',cat:F}));
  mk('COMPOSTER','コンポスター',SH('cauldron',{tiles:T.COMPOSTER,sound:'wood',hard:0.6,tool:'axe',cat:F}));
  mk('CAULDRON','大釜',SH('cauldron',{tiles:T.CAULDRON,sound:'metal',hard:2,tool:'pick',cat:F}));
  mk('BREWING_STAND','醸造台',SH('brewing',{tiles:T.BREWING,icon:T.BREWING,light:1,sound:'metal',hard:0.5,tool:'pick',cat:F}));
  mk('GRINDSTONE','砥石',SH('grind',{tiles:T.GRINDSTONE,hard:2,tool:'pick',cat:F}));
  mk('ENCHANT_TABLE','魔法の机',SH('table',{tiles:[T.ENCHANT_TOP,T.OBSIDIAN,T.ENCHANT_SIDE],light:7,hard:5,tool:'pick',tier:1,cat:F}));
  mk('BEACON','ビーコン',{tiles:T.BEACON,opaque:false,trans:true,glassy:true,light:15,sound:'glass',hard:3,cat:F});
  mk('BELL','鐘',SH('bell',{tiles:T.BELL,sound:'metal',hard:5,tool:'pick',cat:F}));
  mk('JUKEBOX','ジュークボックス',{tiles:[T.JUKEBOX_TOP,T.JUKEBOX_SIDE,T.JUKEBOX_SIDE],sound:'wood',hard:2,tool:'axe',cat:F});
  mk('NOTE_BLOCK','音符ブロック',{tiles:T.NOTE_BLOCK,sound:'wood',hard:0.8,tool:'axe',cat:F});
  mk('RESPAWN_ANCHOR','リスポーンアンカー',{tiles:[T.ANCHOR_TOP,T.OBSIDIAN,T.ANCHOR_SIDE],light:10,hard:50,tool:'pick',tier:3,cat:F});
  mk('LODESTONE','ロードストーン',{tiles:[T.CHISELED_STONEBRICK,T.STONE,T.P_ANDESITE],hard:3.5,tool:'pick',cat:F});
  mk('TARGET','的',{tiles:T.TARGET_SIDE,sound:'grass',hard:0.5,cat:F});
  mk('CAMPFIRE','焚き火',SH('campfire',{tiles:T.CAMPFIRE_LOG,icon:T.CAMPFIRE_LOG,light:15,sound:'wood',hard:2,tool:'axe',cat:D,drop:()=>[[I.COAL,2]]}));
  mk('SOUL_CAMPFIRE','魂の焚き火',SH('campfire',{tiles:T.CAMPFIRE_LOG,icon:T.CAMPFIRE_LOG,light:10,sound:'wood',hard:2,tool:'axe',cat:D,drop:()=>[[B.SOUL_SOIL,1]]}));
  mk('LANTERN','ランタン',SH('lantern',{tiles:T.LANTERN,icon:T.LANTERN,light:15,sound:'metal',hard:3.5,tool:'pick',cat:D}));
  mk('SOUL_LANTERN','魂のランタン',SH('lantern',{tiles:T.SOUL_LANTERN,icon:T.SOUL_LANTERN,light:10,sound:'metal',hard:3.5,tool:'pick',cat:D}));
  mk('CHAIN','鎖',SH('rod',{tiles:T.CHAIN,icon:T.CHAIN,cutout:true,sound:'metal',hard:5,tool:'pick',cat:D}));
  mk('END_ROD','エンドロッド',SH('rod',{tiles:T.END_ROD,icon:T.END_ROD,cutout:true,light:14,hard:0.1,cat:D}));
  mk('IRON_BARS','鉄格子',SH('pane',{tiles:T.IRON_BARS,icon:T.IRON_BARS,cutout:true,sound:'metal',hard:5,tool:'pick',cat:D}));
  {const lad=mk('LADDER','はしご',SH('ladder',{tiles:T.LADDER,icon:T.LADDER,cutout:true,sound:'wood',hard:0.4,tool:'axe',f:0,cat:D}));const v=[lad];for(let f=1;f<4;f++)v.push(vdef(lad,{f}));BLOCKS[lad].vars=v;
    BLOCKS[lad].pv=(x,y,z,h)=>v[h.nx>0?1:h.nx<0?0:h.nz>0?3:h.nz<0?2:yawFacing()];for(const id of v)CLIMB[id]=1;}
  mk('SCAFFOLD','足場',SH('scaffold',{tiles:T.SCAFFOLD,icon:T.SCAFFOLD,cutout:true,sound:'wood',hard:0,cat:D}));CLIMB[B.SCAFFOLD]=1;
  mk('FLOWER_POT','植木鉢',SH('pot',{tiles:T.FLOWER_POT,hard:0,cat:D}));
  mk('CAKE','ケーキ',SH('cake',{tiles:[T.CAKE_SIDE,T.CAKE_SIDE,T.CAKE_TOP,T.CAKE_SIDE,T.CAKE_SIDE,T.CAKE_SIDE],icon:T.CAKE_TOP,sound:'cloth',hard:0.5,drop:null,cat:D,cake:true}));
  mk('RAIL','レール',SH('rail',{tiles:T.RAIL,icon:T.RAIL,cutout:true,sound:'metal',hard:0.7,cat:D}));mk('POWERED_RAIL','パワードレール',SH('rail',{tiles:T.RAIL_POWERED,icon:T.RAIL_POWERED,cutout:true,sound:'metal',hard:0.7,cat:D}));
  const panel=(key,name,tile)=>{const p=mk(key,name,SH('frame',{tiles:tile,icon:tile,sound:'wood',hard:0.3,f:0,cat:D}));const v=[p];for(let f=1;f<4;f++)v.push(vdef(p,{f}));BLOCKS[p].vars=v;
    BLOCKS[p].pv=(x,y,z,h)=>(h.nx||h.nz)?v[h.nx>0?1:h.nx<0?0:h.nz>0?3:2]:-1;return p;};
  panel('ITEM_FRAME','額縁',T.ITEM_FRAME);
  const PJP=['海辺の朝','夕焼けの丘','夜空の塔','森の小道','赤い花','雲と風'];for(let i=0;i<6;i++)panel('PAINTING_'+i,'絵画「'+PJP[i]+'」',T['PAINTING_'+i]);
  // iron door / trapdoor (redstone)
  doorOf('IRON','鉄のドア',T.DOOR_IRON_TOP,T.DOOR_IRON_BOT,{sound:'metal',hard:5,tool:'pick',iron:true});trapOf('IRON','鉄のトラップドア',T.TRAP_IRON,{sound:'metal',hard:5,tool:'pick',iron:true});
  // climbing, bouncing, sticky, slippery, webs
  BOUNCE[B.SLIME_BLOCK]=1;STICKY[B.HONEY_BLOCK]=1;SLIP[B.ICE]=1;SLIP[B.PACKED_ICE]=1;SLIP[B.BLUE_ICE]=2;WEB[B.COBWEB]=1;WEB[B.BERRY_BUSH]=2;WEB[B.POWDER_SNOW]=3;
}
// ---------------------------------------------------------------- placement helpers used by placeBlock / useAction
function placeHit(x,y,z){const e=[0,0,0];eyePos(e);const d=[0,0,0];dirVectors(player.yaw,player.pitch,d,[0,0,0],[0,0,0]);const t=target.t||0;
  return{fx:e[0]+d[0]*t-x,fy:e[1]+d[1]*t-y,fz:e[2]+d[2]*t-z,nx:target.nx,ny:target.ny,nz:target.nz};}
function trySlabMerge(id){
  const m=SLABMAT[id];if(!m||!target||target.ent)return false;const t=target,tid=world.getBlock(t.x,t.y,t.z);
  const go=(x,y,z)=>{if(!world.setBlock(x,y,z,m.full))return false;sfx.place(m.full,[x+0.5,y+0.5,z+0.5]);startSwing();consumeHeld(1);return true;};
  if(tid===m.bot&&t.ny===1)return go(t.x,t.y,t.z);
  if(tid===m.top&&t.ny===-1)return go(t.x,t.y,t.z);
  const x=t.x+t.nx,y=t.y+t.ny,z=t.z+t.nz,c=world.getBlock(x,y,z);
  if(c===m.bot||c===m.top)return go(x,y,z);
  return false;}
// remove the other half of doors and tall flowers
function breakPartner(x,y,z,id){
  const b=BLOCKS[id];if(!b)return;
  if(b.door){const oy=b.half?y-1:y+1,o=world.getBlock(x,oy,z);if(BLOCKS[o]&&BLOCKS[o].vars===b.vars)world.setBlock(x,oy,z,0);}
  else if(b.bed){const q=bedPartner(x,y,z,id),o=world.getBlock(q[0],q[1],q[2]);if(BLOCKS[o]&&BLOCKS[o].vars===b.vars)world.setBlock(q[0],q[1],q[2],0);}
  else if(b.pair){const oy=b.upper?y-1:y+1,o=world.getBlock(x,oy,z);if(o===b.pair){world.setBlock(x,oy,z,0);}}
}
// right-clicking special blocks; returns true when handled
function useBlock4(x,y,z,id){
  const b=BLOCKS[id];if(!b)return false;
  if((b.door||b.trap||b.gate)&&!b.iron){toggleOpenable(x,y,z,id);startSwing();return true;}
  if(b.bed){sleepInBed(x,y,z);return true;}
  const bs=BASE[id];
  if(BLOCKS[bs].furnace){openContainer('furnace',getTile(x,y,z,'furnace'));return true;}
  if(b.container==='chest'){openContainer('chest',getTile(x,y,z,'chest'));return true;}
  if(id===B.ENDER_CHEST){openContainer('chest',enderTile());return true;}
  if(b.opens==='craft'){openContainer('craft');return true;}
  if(id===B.NOTE_BLOCK){const k=(world.noteP=world.noteP||new Map()),key=x+','+y+','+z,n=((k.get(key)||0)+1)%25;k.set(key,n);playNote(n,[x+0.5,y+0.5,z+0.5]);
    particles.push({x:x+0.5,y:y+1.2,z:z+0.5,vx:0,vy:0.8,vz:0,life:0.8,tile:T.NOTE_BLOCK,u:0.4,v:0.4,s:0.12,smoke:false});return true;}
  if(id===B.BELL){playBell([x+0.5,y+0.5,z+0.5]);startSwing();return true;}
  if(b.cake){if(mode==='survival'&&player.food>=20){toast('おなかがいっぱいです');return true;}player.food=Math.min(20,player.food+2);player.sat=Math.min(player.food,player.sat+0.4);
    const left=(world.cakeBites=world.cakeBites||new Map()),key=x+','+y+','+z,n=(left.get(key)||0)+1;sfx.eat(false);if(n>=7){left.delete(key);world.setBlock(x,y,z,0);}else left.set(key,n);
    if(typeof renderStats==='function')renderStats();return true;}
  return false;}
let enderStore=null;
function enderTile(){if(!enderStore)enderStore={type:'chest',x:0,y:-999,z:0,slots:new Array(27).fill(null)};return enderStore;}
function playNote(n,pos){const f=185*Math.pow(2,n/12);if(sfx.tone)sfx.tone(f,0.5,pos,'triangle');else sfx.place(B.PLANKS,pos);}
function playBell(pos){if(sfx.tone){sfx.tone(880,1.6,pos,'sine');sfx.tone(1320,1.2,pos,'sine');}else sfx.place(B.IRON_BLOCK,pos);}
// beds: sleeping through the night and setting the respawn point
function sleepInBed(x,y,z){
  const t=dayTime%1,night=t>0.52&&t<0.98;
  if(curDim!==0){toast('ここでは眠れません');return;}
  spawnPoint=[x+0.5,y+1,z+0.5];
  if(!night){toast('リスポーン地点を設定しました（夜にだけ眠れます）');return;}
  for(const m of mobs)if(m.hostile!==false&&MOB[m.type]&&MOB[m.type].kind==='hostile'){const d=Math.hypot(m.pos[0]-x,m.pos[2]-z);if(d<8){toast('近くにモンスターがいるので眠れません');return;}}
  const b=BLOCKS[world.getBlock(x,y,z)],hx=b.head?x:x+FDIR[b.f][0],hz=b.head?z:z+FDIR[b.f][1],fx=hx-FDIR[b.f][0],fz=hz-FDIR[b.f][1];
  player.sleeping={f:b.f,t:3,pos:[(hx+fx)/2+0.5,y+S16(9),(hz+fz)/2+0.5],head:[hx,y,hz],pitch:player.pitch};player.pos=player.sleeping.pos.slice();player.vel=[0,0,0];player.pitch=1.2;player.walkAmp=0;player.swimAmt=0;player.sneak=false;
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1.2s;pointer-events:none;z-index:50';document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.style.opacity='0.95');toast('おやすみなさい…');
  setTimeout(()=>{dayTime=Math.floor(dayTime)+1.01;wakeUp();if(world.weather)world.weather.rain=0;ov.style.opacity='0';setTimeout(()=>ov.remove(),1300);toast('朝になりました（リスポーン地点を設定しました）');},1500);
}
// crops, copper ageing: conditions checked when their timer runs out
function growOK(w,x,y,z,id){const b=BLOCKS[id];if(!b.crop)return true;const below=w.getBlock(x,y-1,z);
  if(b.crop==='WART')return below===B.SOUL_SAND;return below===B.FARMLAND||below===B.FARMLAND_WET;}
// recipes for all of the above
function defineRecipes4(){
  const dye=k=>I['DYE_'+k];
  for(const c of COLORS16){const k=c[0];
    shapeless([dye(k),B.SAND,B.SAND,B.SAND,B.SAND,B.GRAVEL,B.GRAVEL,B.GRAVEL,B.GRAVEL],B['POWDER_'+k],8);
    shaped(['TTT','TDT','TTT'],{T:B.TERRACOTTA,D:dye(k)},B['TC_'+k],8);SMELT[B['TC_'+k]]=B['GLAZED_'+k];
    shaped(['GGG','GDG','GGG'],{G:B.GLASS,D:dye(k)},B['SGLASS_'+k],8);shaped(['GGG','GGG'],{G:B['SGLASS_'+k]},B['SPANE_'+k],16);
    shaped(['WW'],{W:B[WOOL_OF[k]]},B['CARPET_'+k],3);shaped(['WWW','PPP'],{W:B[WOOL_OF[k]],P:B.PLANKS},B['BED_'+k]);
    shapeless([B.CANDLE,dye(k)],B['CANDLE_'+k]);if(k!=='WHITE')shapeless([B.WOOL_W,dye(k)],B[WOOL_OF[k]]);}
  shaped(['GGG','GGG'],{G:B.GLASS},B.GLASS_PANE,16);shaped(['S','H'],{S:I.STRING,H:I.HONEYCOMB},B.CANDLE);
  const pol=(a,b)=>shaped(['AA','AA'],{A:B[a]},B[b],4);
  pol('ANDESITE','P_ANDESITE');pol('DIORITE','P_DIORITE');pol('GRANITE','P_GRANITE');pol('COBBLED_DEEPSLATE','P_DEEPSLATE');pol('P_DEEPSLATE','DS_BRICKS');pol('DS_BRICKS','DS_TILES');
  pol('TUFF','P_TUFF');pol('P_TUFF','TUFF_BRICKS');pol('PACKED_MUD','MUD_BRICKS');pol('BLACKSTONE','P_BLACKSTONE');pol('P_BLACKSTONE','PB_BRICKS');pol('QUARTZ','QUARTZ_BRICKS');
  pol('SANDSTONE','CUT_SANDSTONE');pol('RED_SANDSTONE','CUT_RED_SANDSTONE');pol('CU_0','CUT_CU_0');pol('BASALT','P_BASALT');pol('RED_SAND','RED_SANDSTONE');
  shapeless([B.COBBLE,B.DIORITE],B.ANDESITE,2);shaped(['CQ','QC'],{C:B.COBBLE,Q:I.QUARTZ_ITEM},B.DIORITE,2);shapeless([B.DIORITE,I.QUARTZ_ITEM],B.GRANITE);
  shapeless([B.STONEBRICK,B.MOSS],B.MOSSY_STONEBRICK);shapeless([B.MUD,I.WHEAT],B.PACKED_MUD);
  SMELT[B.STONEBRICK]=B.CRACKED_STONEBRICK;SMELT[B.DS_BRICKS]=B.CRACKED_DS_BRICKS;SMELT[B.NETHER_BRICKS]=B.CRACKED_NETHER_BRICKS;SMELT[B.PB_BRICKS]=B.CRACKED_PB_BRICKS;
  SMELT[B.SANDSTONE]=B.SMOOTH_SANDSTONE;SMELT[B.RED_SANDSTONE]=B.SMOOTH_RED_SANDSTONE;SMELT[B.QUARTZ]=B.SMOOTH_QUARTZ;SMELT[B.BASALT]=B.SMOOTH_BASALT;SMELT[B.WET_SPONGE]=B.SPONGE;SMELT[B.CLAY]=B.TERRACOTTA;
  const chi=(slab,out)=>shaped(['S','S'],{S:FAMILY[B[slab]].slab},B[out]);
  chi('STONEBRICK','CHISELED_STONEBRICK');chi('COBBLED_DEEPSLATE','CHISELED_DS');chi('SANDSTONE','CHISELED_SANDSTONE');chi('RED_SANDSTONE','CHISELED_RED_SANDSTONE');chi('QUARTZ','CHISELED_QUARTZ');
  chi('P_BLACKSTONE','CHISELED_PB');chi('NETHER_BRICKS','CHISELED_NETHER_BRICKS');chi('TUFF','CHISELED_TUFF');chi('PURPUR','PURPUR_PILLAR');
  shaped(['Q','Q'],{Q:B.QUARTZ},B.QUARTZ_PILLAR,2);
  shaped(['PP','PP'],{P:I.PRISMARINE_SHARD},B.PRISMARINE);shaped(['PPP','PPP','PPP'],{P:I.PRISMARINE_SHARD},B.PRISMARINE_BRICKS);shaped(['PPP','PIP','PPP'],{P:I.PRISMARINE_SHARD,I:I.INK_SAC},B.DARK_PRISMARINE);
  shaped(['PCP','CCC','PCP'],{P:I.PRISMARINE_SHARD,C:I.PRISMARINE_CRYSTALS},B.SEA_LANTERN);
  const blk=(it,b)=>{shaped(['XXX','XXX','XXX'],{X:it},b);shapeless([b],it,9);};
  blk(I.EMERALD,B.EMERALD_BLOCK);blk(I.LAPIS,B.LAPIS_BLOCK);blk(I.NETHERITE_INGOT,B.NETHERITE_BLOCK);blk(I.RAW_IRON,B.RAW_IRON_BLOCK);blk(I.RAW_GOLD,B.RAW_GOLD_BLOCK);blk(I.RAW_COPPER,B.RAW_COPPER_BLOCK);
  blk(I.WHEAT,B.HAY);blk(I.BONE_MEAL,B.BONE_BLOCK);blk(I.SLIMEBALL,B.SLIME_BLOCK);blk(I.DRIED_KELP,B.DRIED_KELP_BLOCK);
  shaped(['HH','HH'],{H:I.HONEYCOMB},B.HONEYCOMB_BLOCK);shaped(['HH','HH'],{H:I.HONEY_BOTTLE},B.HONEY_BLOCK);
  SMELT[B.EMERALD_ORE]=I.EMERALD;SMELT[B.LAPIS_ORE]=I.LAPIS;SMELT[B.REDSTONE_ORE]=I.REDSTONE;SMELT[B.DS_EMERALD]=I.EMERALD;SMELT[B.DS_LAPIS]=I.LAPIS;SMELT[B.DS_REDSTONE]=I.REDSTONE;
  for(let i=0;i<4;i++){shaped([' C ','C C',' C '],{C:B['CU_'+i]},B['CU_GRATE_'+i],4);shaped([' C ','CRC',' C '],{C:B['CU_'+i],R:I.REDSTONE},B['CU_BULB_'+i],4);}
  shaped(['III','IFI','SSS'],{I:I.IRON_INGOT,F:B.FURNACE,S:B.SMOOTH_STONE},B.BLAST_FURNACE);shaped([' L ','LFL',' L '],{L:B.LOG,F:B.FURNACE},B.SMOKER);
  shaped(['PSP','P P','PSP'],{P:B.PLANKS,S:FAMILY[B.PLANKS].slab},B.BARREL);shaped(['OOO','OEO','OOO'],{O:B.OBSIDIAN,E:I.SHADOW_PEARL},B.ENDER_CHEST);
  shaped(['BBB',' I ','III'],{B:B.IRON_BLOCK,I:I.IRON_INGOT},B.ANVIL);shaped(['II','PP','PP'],{I:I.IRON_INGOT,P:B.PLANKS},B.SMITHING);shaped([' I ','SSS'],{I:I.IRON_INGOT,S:B.STONE},B.STONECUTTER);
  shaped(['SS','PP'],{S:I.STRING,P:B.PLANKS},B.LOOM);shaped(['XX','PP','PP'],{X:I.PAPER,P:B.PLANKS},B.CARTOGRAPHY);shaped(['FF','PP','PP'],{F:I.FLINT,P:B.PLANKS},B.FLETCHING);
  shaped(['SSS',' B ',' S '],{S:FAMILY[B.PLANKS].slab,B:B.BOOKSHELF},B.LECTERN);shaped(['S S','S S','SSS'],{S:FAMILY[B.PLANKS].slab},B.COMPOSTER);shaped(['I I','I I','III'],{I:I.IRON_INGOT},B.CAULDRON);
  shaped([' R ','CCC'],{R:I.FLAME_ROD,C:B.COBBLE},B.BREWING_STAND);shaped(['SLS','P P'],{S:I.STICK,L:FAMILY[B.STONE].slab,P:B.PLANKS},B.GRINDSTONE);
  shaped([' B ','DOD','OOO'],{B:I.BOOK,D:I.DIAMOND,O:B.OBSIDIAN},B.ENCHANT_TABLE);shaped(['GGG','GSG','OOO'],{G:B.GLASS,S:I.CRYSTAL_ITEM,O:B.OBSIDIAN},B.BEACON);
  shaped(['PPP','PDP','PPP'],{P:B.PLANKS,D:I.DIAMOND},B.JUKEBOX);shaped(['PPP','PRP','PPP'],{P:B.PLANKS,R:I.REDSTONE},B.NOTE_BLOCK);
  shaped(['CCC','GGG','CCC'],{C:B.OBSIDIAN,G:B.GLOWSTONE},B.RESPAWN_ANCHOR);shaped(['SSS','SNS','SSS'],{S:B.CHISELED_STONEBRICK,N:I.NETHERITE_INGOT},B.LODESTONE);
  shaped([' R ','RHR',' R '],{R:I.REDSTONE,H:B.HAY},B.TARGET);
  shaped([' S ','SCS','LLL'],{S:I.STICK,C:I.COAL,L:B.LOG},B.CAMPFIRE);shaped([' S ','SCS','LLL'],{S:I.STICK,C:B.SOUL_SAND,L:B.LOG},B.SOUL_CAMPFIRE);
  shaped(['NNN','NTN','NNN'],{N:I.IRON_NUGGET,T:B.TORCH},B.LANTERN);shaped(['NNN','NTN','NNN'],{N:I.IRON_NUGGET,T:I.SOUL_TORCH||B.SOUL_SOIL},B.SOUL_LANTERN);
  shaped(['N','I','N'],{N:I.IRON_NUGGET,I:I.IRON_INGOT},B.CHAIN);shaped(['R','C'],{R:I.FLAME_ROD,C:I.CHORUS_POPPED||B.PURPUR},B.END_ROD,4);
  shaped(['III','III'],{I:I.IRON_INGOT},B.IRON_BARS,16);shaped(['S S','SSS','S S'],{S:I.STICK},B.LADDER,3);shaped(['BSB','B B','B B'],{B:B.BAMBOO,S:I.STRING},B.SCAFFOLD,6);
  shaped(['B B',' B '],{B:B.BRICK},B.FLOWER_POT);shaped(['MMM','SES','WWW'],{M:I.MILK_BUCKET,S:I.SUGAR,E:I.EGG,W:I.WHEAT},B.CAKE);
  shaped(['I I','ISI','I I'],{I:I.IRON_INGOT,S:I.STICK},B.RAIL,16);shaped(['G G','GSG','GRG'],{G:I.GOLD_INGOT,S:I.STICK,R:I.REDSTONE},B.POWERED_RAIL,6);
  shaped(['SSS','SLS','SSS'],{S:I.STICK,L:I.LEATHER},B.ITEM_FRAME);for(let i=0;i<6;i++)shaped(['SSS','SWS','SSS'],{S:I.STICK,W:B[['WOOL_LB','WOOL_O','WOOL_B','WOOL_G','WOOL_R','WOOL_W'][i]]},B['PAINTING_'+i]);
  shaped(['II','II','II'],{I:I.IRON_INGOT},B.IRON_DOOR,3);shaped(['II','II'],{I:I.IRON_INGOT},B.IRON_TRAPDOOR);
  shaped(['MM'],{M:B.MOSS},B.MOSS_CARPET,3);shaped(['SSS'],{S:B.SNOW},B.SNOW_LAYER,6);shaped(['PPP','PPP','PPP'],{P:B.PACKED_ICE},B.BLUE_ICE);
  shapeless([B.PUMPKIN,I.SHEARS],B.CARVED_PUMPKIN);shaped(['P','T'],{P:B.CARVED_PUMPKIN,T:B.TORCH},B.JACK_O);
  shaped(['DG','GD'],{D:B.DIRT,G:B.GRAVEL},B.COARSE_DIRT,4);shaped(['S S',' S '],{S:I.STRING},B.COBWEB);
  for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(r.out===undefined||(r.cells&&r.cells.some(c=>c===undefined))||(r.ins&&r.ins.some(c=>c===undefined)))RECIPES.splice(i,1);}
}
// Minecraft-style names for commands (/give @s white_concrete, oak_door, ...)
function mcAliases(M){
  const put=(k,id)=>{if(id!==undefined&&!M.has(k))M.set(k,id);};
  for(const[k]of COLORS16){const c=k.toLowerCase();put(c+'_concrete',B['CONCRETE_'+k]);put(c+'_concrete_powder',B['POWDER_'+k]);put(c+'_terracotta',B['TC_'+k]);put(c+'_glazed_terracotta',B['GLAZED_'+k]);
    put(c+'_stained_glass',B['SGLASS_'+k]);put(c+'_stained_glass_pane',B['SPANE_'+k]);put(c+'_carpet',B['CARPET_'+k]);put(c+'_bed',B['BED_'+k]);put(c+'_candle',B['CANDLE_'+k]);put(c+'_wool',B[WOOL_OF[k]]);put(c+'_dye',I['DYE_'+k]);}
  for(const[k]of WOODS){const w=k.toLowerCase(),pl=Object.keys(FAMILY).map(Number).find(p=>FAMILY[p].door===B[k+'_DOOR']);if(!pl)continue;const f=FAMILY[pl];
    put(w+'_slab',f.slab);put(w+'_stairs',f.stairs);put(w+'_fence',f.fence);put(w+'_fence_gate',f.gate);put(w+'_door',f.door);put(w+'_trapdoor',f.trap);put(w+'_planks',pl);
    put('stripped_'+w+'_log',B['STRIP_'+k+'_LOG']);put('stripped_'+w+'_stem',B['STRIP_'+k+'_LOG']);put(w+'_wood',B[k+'_WOOD']);put(w+'_hyphae',B[k+'_WOOD']);put('stripped_'+w+'_wood',B['STRIP_'+k+'_WOOD']);}
  const MAT={stone:'STONE',cobblestone:'COBBLE',mossy_cobblestone:'MOSSY',stone_brick:'STONEBRICK',mossy_stone_brick:'MOSSY_STONEBRICK',smooth_stone:'SMOOTH_STONE',brick:'BRICK',sandstone:'SANDSTONE',
    red_sandstone:'RED_SANDSTONE',andesite:'ANDESITE',diorite:'DIORITE',granite:'GRANITE',polished_andesite:'P_ANDESITE',polished_diorite:'P_DIORITE',polished_granite:'P_GRANITE',cobbled_deepslate:'COBBLED_DEEPSLATE',
    polished_deepslate:'P_DEEPSLATE',deepslate_brick:'DS_BRICKS',deepslate_tile:'DS_TILES',tuff:'TUFF',polished_tuff:'P_TUFF',tuff_brick:'TUFF_BRICKS',mud_brick:'MUD_BRICKS',blackstone:'BLACKSTONE',
    polished_blackstone:'P_BLACKSTONE',polished_blackstone_brick:'PB_BRICKS',nether_brick:'NETHER_BRICKS',red_nether_brick:'RED_NETHER_BRICKS',quartz:'QUARTZ',smooth_quartz:'SMOOTH_QUARTZ',prismarine:'PRISMARINE',
    prismarine_brick:'PRISMARINE_BRICKS',dark_prismarine:'DARK_PRISMARINE',purpur:'PURPUR',end_stone_brick:'END_BRICKS',cut_copper:'CUT_CU_0',smooth_sandstone:'SMOOTH_SANDSTONE',smooth_red_sandstone:'SMOOTH_RED_SANDSTONE',cut_sandstone:'CUT_SANDSTONE'};
  for(const n in MAT){const f=FAMILY[B[MAT[n]]];if(!f)continue;put(n+'_slab',f.slab);put(n+'_stairs',f.stairs);if(f.wall)put(n+'_wall',f.wall);}
  const X={deepslate_bricks:'DS_BRICKS',deepslate_tiles:'DS_TILES',polished_deepslate:'P_DEEPSLATE',tuff_bricks:'TUFF_BRICKS',mud_bricks:'MUD_BRICKS',polished_blackstone_bricks:'PB_BRICKS',
    prismarine_bricks:'PRISMARINE_BRICKS',hay_block:'HAY',honey_block:'HONEY_BLOCK',slime_block:'SLIME_BLOCK',dirt_path:'DIRT_PATH',grass_path:'DIRT_PATH',exposed_copper:'CU_1',weathered_copper:'CU_2',oxidized_copper:'CU_3',
    lapis_block:'LAPIS_BLOCK',emerald_block:'EMERALD_BLOCK',netherite_block:'NETHERITE_BLOCK',raw_iron_block:'RAW_IRON_BLOCK',raw_gold_block:'RAW_GOLD_BLOCK',raw_copper_block:'RAW_COPPER_BLOCK',
    deepslate_emerald_ore:'DS_EMERALD',deepslate_lapis_ore:'DS_LAPIS',deepslate_redstone_ore:'DS_REDSTONE',lapis_lazuli:'LAPIS',redstone:'REDSTONE',enchanting_table:'ENCHANT_TABLE',smithing_table:'SMITHING',
    cartography_table:'CARTOGRAPHY',fletching_table:'FLETCHING',jack_o_lantern:'JACK_O',sweet_berry_bush:'BERRY_BUSH',scaffolding:'SCAFFOLD',brewing_stand:'BREWING_STAND',sea_lantern:'SEA_LANTERN',
    chiseled_stone_bricks:'CHISELED_STONEBRICK',cracked_stone_bricks:'CRACKED_STONEBRICK',mossy_stone_bricks:'MOSSY_STONEBRICK',tall_grass:'TALL_GRASS2',large_fern:'LARGE_FERN',rose_bush:'ROSE_BUSH',
    wheat_seeds:'WHEAT_SEEDS',beetroot_seeds:'BEET_SEEDS',glass_pane:'GLASS_PANE',iron_bars:'IRON_BARS',ender_chest:'ENDER_CHEST',dried_kelp_block:'DRIED_KELP_BLOCK',bamboo_block:'BAMBOO_BLOCK'};
  for(const n in X)put(n,B[X[n]]!==undefined?B[X[n]]:I[X[n]]);
  const AM={leather:'LEATHER',copper:'COPPER',chainmail:'CHAIN',chain:'CHAIN',iron:'IRON',golden:'GOLD',gold:'GOLD',diamond:'DIAMOND',netherite:'NETHERITE'},AP={helmet:'HELMET',chestplate:'CHEST',leggings:'LEGS',boots:'BOOTS'};
  for(const a in AM)for(const p in AP)put(a+'_'+p,I[AM[a]+'_'+AP[p]]);
  const Y={totem_of_undying:'TOTEM',firework_rocket:'ROCKET',filled_map:'MAP',map:'MAP_EMPTY',bamboo_raft:'BOAT_BAMBOO',fermented_spider_eye:'FERMENTED_EYE',glistering_melon_slice:'GLISTER_MELON',
    experience_bottle:'EXP_BOTTLE',dragon_breath:'DRAGON_BREATH',potion:'WATER_BOTTLE',awkward_potion:'POT_AWKWARD',honey_bottle:'HONEY_BOTTLE',glass_bottle:'GLASS_BOTTLE',milk_bucket:'MILK_BUCKET',
    water_bucket:'WATER_BUCKET',lava_bucket:'LAVA_BUCKET',beetroot_soup:'BEET_SOUP',golden_apple:'GOLDEN_APPLE',golden_carrot:'GOLDEN_CARROT',melon_slice:'MELON_SLICE',cooked_potato:'BAKED_POTATO'};
  for(const n in Y)put(n,I[Y[n]]);
  for(const w of WOODS)put(w[0].toLowerCase()+'_boat',I['BOAT_'+w[0]]);
  for(let i=0;i<8;i++)put('music_disc_'+(i+1),I['DISC_'+i]);
  for(const[k]of POTIONS){const n=k.toLowerCase();put('potion_'+n,I['POT_'+k]);put('splash_potion_'+n,I['SPLASH_'+k]);put('lingering_potion_'+n,I['LING_'+k]);}
}

// getting out of bed: stand up beside it (or on top if boxed in)
function wakeUp(){const s=player.sleeping;if(!s)return;player.sleeping=null;const[hx,hy,hz]=s.head;player.pitch=s.pitch||0;
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=hx+dx,z=hz+dz;if(!SOLID[world.getBlock(x,hy,z)]&&!SOLID[world.getBlock(x,hy+1,z)]&&SOLID[world.getBlock(x,hy-1,z)]&&!BLOCKS[world.getBlock(x,hy,z)].bed){player.pos=[x+0.5,hy,z+0.5];return;}}
  player.pos=[hx+0.5,hy+S16(9)+0.01,hz+0.5];}

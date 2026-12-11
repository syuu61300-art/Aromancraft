// ---------------------------------------------------------------- blocks
const B={AIR:0,GRASS:1,DIRT:2,STONE:3,COBBLE:4,PLANKS:5,LOG:6,LEAVES:7,SAND:8,WATER:9,GLASS:10,BRICK:11,SNOWY:12,COAL_ORE:13,IRON_ORE:14,GOLD_ORE:15,
  DIAMOND_ORE:16,BEDROCK:17,FLOWER_R:18,FLOWER_Y:19,TALLGRASS:20,GRAVEL:21,CACTUS:22,TNT:23,LAMP:24,TORCH:25,STONEBRICK:26,
  WOOL_W:27,WOOL_R:28,WOOL_B:29,WOOL_Y:30,WOOL_K:31,WOOL_G:32,SNOW:33,
  LAVA:34,SANDSTONE:35,BIRCH_LOG:36,BIRCH_LEAVES:37,BIRCH_PLANKS:38,SPRUCE_LOG:39,SPRUCE_LEAVES:40,SPRUCE_PLANKS:41,CLAY:42,OBSIDIAN:43,
  MOSSY:44,ICE:45,COPPER_ORE:46,CRAFT:47,FURNACE:48,FURNACE_ON:49,CHEST:50,BOOKSHELF:51,IRON_BLOCK:52,GOLD_BLOCK:53,DIAMOND_BLOCK:54,
  COAL_BLOCK:55,COPPER_BLOCK:56,SMOOTH_STONE:57,QUARTZ:58,TERRACOTTA:59,DEAD_BUSH:60,MUSH_R:61,MUSH_B:62,SUGARCANE:63,
  SAPLING_OAK:64,SAPLING_BIRCH:65,SAPLING_SPRUCE:66,WOOL_O:67,WOOL_P:68,WOOL_PK:69,WOOL_LB:70,WOOL_GR:71,WOOL_BR:72,MOSS:73,FLOWER_B:74,ANCIENT_DEBRIS:75};
const BLOCKS=[];
function def(id,name,o){BLOCKS[id]=Object.assign({id,name,solid:true,opaque:true,cutout:false,liquid:false,trans:false,cross:false,light:0,glow:false,glassy:false,
  sound:'stone',tiles:T.STONE,inv:true,hard:1.5,tool:null,tier:0,drop:undefined,cat:'build',base:id,facing:-1},o);}
const plant=(o)=>Object.assign({solid:false,opaque:false,cross:true,sound:'grass',hard:0,cat:'nature'},o);
// item ids >= 256
const I={STICK:256,COAL:257,IRON_INGOT:258,GOLD_INGOT:259,DIAMOND:260,COPPER_INGOT:261,APPLE:262,PORK:263,PORK_COOKED:264,ROTTEN:265,BOWL:266,STEW:267,
  WOOD_PICK:268,WOOD_AXE:269,WOOD_SHOVEL:270,WOOD_SWORD:271,STONE_PICK:272,STONE_AXE:273,STONE_SHOVEL:274,STONE_SWORD:275,
  IRON_PICK:276,IRON_AXE:277,IRON_SHOVEL:278,IRON_SWORD:279,DIAMOND_PICK:280,DIAMOND_AXE:281,DIAMOND_SHOVEL:282,DIAMOND_SWORD:283,
  GOLD_SWORD:284,COPPER_SWORD:285,NETHERITE_SWORD:286,NETHERITE_SCRAP:287,NETHERITE_INGOT:288,
  GOLD_AXE:289,COPPER_AXE:290,NETHERITE_AXE:291,WOOD_SPEAR:292,STONE_SPEAR:293,COPPER_SPEAR:294,IRON_SPEAR:295,GOLD_SPEAR:296,DIAMOND_SPEAR:297,NETHERITE_SPEAR:298,
  MACE:299,BOW:300,CROSSBOW:301,TRIDENT:302,WIND_CHARGE:303,ARROW:304,STRING:305,FLINT:306};
const leafDrop=(sap,apple)=>()=>{const r=Math.random();if(r<0.06)return[[sap,1]];if(apple&&r<0.08)return[[I.APPLE,1]];if(r<0.11)return[[I.STICK,1]];return[];};
function defineBlocks(){
  def(B.AIR,'空気',{solid:false,opaque:false,inv:false,hard:-1});
  def(B.GRASS,'草ブロック',{tiles:[T.GRASS_TOP,T.DIRT,T.GRASS_SIDE],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.DIRT,'土',{tiles:T.DIRT,sound:'grass',hard:0.5,tool:'shovel',cat:'nature'});
  def(B.STONE,'石',{tiles:T.STONE,tool:'pick',tier:1,drop:B.COBBLE,cat:'nature'});
  def(B.COBBLE,'丸石',{tiles:T.COBBLE,hard:2,tool:'pick',tier:1});
  def(B.PLANKS,'オークの板',{tiles:T.PLANKS,sound:'wood',hard:2,tool:'axe'});
  def(B.LOG,'オークの原木',{tiles:[T.LOG_TOP,T.LOG_TOP,T.LOG_SIDE],sound:'wood',hard:2,tool:'axe',cat:'nature'});
  def(B.LEAVES,'オークの葉',{tiles:T.LEAVES,opaque:false,cutout:true,sound:'grass',hard:0.2,drop:leafDrop(B.SAPLING_OAK,true),cat:'nature'});
  def(B.SAND,'砂',{tiles:T.SAND,sound:'sand',hard:0.5,tool:'shovel',cat:'nature'});
  def(B.WATER,'水',{tiles:T.WATER,solid:false,opaque:false,liquid:true,trans:true,glassy:true,sound:'water',hard:-1,cat:'nature'});
  def(B.GLASS,'ガラス',{tiles:T.GLASS,opaque:false,cutout:true,glassy:true,sound:'glass',hard:0.3,drop:null});
  def(B.BRICK,'レンガ',{tiles:T.BRICK,hard:2,tool:'pick',tier:1});
  def(B.SNOWY,'雪の積もった土',{tiles:[T.SNOW,T.DIRT,T.SNOW_SIDE],sound:'snow',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.COAL_ORE,'石炭鉱石',{tiles:T.COAL,hard:3,tool:'pick',tier:1,drop:I.COAL,cat:'nature'});
  def(B.IRON_ORE,'鉄鉱石',{tiles:T.IRON,hard:3,tool:'pick',tier:2,cat:'nature'});
  def(B.GOLD_ORE,'金鉱石',{tiles:T.GOLD,hard:3,tool:'pick',tier:3,cat:'nature'});
  def(B.DIAMOND_ORE,'ダイヤモンド鉱石',{tiles:T.DIAMOND,hard:3,tool:'pick',tier:3,drop:I.DIAMOND,cat:'nature'});
  def(B.BEDROCK,'岩盤',{tiles:T.BEDROCK,inv:false,hard:-1});
  def(B.FLOWER_R,'赤い花',plant({tiles:T.FLOWER_R}));
  def(B.FLOWER_Y,'黄色い花',plant({tiles:T.FLOWER_Y}));
  def(B.TALLGRASS,'草',plant({tiles:T.TALLGRASS,drop:null}));
  def(B.GRAVEL,'砂利',{tiles:T.GRAVEL,sound:'sand',hard:0.6,tool:'shovel',cat:'nature',drop:()=>Math.random()<0.12?[[I.FLINT,1]]:[[B.GRAVEL,1]]});
  def(B.CACTUS,'サボテン',{tiles:[T.CACTUS_TOP,T.CACTUS_TOP,T.CACTUS_SIDE],sound:'cloth',hard:0.4,cat:'nature'});
  def(B.TNT,'爆薬',{tiles:[T.TNT_TOP,T.TNT_TOP,T.TNT_SIDE],sound:'grass',hard:0,cat:'func'});
  def(B.LAMP,'ランプ',{tiles:T.LAMP,light:15,glow:true,sound:'glass',hard:0.3,cat:'func'});
  def(B.TORCH,'たいまつ',plant({tiles:T.TORCH,light:14,sound:'wood',cat:'func'}));
  def(B.STONEBRICK,'石レンガ',{tiles:T.STONEBRICK,tool:'pick',tier:1});
  const wools=[[B.WOOL_W,'白',T.WOOL_W],[B.WOOL_R,'赤',T.WOOL_R],[B.WOOL_B,'青',T.WOOL_B],[B.WOOL_Y,'黄',T.WOOL_Y],[B.WOOL_K,'黒',T.WOOL_K],[B.WOOL_G,'緑',T.WOOL_G],
    [B.WOOL_O,'橙',T.WOOL_O],[B.WOOL_P,'紫',T.WOOL_P],[B.WOOL_PK,'桃',T.WOOL_PK],[B.WOOL_LB,'水色',T.WOOL_LB],[B.WOOL_GR,'灰',T.WOOL_GR],[B.WOOL_BR,'茶',T.WOOL_BR]];
  for(const[id,n,t]of wools)def(id,'羊毛（'+n+'）',{tiles:t,sound:'cloth',hard:0.8});
  def(B.SNOW,'雪',{tiles:T.SNOW,sound:'snow',hard:0.2,tool:'shovel',cat:'nature'});
  def(B.LAVA,'溶岩',{tiles:T.LAVA,solid:false,opaque:false,liquid:true,light:15,glow:true,sound:'water',hard:-1,cat:'nature'});
  def(B.SANDSTONE,'砂岩',{tiles:[T.SANDSTONE_TOP,T.SANDSTONE_TOP,T.SANDSTONE_SIDE],hard:0.8,tool:'pick',tier:1,cat:'nature'});
  def(B.BIRCH_LOG,'シラカバの原木',{tiles:[T.BIRCH_TOP,T.BIRCH_TOP,T.BIRCH_SIDE],sound:'wood',hard:2,tool:'axe',cat:'nature'});
  def(B.BIRCH_LEAVES,'シラカバの葉',{tiles:T.BIRCH_LEAVES,opaque:false,cutout:true,sound:'grass',hard:0.2,drop:leafDrop(B.SAPLING_BIRCH,false),cat:'nature'});
  def(B.BIRCH_PLANKS,'シラカバの板',{tiles:T.BIRCH_PLANKS,sound:'wood',hard:2,tool:'axe'});
  def(B.SPRUCE_LOG,'トウヒの原木',{tiles:[T.SPRUCE_TOP,T.SPRUCE_TOP,T.SPRUCE_SIDE],sound:'wood',hard:2,tool:'axe',cat:'nature'});
  def(B.SPRUCE_LEAVES,'トウヒの葉',{tiles:T.SPRUCE_LEAVES,opaque:false,cutout:true,sound:'grass',hard:0.2,drop:leafDrop(B.SAPLING_SPRUCE,false),cat:'nature'});
  def(B.SPRUCE_PLANKS,'トウヒの板',{tiles:T.SPRUCE_PLANKS,sound:'wood',hard:2,tool:'axe'});
  def(B.CLAY,'粘土',{tiles:T.CLAY,sound:'sand',hard:0.6,tool:'shovel',cat:'nature'});
  def(B.OBSIDIAN,'黒曜石',{tiles:T.OBSIDIAN,hard:50,tool:'pick',tier:4});
  def(B.MOSSY,'苔むした丸石',{tiles:T.MOSSY,hard:2,tool:'pick',tier:1});
  def(B.ICE,'氷',{tiles:T.ICE,opaque:false,trans:true,glassy:true,sound:'glass',hard:0.5,tool:'pick',drop:null,cat:'nature'});
  def(B.COPPER_ORE,'銅鉱石',{tiles:T.COPPER,hard:3,tool:'pick',tier:2,cat:'nature'});
  def(B.CRAFT,'作業台',{tiles:[T.CRAFT_TOP,T.PLANKS,T.CRAFT_SIDE],sound:'wood',hard:2.5,tool:'axe',cat:'func'});
  const fac=(top,side,front,f)=>{const t=[side,side,top,top,side,side];t[f]=front;return t;};
  def(B.FURNACE,'かまど',{tiles:fac(T.FURNACE_TOP,T.FURNACE_SIDE,T.FURNACE_FRONT,5),ft:[T.FURNACE_TOP,T.FURNACE_SIDE,T.FURNACE_FRONT],hard:3.5,tool:'pick',tier:1,cat:'func',facing:5});
  def(B.FURNACE_ON,'かまど（燃焼中）',{tiles:fac(T.FURNACE_TOP,T.FURNACE_SIDE,T.FURNACE_FRONT_ON,5),ft:[T.FURNACE_TOP,T.FURNACE_SIDE,T.FURNACE_FRONT_ON],light:13,hard:3.5,tool:'pick',tier:1,inv:false,drop:B.FURNACE,base:B.FURNACE,facing:5});
  def(B.CHEST,'チェスト',{tiles:fac(T.CHEST_TOP,T.CHEST_SIDE,T.CHEST_FRONT,5),ft:[T.CHEST_TOP,T.CHEST_SIDE,T.CHEST_FRONT],sound:'wood',hard:2.5,tool:'axe',cat:'func',facing:5});
  def(B.BOOKSHELF,'本棚',{tiles:[T.PLANKS,T.PLANKS,T.BOOKSHELF],sound:'wood',hard:1.5,tool:'axe',cat:'func'});
  def(B.IRON_BLOCK,'鉄ブロック',{tiles:T.IRON_BLOCK,hard:5,tool:'pick',tier:2});
  def(B.GOLD_BLOCK,'金ブロック',{tiles:T.GOLD_BLOCK,hard:5,tool:'pick',tier:3});
  def(B.DIAMOND_BLOCK,'ダイヤモンドブロック',{tiles:T.DIAMOND_BLOCK,hard:5,tool:'pick',tier:3});
  def(B.COAL_BLOCK,'石炭ブロック',{tiles:T.COAL_BLOCK,hard:5,tool:'pick',tier:1});
  def(B.COPPER_BLOCK,'銅ブロック',{tiles:T.COPPER_BLOCK,hard:5,tool:'pick',tier:2});
  def(B.SMOOTH_STONE,'なめらかな石',{tiles:T.SMOOTH_STONE,hard:2,tool:'pick',tier:1});
  def(B.QUARTZ,'石英ブロック',{tiles:T.QUARTZ,hard:0.8,tool:'pick',tier:1});
  def(B.TERRACOTTA,'テラコッタ',{tiles:T.TERRACOTTA,hard:1.25,tool:'pick',tier:1});
  def(B.DEAD_BUSH,'枯れ木',plant({tiles:T.DEAD_BUSH,drop:I.STICK}));
  def(B.MUSH_R,'赤いキノコ',plant({tiles:T.MUSH_R}));
  def(B.MUSH_B,'茶色いキノコ',plant({tiles:T.MUSH_B}));
  def(B.SUGARCANE,'サトウキビ',plant({tiles:T.SUGARCANE}));
  def(B.SAPLING_OAK,'オークの苗木',plant({tiles:T.SAPLING_OAK}));
  def(B.SAPLING_BIRCH,'シラカバの苗木',plant({tiles:T.SAPLING_BIRCH}));
  def(B.SAPLING_SPRUCE,'トウヒの苗木',plant({tiles:T.SAPLING_SPRUCE}));
  def(B.MOSS,'苔ブロック',{tiles:T.MOSS,sound:'grass',hard:0.1,cat:'nature'});
  def(B.FLOWER_B,'青い花',plant({tiles:T.FLOWER_B}));
  def(B.ANCIENT_DEBRIS,'古代の残骸',{tiles:[T.DEBRIS_TOP,T.DEBRIS_TOP,T.DEBRIS_SIDE],hard:24,tool:'pick',tier:4,cat:'nature'});
  // facing variants of furnace / chest (front on +X, +Z, -X). Not in the inventory; they drop their base block.
  let vid=100;const FACE_OF=[5,0,4,1];
  for(const base of[B.FURNACE,B.FURNACE_ON,B.CHEST]){
    const b=BLOCKS[base];b.variants=[base];
    for(let k=1;k<4;k++){const f=FACE_OF[k],t=fac(b.ft[0],b.ft[1],b.ft[2],f);
      def(vid,b.name,Object.assign({},b,{id:vid,tiles:t,inv:false,base:b.base,drop:b.drop===undefined?base:b.drop,facing:f,variants:undefined}));
      b.variants.push(vid);vid++;}
  }
  BLOCKS[B.FURNACE_ON].drop=B.FURNACE;
}
const ITEMS=[];
function idef(id,name,tile,o){ITEMS[id]=Object.assign({id,name,tile,stack:64},o||{});}
const TIERS={WOOD:[1,2,60,'木'],STONE:[2,4,132,'石'],IRON:[3,6,251,'鉄'],DIAMOND:[4,8,1562,'ダイヤモンド']};
function defineItems(){
  idef(I.STICK,'棒',T.STICK);idef(I.COAL,'石炭',T.COAL_ITEM);idef(I.IRON_INGOT,'鉄インゴット',T.IRON_INGOT);idef(I.GOLD_INGOT,'金インゴット',T.GOLD_INGOT);
  idef(I.DIAMOND,'ダイヤモンド',T.DIAMOND_ITEM);idef(I.COPPER_INGOT,'銅インゴット',T.COPPER_INGOT);
  idef(I.APPLE,'リンゴ',T.APPLE,{food:4});idef(I.PORK,'生の豚肉',T.PORK,{food:3});idef(I.PORK_COOKED,'焼き豚',T.PORK_COOKED,{food:8});
  idef(I.ROTTEN,'くさった肉',T.ROTTEN,{food:3});idef(I.BOWL,'おわん',T.BOWL);idef(I.STEW,'キノコシチュー',T.STEW,{food:7,stack:1,leaves:I.BOWL});
  for(const k in TIERS){const[tier,speed,dur,jp]=TIERS[k];
    idef(I[k+'_PICK'],jp+'のツルハシ',T[k+'_PICK'],{stack:1,tool:{type:'pick',tier,speed,dur,dmg:tier+1}});
    idef(I[k+'_AXE'],jp+'のオノ',T[k+'_AXE'],{stack:1,tool:{type:'axe',tier,speed,dur,dmg:tier+2}});
    idef(I[k+'_SHOVEL'],jp+'のシャベル',T[k+'_SHOVEL'],{stack:1,tool:{type:'shovel',tier,speed,dur,dmg:tier}});
    idef(I[k+'_SWORD'],jp+'の剣',T[k+'_SWORD'],{stack:1,tool:{type:'sword',tier,speed:1.5,dur,dmg:tier+3}});
  }
  // swords made of other metals (no matching tools)
  idef(I.COPPER_SWORD,'銅の剣',T.COPPER_SWORD,{stack:1,tool:{type:'sword',tier:2,speed:1.5,dur:190,dmg:5}});
  idef(I.GOLD_SWORD,'金の剣',T.GOLD_SWORD,{stack:1,tool:{type:'sword',tier:1,speed:1.5,dur:32,dmg:4}});
  idef(I.NETHERITE_SWORD,'ネザライトの剣',T.NETHERITE_SWORD,{stack:1,tool:{type:'sword',tier:5,speed:1.5,dur:2031,dmg:8}});
  idef(I.NETHERITE_SCRAP,'ネザライトの欠片',T.NETHERITE_SCRAP);idef(I.NETHERITE_INGOT,'ネザライトインゴット',T.NETHERITE_INGOT);
  idef(I.GOLD_AXE,'金のオノ',T.GOLD_AXE,{stack:1,tool:{type:'axe',tier:1,speed:12,dur:32,dmg:5}});
  idef(I.COPPER_AXE,'銅のオノ',T.COPPER_AXE,{stack:1,tool:{type:'axe',tier:2,speed:5,dur:190,dmg:5}});
  idef(I.NETHERITE_AXE,'ネザライトのオノ',T.NETHERITE_AXE,{stack:1,tool:{type:'axe',tier:5,speed:9,dur:2031,dmg:8}});
  // spears: a longer reach, a jab instead of a swing, extra power while sprinting
  for(const[k,jp,dur,dmg]of[['WOOD','木',60,3],['STONE','石',132,4],['COPPER','銅',190,4],['IRON','鉄',251,5],['GOLD','金',32,3],['DIAMOND','ダイヤモンド',1562,6],['NETHERITE','ネザライト',2031,7]])
    idef(I[k+'_SPEAR'],jp+'の槍',T[k+'_SPEAR'],{stack:1,hs:1.75,tool:{type:'spear',tier:0,speed:1,dur,dmg,reach:5.4}});
  idef(I.MACE,'メイス',T.MACE,{stack:1,hs:1.3,tool:{type:'mace',tier:0,speed:1,dur:500,dmg:6}});
  idef(I.BOW,'弓',T.BOW,{stack:1,hs:1.2,tool:{type:'bow',tier:0,speed:1,dur:384,dmg:1}});
  idef(I.CROSSBOW,'クロスボウ',T.CROSSBOW,{stack:1,hs:1.25,tool:{type:'crossbow',tier:0,speed:1,dur:465,dmg:1}});
  idef(I.TRIDENT,'トライデント',T.TRIDENT,{stack:1,hs:1.8,tool:{type:'trident',tier:0,speed:1,dur:250,dmg:9,reach:4.4}});
  idef(I.WIND_CHARGE,'ウィンドチャージ',T.WIND_CHARGE,{hs:0.7});idef(I.ARROW,'矢',T.ARROW);idef(I.STRING,'糸',T.STRING);idef(I.FLINT,'火打石',T.FLINT);
  // order in lists: wood, stone, copper, iron, gold, diamond, netherite
  const ORD={WOOD:0,STONE:1,COPPER:2,IRON:3,GOLD:4,DIAMOND:5,NETHERITE:6};for(const k in I){const m=k.match(/^([A-Z]+)_(PICK|AXE|SHOVEL|SWORD|SPEAR)$/);if(m&&ITEMS[I[k]])ITEMS[I[k]].ord=ORD[m[1]];}
}
const BLK_MAX=2048,isBlockId=id=>id<256||(id>=512&&id<BLK_MAX);
const itemName=id=>isBlockId(id)?(BLOCKS[id]?BLOCKS[id].name:'?'):(ITEMS[id]?ITEMS[id].name:'?');
const maxStack=id=>isBlockId(id)?(BLOCKS[id]&&BLOCKS[id].stack||64):(ITEMS[id]?ITEMS[id].stack:64);
const toolOf=id=>!isBlockId(id)&&ITEMS[id]?ITEMS[id].tool||null:null;
const validItem=id=>Number.isInteger(id)&&id>0&&(isBlockId(id)?!!BLOCKS[id]:!!ITEMS[id]);
function iconTile(id){if(!isBlockId(id))return ITEMS[id].tile;if(BLOCKS[id].icon!==undefined)return BLOCKS[id].icon;return FT[id*6+(CROSS[id]?0:2)];}

// lookup tables
const OPAQUE=new Uint8Array(BLK_MAX),SOLID=new Uint8Array(BLK_MAX),CROSS=new Uint8Array(BLK_MAX),LIQUID=new Uint8Array(BLK_MAX),TRANS=new Uint8Array(BLK_MAX),
      LIGHT=new Uint8Array(BLK_MAX),LOPQ=new Uint8Array(BLK_MAX),LEAFY=new Uint8Array(BLK_MAX),GLOW=new Uint8Array(BLK_MAX),GLASSY=new Uint8Array(BLK_MAX),FT=new Uint16Array(BLK_MAX*6),BASE=new Uint16Array(BLK_MAX),SHAPE=new Uint8Array(BLK_MAX);
function buildTables(){
  for(const b of BLOCKS){if(!b)continue;
    OPAQUE[b.id]=b.opaque?1:0;SOLID[b.id]=b.solid?1:0;CROSS[b.id]=b.cross?1:0;LIQUID[b.id]=b.liquid?1:0;TRANS[b.id]=b.trans?1:0;
    SHAPE[b.id]=b.shape?SHAPE_CODE[b.shape]||0:0;LIGHT[b.id]=b.light;GLOW[b.id]=b.glow?1:0;LOPQ[b.id]=(b.opaque||(b.cutout&&!b.glassy&&!b.shape))?1:0;GLASSY[b.id]=b.glassy?1:0;LEAFY[b.id]=(!b.opaque&&b.cutout&&!b.glassy&&!b.cross&&!b.shape)?1:0;BASE[b.id]=b.base;
    let t=b.tiles;if(typeof t==='number')t=[t,t,t,t,t,t];else if(t.length===3)t=[t[2],t[2],t[0],t[1],t[2],t[2]];
    for(let f=0;f<6;f++)FT[b.id*6+f]=t[f];
  }
}
// break / drop rules
function canHarvest(id,tool){const b=BLOCKS[id];return!b.tier||(tool&&tool.type===b.tool&&tool.tier>=b.tier);}
function breakTime(id,tool){
  const b=BLOCKS[id];if(b.hard<0)return Infinity;if(b.hard===0)return 0.05;
  const speed=tool&&tool.type===b.tool?tool.speed:(tool&&tool.type==='sword'&&(id===B.LEAVES||id===B.CACTUS)?1.5:1);
  return b.hard*(canHarvest(id,tool)?1.5:5)/speed;
}
function dropsFor(id,tool){
  const b=BLOCKS[id];if(!canHarvest(id,tool))return[];
  if(b.drop===null)return[];if(typeof b.drop==='function')return b.drop(tool);
  return[[b.drop===undefined?b.base:b.drop,1]];
}

// ---------------------------------------------------------------- recipes / smelting
const PLANKS_ANY=[B.PLANKS,B.BIRCH_PLANKS,B.SPRUCE_PLANKS],LOG_ANY=[B.LOG,B.BIRCH_LOG,B.SPRUCE_LOG],LEAVES_ANY=[B.LEAVES,B.BIRCH_LEAVES,B.SPRUCE_LEAVES];
const RECIPES=[];
function shaped(pat,key,out,n){const h=pat.length,w=Math.max(...pat.map(r=>r.length)),cells=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=pat[y][x]||' ';cells.push(ch===' '?null:key[ch]);}
  RECIPES.push({shaped:true,w,h,cells,out,n:n||1});}
function shapeless(ins,out,n){RECIPES.push({shaped:false,ins,out,n:n||1});}
const specMatch=(spec,id)=>Array.isArray(spec)?spec.includes(id):spec===id;
function findRecipe(grid,gw){
  let x0=gw,y0=gw,x1=-1,y1=-1;
  for(let i=0;i<grid.length;i++)if(grid[i]){const x=i%gw,y=(i/gw)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1;
  for(const r of RECIPES){
    if(r.shaped){
      if(r.w!==w||r.h!==h)continue;
      for(const mir of[false,true]){let ok=true;
        for(let y=0;y<h&&ok;y++)for(let x=0;x<w&&ok;x++){const cell=r.cells[y*w+(mir?w-1-x:x)],it=grid[(y0+y)*gw+x0+x];
          if(!cell){if(it)ok=false;}else if(!it||!specMatch(cell,it.id))ok=false;}
        if(ok)return r;}
    }else{
      const items=grid.filter(Boolean);if(items.length!==r.ins.length)continue;
      const used=new Array(items.length).fill(false);let ok=true;
      for(const spec of r.ins){const k=items.findIndex((it,i)=>!used[i]&&specMatch(spec,it.id));if(k<0){ok=false;break;}used[k]=true;}
      if(ok)return r;
    }
  }
  return null;
}
const SMELT={},FUEL={};
function defineRecipes(){
  shapeless([B.LOG],B.PLANKS,4);shapeless([B.BIRCH_LOG],B.BIRCH_PLANKS,4);shapeless([B.SPRUCE_LOG],B.SPRUCE_PLANKS,4);
  shaped(['P','P'],{P:PLANKS_ANY},I.STICK,4);
  shaped(['PP','PP'],{P:PLANKS_ANY},B.CRAFT);
  shaped(['CCC','C C','CCC'],{C:B.COBBLE},B.FURNACE);
  shaped(['PPP','P P','PPP'],{P:PLANKS_ANY},B.CHEST);
  shaped(['C','S'],{C:I.COAL,S:I.STICK},B.TORCH,4);
  const mats={WOOD:PLANKS_ANY,STONE:[B.COBBLE],IRON:[I.IRON_INGOT],DIAMOND:[I.DIAMOND]};
  for(const k in mats){const M=mats[k],key={M,S:I.STICK};
    shaped(['MMM',' S ',' S '],key,I[k+'_PICK']);shaped(['MM','MS',' S'],key,I[k+'_AXE']);
    shaped(['M','S','S'],key,I[k+'_SHOVEL']);shaped(['M','M','S'],key,I[k+'_SWORD']);}
  shaped(['M','M','S'],{M:[I.COPPER_INGOT],S:I.STICK},I.COPPER_SWORD);shaped(['M','M','S'],{M:[I.GOLD_INGOT],S:I.STICK},I.GOLD_SWORD);
  shapeless([I.NETHERITE_SCRAP,I.NETHERITE_SCRAP,I.NETHERITE_SCRAP,I.NETHERITE_SCRAP,I.GOLD_INGOT,I.GOLD_INGOT,I.GOLD_INGOT,I.GOLD_INGOT],I.NETHERITE_INGOT);
  shapeless([I.DIAMOND_SWORD,I.NETHERITE_INGOT],I.NETHERITE_SWORD);
  shaped(['MM','MS',' S'],{M:[I.GOLD_INGOT],S:I.STICK},I.GOLD_AXE);shaped(['MM','MS',' S'],{M:[I.COPPER_INGOT],S:I.STICK},I.COPPER_AXE);
  shapeless([I.DIAMOND_AXE,I.NETHERITE_INGOT],I.NETHERITE_AXE);
  for(const[k,M]of[['WOOD',PLANKS_ANY],['STONE',[B.COBBLE]],['COPPER',[I.COPPER_INGOT]],['IRON',[I.IRON_INGOT]],['GOLD',[I.GOLD_INGOT]],['DIAMOND',[I.DIAMOND]]])
    shaped(['  M',' S ','S  '],{M,S:I.STICK},I[k+'_SPEAR']);
  shapeless([I.DIAMOND_SPEAR,I.NETHERITE_INGOT],I.NETHERITE_SPEAR);
  shaped(['B','S'],{B:[B.IRON_BLOCK],S:I.STICK},I.MACE);
  shaped([' ST','S T',' ST'],{S:I.STICK,T:I.STRING},I.BOW);
  shaped(['SIS','TIT',' S '],{S:I.STICK,I:I.IRON_INGOT,T:I.STRING},I.CROSSBOW);
  shaped(['DDD',' C ',' C '],{D:I.DIAMOND,C:I.COPPER_INGOT},I.TRIDENT);
  shaped(['F','S'],{F:I.FLINT,S:I.STICK},I.ARROW,4);
  shapeless([[B.WOOL_W,B.WOOL_R,B.WOOL_B,B.WOOL_Y,B.WOOL_K,B.WOOL_G,B.WOOL_O,B.WOOL_P,B.WOOL_PK,B.WOOL_LB,B.WOOL_GR,B.WOOL_BR]],I.STRING,4);
  shapeless([B.GRAVEL,B.GRAVEL,B.GRAVEL],I.FLINT);
  shapeless([B.GLASS,I.STRING],I.WIND_CHARGE,4);
  shaped(['SS','SS'],{S:B.STONE},B.STONEBRICK,4);
  shaped(['SS','SS'],{S:B.SAND},B.SANDSTONE);
  shaped(['TT','TT'],{T:B.TERRACOTTA},B.BRICK,4);
  shaped(['QQ','QQ'],{Q:B.SMOOTH_STONE},B.QUARTZ,2);
  for(const[blk,it]of[[B.IRON_BLOCK,I.IRON_INGOT],[B.GOLD_BLOCK,I.GOLD_INGOT],[B.DIAMOND_BLOCK,I.DIAMOND],[B.COAL_BLOCK,I.COAL],[B.COPPER_BLOCK,I.COPPER_INGOT]]){
    shaped(['XXX','XXX','XXX'],{X:it},blk);shapeless([blk],it,9);}
  shaped(['SCS','CSC','SCS'],{S:B.SAND,C:I.COAL},B.TNT);
  shaped(['GGG','GTG','GGG'],{G:B.GLASS,T:B.TORCH},B.LAMP);
  shaped(['PPP','SSS','PPP'],{P:PLANKS_ANY,S:I.STICK},B.BOOKSHELF);
  shaped(['P P',' P '],{P:PLANKS_ANY},I.BOWL,4);
  shapeless([I.BOWL,B.MUSH_R,B.MUSH_B],I.STEW);
  shapeless([B.COBBLE,LEAVES_ANY],B.MOSSY);
  shapeless([B.WOOL_W,B.FLOWER_R],B.WOOL_R);shapeless([B.WOOL_W,B.FLOWER_Y],B.WOOL_Y);shapeless([B.WOOL_W,B.FLOWER_B],B.WOOL_B);shapeless([B.WOOL_W,B.CACTUS],B.WOOL_G);
  Object.assign(SMELT,{[B.IRON_ORE]:I.IRON_INGOT,[B.GOLD_ORE]:I.GOLD_INGOT,[B.COPPER_ORE]:I.COPPER_INGOT,[B.ANCIENT_DEBRIS]:I.NETHERITE_SCRAP,[B.SAND]:B.GLASS,[B.COBBLE]:B.STONE,
    [B.STONE]:B.SMOOTH_STONE,[B.CLAY]:B.TERRACOTTA,[I.PORK]:I.PORK_COOKED,[B.LOG]:I.COAL,[B.BIRCH_LOG]:I.COAL,[B.SPRUCE_LOG]:I.COAL});
  Object.assign(FUEL,{[I.COAL]:40,[B.COAL_BLOCK]:400,[B.PLANKS]:7.5,[B.BIRCH_PLANKS]:7.5,[B.SPRUCE_PLANKS]:7.5,[B.LOG]:7.5,[B.BIRCH_LOG]:7.5,[B.SPRUCE_LOG]:7.5,
    [I.STICK]:2.5,[B.SAPLING_OAK]:2.5,[B.SAPLING_BIRCH]:2.5,[B.SAPLING_SPRUCE]:2.5,[B.CRAFT]:7.5,[B.CHEST]:7.5,[B.BOOKSHELF]:7.5,[I.BOWL]:2.5,
    [I.WOOD_PICK]:5,[I.WOOD_AXE]:5,[I.WOOD_SHOVEL]:5,[I.WOOD_SWORD]:5,[I.WOOD_SPEAR]:5,[I.BOW]:5,[I.STRING]:1});
}

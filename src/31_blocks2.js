// ================================================================ new blocks & items: biomes, the Nether, the End, commands and redstone-like switches, creature drops
Object.assign(B,{JUNGLE_LOG:76,JUNGLE_LEAVES:77,JUNGLE_PLANKS:78,ACACIA_LOG:79,ACACIA_LEAVES:80,ACACIA_PLANKS:81,DARK_OAK_LOG:82,DARK_OAK_LEAVES:83,DARK_OAK_PLANKS:84,
  CHERRY_LOG:85,CHERRY_LEAVES:86,CHERRY_PLANKS:87,SAPLING_JUNGLE:88,SAPLING_ACACIA:89,SAPLING_DARK_OAK:90,SAPLING_CHERRY:91,GRASS_DRY:92,GRASS_LUSH:93,GRASS_SWAMP:94,
  PODZOL:95,MYCELIUM:96,RED_SAND:97,TERRA_ORANGE:98,TERRA_YELLOW:99,TERRA_RED:110,TERRA_WHITE:111,TERRA_BROWN:112,PACKED_ICE:113,MUSH_CAP_R:114,MUSH_CAP_B:115,MUSH_STEM:116,
  MELON:117,PUMPKIN:118,CORAL_TUBE:119,CORAL_BRAIN:120,CORAL_BUBBLE:121,CORAL_FIRE:122,CORAL_HORN:123,FERN:124,FLOWER_PINK:125,BAMBOO:126,
  NETHERRACK:130,NETHER_BRICKS:131,RED_NETHER_BRICKS:132,SOUL_SAND:133,SOUL_SOIL:134,GLOWSTONE:135,QUARTZ_ORE:136,NETHER_GOLD_ORE:137,MAGMA:138,BASALT:139,BLACKSTONE:140,
  CRIMSON_NYLIUM:141,WARPED_NYLIUM:142,CRIMSON_STEM:143,WARPED_STEM:144,CRIMSON_PLANKS:145,WARPED_PLANKS:146,NETHER_WART_BLOCK:147,WARPED_WART_BLOCK:148,SHROOMLIGHT:149,
  CRIMSON_FUNGUS:150,WARPED_FUNGUS:151,CRIMSON_ROOTS:152,WARPED_ROOTS:153,NETHER_PORTAL:154,
  END_STONE:160,END_BRICKS:161,PURPUR:162,END_FRAME:163,END_FRAME_EYE:164,END_PORTAL:165,DRAGON_EGG:166,
  CMD_IMPULSE:170,CMD_CHAIN:171,CMD_REPEAT:172,BARRIER:173,LIGHT_BLOCK:174,SPAWNER:175,BUTTON:176,BUTTON_ON:177,LEVER:178,LEVER_ON:179,REDSTONE_BLOCK:180,REDSTONE_LAMP:181,REDSTONE_LAMP_ON:182});
Object.assign(I,{FLINT_STEEL:307,SHEARS:308,BONE:309,BONE_MEAL:310,FEATHER:311,LEATHER:312,BEEF:313,COOKED_BEEF:314,MUTTON:315,COOKED_MUTTON:316,CHICKEN:317,COOKED_CHICKEN:318,
  RABBIT:319,COOKED_RABBIT:320,COD:321,COOKED_COD:322,SALMON:323,COOKED_SALMON:324,EGG:325,INK_SAC:326,SPIDER_EYE:327,GUNPOWDER:328,SLIMEBALL:329,GOLD_NUGGET:330,QUARTZ_ITEM:331,
  GLOWSTONE_DUST:332,SHADOW_PEARL:333,FLAME_POWDER:334,FLAME_ROD:335,GUIDE_EYE:336,CRYSTAL_ITEM:337});
const EGG_BASE=340;           // spawn eggs: EGG_BASE + index in MOB_ORDER (filled by the creature module)
const SLOW=new Uint8Array(BLK_MAX),HOT=new Uint8Array(BLK_MAX),INVIS=new Uint8Array(BLK_MAX),NOPICK=new Uint8Array(BLK_MAX),POWER=new Uint8Array(BLK_MAX),CMDB=new Uint8Array(BLK_MAX),PORTAL=new Uint8Array(BLK_MAX);
function defineBlocks2(){
  const wood=(k,jp,sap,apple)=>{
    def(B[k+'_LOG'],jp+'の原木',{tiles:[T[k+'_LOG_TOP'],T[k+'_LOG_TOP'],T[k+'_LOG_SIDE']],sound:'wood',hard:2,tool:'axe',cat:'nature'});
    def(B[k+'_LEAVES'],jp+'の葉',{tiles:T[k+'_LEAVES'],opaque:false,cutout:true,sound:'grass',hard:0.2,drop:leafDrop(sap,apple),cat:'nature'});
    def(B[k+'_PLANKS'],jp+'の板',{tiles:T[k+'_PLANKS'],sound:'wood',hard:2,tool:'axe'});};
  wood('JUNGLE','ジャングル',B.SAPLING_JUNGLE,false);wood('ACACIA','アカシア',B.SAPLING_ACACIA,false);wood('DARK_OAK','ダークオーク',B.SAPLING_DARK_OAK,true);wood('CHERRY','サクラ',B.SAPLING_CHERRY,false);
  def(B.SAPLING_JUNGLE,'ジャングルの苗木',plant({tiles:T.SAPLING_JUNGLE}));def(B.SAPLING_ACACIA,'アカシアの苗木',plant({tiles:T.SAPLING_ACACIA}));
  def(B.SAPLING_DARK_OAK,'ダークオークの苗木',plant({tiles:T.SAPLING_DARK_OAK}));def(B.SAPLING_CHERRY,'サクラの苗木',plant({tiles:T.SAPLING_CHERRY}));
  def(B.GRASS_DRY,'草ブロック（乾いた）',{tiles:[T.GRASS_DRY_TOP,T.DIRT,T.GRASS_DRY_SIDE],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.GRASS_LUSH,'草ブロック（ジャングル）',{tiles:[T.GRASS_LUSH_TOP,T.DIRT,T.GRASS_LUSH_SIDE],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.GRASS_SWAMP,'草ブロック（沼）',{tiles:[T.GRASS_SWAMP_TOP,T.DIRT,T.GRASS_SWAMP_SIDE],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.PODZOL,'ポドゾル',{tiles:[T.PODZOL_TOP,T.DIRT,T.PODZOL_SIDE],sound:'grass',hard:0.5,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.MYCELIUM,'菌糸',{tiles:[T.MYCELIUM_TOP,T.DIRT,T.MYCELIUM_SIDE],sound:'grass',hard:0.6,tool:'shovel',drop:B.DIRT,cat:'nature'});
  def(B.RED_SAND,'赤い砂',{tiles:T.RED_SAND,sound:'sand',hard:0.5,tool:'shovel',cat:'nature'});
  for(const[k,jp]of[['ORANGE','橙'],['YELLOW','黄'],['RED','赤'],['WHITE','白'],['BROWN','茶']])def(B['TERRA_'+k],'テラコッタ（'+jp+'）',{tiles:T['TERRA_'+k],hard:1.25,tool:'pick',tier:1,cat:'nature'});
  def(B.PACKED_ICE,'氷塊',{tiles:T.PACKED_ICE,sound:'glass',hard:0.5,tool:'pick',drop:null,cat:'nature'});
  def(B.MUSH_CAP_R,'赤いキノコブロック',{tiles:T.MUSH_CAP_R,sound:'wood',hard:0.2,tool:'axe',drop:()=>Math.random()<0.15?[[B.MUSH_R,1]]:[],cat:'nature'});
  def(B.MUSH_CAP_B,'茶色いキノコブロック',{tiles:T.MUSH_CAP_B,sound:'wood',hard:0.2,tool:'axe',drop:()=>Math.random()<0.15?[[B.MUSH_B,1]]:[],cat:'nature'});
  def(B.MUSH_STEM,'キノコの柄',{tiles:T.MUSH_STEM,sound:'wood',hard:0.2,tool:'axe',drop:null,cat:'nature'});
  def(B.MELON,'スイカ',{tiles:[T.MELON_TOP,T.MELON_TOP,T.MELON_SIDE],sound:'wood',hard:1,tool:'axe',cat:'nature'});
  def(B.PUMPKIN,'カボチャ',{tiles:[T.PUMPKIN_TOP,T.PUMPKIN_TOP,T.PUMPKIN_SIDE],sound:'wood',hard:1,tool:'axe',cat:'nature'});
  for(const[k,jp]of[['TUBE','青'],['BRAIN','桃'],['BUBBLE','紫'],['FIRE','赤'],['HORN','黄']])def(B['CORAL_'+k],'サンゴブロック（'+jp+'）',{tiles:T['CORAL_'+k],hard:1.5,tool:'pick',tier:1,cat:'nature'});
  def(B.FERN,'シダ',plant({tiles:T.FERN,drop:null}));def(B.FLOWER_PINK,'桃色の花',plant({tiles:T.FLOWER_PINK}));def(B.BAMBOO,'竹',plant({tiles:T.BAMBOO,sound:'wood'}));
  // the Nether
  const N='nature';
  def(B.NETHERRACK,'ネザーラック',{tiles:T.NETHERRACK,hard:0.4,tool:'pick',tier:1,cat:N});
  def(B.NETHER_BRICKS,'ネザーレンガ',{tiles:T.NETHER_BRICKS,hard:2,tool:'pick',tier:1});
  def(B.RED_NETHER_BRICKS,'赤いネザーレンガ',{tiles:T.RED_NETHER_BRICKS,hard:2,tool:'pick',tier:1});
  def(B.SOUL_SAND,'ソウルサンド',{tiles:T.SOUL_SAND,sound:'sand',hard:0.5,tool:'shovel',cat:N,slow:0.45});
  def(B.SOUL_SOIL,'ソウルソイル',{tiles:T.SOUL_SOIL,sound:'sand',hard:0.5,tool:'shovel',cat:N});
  def(B.GLOWSTONE,'グロウストーン',{tiles:T.GLOWSTONE,light:15,glow:true,sound:'glass',hard:0.3,drop:()=>[[I.GLOWSTONE_DUST,2+((Math.random()*3)|0)]],cat:N});
  def(B.QUARTZ_ORE,'ネザー石英鉱石',{tiles:T.QUARTZ_ORE,hard:3,tool:'pick',tier:1,drop:I.QUARTZ_ITEM,cat:N});
  def(B.NETHER_GOLD_ORE,'ネザー金鉱石',{tiles:T.NETHER_GOLD_ORE,hard:3,tool:'pick',tier:1,drop:()=>[[I.GOLD_NUGGET,2+((Math.random()*5)|0)]],cat:N});
  def(B.MAGMA,'マグマブロック',{tiles:T.MAGMA,light:3,glow:true,hard:0.5,tool:'pick',tier:1,cat:N,hot:true});
  def(B.BASALT,'玄武岩',{tiles:[T.BASALT_TOP,T.BASALT_TOP,T.BASALT_SIDE],hard:1.25,tool:'pick',tier:1,cat:N});
  def(B.BLACKSTONE,'ブラックストーン',{tiles:T.BLACKSTONE,hard:1.5,tool:'pick',tier:1,cat:N});
  def(B.CRIMSON_NYLIUM,'真紅のナイリウム',{tiles:[T.CRIMSON_NYLIUM_TOP,T.NETHERRACK,T.CRIMSON_NYLIUM_SIDE],hard:0.4,tool:'pick',tier:1,drop:B.NETHERRACK,cat:N});
  def(B.WARPED_NYLIUM,'歪んだナイリウム',{tiles:[T.WARPED_NYLIUM_TOP,T.NETHERRACK,T.WARPED_NYLIUM_SIDE],hard:0.4,tool:'pick',tier:1,drop:B.NETHERRACK,cat:N});
  def(B.CRIMSON_STEM,'真紅の幹',{tiles:[T.CRIMSON_STEM_TOP,T.CRIMSON_STEM_TOP,T.CRIMSON_STEM_SIDE],sound:'wood',hard:2,tool:'axe',cat:N});
  def(B.WARPED_STEM,'歪んだ幹',{tiles:[T.WARPED_STEM_TOP,T.WARPED_STEM_TOP,T.WARPED_STEM_SIDE],sound:'wood',hard:2,tool:'axe',cat:N});
  def(B.CRIMSON_PLANKS,'真紅の板',{tiles:T.CRIMSON_PLANKS,sound:'wood',hard:2,tool:'axe'});def(B.WARPED_PLANKS,'歪んだ板',{tiles:T.WARPED_PLANKS,sound:'wood',hard:2,tool:'axe'});
  def(B.NETHER_WART_BLOCK,'ネザーウォートブロック',{tiles:T.NETHER_WART_BLOCK,sound:'grass',hard:1,tool:'axe',cat:N});
  def(B.WARPED_WART_BLOCK,'歪んだウォートブロック',{tiles:T.WARPED_WART_BLOCK,sound:'grass',hard:1,tool:'axe',cat:N});
  def(B.SHROOMLIGHT,'シュルームライト',{tiles:T.SHROOMLIGHT,light:15,glow:true,sound:'grass',hard:1,cat:N});
  def(B.CRIMSON_FUNGUS,'真紅のキノコ',plant({tiles:T.CRIMSON_FUNGUS}));def(B.WARPED_FUNGUS,'歪んだキノコ',plant({tiles:T.WARPED_FUNGUS}));
  def(B.CRIMSON_ROOTS,'真紅の根',plant({tiles:T.CRIMSON_ROOTS,drop:null}));def(B.WARPED_ROOTS,'歪んだ根',plant({tiles:T.WARPED_ROOTS,drop:null}));
  def(B.NETHER_PORTAL,'ネザーゲート',{tiles:T.NETHER_PORTAL,solid:false,opaque:false,trans:true,glassy:true,light:11,glow:true,sound:'glass',hard:-1,inv:false,drop:null});
  // the End
  def(B.END_STONE,'エンドストーン',{tiles:T.END_STONE,hard:3,tool:'pick',tier:1,cat:N});
  def(B.END_BRICKS,'エンドストーンレンガ',{tiles:T.END_BRICKS,hard:3,tool:'pick',tier:1});
  def(B.PURPUR,'プルプァブロック',{tiles:T.PURPUR,hard:1.5,tool:'pick',tier:1});
  def(B.END_FRAME,'エンドポータルフレーム',{tiles:[T.END_FRAME_TOP,T.END_STONE,T.END_FRAME_SIDE],hard:-1,cat:'func',drop:null});
  def(B.END_FRAME_EYE,'エンドポータルフレーム（眼）',{tiles:[T.END_FRAME_EYE,T.END_STONE,T.END_FRAME_SIDE],light:1,hard:-1,inv:false,drop:null});
  def(B.END_PORTAL,'エンドポータル',{tiles:T.END_PORTAL,solid:false,opaque:false,light:15,glow:true,hard:-1,inv:false,drop:null});
  def(B.DRAGON_EGG,'虚竜の卵',{tiles:T.DRAGON_EGG,light:1,hard:3,cat:'func'});
  // commands & switches (unbreakable in survival, like the originals)
  def(B.CMD_IMPULSE,'コマンドブロック',{tiles:[T.CMD_IMPULSE,T.CMD_IMPULSE,T.CMD_IMPULSE],hard:-1,cat:'func',sound:'stone'});
  def(B.CMD_CHAIN,'チェーンコマンドブロック',{tiles:T.CMD_CHAIN,hard:-1,cat:'func'});
  def(B.CMD_REPEAT,'リピートコマンドブロック',{tiles:T.CMD_REPEAT,hard:-1,cat:'func'});
  def(B.BARRIER,'バリアブロック',{tiles:T.BARRIER,opaque:false,hard:-1,cat:'func',drop:null});
  def(B.LIGHT_BLOCK,'光ブロック',{tiles:T.LIGHT_ICON,solid:false,opaque:false,light:15,hard:-1,cat:'func',drop:null});
  def(B.SPAWNER,'スポナー',{tiles:T.SPAWNER,opaque:false,cutout:true,hard:5,tool:'pick',tier:1,drop:null,cat:'func'});
  def(B.BUTTON,'ボタン',{tiles:T.BUTTON,hard:0.5,cat:'func'});def(B.BUTTON_ON,'ボタン（オン）',{tiles:T.BUTTON_ON,hard:0.5,inv:false,drop:B.BUTTON,base:B.BUTTON});
  def(B.LEVER,'レバー',{tiles:T.LEVER,hard:0.5,cat:'func'});def(B.LEVER_ON,'レバー（オン）',{tiles:T.LEVER_ON,hard:0.5,inv:false,drop:B.LEVER,base:B.LEVER});
  def(B.REDSTONE_BLOCK,'レッドストーンブロック',{tiles:T.REDSTONE_BLOCK,hard:5,tool:'pick',tier:1,cat:'func'});
  def(B.REDSTONE_LAMP,'レッドストーンランプ',{tiles:T.REDSTONE_LAMP,hard:0.3,sound:'glass',cat:'func'});
  def(B.REDSTONE_LAMP_ON,'レッドストーンランプ（点灯）',{tiles:T.REDSTONE_LAMP_ON,light:15,glow:true,hard:0.3,sound:'glass',inv:false,drop:B.REDSTONE_LAMP,base:B.REDSTONE_LAMP});
  PLANKS_ANY.push(B.JUNGLE_PLANKS,B.ACACIA_PLANKS,B.DARK_OAK_PLANKS,B.CHERRY_PLANKS,B.CRIMSON_PLANKS,B.WARPED_PLANKS);
  LOG_ANY.push(B.JUNGLE_LOG,B.ACACIA_LOG,B.DARK_OAK_LOG,B.CHERRY_LOG,B.CRIMSON_STEM,B.WARPED_STEM);
  LEAVES_ANY.push(B.JUNGLE_LEAVES,B.ACACIA_LEAVES,B.DARK_OAK_LEAVES,B.CHERRY_LEAVES);
}
function buildTables2(){
  SLOW[B.SOUL_SAND]=1;HOT[B.MAGMA]=1;
  INVIS[B.BARRIER]=1;INVIS[B.LIGHT_BLOCK]=1;NOPICK[B.LIGHT_BLOCK]=1;
  POWER[B.BUTTON_ON]=1;POWER[B.LEVER_ON]=1;POWER[B.REDSTONE_BLOCK]=1;
  CMDB[B.CMD_IMPULSE]=1;CMDB[B.CMD_CHAIN]=2;CMDB[B.CMD_REPEAT]=3;
  PORTAL[B.NETHER_PORTAL]=1;PORTAL[B.END_PORTAL]=2;
  // leaves of the new trees behave like leaves (sky light, falling, tree growth)
  for(const id of[B.JUNGLE_LEAVES,B.ACACIA_LEAVES,B.DARK_OAK_LEAVES,B.CHERRY_LEAVES])if(!TREE_LEAF.includes(id))TREE_LEAF.push(id);
}
function defineItems2(){
  const f=(id,n,t,food)=>idef(id,n,T[t],food?{food}:undefined);
  idef(I.FLINT_STEEL,'火打石と打ち金',T.FLINT_STEEL,{stack:1,tool:{type:'flint',tier:0,speed:1,dur:64,dmg:1}});
  idef(I.SHEARS,'ハサミ',T.SHEARS,{stack:1,tool:{type:'shears',tier:0,speed:4,dur:238,dmg:1}});
  f(I.BONE,'骨','BONE');f(I.BONE_MEAL,'骨粉','BONE_MEAL');f(I.FEATHER,'羽','FEATHER');f(I.LEATHER,'革','LEATHER');
  f(I.BEEF,'生の牛肉','BEEF',3);f(I.COOKED_BEEF,'ステーキ','COOKED_BEEF',8);f(I.MUTTON,'生の羊肉','MUTTON',2);f(I.COOKED_MUTTON,'焼き羊肉','COOKED_MUTTON',6);
  f(I.CHICKEN,'生の鶏肉','CHICKEN',2);f(I.COOKED_CHICKEN,'焼き鳥','COOKED_CHICKEN',6);f(I.RABBIT,'生のウサギ肉','RABBIT',3);f(I.COOKED_RABBIT,'焼きウサギ肉','COOKED_RABBIT',5);
  f(I.COD,'生のタラ','COD',2);f(I.COOKED_COD,'焼きダラ','COOKED_COD',5);f(I.SALMON,'生の鮭','SALMON',2);f(I.COOKED_SALMON,'焼き鮭','COOKED_SALMON',6);
  idef(I.EGG,'卵',T.EGG,{stack:16});f(I.INK_SAC,'イカスミ','INK_SAC');f(I.SPIDER_EYE,'クモの目','SPIDER_EYE',2);f(I.GUNPOWDER,'火薬','GUNPOWDER');f(I.SLIMEBALL,'スライムボール','SLIMEBALL');
  f(I.GOLD_NUGGET,'金塊','GOLD_NUGGET');f(I.QUARTZ_ITEM,'ネザー石英','QUARTZ_ITEM');f(I.GLOWSTONE_DUST,'グロウストーンダスト','GLOWSTONE_DUST');
  idef(I.SHADOW_PEARL,'影の真珠',T.SHADOW_PEARL,{stack:16});f(I.FLAME_POWDER,'炎の粉','FLAME_POWDER');f(I.FLAME_ROD,'炎の棒','FLAME_ROD');
  idef(I.GUIDE_EYE,'導きの眼',T.GUIDE_EYE);idef(I.CRYSTAL_ITEM,'虚晶',T.CRYSTAL_ITEM,{stack:64});
}
function defineRecipes2(){
  for(const[l,p]of[[B.JUNGLE_LOG,B.JUNGLE_PLANKS],[B.ACACIA_LOG,B.ACACIA_PLANKS],[B.DARK_OAK_LOG,B.DARK_OAK_PLANKS],[B.CHERRY_LOG,B.CHERRY_PLANKS],[B.CRIMSON_STEM,B.CRIMSON_PLANKS],[B.WARPED_STEM,B.WARPED_PLANKS]])
    {shapeless([l],p,4);SMELT[l]=I.COAL;FUEL[l]=7.5;FUEL[p]=7.5;}
  shapeless([I.IRON_INGOT,I.FLINT],I.FLINT_STEEL);shaped([' I','I '],{I:I.IRON_INGOT},I.SHEARS);
  shapeless([I.BONE],I.BONE_MEAL,3);shapeless([I.SHADOW_PEARL,I.FLAME_POWDER],I.GUIDE_EYE);shapeless([I.FLAME_ROD],I.FLAME_POWDER,2);
  shaped(['GG','GG'],{G:I.GLOWSTONE_DUST},B.GLOWSTONE);shaped(['QQ','QQ'],{Q:I.QUARTZ_ITEM},B.QUARTZ);
  shaped(['NNN','NNN','NNN'],{N:I.GOLD_NUGGET},I.GOLD_INGOT);
  shaped(['GSG','SGS','GSG'],{G:I.GUNPOWDER,S:[B.SAND,B.RED_SAND]},B.TNT);
  shaped(['SS','SS'],{S:B.END_STONE},B.END_BRICKS,4);shaped(['NN','NN'],{N:B.NETHERRACK},B.NETHER_BRICKS);
  shaped(['C'],{C:B.STONE},B.BUTTON);shaped(['S','C'],{S:I.STICK,C:B.COBBLE},B.LEVER);
  shaped(['RRR','RRR','RRR'],{R:I.GLOWSTONE_DUST},B.REDSTONE_BLOCK);shaped([' G ','GLG',' G '],{G:I.GLOWSTONE_DUST,L:B.LAMP},B.REDSTONE_LAMP);
  Object.assign(SMELT,{[I.BEEF]:I.COOKED_BEEF,[I.MUTTON]:I.COOKED_MUTTON,[I.CHICKEN]:I.COOKED_CHICKEN,[I.RABBIT]:I.COOKED_RABBIT,[I.COD]:I.COOKED_COD,[I.SALMON]:I.COOKED_SALMON,
    [B.NETHERRACK]:B.NETHER_BRICKS,[B.QUARTZ_ORE]:I.QUARTZ_ITEM,[B.NETHER_GOLD_ORE]:I.GOLD_INGOT,[B.RED_SAND]:B.GLASS});
  FUEL[I.FLAME_ROD]=120;
}

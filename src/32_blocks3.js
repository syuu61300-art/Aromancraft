// ================================================================ deep stone, cave-biome blocks and highland flowers
Object.assign(B,{DEEPSLATE:183,COBBLED_DEEPSLATE:184,DS_COAL:185,DS_IRON:186,DS_GOLD:187,DS_DIAMOND:188,DS_COPPER:189,TUFF:190,CALCITE:191,DRIPSTONE:192,
  POINTED_DRIPSTONE:193,SCULK:194,SCULK_CATALYST:195,AZALEA:196,AZALEA_F:197,CAVE_VINES:198,AMETHYST:199,AMETHYST_BUD:200,AMETHYST_CLUSTER:201,MUD:202,
  ALLIUM:203,OXEYE:204,TULIP_R:205,TULIP_O:206,TULIP_W:207,TULIP_P:208,LILY_VALLEY:209});
Object.assign(I,{AMETHYST_SHARD:390,GLOW_BERRIES:391});
const DS_ORE={};
function defineBlocks3(){
  const N='nature';
  def(B.DEEPSLATE,'深層岩',{tiles:[T.DEEPSLATE_TOP,T.DEEPSLATE_TOP,T.DEEPSLATE],hard:3,tool:'pick',tier:1,drop:B.COBBLED_DEEPSLATE,cat:N});
  def(B.COBBLED_DEEPSLATE,'深層岩の丸石',{tiles:T.COBBLED_DEEPSLATE,hard:3.5,tool:'pick',tier:1});
  for(const[k,base,jp]of[['COAL','COAL_ORE','石炭'],['IRON','IRON_ORE','鉄'],['GOLD','GOLD_ORE','金'],['DIAMOND','DIAMOND_ORE','ダイヤモンド'],['COPPER','COPPER_ORE','銅']]){
    const b=BLOCKS[B[base]];DS_ORE[B[base]]=B['DS_'+k];
    def(B['DS_'+k],'深層'+jp+'鉱石',{tiles:T['DS_'+k],hard:4.5,tool:'pick',tier:b.tier,drop:b.drop!==undefined?b.drop:B[base],cat:N});}
  def(B.TUFF,'凝灰岩',{tiles:T.TUFF,hard:1.5,tool:'pick',tier:1,cat:N});
  def(B.CALCITE,'方解石',{tiles:T.CALCITE,hard:0.75,tool:'pick',tier:1,cat:N});
  def(B.DRIPSTONE,'鍾乳石ブロック',{tiles:T.DRIPSTONE,hard:1.5,tool:'pick',tier:1,cat:N});
  def(B.POINTED_DRIPSTONE,'鍾乳石',plant({tiles:T.POINTED_DRIPSTONE,sound:'stone',hard:1.5}));
  def(B.SCULK,'スカルク',{tiles:T.SCULK,hard:0.2,sound:'grass',glow:false,cat:N,drop:null});
  def(B.SCULK_CATALYST,'スカルクカタリスト',{tiles:[T.SCULK_CAT_TOP,T.SCULK_CAT_SIDE,T.SCULK_CAT_SIDE],light:6,hard:3,cat:N});
  def(B.AZALEA,'ツツジ',plant({tiles:T.AZALEA,sound:'grass'}));def(B.AZALEA_F,'開花したツツジ',plant({tiles:T.AZALEA_F,sound:'grass'}));
  def(B.CAVE_VINES,'洞窟のツタ（グロウベリー）',plant({tiles:T.CAVE_VINES,light:12,drop:()=>[[I.GLOW_BERRIES,1]]}));
  def(B.AMETHYST,'アメジストブロック',{tiles:T.AMETHYST,hard:1.5,tool:'pick',tier:1,sound:'glass',cat:N});
  def(B.AMETHYST_BUD,'芽生えたアメジスト',{tiles:T.AMETHYST_BUD,hard:1.5,tool:'pick',tier:1,sound:'glass',drop:null,cat:N});
  def(B.AMETHYST_CLUSTER,'アメジストの塊',plant({tiles:T.AMETHYST_CLUSTER,light:5,sound:'glass',hard:1.5,drop:()=>[[I.AMETHYST_SHARD,2+((Math.random()*3)|0)]]}));
  def(B.MUD,'泥',{tiles:T.MUD,hard:0.5,tool:'shovel',sound:'grass',cat:N});
  for(const[k,jp]of[['ALLIUM','アリウム'],['OXEYE','フランスギク'],['TULIP_R','赤色のチューリップ'],['TULIP_O','橙色のチューリップ'],['TULIP_W','白色のチューリップ'],['TULIP_P','桃色のチューリップ'],['LILY_VALLEY','スズラン']])
    def(B[k],jp,plant({tiles:T[k]}));
}
function defineItems3(){
  idef(I.AMETHYST_SHARD,'アメジストの欠片',T.AMETHYST_SHARD);idef(I.GLOW_BERRIES,'グロウベリー',T.GLOW_BERRIES,{food:2});
}
function defineRecipes3(){
  SMELT[B.COBBLED_DEEPSLATE]=B.DEEPSLATE;SMELT[B.DS_IRON]=I.IRON_INGOT;SMELT[B.DS_GOLD]=I.GOLD_INGOT;SMELT[B.DS_COPPER]=I.COPPER_INGOT;
  shaped(['AA','AA'],{A:I.AMETHYST_SHARD},B.AMETHYST);
}

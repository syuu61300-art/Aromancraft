// ================================================================ items (ids 2048+): materials, dyes, crops, food, buckets, hoes — and what they do when used
let NI=2048;
function ni(key){const id=NI++;I[key]=id;return id;}
function defineItems4(){
  const m=(k,name,o,tile)=>{const id=ni(k);idef(id,name,T[tile||k],o);return id;};
  m('EMERALD','エメラルド');m('LAPIS','ラピスラズリ');m('REDSTONE','レッドストーンダスト');
  m('RAW_IRON','鉄の原石');m('RAW_GOLD','金の原石');m('RAW_COPPER','銅の原石');m('IRON_NUGGET','鉄塊');m('COPPER_NUGGET','銅塊');
  m('WHEAT','小麦');m('WHEAT_SEEDS','小麦の種',{plants:'WHEAT_0'});m('BEET_SEEDS','ビートルートの種',{plants:'BEETS_0'});
  m('CARROT','ニンジン',{food:3,plants:'CARROTS_0'});m('POTATO','ジャガイモ',{food:1,plants:'POTATOES_0'});m('BAKED_POTATO','ベイクドポテト',{food:5});m('POISON_POTATO','青くなったジャガイモ',{food:2});
  m('BEETROOT','ビートルート',{food:1});m('SWEET_BERRIES','スイートベリー',{food:2,plants:'BERRY_BUSH'});m('NETHER_WART','ネザーウォート',{plants:'WART_0'});
  m('HONEYCOMB','ハニカム');m('GLASS_BOTTLE','ガラス瓶');m('HONEY_BOTTLE','ハチミツ入りの瓶',{food:6,stack:16,leaves:I.GLASS_BOTTLE});m('WATER_BOTTLE','水入り瓶',{stack:1});
  m('PRISMARINE_SHARD','プリズマリンの欠片');m('PRISMARINE_CRYSTALS','プリズマリンクリスタル');m('KELP','昆布');m('DRIED_KELP','乾燥した昆布',{food:1});
  m('PAPER','紙');m('BOOK','本');m('ENCHANTED_BOOK','魔法の本',{stack:1});m('SUGAR','砂糖');
  m('BUCKET','バケツ',{stack:16});m('WATER_BUCKET','水入りバケツ',{stack:1});m('LAVA_BUCKET','溶岩入りバケツ',{stack:1});m('MILK_BUCKET','ミルク入りバケツ',{stack:1});
  m('POWDER_SNOW_BUCKET','粉雪入りバケツ',{stack:1});m('FISH_BUCKET','魚入りバケツ',{stack:1});
  m('BREAD','パン',{food:5});m('COOKIE','クッキー',{food:2});m('PUMPKIN_PIE','パンプキンパイ',{food:8});m('MELON_SLICE','スイカの薄切り',{food:2});
  m('GOLDEN_APPLE','金のリンゴ',{food:4,golden:1});m('GOLDEN_CARROT','金のニンジン',{food:6});m('GLISTER_MELON','きらめくスイカの薄切り');
  m('BEET_SOUP','ビートルートスープ',{food:6,stack:1,leaves:I.BOWL});m('RABBIT_STEW','ウサギシチュー',{food:10,stack:1,leaves:I.BOWL});m('SUS_STEW','怪しげなシチュー',{food:6,stack:1,leaves:I.BOWL});
  m('CHORUS_FRUIT','コーラスフルーツ',{food:4,chorus:1});m('CHORUS_POPPED','焼いたコーラスフルーツ');m('TROPICAL_FISH','熱帯魚',{food:1});m('PUFFERFISH','フグ',{food:1,poison:1});
  m('DRAGON_BREATH','竜の息',{stack:16});
  for(const c of COLORS16)m('DYE_'+c[0],COLOR_JP(c)+'染料');
  const HOES=[['WOOD','木',0,2,59],['STONE','石',1,4,131],['IRON','鉄',2,6,250],['GOLD','金',0,12,32],['DIAMOND','ダイヤモンド',3,8,1561],['NETHERITE','ネザライト',4,9,2031]];
  for(const[k,jp,tier,speed,dur]of HOES)m(k+'_HOE',jp+'のクワ',{stack:1,tool:{type:'hoe',tier,speed,dur,dmg:1}});
  BLOCKS[B.TALLGRASS].drop=()=>Math.random()<0.125?[[I.WHEAT_SEEDS,1]]:[];
  for(const it of ITEMS)if(it&&typeof it.plants==='string')it.plants=B[it.plants];
}
function buildTex6(){
  const HOE_C={WOOD:[176,138,84],STONE:[136,136,140],IRON:[214,216,222],GOLD:[246,206,62],DIAMOND:[96,224,218],NETHERITE:[84,72,92]};
  for(const k in HOE_C)sprite(k+'_HOE',S=>{shadeFill(S,handlePts(10),HANDLE);shadeFill(S,[[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[9,1],[10,1],[11,1],[12,1],[13,3],[13,4],[12,3]],HOE_C[k]);});
}
function defineRecipes5(){
  const sm=(a,b)=>{SMELT[a]=b;};
  sm(I.RAW_IRON,I.IRON_INGOT);sm(I.RAW_GOLD,I.GOLD_INGOT);sm(I.RAW_COPPER,I.COPPER_INGOT);sm(I.POTATO,I.BAKED_POTATO);sm(I.KELP,I.DRIED_KELP);sm(I.CHORUS_FRUIT,I.CHORUS_POPPED);
  shaped(['NNN','NNN','NNN'],{N:I.IRON_NUGGET},I.IRON_INGOT);shapeless([I.IRON_INGOT],I.IRON_NUGGET,9);
  shaped(['WWW'],{W:I.WHEAT},I.BREAD);shaped(['WCW'],{W:I.WHEAT,C:I.COCOA||I.DYE_BROWN},I.COOKIE,8);shapeless([B.PUMPKIN,I.SUGAR,I.EGG],I.PUMPKIN_PIE);
  shaped(['GGG','GAG','GGG'],{G:I.GOLD_INGOT,A:I.APPLE},I.GOLDEN_APPLE);shaped(['NNN','NCN','NNN'],{N:I.GOLD_NUGGET,C:I.CARROT},I.GOLDEN_CARROT);shaped(['NNN','NMN','NNN'],{N:I.GOLD_NUGGET,M:I.MELON_SLICE},I.GLISTER_MELON);
  shapeless([I.BOWL,I.BEETROOT,I.BEETROOT,I.BEETROOT,I.BEETROOT,I.BEETROOT,I.BEETROOT],I.BEET_SOUP);shapeless([I.BOWL,I.COOKED_RABBIT,I.CARROT,I.BAKED_POTATO,B.MUSH_R],I.RABBIT_STEW);
  shapeless([I.BOWL,B.MUSH_R,B.MUSH_B,B.FLOWER_R],I.SUS_STEW);shapeless([I.HONEY_BOTTLE,I.HONEY_BOTTLE,I.HONEY_BOTTLE,I.HONEY_BOTTLE],I.SUGAR,3);shapeless([B.SUGARCANE],I.SUGAR);
  shaped(['CCC'],{C:B.SUGARCANE},I.PAPER,3);shapeless([I.PAPER,I.PAPER,I.PAPER,I.LEATHER],I.BOOK);shaped(['G G',' G '],{G:B.GLASS},I.GLASS_BOTTLE,3);shaped(['I I',' I '],{I:I.IRON_INGOT},I.BUCKET);
  shapeless([B.MELON],I.MELON_SLICE,9);shaped(['MMM','MMM','MMM'],{M:I.MELON_SLICE},B.MELON);
  const HOE_M={WOOD:B.PLANKS,STONE:B.COBBLE,IRON:I.IRON_INGOT,GOLD:I.GOLD_INGOT,DIAMOND:I.DIAMOND};
  for(const k in HOE_M)shaped(['MM',' S',' S'],{M:HOE_M[k],S:I.STICK},I[k+'_HOE']);shapeless([I.DIAMOND_HOE,I.NETHERITE_INGOT],I.NETHERITE_HOE);
  // dyes from flowers and materials
  const dy=(src,k,n)=>shapeless([src],I['DYE_'+k],n||1);
  dy(B.FLOWER_R,'RED');dy(B.TULIP_R,'RED');dy(B.ROSE_BUSH,'RED',2);dy(I.BEETROOT,'RED');dy(B.FLOWER_Y,'YELLOW');dy(B.SUNFLOWER,'YELLOW',2);dy(B.FLOWER_B,'BLUE');dy(B.BLUE_ORCHID,'LIGHT_BLUE');
  dy(I.LAPIS,'BLUE');dy(B.ALLIUM,'MAGENTA');dy(B.LILAC,'MAGENTA',2);dy(B.AZURE_BLUET,'LIGHT_GRAY');dy(B.OXEYE,'LIGHT_GRAY');dy(B.TULIP_W,'LIGHT_GRAY');dy(B.TULIP_O,'ORANGE');dy(B.TORCHFLOWER,'ORANGE');
  dy(B.TULIP_P,'PINK');dy(B.PEONY,'PINK',2);dy(B.FLOWER_PINK,'PINK');dy(B.LILY_VALLEY,'WHITE');dy(I.BONE_MEAL,'WHITE');dy(I.INK_SAC,'BLACK');dy(B.WITHER_ROSE,'BLACK');
  SMELT[B.CACTUS]=I.DYE_GREEN;SMELT[B.SEA_PICKLE]=I.DYE_LIME;
  const mix=(a,b,k,n)=>shapeless([I['DYE_'+a],I['DYE_'+b]],I['DYE_'+k],n||2);
  mix('RED','YELLOW','ORANGE');mix('RED','WHITE','PINK');mix('GREEN','WHITE','LIME');mix('BLUE','WHITE','LIGHT_BLUE');mix('BLACK','WHITE','GRAY');mix('GRAY','WHITE','LIGHT_GRAY');
  mix('BLUE','GREEN','CYAN');mix('BLUE','RED','PURPLE');mix('PURPLE','PINK','MAGENTA');shapeless([I.DYE_RED,I.DYE_GREEN],I.DYE_BROWN,2);
  for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(r.out===undefined||(r.cells&&r.cells.some(c=>c===undefined))||(r.ins&&r.ins.some(c=>c===undefined)))RECIPES.splice(i,1);}
  for(const k in SMELT)if(SMELT[k]===undefined)delete SMELT[k];
}
// ---------------------------------------------------------------- using items on the world
const TILLABLE=new Set(),PATHABLE=new Set();
function liquidTarget(maxD){const e=[0,0,0];eyePos(e);const d=[0,0,0];dirVectors(player.yaw,player.pitch,d,[0,0,0],[0,0,0]);
  for(let s=0;s<maxD;s+=0.1){const x=Math.floor(e[0]+d[0]*s),y=Math.floor(e[1]+d[1]*s),z=Math.floor(e[2]+d[2]*s),id=world.getBlock(x,y,z);
    if(LIQUID[id])return{x,y,z,id};if(id&&SOLID[id])return null;}return null;}
function swapHeld(newId){if(mode==='creative'){return;}const s=inv[sel];if(s&&s.n>1){s.n--;giveOrDrop({id:newId,n:1,d:0});}else inv[sel]={id:newId,n:1,d:0};invChanged();}
function useItemSpecial(id){
  const it=ITEMS[id];if(!it)return false;
  if(!TILLABLE.size){for(const b of[B.GRASS,B.DIRT,B.DIRT_PATH,B.GRASS_DRY,B.GRASS_LUSH,B.GRASS_SWAMP,B.COARSE_DIRT,B.ROOTED_DIRT])TILLABLE.add(b);for(const b of[B.GRASS,B.DIRT,B.GRASS_DRY,B.GRASS_LUSH,B.GRASS_SWAMP,B.PODZOL,B.MYCELIUM,B.COARSE_DIRT])PATHABLE.add(b);}
  const t=target&&!target.ent?target:null,tb=t?world.getBlock(t.x,t.y,t.z):0,P=t?[t.x+0.5,t.y+0.5,t.z+0.5]:null;
  const above=t?world.getBlock(t.x,t.y+1,t.z):0,openAbove=!above||CROSS[above];
  const tool=it.tool;
  if(tool&&t&&!advMode){
    if(tool.type==='axe'&&STRIP[tb]){world.setBlock(t.x,t.y,t.z,STRIP[tb]);sfx.place(tb,P);startSwing();damageTool();return true;}
    if(tool.type==='shovel'&&PATHABLE.has(tb)&&openAbove){if(above)world.setBlock(t.x,t.y+1,t.z,0);world.setBlock(t.x,t.y,t.z,B.DIRT_PATH);sfx.place(B.DIRT,P);startSwing();damageTool();return true;}
    if(tool.type==='hoe'&&TILLABLE.has(tb)&&openAbove&&t.ny!==-1){if(above)world.setBlock(t.x,t.y+1,t.z,0);world.setBlock(t.x,t.y,t.z,tb===B.COARSE_DIRT||tb===B.ROOTED_DIRT?B.DIRT:B.FARMLAND);sfx.place(B.DIRT,P);startSwing();damageTool();return true;}
  }
  if(it.plants&&t&&!advMode){
    const crop=it.plants,cb=BLOCKS[crop];const x=t.x,y=t.y+1,z=t.z;if(t.ny!==1||world.getBlock(x,y,z))return false;
    const okSoil=cb.crop==='WART'?tb===B.SOUL_SAND:cb.crop?tb===B.FARMLAND||tb===B.FARMLAND_WET:[B.GRASS,B.DIRT,B.PODZOL,B.COARSE_DIRT,B.GRASS_LUSH,B.GRASS_DRY].includes(tb);
    if(!okSoil){if(!it.food)toast(cb.crop==='WART'?'ソウルサンドに植えてください':'耕地に植えてください（クワで土を耕します）');return!it.food?true:false;}
    world.setBlock(x,y,z,crop);sfx.place(B.TALLGRASS,[x+0.5,y+0.5,z+0.5]);startSwing();consumeHeld(1);return true;}
  if(id===I.BONE_MEAL&&t&&!advMode){
    let used=false;
    if(BLOCKS[tb].crop&&GROW[tb]){let n=tb;for(let k=0;k<1+((Math.random()*2)|0)&&GROW[n];k++)n=GROW[n];world.setBlock(t.x,t.y,t.z,n);used=true;}
    else if(SAPLING_TYPE[tb]!==undefined){if(Math.random()<0.45){world.growSapling(t.x,t.y,t.z);}used=true;}
    else if((tb===B.GRASS||tb===B.GRASS_LUSH)&&!above){for(let k=0;k<14;k++){const x=t.x+((Math.random()*7)|0)-3,z=t.z+((Math.random()*7)|0)-3;let y=t.y+1;
        for(let dy=-2;dy<=2;dy++)if(world.getBlock(x,t.y+dy,z)===B.GRASS&&!world.getBlock(x,t.y+dy+1,z)){y=t.y+dy+1;const r=Math.random();world.setBlock(x,y,z,r<0.75?B.TALLGRASS:r<0.86?B.FLOWER_Y:r<0.95?B.FLOWER_R:B.OXEYE);break;}}used=true;}
    if(used){consumeHeld(1);startSwing();for(let k=0;k<8;k++)particles.push({x:t.x+Math.random(),y:t.y+1+Math.random()*0.5,z:t.z+Math.random(),vx:0,vy:0.6,vz:0,life:0.8,tile:T.BONE_MEAL||T.SNOW,u:0.4,v:0.4,s:0.05,smoke:false});sfx.grow&&sfx.grow([t.x+0.5,t.y+1,t.z+0.5]);return true;}
    return false;}
  if(id===I.BUCKET&&!advMode&&((player.riding&&bailBoat(player.riding))||(target&&target.ent&&bailBoat(target.ent))))return true;
  if(id===I.BUCKET&&!advMode){const l=liquidTarget(5);if(!l)return false;if(l.id===B.WATER&&wLevel(world,l.x,l.y,l.z)!==8)return false;world.setBlock(l.x,l.y,l.z,0);sfx.splash&&sfx.splash([l.x+0.5,l.y+0.5,l.z+0.5]);swapHeld(l.id===B.LAVA?I.LAVA_BUCKET:I.WATER_BUCKET);startSwing();return true;}
  if((id===I.WATER_BUCKET||id===I.LAVA_BUCKET||id===I.FISH_BUCKET||id===I.POWDER_SNOW_BUCKET)&&!advMode){
    let x,y,z;if(t){x=t.x+t.nx;y=t.y+t.ny;z=t.z+t.nz;const c=world.getBlock(x,y,z);if(c&&!CROSS[c]&&!LIQUID[c])return false;}else return false;
    if(id!==I.LAVA_BUCKET&&curDim===1){puff(x+0.5,y+0.5,z+0.5,8,0.08);sfx.sizzle&&sfx.sizzle([x+0.5,y+0.5,z+0.5]);swapHeld(I.BUCKET);startSwing();return true;}
    world.setBlock(x,y,z,id===I.LAVA_BUCKET?B.LAVA:id===I.POWDER_SNOW_BUCKET?B.POWDER_SNOW:B.WATER);if(id===I.FISH_BUCKET&&typeof addMob==='function')addMob('cod',x+0.5,y+0.2,z+0.5,{persist:true});
    sfx.splash&&sfx.splash([x+0.5,y+0.5,z+0.5]);if(id===I.WATER_BUCKET)concreteAround(x,y,z);swapHeld(I.BUCKET);startSwing();return true;}
  if(id===I.MILK_BUCKET){player.fx={};if(typeof renderEffects==='function')renderEffects();sfx.eat(true);swapHeld(I.BUCKET);toast('効果が消えました');return true;}
  if(id===I.GLASS_BOTTLE){const l=liquidTarget(5);if(l&&l.id===B.WATER){swapHeld(I.WATER_BOTTLE);sfx.splash&&sfx.splash([l.x+0.5,l.y+0.5,l.z+0.5]);return true;}return false;}
  return false;
}
// concrete powder hardens when water touches it
function concreteAround(x,y,z){for(const[dx,dy,dz]of DIR6){const X=x+dx,Y=y+dy,Z=z+dz,id=world.getBlock(X,Y,Z);if(POWDER2CONC[id])world.setBlock(X,Y,Z,POWDER2CONC[id]);}}

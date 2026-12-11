// ================================================================ commands (chat, command blocks, /execute)
const CMDS={},CMD_LIST=[];
function cmd(names,usage,desc,fn){const ns=names.split('|');const c={name:ns[0],names:ns,usage,desc,fn};for(const n of ns)CMDS[n]=c;CMD_LIST.push(c);}
class CmdErr extends Error{}
const fail=m=>{throw new CmdErr(m);};
// ---- names: Minecraft-style ids, this game's ids and Japanese names all work
const ID_ALIAS={cobblestone:'COBBLE',oak_planks:'PLANKS',planks:'PLANKS',oak_log:'LOG',log:'LOG',oak_leaves:'LEAVES',grass_block:'GRASS',stone_bricks:'STONEBRICK',stonebrick:'STONEBRICK',
  mossy_cobblestone:'MOSSY',crafting_table:'CRAFT',workbench:'CRAFT',snow_block:'SNOW',grass:'TALLGRASS',short_grass:'TALLGRASS',tall_grass:'TALLGRASS',dandelion:'FLOWER_Y',poppy:'FLOWER_R',
  cornflower:'FLOWER_B',spruce_log:'SPRUCE_LOG',birch_log:'BIRCH_LOG',spruce_planks:'SPRUCE_PLANKS',birch_planks:'BIRCH_PLANKS',jungle_log:'JUNGLE_LOG',acacia_log:'ACACIA_LOG',dark_oak_log:'DARK_OAK_LOG',
  cherry_log:'CHERRY_LOG',jungle_planks:'JUNGLE_PLANKS',acacia_planks:'ACACIA_PLANKS',dark_oak_planks:'DARK_OAK_PLANKS',cherry_planks:'CHERRY_PLANKS',jungle_leaves:'JUNGLE_LEAVES',acacia_leaves:'ACACIA_LEAVES',
  dark_oak_leaves:'DARK_OAK_LEAVES',cherry_leaves:'CHERRY_LEAVES',terracotta:'TERRACOTTA',packed_ice:'PACKED_ICE',red_mushroom:'MUSH_R',brown_mushroom:'MUSH_B',red_mushroom_block:'MUSH_CAP_R',
  brown_mushroom_block:'MUSH_CAP_B',mushroom_stem:'MUSH_STEM',melon:'MELON',pumpkin:'PUMPKIN',nether_bricks:'NETHER_BRICKS',nether_quartz_ore:'QUARTZ_ORE',magma_block:'MAGMA',
  nether_wart_block:'NETHER_WART_BLOCK',end_stone:'END_STONE',end_stone_bricks:'END_BRICKS',purpur_block:'PURPUR',end_portal_frame:'END_FRAME',end_portal:'END_PORTAL',nether_portal:'NETHER_PORTAL',
  command_block:'CMD_IMPULSE',chain_command_block:'CMD_CHAIN',repeating_command_block:'CMD_REPEAT',light:'LIGHT_BLOCK',light_block:'LIGHT_BLOCK',stone_button:'BUTTON',oak_button:'BUTTON',button:'BUTTON',
  redstone_block:'REDSTONE_BLOCK',redstone_lamp:'REDSTONE_LAMP',tnt:'TNT',torch:'TORCH',furnace:'FURNACE',chest:'CHEST',glass:'GLASS',bricks:'BRICK',
  ender_pearl:'SHADOW_PEARL',blaze_rod:'FLAME_ROD',blaze_powder:'FLAME_POWDER',ender_eye:'GUIDE_EYE',eye_of_ender:'GUIDE_EYE',end_crystal:'CRYSTAL_ITEM',flint_and_steel:'FLINT_STEEL',
  quartz:'QUARTZ_ITEM',beef:'BEEF',cooked_beef:'COOKED_BEEF',porkchop:'PORK',cooked_porkchop:'PORK_COOKED',rotten_flesh:'ROTTEN',mushroom_stew:'STEW',cooked_chicken:'COOKED_CHICKEN',
  cooked_mutton:'COOKED_MUTTON',cooked_rabbit:'COOKED_RABBIT',cooked_cod:'COOKED_COD',cooked_salmon:'COOKED_SALMON',ink_sac:'INK_SAC',spider_eye:'SPIDER_EYE',slime_ball:'SLIMEBALL',
  gold_nugget:'GOLD_NUGGET',glowstone_dust:'GLOWSTONE_DUST',iron_ingot:'IRON_INGOT',gold_ingot:'GOLD_INGOT',copper_ingot:'COPPER_INGOT',netherite_ingot:'NETHERITE_INGOT',netherite_scrap:'NETHERITE_SCRAP',
  wooden_sword:'WOOD_SWORD',wooden_pickaxe:'WOOD_PICK',wooden_axe:'WOOD_AXE',wooden_shovel:'WOOD_SHOVEL',stone_pickaxe:'STONE_PICK',iron_pickaxe:'IRON_PICK',diamond_pickaxe:'DIAMOND_PICK',
  stone_shovel:'STONE_SHOVEL',iron_shovel:'IRON_SHOVEL',diamond_shovel:'DIAMOND_SHOVEL',golden_sword:'GOLD_SWORD',golden_axe:'GOLD_AXE',wooden_spear:'WOOD_SPEAR',golden_spear:'GOLD_SPEAR',
  coal:'COAL',stick:'STICK',apple:'APPLE',bowl:'BOWL',string:'STRING',flint:'FLINT',arrow:'ARROW',bow:'BOW',crossbow:'CROSSBOW',trident:'TRIDENT',mace:'MACE',wind_charge:'WIND_CHARGE',
  egg:'EGG',bone:'BONE',bone_meal:'BONE_MEAL',feather:'FEATHER',leather:'LEATHER',gunpowder:'GUNPOWDER',shears:'SHEARS',sugar_cane:'SUGARCANE',cactus:'CACTUS',dead_bush:'DEAD_BUSH',
  white_wool:'WOOL_W',red_wool:'WOOL_R',blue_wool:'WOOL_B',yellow_wool:'WOOL_Y',black_wool:'WOOL_K',green_wool:'WOOL_G',orange_wool:'WOOL_O',purple_wool:'WOOL_P',pink_wool:'WOOL_PK',
  light_blue_wool:'WOOL_LB',gray_wool:'WOOL_GR',brown_wool:'WOOL_BR',wool:'WOOL_W',oak_sapling:'SAPLING_OAK',birch_sapling:'SAPLING_BIRCH',spruce_sapling:'SAPLING_SPRUCE',
  jungle_sapling:'SAPLING_JUNGLE',acacia_sapling:'SAPLING_ACACIA',dark_oak_sapling:'SAPLING_DARK_OAK',cherry_sapling:'SAPLING_CHERRY',water:'WATER',lava:'LAVA',air:'AIR',
  coal_ore:'COAL_ORE',iron_ore:'IRON_ORE',gold_ore:'GOLD_ORE',diamond_ore:'DIAMOND_ORE',copper_ore:'COPPER_ORE',ancient_debris:'ANCIENT_DEBRIS',diamond_block:'DIAMOND_BLOCK',
  iron_block:'IRON_BLOCK',gold_block:'GOLD_BLOCK',obsidian:'OBSIDIAN',bedrock:'BEDROCK',sand:'SAND',gravel:'GRAVEL',clay:'CLAY',ice:'ICE',sandstone:'SANDSTONE',moss_block:'MOSS',
  pink_petals:'FLOWER_PINK',fern:'FERN',bamboo:'BAMBOO',podzol:'PODZOL',mycelium:'MYCELIUM',red_sand:'RED_SAND',basalt:'BASALT',blackstone:'BLACKSTONE',glowstone:'GLOWSTONE',
  soul_sand:'SOUL_SAND',soul_soil:'SOUL_SOIL',netherrack:'NETHERRACK',shroomlight:'SHROOMLIGHT',crimson_nylium:'CRIMSON_NYLIUM',warped_nylium:'WARPED_NYLIUM',crimson_stem:'CRIMSON_STEM',
  warped_stem:'WARPED_STEM',crimson_planks:'CRIMSON_PLANKS',warped_planks:'WARPED_PLANKS',crimson_fungus:'CRIMSON_FUNGUS',warped_fungus:'WARPED_FUNGUS',crimson_roots:'CRIMSON_ROOTS',
  warped_roots:'WARPED_ROOTS',deepslate_coal_ore:'DS_COAL',deepslate_iron_ore:'DS_IRON',deepslate_gold_ore:'DS_GOLD',deepslate_diamond_ore:'DS_DIAMOND',deepslate_copper_ore:'DS_COPPER',dripstone_block:'DRIPSTONE',flowering_azalea:'AZALEA_F',amethyst_block:'AMETHYST',budding_amethyst:'AMETHYST_BUD',oxeye_daisy:'OXEYE',red_tulip:'TULIP_R',orange_tulip:'TULIP_O',white_tulip:'TULIP_W',pink_tulip:'TULIP_P',lily_of_the_valley:'LILY_VALLEY',cave_vines:'CAVE_VINES',glow_berries:'GLOW_BERRIES',amethyst_shard:'AMETHYST_SHARD',warped_wart_block:'WARPED_WART_BLOCK',red_nether_bricks:'RED_NETHER_BRICKS',nether_gold_ore:'NETHER_GOLD_ORE',dragon_egg:'DRAGON_EGG',lamp:'LAMP'};
const MOB_ALIAS={zombie:'walker',creeper:'boomshroom',enderman:'shadow',blaze:'firespirit',ghast:'jelly',piglin:'boarman',zombified_piglin:'boarman',hoglin:'boar',magma_cube:'magmaslime',
  wither_skeleton:'darkskel',iron_golem:'golem',snow_golem:'snowman',ender_dragon:'dragon',end_crystal:'crystal',cave_spider:'cavespider',tropical_fish:'tropical',polar_bear:'polarbear',pufferfish:'tropical',
  mooshroom:'cow',donkey:'horse',mule:'horse',ocelot:'cat',wandering_trader:'villager',pillager:'skeleton',zombie_villager:'walker',glow_squid:'squid',strider:'boar',zoglin:'boar',bogged:'skeleton',
  silverfish:'cavespider',endermite:'cavespider',camel:'llama',sniffer:'panda',armadillo:'rabbit',allay:'parrot',breeze:'firespirit',elder_guardian:'dolphin',guardian:'dolphin'};
let NAME_IDS=null;
function nameTable(){if(NAME_IDS)return NAME_IDS;NAME_IDS=new Map();
  for(const k in B)if(BLOCKS[B[k]])NAME_IDS.set(k.toLowerCase(),B[k]);for(const k in I)if(ITEMS[I[k]])NAME_IDS.set(k.toLowerCase(),I[k]);
  for(const k in ID_ALIAS){const v=ID_ALIAS[k],id=B[v]!==undefined?B[v]:I[v];if(id!==undefined&&(BLOCKS[id]||ITEMS[id]||id===0))NAME_IDS.set(k,id);}
  if(typeof mcAliases==='function')mcAliases(NAME_IDS);
  for(const b of BLOCKS)if(b&&b.name)NAME_IDS.set(b.name,b.id);for(const it of ITEMS)if(it&&it.name)NAME_IDS.set(it.name,it.id);
  MOB_ORDER.forEach((t,i)=>{NAME_IDS.set(t+'_spawn_egg',EGG_BASE+i);});for(const k in MOB_ALIAS){const i=MOB_ORDER.indexOf(MOB_ALIAS[k]);if(i>=0&&!NAME_IDS.has(k+'_spawn_egg'))NAME_IDS.set(k+'_spawn_egg',EGG_BASE+i);}
  return NAME_IDS;}
function resolveId(s,blockOnly){
  if(s===undefined)fail('ブロックかアイテムの名前が必要です');let k=String(s).toLowerCase().replace(/^minecraft:/,'').replace(/\[.*$/,'').replace(/\{.*$/,'');
  let id=/^\d+$/.test(k)?+k:nameTable().get(k);if(id===undefined)id=nameTable().get(String(s));
  if(id===undefined||!(id===0||BLOCKS[id]||ITEMS[id]))fail('「'+s+'」というブロック・アイテムは見つかりません');
  if(blockOnly&&!isBlockId(id))fail('「'+s+'」はブロックではありません');return id;}
function resolveMob(s){if(!s)fail('生き物の種類が必要です');let k=String(s).toLowerCase().replace(/^minecraft:/,'');if(MOB[k])return k;if(MOB_ALIAS[k])return MOB_ALIAS[k];
  for(const t in MOB)if(MOB[t].name===s)return t;fail('「'+s+'」という生き物はいません');}
const BIOME_ALIAS={plains:BI.PLAINS,sunflower_plains:BI.PLAINS,meadow:BI.PLAINS,desert:BI.DESERT,snowy_plains:BI.SNOWY,snowy_tundra:BI.SNOWY,stony_peaks:BI.STONY,mountains:BI.STONY,windswept_hills:BI.STONY,
  forest:BI.FOREST,flower_forest:BI.FOREST,birch_forest:BI.BIRCH,dark_forest:BI.DARK,taiga:BI.TAIGA,old_growth_pine_taiga:BI.TAIGA,jungle:BI.JUNGLE,bamboo_jungle:BI.JUNGLE,savanna:BI.SAVANNA,
  swamp:BI.SWAMP,mangrove_swamp:BI.SWAMP,badlands:BI.BADLANDS,mesa:BI.BADLANDS,mushroom_fields:BI.MUSHROOM,ice_spikes:BI.ICESPIKES,cherry_grove:BI.CHERRY,snowy_peaks:BI.SNOWPEAK,frozen_peaks:BI.SNOWPEAK,
  ocean:BI.OCEAN,deep_ocean:BI.DEEPOCEAN,meadow:BI.MEADOW,river:BI.RIVER,frozen_river:BI.FROZENOCEAN,snowy_taiga:BI.SNOWTAIGA,grove:BI.SNOWTAIGA,warm_ocean:BI.WARMOCEAN,lukewarm_ocean:BI.WARMOCEAN,frozen_ocean:BI.FROZENOCEAN,cold_ocean:BI.FROZENOCEAN,beach:BI.BEACH};
// ---- tokens: quotes, {…} and […] stay together
function tokenize(s){
  const out=[];let i=0;
  while(i<s.length){while(i<s.length&&/\s/.test(s[i]))i++;if(i>=s.length)break;
    let j=i,depth=0,q=null;
    while(j<s.length){const c=s[j];if(q){if(c==='\\'){j+=2;continue;}if(c===q)q=null;j++;continue;}
      if(c==='"'||c==="'"){q=c;j++;continue;}if(c==='{'||c==='[')depth++;else if(c==='}'||c===']')depth--;else if(/\s/.test(c)&&depth<=0)break;j++;}
    out.push(s.slice(i,j));i=j;}
  return out;
}
const unq=s=>{s=String(s||'');if(s.length>1&&(s[0]==='"'&&s.endsWith('"')||s[0]==="'"&&s.endsWith("'")))return s.slice(1,-1).replace(/\\"/g,'"');return s;};
class Args{constructor(t,ctx){this.t=t;this.i=0;this.ctx=ctx;}
  has(){return this.i<this.t.length;}peek(){return this.t[this.i];}next(){return this.t[this.i++];}
  need(what){if(!this.has())fail(what+' が必要です');return this.next();}
  rest(){const r=this.t.slice(this.i).join(' ');this.i=this.t.length;return r;}
  num(what,def){if(!this.has()){if(def!==undefined)return def;fail(what+' が必要です');}const v=Number(this.next());if(!isFinite(v))fail(what+' は数字で書いてください');return v;}
  int(what,def){return Math.trunc(this.num(what,def));}
  pos(){return parsePos(this.need('座標 x'),this.need('座標 y'),this.need('座標 z'),this.ctx);}
  hasPos(){return this.t.length-this.i>=3&&this.t.slice(this.i,this.i+3).every(v=>/^([~^]-?\d*\.?\d*|-?\d+\.?\d*)$/.test(v));}
}
function parsePos(a,b,c,ctx){
  const P=ctx.pos,r=[a,b,c];
  if(r.some(v=>v[0]==='^')){if(!r.every(v=>v[0]==='^'))fail('^ と普通の座標はまぜられません');
    const[l,u,f]=r.map(v=>Number(v.slice(1)||0));const yaw=ctx.rot[0],pit=ctx.rot[1];const fw=[0,0,0],rt=[0,0,0],upv=[0,0,0];dirVectors(yaw,pit,fw,rt,upv);
    return[P[0]-rt[0]*l+upv[0]*u+fw[0]*f,P[1]-rt[1]*l+upv[1]*u+fw[1]*f,P[2]-rt[2]*l+upv[2]*u+fw[2]*f];}
  return r.map((v,i)=>{if(v[0]==='~'){const n=Number(v.slice(1)||0);if(!isFinite(n))fail('座標がおかしいです: '+v);return P[i]+n;}const n=Number(v);if(!isFinite(n))fail('座標がおかしいです: '+v);
    return(i!==1&&/^-?\d+$/.test(v))?n+0.5:n;});
}
const bpos=p=>p.map(Math.floor);
// ---- entities and selectors
const isP=e=>e===player;
const entName=e=>isP(e)?myName():e.name||e.def.name;
const entPos=e=>e.pos;
function parseRange(s){s=String(s);if(s.includes('..')){const[a,b]=s.split('..');return[a===''?-Infinity:+a,b===''?Infinity:+b];}const v=+s;return[v,v];}
function selectorArgs(s){const o={};if(!s)return o;const body=s.slice(1,-1);let depth=0,cur='',parts=[];for(const c of body){if(c==='{'||c==='[')depth++;if(c==='}'||c===']')depth--;if(c===','&&depth===0){parts.push(cur);cur='';}else cur+=c;}if(cur)parts.push(cur);
  for(const p of parts){const k=p.indexOf('=');if(k<0)continue;const key=p.slice(0,k).trim(),val=p.slice(k+1).trim();(o[key]=o[key]||[]).push(val);}return o;}
function selectEntities(tok,ctx,single){
  tok=String(tok);
  if(tok[0]!=='@'){const n=unq(tok);if(n===myName()||n.toLowerCase()===String(myName()).toLowerCase()||n==='me'||n==='自分')return[player];
    const ms=mobs.filter(m=>m.name===n);if(ms.length)return single?[ms[0]]:ms;fail('「'+n+'」という名前のプレイヤーや生き物はいません');}
  const kind=tok[1],args=selectorArgs(tok.slice(2));
  let list;
  if(kind==='s'){list=ctx.ent?[ctx.ent]:[];}
  else if(kind==='p'||kind==='a'||kind==='r')list=player.dead&&kind!=='a'?[]:[player];
  else if(kind==='e')list=[player,...mobs.filter(m=>m.deathT<=0&&!m.gone)];
  else if(kind==='n')list=[player,...mobs.filter(m=>m.deathT<=0)];
  else fail('セレクター '+tok+' はわかりません');
  const base=args.x||args.y||args.z?[args.x?+args.x[0]:ctx.pos[0],args.y?+args.y[0]:ctx.pos[1],args.z?+args.z[0]:ctx.pos[2]]:ctx.pos;
  const dist=e=>Math.hypot(e.pos[0]-base[0],e.pos[1]-base[1],e.pos[2]-base[2]);
  if(args.type)for(const v of args.type){const neg=v[0]==='!',t=v.replace(/^!/,'').replace(/^minecraft:/,'');const want=t==='player'?'player':resolveMob(t);list=list.filter(e=>((isP(e)?'player':e.type)===want)!==neg);}
  if(args.name)for(const v of args.name){const neg=v[0]==='!',n=unq(v.replace(/^!/,''));list=list.filter(e=>(entName(e)===n)!==neg);}
  if(args.tag)for(const v of args.tag){const neg=v[0]==='!',n=v.replace(/^!/,'');list=list.filter(e=>(!!(e.tags&&e.tags.has(n)))!==neg||(n===''&&!(e.tags&&e.tags.size)));}
  const dr=args.distance?parseRange(args.distance[0]):args.r||args.rm?[args.rm?+args.rm[0]:0,args.r?+args.r[0]:Infinity]:null;if(dr)list=list.filter(e=>{const d=dist(e);return d>=dr[0]&&d<=dr[1];});
  if(args.dx||args.dy||args.dz){const v=[args.dx?+args.dx[0]:0,args.dy?+args.dy[0]:0,args.dz?+args.dz[0]:0],lo=base.map((b,i)=>Math.min(b,b+v[i])),hi=base.map((b,i)=>Math.max(b,b+v[i])+1);
    list=list.filter(e=>e.pos.every((p,i)=>p>=lo[i]-0.5&&p<=hi[i]+0.5));}
  if(args.gamemode)list=list.filter(e=>isP(e)&&args.gamemode.some(g=>{const neg=g[0]==='!';return(curModeName()===g.replace(/^!/,''))!==neg;}));
  if(args.scores){const sc=args.scores[0].slice(1,-1).split(',');for(const p of sc){const[o,r]=p.split('=');const rg=parseRange(r);list=list.filter(e=>{const v=scoreGet(e,o.trim());return v!==undefined&&v>=rg[0]&&v<=rg[1];});}}
  let sort=args.sort?args.sort[0]:kind==='p'?'nearest':kind==='r'?'random':kind==='n'?'nearest':'arbitrary';
  if(sort==='nearest')list.sort((a,b)=>dist(a)-dist(b));else if(sort==='furthest')list.sort((a,b)=>dist(b)-dist(a));else if(sort==='random')list.sort(()=>Math.random()-0.5);
  const lim=args.limit?+args.limit[0]:args.c?+args.c[0]:kind==='p'||kind==='r'||kind==='n'?1:Infinity;list=list.slice(0,lim);
  if(single&&list.length>1)fail('対象が1つだけになるように指定してください');
  return list;
}
const curModeName=()=>specMode?'spectator':advMode?'adventure':mode;
// ---- scoreboard (enough for command-block contraptions)
const scoreboard={obj:new Map()};
const scoreKey=e=>typeof e==='string'?e:isP(e)?myName():'#'+e.uid;
function scoreGet(e,o){const ob=scoreboard.obj.get(o);if(!ob)return undefined;return ob.s.get(scoreKey(e));}
function scoreSet(e,o,v){const ob=scoreboard.obj.get(o);if(!ob)fail('スコアの目的「'+o+'」はありません');ob.s.set(scoreKey(e),v|0);renderSidebar();}
function renderSidebar(){const el=$('sidebar');if(!el)return;const ob=scoreboard.side&&scoreboard.obj.get(scoreboard.side);if(!ob){el.classList.add('hidden');return;}
  el.classList.remove('hidden');const rows=[...ob.s.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15);
  el.innerHTML=`<b>${escapeHtml(ob.dn||ob.name)}</b>`+rows.map(([k,v])=>`<div><span>${escapeHtml(k)}</span><i>${v}</i></div>`).join('');}
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---- JSON text (tellraw / title)
function jsonText(s){s=String(s||'').trim();try{const j=JSON.parse(s);return flatText(j);}catch(e){return unq(s);}}
function flatText(j){if(j==null)return'';if(typeof j==='string'||typeof j==='number'||typeof j==='boolean')return String(j);if(Array.isArray(j))return j.map(flatText).join('');
  let t=j.text!==undefined?String(j.text):j.translate?String(j.translate):j.selector?selectEntities(j.selector,cmdCtxDefault()).map(entName).join(', '):j.score?String(scoreGet(j.score.name==='*'?player:j.score.name,j.score.objective)||0):'';
  if(j.extra)t+=flatText(j.extra);return t;}
function textColor(s){try{const j=JSON.parse(s);const c=Array.isArray(j)?(j[0]&&j[0].color):j.color;return COLORS[c]||null;}catch(e){return null;}}
const COLORS={black:'#000',dark_blue:'#00a',dark_green:'#0a0',dark_aqua:'#0aa',dark_red:'#a00',dark_purple:'#a0a',gold:'#fa0',gray:'#aaa',dark_gray:'#555',blue:'#55f',green:'#5f5',aqua:'#5ff',red:'#f55',light_purple:'#f5f',yellow:'#ff5',white:'#fff'};
// ---- running
function cmdCtxDefault(){return{src:'player',pos:player.pos.slice(),rot:[player.yaw,player.pitch],ent:player,dim:curDim};}
function execCommand(text,ctx){
  ctx=ctx||cmdCtxDefault();
  text=String(text||'').trim();if(text[0]==='/')text=text.slice(1);
  const t=tokenize(text);if(!t.length)return{ok:false,msg:''};
  const name=t[0].toLowerCase().replace(/^minecraft:/,''),c=CMDS[name];
  const out=[];ctx.out=(m,col)=>{out.push(m);if(!ctx.quiet&&(ctx.src!=='block'||gameRules.commandBlockOutput&&ctx.src==='block'&&false))addChat('',m,true);};
  ctx.say=(m,col)=>{out.push(m);if(ctx.src!=='block'||!ctx.quiet)sysLine(m,col);};
  if(!c){const m='知らないコマンドです: /'+name+'（/help で一覧）';if(ctx.src!=='block')sysLine(m,'#ff8080');return{ok:false,msg:m};}
  try{const r=c.fn(new Args(t.slice(1),ctx),ctx);const n=typeof r==='number'?r:r===false?0:1;return{ok:n>0,n,msg:out.join(' / ')};}
  catch(e){const m=e instanceof CmdErr?e.message:'エラー: '+(e&&e.message||e);if(!(e instanceof CmdErr))console.error(e);if(ctx.src!=='block'||!ctx.quiet)sysLine(m,'#ff8080');return{ok:false,msg:m};}
}
function sysLine(m,col){const log=$('chat-log'),d=document.createElement('div');d.style.color=col||'#ffe27a';d.textContent=m;log.appendChild(d);while(log.children.length>60)log.removeChild(log.firstChild);setTimeout(()=>d.classList.add('old'),9000);}
function runCommand(t){execCommand(t,cmdCtxDefault());}
const feedback=(ctx,m)=>{if(gameRules.sendCommandFeedback||ctx.src==='block')ctx.say(m);};
// ---- moving things around
function teleportEnt(e,p,rot,dim){
  if(isP(e)){if(dim!==undefined&&dim!==curDim){if(player.riding)dismount();switchDimTo(dim,p);return;}
    if(player.riding)dismount();player.pos=[p[0],clamp(p[1],-60,H+200),p[2]];player.vel=[0,0,0];player.fall=0;if(rot){player.yaw=rot[0];player.pitch=clamp(rot[1],-1.55,1.55);}
    const c=world.getChunk(Math.floor(p[0])>>4,Math.floor(p[2])>>4);if(!c||!c.meshed){dimTravel='tp';beginLoading('移動中…');}}
  else{e.pos=p.slice();e.vel=[0,0,0];if(rot)e.yaw=rot[0];}
}
function switchDimTo(d,p){if(d===curDim)return;if(typeof swapWorld==='function'){swapWorld(d);ensureChunksAround(Math.floor(p[0]),Math.floor(p[2]),1);switchDim(d,p,{});}}
function dimFromName(s){s=String(s||'').toLowerCase().replace(/^minecraft:/,'');const i=['overworld','the_nether','the_end'].indexOf(s);if(i>=0)return i;if(s==='nether')return 1;if(s==='end')return 2;fail('ディメンション「'+s+'」はありません（overworld / the_nether / the_end）');}
// ---- give / clear
function giveItem(e,id,n){if(!isP(e))return 0;let left=n;while(left>0){const k=Math.min(left,maxStack(id));const r=addItem(id,k,0);if(r>0){spawnItem(player.pos[0],player.pos[1]+1,player.pos[2],id,r);}left-=k;}invChanged();sfx.pop();return n;}
// ================================================================ the commands
function defineCommands(){
cmd('help|?','/help [コマンド]','コマンドの一覧や使い方',(a,ctx)=>{
  if(a.has()){const c=CMDS[a.next().replace(/^\//,'')];if(!c)fail('そのコマンドはありません');ctx.say(c.usage+' — '+c.desc);return 1;}
  ctx.say('使えるコマンド: '+CMD_LIST.map(c=>'/'+c.name).join(' '));ctx.say('くわしくは /help コマンド名');return 1;});
cmd('give','/give <対象> <アイテム> [数]','アイテムをあげる',(a,ctx)=>{const ts=selectEntities(a.need('対象'),ctx),id=resolveId(a.need('アイテム'));const n=clamp(a.int('数',1),1,6400);if(id===0)fail('空気はあげられません');
  let c=0;for(const e of ts)if(giveItem(e,id,n))c++;if(!c)fail('アイテムを受け取れる対象がいません');feedback(ctx,itemName(id)+' ×'+n+' を '+ts.filter(isP).map(entName).join(', ')+' にあげました');return c;});
cmd('clear','/clear [対象] [アイテム] [最大数]','持ち物を消す',(a,ctx)=>{const ts=a.has()?selectEntities(a.next(),ctx):[player];const id=a.has()?resolveId(a.next()):null,max=a.has()?a.int('最大数'):Infinity;let n=0;
  for(const e of ts){if(!isP(e))continue;for(let i=0;i<36;i++){const s=inv[i];if(!s||(id!==null&&s.id!==id))continue;const k=Math.min(s.n,max-n);if(k<=0)break;s.n-=k;n+=k;if(s.n<=0)inv[i]=null;}}
  invChanged();if(!n)fail('消すアイテムがありませんでした');feedback(ctx,n+' 個のアイテムを消しました');return n;});
cmd('tp|teleport','/tp [対象] <x y z | 行き先> [向きY 向きX]','テレポート',(a,ctx)=>{
  let targets=[ctx.ent||player],dest=null,rot=null;
  if(a.hasPos()){dest=a.pos();}
  else{const first=a.need('行き先');if(a.hasPos()){targets=selectEntities(first,ctx);dest=a.pos();}else if(a.has()){targets=selectEntities(first,ctx);const d=selectEntities(a.next(),ctx,true)[0];if(!d)fail('行き先がいません');dest=d.pos.slice();}
    else{const d=selectEntities(first,ctx,true)[0];if(!d)fail('行き先がいません');dest=d.pos.slice();}}
  if(a.has()){const y=a.next(),x=a.need('向きX');const yv=y[0]==='~'?(targets[0].yaw||0)+(+y.slice(1)||0)*Math.PI/180:(+y)*Math.PI/180,xv=x[0]==='~'?(targets[0].pitch||0)+(+x.slice(1)||0)*Math.PI/180:-(+x)*Math.PI/180;rot=[yv,xv];}
  if(!targets.length)fail('対象がいません');for(const e of targets)teleportEnt(e,dest,rot,ctx.dim);
  feedback(ctx,targets.length===1?entName(targets[0])+' を '+dest.map(v=>v.toFixed(1)).join(', ')+' へ移動しました':targets.length+' 体を移動しました');return targets.length;});
cmd('time','/time set <day|noon|night|midnight|数> · /time add <数> · /time query <daytime|gametime|day>','時刻',(a,ctx)=>{const sub=a.need('set / add / query');
  const ticks=()=>{const v=a.need('時刻');const k={day:1000,noon:6000,night:13000,midnight:18000,sunrise:23000,sunset:12000}[v];if(k!==undefined)return k;const m=/^(\d+\.?\d*)([dst]?)$/.exec(v);if(!m)fail('時刻は数字か day / night など');return+m[1]*({d:24000,s:20,t:1,'':1}[m[2]]);};
  const cur=()=>Math.round((dayTime%1)*24000);
  if(sub==='set'){const t=ticks();dayTime=((t/24000)%1+1)%1;feedback(ctx,'時刻を '+t+' にしました');return 1;}
  if(sub==='add'){const t=ticks();dayTime=(dayTime+t/24000)%1;feedback(ctx,'時刻を '+t+' 進めました');return 1;}
  if(sub==='query'){const q=a.need('daytime / gametime / day');const v=q==='daytime'?cur():q==='gametime'?Math.round(gameTime*20):Math.floor(gameTime/(settings.day*60));ctx.say('時刻は '+v+' です');return Math.max(1,v);}
  fail('/time set か add か query');});
cmd('weather','/weather <clear|rain|thunder> [秒]','天気',(a,ctx)=>{const k=a.need('clear / rain / thunder');if(!['clear','rain','thunder'].includes(k))fail('clear / rain / thunder のどれか');const s=a.has()?parseDur(a.next()):undefined;
  setWeather(k,s);if(k!=='clear')weather.rain=Math.max(weather.rain,0.3);feedback(ctx,'天気を'+{clear:'晴れ',rain:'雨',thunder:'雷雨'}[k]+'にしました');return 1;});
cmd('gamemode|gm','/gamemode <survival|creative|adventure|spectator> [対象]','ゲームモード',(a,ctx)=>{const m=parseMode(a.need('モード'));if(a.has())selectEntities(a.next(),ctx);applyMode(m);feedback(ctx,'ゲームモードを'+MODE_JP[m]+'にしました');return 1;});
cmd('defaultgamemode','/defaultgamemode <モード>','新しく入る人のモード',(a,ctx)=>{const m=parseMode(a.need('モード'));gameRules.defaultMode=m;feedback(ctx,'デフォルトのゲームモードを'+MODE_JP[m]+'にしました');return 1;});
cmd('difficulty','/difficulty [peaceful|easy|normal|hard]','難易度',(a,ctx)=>{if(!a.has()){ctx.say('難易度は '+DIFF_JP[difficulty]+' です');return 1;}const v=a.next().toLowerCase();let d=DIFF_NAMES.indexOf(v);if(d<0&&/^[0-3]$/.test(v))d=+v;if(d<0)d=DIFF_JP.indexOf(v);if(d<0)fail('peaceful / easy / normal / hard');
  setDifficulty(d);feedback(ctx,'難易度を '+DIFF_JP[d]+' にしました');return 1;});
cmd('summon','/summon <生き物> [x y z] [{NoAI:1b,IsBaby:1b,CustomName:"名前",Size:2}]','生き物を呼び出す',(a,ctx)=>{const t=resolveMob(a.need('生き物'));const p=a.hasPos()?a.pos():ctx.pos.slice();const nbt=a.has()?parseNbt(a.rest()):{};
  if(t==='dragon'&&curDim===2&&world.endState&&!world.endState.dragonDead&&theDragon)fail('虚竜はもういます');
  const m=addMob(t,p[0],p[1],p[2],{baby:!!nbt.IsBaby,size:nbt.Size?clamp(nbt.Size|0,1,8):undefined,persist:true});if(!m)fail('呼び出せませんでした');
  if(nbt.NoAI)m.noAI=true;if(nbt.CustomName)m.name=jsonText(nbt.CustomName);if(nbt.Health)m.hp=Math.min(1024,+nbt.Health);if(nbt.powered)m.charged=true;if(nbt.Invulnerable)m.invul=true;if(nbt.Tame||nbt.Owner)m.tame=true;
  if(t==='dragon'){m.ds={mode:'circle',t:8,ang:0};theDragon=m;}
  feedback(ctx,(m.name||m.def.name)+' を呼び出しました');return 1;});
cmd('kill','/kill [対象]','たおす',(a,ctx)=>{const ts=a.has()?selectEntities(a.next(),ctx):[ctx.ent||player];let n=0;
  for(const e of ts){if(isP(e)){if(!player.dead){player.invuln=0;player.hp=0;die('kill');n++;}}else{if(e.type==='dragon'){e.hp=0;e.dying=0;}else{e.hp=0;e.deathT=0.0001;mobSound(e,'die');}n++;}}
  if(!n)fail('対象がいません');feedback(ctx,n===1?entName(ts[0])+' をたおしました':n+' 体をたおしました');return n;});
cmd('setblock','/setblock <x y z> <ブロック> [replace|keep|destroy]','ブロックを置く',(a,ctx)=>{const p=bpos(a.pos()),id=resolveId(a.need('ブロック'),true),m=a.has()?a.next():'replace';
  if(p[1]<0||p[1]>=H)fail('その高さには置けません');const cur=world.getBlock(p[0],p[1],p[2]);if(m==='keep'&&cur)fail('すでにブロックがあります');
  if(m==='destroy'&&cur){spawnBreakParticles(p[0],p[1],p[2],cur,8);sfx.dig&&sfx.dig(cur,[p[0]+0.5,p[1]+0.5,p[2]+0.5]);if(mode==='survival')for(const[did,n]of dropsFor(cur,{type:BLOCKS[cur].tool,tier:9}))spawnItem(p[0]+0.5,p[1]+0.5,p[2]+0.5,did,n);}
  if(cur===id)fail('何も変わりませんでした');setBlockCmd(p,id);feedback(ctx,'ブロックを置きました');return 1;});
cmd('fill','/fill <x1 y1 z1> <x2 y2 z2> <ブロック> [replace [対象ブロック]|keep|hollow|outline|destroy]','範囲をうめる',(a,ctx)=>{const p1=bpos(a.pos()),p2=bpos(a.pos()),id=resolveId(a.need('ブロック'),true),m=a.has()?a.next():'replace';
  const filt=m==='replace'&&a.has()?resolveId(a.next(),true):null;
  const lo=[0,1,2].map(i=>Math.min(p1[i],p2[i])),hi=[0,1,2].map(i=>Math.max(p1[i],p2[i]));lo[1]=Math.max(0,lo[1]);hi[1]=Math.min(H-1,hi[1]);
  const vol=(hi[0]-lo[0]+1)*(hi[1]-lo[1]+1)*(hi[2]-lo[2]+1);if(vol>65536)fail('範囲が大きすぎます（'+vol+' ブロック、上限 65536）');
  let n=0;for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(let x=lo[0];x<=hi[0];x++){const edge=x===lo[0]||x===hi[0]||y===lo[1]||y===hi[1]||z===lo[2]||z===hi[2],cur=world.getBlock(x,y,z);
    let want=id;if(m==='keep'&&cur)continue;if(m==='replace'&&filt!==null&&cur!==filt)continue;if(m==='outline'&&!edge)continue;if(m==='hollow'&&!edge)want=0;
    if(cur!==want){setBlockCmd([x,y,z],want);n++;}}
  if(!n)fail('何も変わりませんでした');feedback(ctx,n+' ブロックをうめました');return n;});
cmd('clone','/clone <x1 y1 z1> <x2 y2 z2> <行き先 x y z> [replace|masked] [normal|move]','範囲をコピー',(a,ctx)=>{const p1=bpos(a.pos()),p2=bpos(a.pos()),d=bpos(a.pos()),mask=a.has()?a.next():'replace',mv=a.has()?a.next():'normal';
  const lo=[0,1,2].map(i=>Math.min(p1[i],p2[i])),hi=[0,1,2].map(i=>Math.max(p1[i],p2[i]));const vol=(hi[0]-lo[0]+1)*(hi[1]-lo[1]+1)*(hi[2]-lo[2]+1);if(vol>65536)fail('範囲が大きすぎます');
  const buf=[];for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(let x=lo[0];x<=hi[0];x++)buf.push([x-lo[0],y-lo[1],z-lo[2],world.getBlock(x,y,z)]);
  if(mv==='move')for(const[x,y,z]of buf)setBlockCmd([lo[0]+x,lo[1]+y,lo[2]+z],0);
  let n=0;for(const[x,y,z,id]of buf){if(mask==='masked'&&!id)continue;const P=[d[0]+x,d[1]+y,d[2]+z];if(P[1]<0||P[1]>=H)continue;if(world.getBlock(P[0],P[1],P[2])!==id){setBlockCmd(P,id);n++;}}
  feedback(ctx,n+' ブロックをコピーしました');return Math.max(n,1);});
cmd('effect','/effect give <対象> <効果> [秒] [レベル] · /effect clear [対象] [効果]','ステータス効果',(a,ctx)=>{const sub=a.need('give / clear');
  if(sub==='clear'){const ts=a.has()?selectEntities(a.next(),ctx):[ctx.ent||player];const f=a.has()?effectId(a.next()):null;let n=0;for(const e of ts)n+=clearEffects(e,f);if(!n)fail('消す効果がありませんでした');feedback(ctx,'効果を消しました');return n;}
  if(sub!=='give')fail('/effect give か /effect clear');
  const ts=selectEntities(a.need('対象'),ctx),f=effectId(a.need('効果'));if(!f)fail('その効果はありません。例: speed, regeneration, night_vision');
  const tv=a.has()?a.next():'30',secs=tv==='infinite'?1e7:clamp(+tv||30,1,1e6),lvl=clamp(a.int('レベル',0),0,255);let n=0;for(const e of ts)if(addEffect(e,f,lvl,secs))n++;
  feedback(ctx,EFFECTS[f][0]+(lvl?' '+roman(lvl):'')+' を '+n+' 体にかけました');return n;});
cmd('gamerule','/gamerule <ルール> [値]','ゲームルール',(a,ctx)=>{if(!a.has()){ctx.say('ルール: '+Object.keys(gameRules).filter(k=>k!=='defaultMode').join(', '));return 1;}const k=a.next();
  if(!(k in gameRules))fail('ルール「'+k+'」はありません');if(!a.has()){ctx.say(k+' = '+gameRules[k]);return 1;}
  const v=a.next(),cur=gameRules[k];gameRules[k]=typeof cur==='boolean'?(v==='true'||v==='1'):typeof cur==='number'?(+v||0):v;
  if(k==='showCoordinates')updateCoordHud();feedback(ctx,'ゲームルール '+k+' を '+gameRules[k]+' にしました');return 1;});
cmd('spawnpoint','/spawnpoint [対象] [x y z]','リスポーン地点',(a,ctx)=>{if(a.has()&&!a.hasPos())selectEntities(a.next(),ctx);const p=a.hasPos()?a.pos():ctx.pos.slice();spawnPoint=p.slice();
  feedback(ctx,'リスポーン地点を '+p.map(v=>Math.floor(v)).join(', ')+' にしました');return 1;});
cmd('setworldspawn','/setworldspawn [x y z]','世界の初期地点',(a,ctx)=>{const p=a.hasPos()?a.pos():ctx.pos.slice();spawnPoint=p.slice();feedback(ctx,'世界のスポーン地点を '+p.map(v=>Math.floor(v)).join(', ')+' にしました');return 1;});
cmd('spawn','/spawn','（このゲーム独自）今の場所をリスポーン地点にする',(a,ctx)=>{spawnPoint=player.pos.slice();feedback(ctx,'リスポーン地点をここにしました');return 1;});
cmd('seed','/seed','シード値',(a,ctx)=>{ctx.say('シード: ['+world.seed+']');return 1;});
cmd('locate','/locate structure <village|stronghold|fortress> · /locate biome <バイオーム>','近くの構造物やバイオームを探す',(a,ctx)=>{const kind=a.need('structure / biome');let what=(a.need('名前')).toLowerCase().replace(/^minecraft:/,'').replace(/^#/,'');
  const px=ctx.pos[0],pz=ctx.pos[2];
  if(kind==='structure'||kind==='poi'){
    if(what==='stronghold'){if(curDim!==0)fail('要塞はオーバーワールドにあります');const s=world.stronghold();ctx.say('要塞（エンドポータルの部屋）は '+s.x+', ~, '+s.z+' にあります（'+Math.round(Math.hypot(s.x-px,s.z-pz))+' ブロック先）');return 1;}
    if(what==='village'||what.startsWith('village_')){if(curDim!==0)fail('村はオーバーワールドにあります');let best=null,bd=1e9;const cx=Math.floor(px/320),cz=Math.floor(pz/320);
      for(let r=0;r<=8&&!best;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const v=world.villageAt(cx+dx,cz+dz);if(v){const d=Math.hypot(v.x-px,v.z-pz);if(d<bd){bd=d;best=v;}}}
      if(!best)fail('近くに村は見つかりませんでした');ctx.say('いちばん近い村は '+best.x+', '+(best.y+1)+', '+best.z+' にあります（'+Math.round(bd)+' ブロック先）');return 1;}
    if(what==='ruined_portal'){if(curDim!==0)fail('オーバーワールドで使ってください');let best=null,bd=1e9;const cx=Math.floor(px/192),cz=Math.floor(pz/192);
      for(let r=0;r<=6&&!best;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const v=world.ruinAt(cx+dx,cz+dz);if(v){const d=Math.hypot(v.x-px,v.z-pz);if(d<bd){bd=d;best=v;}}}
      if(!best)fail('近くに壊れたポータルは見つかりませんでした');ctx.say('いちばん近い壊れたポータルは '+best.x+', '+best.y+', '+best.z+' にあります（'+Math.round(bd)+' ブロック先）');return 1;}
    if(what==='fortress'||what==='nether_fortress'){if(curDim!==1)fail('ネザー要塞はネザーにあります');let best=null,bd=1e9;const cx=Math.floor(px/256),cz=Math.floor(pz/256);
      for(let r=0;r<=8&&!best;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const f=world.fortressAt(cx+dx,cz+dz);if(f){const d=Math.hypot(f.x-px,f.z-pz);if(d<bd){bd=d;best=f;}}}
      if(!best)fail('近くにネザー要塞は見つかりませんでした');ctx.say('いちばん近いネザー要塞は '+best.x+', '+best.y+', '+best.z+' にあります（'+Math.round(bd)+' ブロック先）');return 1;}
    if(what==='end_city'||what==='end_island'||what==='exit_portal'){if(curDim!==2)fail('ジ・エンドで使ってください');ctx.say('出口のポータルは 0, 62, 0 です');return 1;}
    fail('構造物は village / stronghold / fortress / ruined_portal から選んでください');}
  if(kind==='biome'){if(curDim===1){const nb=['nether_wastes','crimson_forest','warped_forest','soul_sand_valley','basalt_deltas'].indexOf(what);if(nb<0)fail('ネザーのバイオーム名をどうぞ');
      for(let r=0;r<3200;r+=32)for(let k=0,st=Math.max(1,Math.ceil(r*Math.PI*2/48));k<st;k++){const an=k/st*Math.PI*2,x=Math.round(px+Math.cos(an)*r),z=Math.round(pz+Math.sin(an)*r);if(world.netherBiome(x,z)===nb){ctx.say(NBIOMES[nb][1]+'は '+x+', ~, '+z+' にあります（'+r+' ブロック先）');return 1;}}
      fail('近くには見つかりませんでした');}
    const b=BIOME_ALIAS[what]!==undefined?BIOME_ALIAS[what]:BIOMES.findIndex(v=>v[0]===what||v[1]===what);if(b===undefined||b<0)fail('バイオーム「'+what+'」はありません');if(curDim!==0)fail('オーバーワールドで使ってください');
    for(let r=0;r<4800;r+=32)for(let k=0,st=Math.max(1,Math.ceil(r*Math.PI*2/48));k<st;k++){const an=k/st*Math.PI*2,x=Math.round(px+Math.cos(an)*r),z=Math.round(pz+Math.sin(an)*r);world.column(x,z);
      if(world._b===b){ctx.say(BIOMES[b][1]+'は '+x+', '+(world._h+1)+', '+z+' にあります（'+r+' ブロック先）');return 1;}}
    fail('近く（4800 ブロック以内）には見つかりませんでした');}
  fail('/locate structure ... か /locate biome ...');});
cmd('say','/say <メッセージ>','みんなに話す',(a,ctx)=>{const t=a.rest();if(!t)fail('メッセージが必要です');const who=ctx.src==='block'?'@':entName(ctx.ent||player);addChat(who,t);if(ctx.src!=='block'&&typeof mpChat==='function')mpChat(t);return 1;});
cmd('me','/me <動作>','動作を伝える',(a,ctx)=>{const t=a.rest();if(!t)fail('動作が必要です');sysLine('* '+entName(ctx.ent||player)+' '+t,'#e0e0e0');if(typeof mpChat==='function')mpChat('* '+t);return 1;});
cmd('tell|msg|w','/tell <対象> <メッセージ>','ひそひそ話',(a,ctx)=>{const ts=selectEntities(a.need('対象'),ctx),t=a.rest();if(!t)fail('メッセージが必要です');sysLine('あなたは '+ts.map(entName).join(', ')+' にささやいた: '+t,'#c0c0c0');return ts.length;});
cmd('list','/list','参加しているプレイヤー',(a,ctx)=>{const names=[myName()];if(typeof MP!=='undefined'&&MP.active)for(const r of MP.remotes.values())names.push(r.name||'プレイヤー');ctx.say(names.length+' 人が参加中: '+names.join(', '));return names.length;});
cmd('title','/title <対象> <title|subtitle|actionbar|clear|reset|times> [テキスト]','画面に大きく表示',(a,ctx)=>{selectEntities(a.need('対象'),ctx);const k=a.need('title / subtitle / actionbar / clear');
  if(k==='clear'||k==='reset'){showTitle(null);return 1;}if(k==='times'){titleTimes=[a.int('fadeIn',10),a.int('stay',70),a.int('fadeOut',20)];return 1;}
  const raw=a.rest(),txt=jsonText(raw),col=textColor(raw);if(k==='title')showTitle(txt,null,col);else if(k==='subtitle')pendingSub=txt;else if(k==='actionbar')message(txt,2500);else fail('title / subtitle / actionbar / clear / times');return 1;});
cmd('tellraw','/tellraw <対象> <JSONテキスト>','書式つきメッセージ',(a,ctx)=>{selectEntities(a.need('対象'),ctx);const raw=a.rest();if(!raw)fail('テキストが必要です');sysLine(jsonText(raw),textColor(raw)||'#ffffff');return 1;});
cmd('playsound','/playsound <音> [対象] [x y z]','音を鳴らす',(a,ctx)=>{const s=a.need('音').toLowerCase().replace(/^minecraft:/,'');const key=s.replace(/[._]/g,'').toLowerCase();
  const map={entitygenericexplode:'boom',explode:'boom',boom:'boom',pop:'pop',entityitempickup:'pop',levelup:'levelUp',entityplayerlevelup:'levelUp',click:'click',uibuttonclick:'click',
    entityarrowshoot:'bowShoot',thunder:'thunder',entitylightningboltthunder:'thunder',anvil:'clank',blocknoteblockharp:'note',note:'note',bell:'note',portal:'portalOpen',teleport:'teleport'};
  const f=map[key]||Object.keys(sfx).find(k=>k.toLowerCase()===key);if(!f||typeof sfx[f]!=='function')fail('音「'+s+'」はありません（例: entity.generic.explode, block.note_block.harp, ui.button.click）');
  try{sfx[f](ctx.pos);}catch(e){}return 1;});
cmd('particle','/particle <種類> [x y z]','パーティクル',(a,ctx)=>{const s=a.need('種類').toLowerCase().replace(/^minecraft:/,'');const p=a.hasPos()?a.pos():ctx.pos.slice();
  const tile={flame:T.FIREBALL,lava:T.FIREBALL,heart:T.HEART_P,portal:T.SHADOW_PEARL,witch:T.POTION,effect:T.POTION,snowflake:T.SNOWFLAKE,rain:T.RAIN,end_rod:T.CRYSTAL_ITEM,happy_villager:T.HEART_P}[s];
  if(s==='explosion'||s==='explosion_emitter'||s==='poof'||s==='smoke'||s==='cloud'||s==='large_smoke')puff(p[0],p[1],p[2],s==='explosion_emitter'?30:12,s.includes('large')?0.3:undefined);
  else if(tile)fxBits(p,tile,12,1.5,0.08);else fail('パーティクル「'+s+'」はありません（例: flame, heart, portal, explosion, smoke, snowflake）');return 1;});
cmd('execute','/execute <as|at|positioned|rotated|facing|in|if|unless|anchored|align|store> … run <コマンド>','条件や場所を変えて実行',(a,ctx)=>runExecute(a,ctx));
cmd('damage','/damage <対象> <量> [種類]','ダメージを与える',(a,ctx)=>{const ts=selectEntities(a.need('対象'),ctx),n=a.num('量');let c=0;for(const e of ts){if(isP(e)){player.invuln=0;if(hurt(Math.ceil(n),'magic'))c++;}else{mobHurt(e,n,[0,0,0]);c++;}}if(!c)fail('ダメージを与えられませんでした');feedback(ctx,c+' 体にダメージを与えました');return c;});
cmd('ride','/ride <対象> mount <乗り物> · /ride <対象> dismount','乗る・降りる',(a,ctx)=>{const ts=selectEntities(a.need('対象'),ctx,true),k=a.need('mount / dismount');const e=ts[0];if(!isP(e))fail('今はプレイヤーだけが乗れます');
  if(k==='dismount'){if(!player.riding)fail('何にも乗っていません');dismount();return 1;}const v=selectEntities(a.need('乗り物'),ctx,true)[0];if(!v||isP(v))fail('乗り物になる生き物を指定してください');
  if(player.riding)dismount();player.riding=v;v.rider=player;v.persist=true;feedback(ctx,v.def.name+' に乗りました');return 1;});
cmd('scoreboard','/scoreboard objectives <add|remove|list|setdisplay> … · /scoreboard players <set|add|remove|reset|get|list|operation> …','スコアボード',(a,ctx)=>{const g=a.need('objectives / players'),s=a.need('サブコマンド');
  if(g==='objectives'){if(s==='add'){const n=a.need('名前');if(scoreboard.obj.has(n))fail('もうあります');a.has()&&a.next();const dn=a.has()?jsonText(a.rest()):n;scoreboard.obj.set(n,{name:n,dn,s:new Map()});feedback(ctx,'目的 '+n+' を作りました');return 1;}
    if(s==='remove'){const n=a.need('名前');if(!scoreboard.obj.delete(n))fail('ありません');if(scoreboard.side===n)scoreboard.side=null;renderSidebar();return 1;}
    if(s==='list'){ctx.say('目的: '+([...scoreboard.obj.keys()].join(', ')||'なし'));return Math.max(1,scoreboard.obj.size);}
    if(s==='setdisplay'){const slot=a.need('sidebar など');if(slot.startsWith('sidebar')){scoreboard.side=a.has()?a.next():null;renderSidebar();}return 1;}fail('add / remove / list / setdisplay');}
  if(g==='players'){
    if(s==='list'){const out=[];for(const ob of scoreboard.obj.values())for(const[k,v]of ob.s)out.push(k+'('+ob.name+')='+v);ctx.say(out.join(', ')||'スコアはありません');return Math.max(1,out.length);}
    const who=a.need('対象'),ts=who==='*'?[player,...mobs]:who[0]==='@'||who===myName()?selectEntities(who,ctx):[who];
    if(s==='reset'){const o=a.has()?a.next():null;for(const ob of scoreboard.obj.values())if(!o||ob.name===o)for(const e of ts)ob.s.delete(scoreKey(e));renderSidebar();return 1;}
    const o=a.need('目的');if(!scoreboard.obj.has(o))fail('目的「'+o+'」はありません');
    if(s==='get'){const v=scoreGet(ts[0],o);if(v===undefined)fail('スコアがありません');ctx.say(scoreKey(ts[0])+' の '+o+' は '+v);return Math.max(1,v);}
    if(s==='operation'){const op=a.need('演算'),sw=a.need('相手'),so=a.need('相手の目的');const src=sw[0]==='@'?selectEntities(sw,ctx,true)[0]:sw;const b=scoreGet(src,so)||0;
      for(const e of ts){const v=scoreGet(e,o)||0;const r={'+=':v+b,'-=':v-b,'*=':v*b,'/=':b?Math.floor(v/b):v,'%=':b?v%b:v,'=':b,'<':Math.min(v,b),'>':Math.max(v,b)}[op];if(r===undefined)fail('演算は += -= *= /= %= = < >');scoreSet(e,o,r);}return ts.length;}
    const n=a.int('数');for(const e of ts){const v=scoreGet(e,o)||0;scoreSet(e,o,s==='set'?n:s==='add'?v+n:s==='remove'?v-n:fail('set / add / remove / reset / get / operation'));}
    return ts.length;}
  fail('/scoreboard objectives か /scoreboard players');});
cmd('tag','/tag <対象> add|remove|list <タグ>','タグ',(a,ctx)=>{const ts=selectEntities(a.need('対象'),ctx),k=a.need('add / remove / list');
  if(k==='list'){ctx.say(ts.map(e=>entName(e)+': '+[...(e.tags||[])].join(', ')).join(' / '));return 1;}const t=a.need('タグ');let n=0;for(const e of ts){e.tags=e.tags||new Set();if(k==='add'){if(!e.tags.has(t)){e.tags.add(t);n++;}}else if(e.tags.delete(t))n++;}
  if(!n)fail('変わりませんでした');return n;});
cmd('random','/random value <最小..最大>','乱数',(a,ctx)=>{a.need('value');const[lo,hi]=parseRange(a.need('範囲'));if(!isFinite(lo)||!isFinite(hi))fail('範囲は 1..6 のように書きます');const v=Math.floor(lo+Math.random()*(hi-lo+1));ctx.say('乱数: '+v);return Math.max(1,v);});
cmd('xp|experience','/xp','（このワールドには経験値がありません）',(a,ctx)=>{fail('このワールドには経験値がありません');});
cmd('enchant','/enchant','（このワールドにはエンチャントがありません）',(a,ctx)=>{fail('このワールドにはエンチャントがありません');});
cmd('fly','/fly','（このゲーム独自）クリエイティブの飛行を切り替える',(a,ctx)=>{if(mode!=='creative')fail('クリエイティブで使えます');player.flying=!player.flying;feedback(ctx,player.flying?'飛行オン':'飛行オフ');return 1;});
cmd('heal','/heal','（このゲーム独自）体力と満腹度を回復',(a,ctx)=>{player.hp=maxHp();player.food=20;player.sat=5;renderStats();feedback(ctx,'回復しました');return 1;});
cmd('kick|ban|op|deop|whitelist|pardon','/kick <名前>','（マルチプレイはホストが管理します）',(a,ctx)=>{fail('このゲームでは使えません（マルチプレイはホストが部屋を管理します）');});
cmd('reload|stop|save-all|save-on|save-off','/save-all','ワールドを保存',(a,ctx)=>{saveGame();feedback(ctx,'ワールドを保存しました');return 1;});
cmd('forceload|worldborder|data|item|loot|function|schedule|attribute|bossbar|trigger|spreadplayers|place|fillbiome|stopsound|team|recipe|advancement|jfr|perf|debug|trigger','/…','（このワールドではまだ使えません）',(a,ctx)=>{fail('このコマンドはこのワールドではまだ使えません');});
}
function setBlockCmd(p,id){
  const[x,y,z]=p;const cur=world.getBlock(x,y,z);
  if(CMDB[id]&&cur!==id){world.setBlock(x,y,z,id);const t=cmdTile(x,y,z);t.f=4;}else world.setBlock(x,y,z,id);
  if(POWER[id]||POWER[cur]||id===B.REDSTONE_LAMP)updateLampsAround(x,y,z);
}
function parseDur(v){const m=/^(\d+\.?\d*)([dst]?)$/.exec(v);if(!m)fail('時間は数字で');return+m[1]*({d:1200,s:1,t:0.05,'':1}[m[2]]);}
const MODE_JP={survival:'サバイバル',creative:'クリエイティブ',adventure:'アドベンチャー',spectator:'スペクテイター'};
function parseMode(v){v=String(v).toLowerCase();const m={s:'survival','0':'survival',survival:'survival',c:'creative','1':'creative',creative:'creative',a:'adventure','2':'adventure',adventure:'adventure',sp:'spectator','3':'spectator',spectator:'spectator',
  'サバイバル':'survival','クリエイティブ':'creative','アドベンチャー':'adventure','スペクテイター':'spectator'}[v];if(!m)fail('survival / creative / adventure / spectator');return m;}
function applyMode(m){
  advMode=m==='adventure';specMode=m==='spectator';mode=(m==='survival'||m==='adventure')?'survival':'creative';
  if(mode==='survival')player.flying=false;if(specMode){player.flying=true;if(player.riding)dismount();}
  renderStats();renderHotbar();document.body.classList.toggle('spectator',specMode);
}
function setDifficulty(d){difficulty=d;settings.peaceful=d===0;if(d===0)for(let i=mobs.length-1;i>=0;i--){const k=mobs[i].def.kind;if((k==='hostile'||k==='stare'||k==='gold')&&!mobs[i].persist){puff(mobs[i].pos[0],mobs[i].pos[1],mobs[i].pos[2],8);mobs.splice(i,1);}}}
// tiny NBT-ish parser: {NoAI:1b,CustomName:"x",Size:3}
function parseNbt(s){const o={};s=String(s||'').trim();if(!s.startsWith('{'))return o;const body=s.slice(1,-1);
  const re=/([A-Za-z_]+)\s*:\s*("(?:[^"\\]|\\.)*"|'[^']*'|[^,}]+)/g;let m;while((m=re.exec(body))){let v=m[2].trim();if(v[0]==='"'||v[0]==="'")v=v.slice(1,-1);else if(/^-?\d+\.?\d*[bsfdl]?$/i.test(v))v=parseFloat(v);else if(v==='true')v=1;else if(v==='false')v=0;o[m[1]]=v;}return o;}
// ---- /execute
function runExecute(a,ctx){
  let ctxs=[Object.assign({},ctx)];
  while(a.has()){const k=a.next();
    if(k==='run'){const rest=a.rest();if(!rest)fail('run のあとにコマンドが必要です');let n=0;
      for(const c of ctxs){const r=execCommand(rest,Object.assign({},c,{quiet:ctx.quiet}));if(r.ok)n+=r.n||1;}return n;}
    if(k==='as'){const tok=a.need('対象');const next=[];for(const c of ctxs)for(const e of selectEntities(tok,c))next.push(Object.assign({},c,{ent:e}));ctxs=next;}
    else if(k==='at'){const tok=a.need('対象');const next=[];for(const c of ctxs)for(const e of selectEntities(tok,c))next.push(Object.assign({},c,{pos:e.pos.slice(),rot:[e.yaw||0,e.pitch||0]}));ctxs=next;}
    else if(k==='positioned'){if(a.peek()==='as'){a.next();const tok=a.need('対象');const next=[];for(const c of ctxs)for(const e of selectEntities(tok,c))next.push(Object.assign({},c,{pos:e.pos.slice()}));ctxs=next;}
      else{const t=[a.need('x'),a.need('y'),a.need('z')];ctxs=ctxs.map(c=>Object.assign({},c,{pos:parsePos(t[0],t[1],t[2],c)}));}}
    else if(k==='rotated'){if(a.peek()==='as'){a.next();const tok=a.need('対象');const next=[];for(const c of ctxs)for(const e of selectEntities(tok,c))next.push(Object.assign({},c,{rot:[e.yaw||0,e.pitch||0]}));ctxs=next;}
      else{const y=a.need('向きY'),x=a.need('向きX');ctxs=ctxs.map(c=>Object.assign({},c,{rot:[y[0]==='~'?c.rot[0]+(+y.slice(1)||0)*Math.PI/180:(+y)*Math.PI/180,x[0]==='~'?c.rot[1]+(+x.slice(1)||0)*Math.PI/180:-(+x)*Math.PI/180]}));}}
    else if(k==='facing'){if(a.peek()==='entity'){a.next();const tok=a.need('対象');a.has()&&/^(eyes|feet)$/.test(a.peek())&&a.next();ctxs=ctxs.flatMap(c=>selectEntities(tok,c).map(e=>Object.assign({},c,{rot:lookRot(c.pos,e.pos)})));}
      else{const t=[a.need('x'),a.need('y'),a.need('z')];ctxs=ctxs.map(c=>Object.assign({},c,{rot:lookRot(c.pos,parsePos(t[0],t[1],t[2],c))}));}}
    else if(k==='in'){const d=dimFromName(a.need('ディメンション'));ctxs=ctxs.map(c=>Object.assign({},c,{dim:d}));}
    else if(k==='anchored'){a.need('eyes / feet');}
    else if(k==='align'){const ax=a.need('xyz');ctxs=ctxs.map(c=>Object.assign({},c,{pos:c.pos.map((v,i)=>ax.includes('xyz'[i])?Math.floor(v):v)}));}
    else if(k==='store'){a.need('result / success');a.need('…');fail('execute store はまだ使えません');}
    else if(k==='if'||k==='unless'){const neg=k==='unless',what=a.need('block / entity / score / blocks');const keep=[];
      if(what==='block'){const t=[a.need('x'),a.need('y'),a.need('z')],bn=a.need('ブロック');for(const c of ctxs){const p=bpos(parsePos(t[0],t[1],t[2],c)),id=resolveId(bn,true);if((world.getBlock(p[0],p[1],p[2])===id)!==neg)keep.push(c);}}
      else if(what==='entity'){const tok=a.need('対象');for(const c of ctxs){let found=false;try{found=selectEntities(tok,c).length>0;}catch(e){found=false;}if(found!==neg)keep.push(c);}}
      else if(what==='score'){const who=a.need('対象'),o=a.need('目的'),op=a.need('matches / < など');
        if(op==='matches'){const rg=parseRange(a.need('範囲'));for(const c of ctxs){const e=who[0]==='@'?selectEntities(who,c,true)[0]:who;const v=scoreGet(e,o);if((v!==undefined&&v>=rg[0]&&v<=rg[1])!==neg)keep.push(c);}}
        else{const sw=a.need('相手'),so=a.need('相手の目的');for(const c of ctxs){const e=who[0]==='@'?selectEntities(who,c,true)[0]:who,f=sw[0]==='@'?selectEntities(sw,c,true)[0]:sw;const v=scoreGet(e,o),w=scoreGet(f,so);
          const r=v!==undefined&&w!==undefined&&({'<':v<w,'<=':v<=w,'=':v===w,'>':v>w,'>=':v>=w}[op]);if(!!r!==neg)keep.push(c);}}}
      else if(what==='blocks'){const t=[a.need('x'),a.need('y'),a.need('z'),a.need('x'),a.need('y'),a.need('z'),a.need('x'),a.need('y'),a.need('z')];a.need('all / masked');
        for(const c of ctxs){const p1=bpos(parsePos(t[0],t[1],t[2],c)),p2=bpos(parsePos(t[3],t[4],t[5],c)),d=bpos(parsePos(t[6],t[7],t[8],c));const lo=[0,1,2].map(i=>Math.min(p1[i],p2[i])),hi=[0,1,2].map(i=>Math.max(p1[i],p2[i]));let same=true;
          for(let y=lo[1];y<=hi[1]&&same;y++)for(let z=lo[2];z<=hi[2]&&same;z++)for(let x=lo[0];x<=hi[0]&&same;x++)if(world.getBlock(x,y,z)!==world.getBlock(d[0]+x-lo[0],d[1]+y-lo[1],d[2]+z-lo[2]))same=false;if(same!==neg)keep.push(c);}}
      else fail('if のあとは block / entity / score / blocks');
      ctxs=keep;if(!a.has())return ctxs.length;}
    else fail('/execute の「'+k+'」はわかりません');
  }
  return ctxs.length;
}
function lookRot(from,to){const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2];return[Math.atan2(dx,-dz),Math.atan2(dy,Math.hypot(dx,dz))];}
// ---- titles & coordinates on the HUD
let titleTimes=[10,70,20],pendingSub=null,titleTimer=null;
function showTitle(t,sub,col){const el=$('title-show');if(!el)return;clearTimeout(titleTimer);if(!t){el.classList.add('hidden');pendingSub=null;return;}
  $('ts-main').textContent=t;$('ts-main').style.color=col||'#fff';$('ts-sub').textContent=sub||pendingSub||'';pendingSub=null;el.classList.remove('hidden');el.style.transition='opacity '+(titleTimes[0]/20)+'s';el.style.opacity='1';
  titleTimer=setTimeout(()=>{el.style.transition='opacity '+(titleTimes[2]/20)+'s';el.style.opacity='0';titleTimer=setTimeout(()=>el.classList.add('hidden'),titleTimes[2]*50);},(titleTimes[0]+titleTimes[1])*50);}
function updateCoordHud(){const el=$('coords');if(el)el.classList.toggle('hidden',!gameRules.showCoordinates);}
// ---- tab completion in the chat box
function completeCommand(s){
  const t=tokenize(s.replace(/^\//,''));const ends=/\s$/.test(s);if(!t.length)return null;
  if(t.length===1&&!ends){const p=t[0].toLowerCase();const m=Object.keys(CMDS).filter(n=>n.startsWith(p)).sort();return m.length?{list:m.map(n=>'/'+n),rep:m.length===1?'/'+m[0]+' ':null}:null;}
  const name=t[0].toLowerCase(),last=ends?'':t[t.length-1],idx=ends?t.length:t.length-1;
  let pool=[];
  if(['give','clear'].includes(name)&&idx===2||name==='setblock'&&idx===4||name==='fill'&&idx===7)pool=[...nameTable().keys()].filter(k=>/^[a-z_0-9]+$/.test(k));
  else if(name==='summon'&&idx===1)pool=[...Object.keys(MOB),...Object.keys(MOB_ALIAS)];
  else if(name==='effect'&&idx===1)pool=['give','clear'];else if(name==='effect'&&idx===3)pool=Object.keys(EFFECTS);
  else if(name==='gamemode'&&idx===1)pool=['survival','creative','adventure','spectator'];else if(name==='weather'&&idx===1)pool=['clear','rain','thunder'];
  else if(name==='time'&&idx===1)pool=['set','add','query'];else if(name==='time'&&idx===2)pool=['day','noon','night','midnight'];else if(name==='difficulty'&&idx===1)pool=DIFF_NAMES;
  else if(name==='gamerule'&&idx===1)pool=Object.keys(gameRules);else if(name==='locate'&&idx===1)pool=['structure','biome'];else if(name==='locate'&&idx===2)pool=t[1]==='biome'?Object.keys(BIOME_ALIAS):['village','stronghold','fortress','ruined_portal'];
  else if(name==='execute')pool=['as','at','positioned','rotated','facing','in','if','unless','run','align'];
  else if(idx===1&&['tp','teleport','give','kill','effect','clear','title','tellraw','damage'].includes(name))pool=['@p','@a','@s','@e','@r','@e[type=','@e[type=pig,limit=1]'];
  const m=pool.filter(k=>k.startsWith(last.toLowerCase())).sort().slice(0,40);if(!m.length)return null;
  return{list:m,rep:m.length===1?s.slice(0,s.length-last.length)+m[0]+' ':null};
}

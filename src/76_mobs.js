// ================================================================ creatures: registry, behaviour, spawning (all models and names are original designs)
const MOB={},MOB_ORDER=[];
function mdef(type,name,o){const d=Object.assign({type,name,hp:10,hw:0.35,hh:0.9,spd:1.1,model:'quad',kind:'passive',move:'walk',dmg:0,drops:[],egg:true},o);MOB[type]=d;if(d.egg)MOB_ORDER.push(type);return d;}
// four-legged body plans (pixels): body w/h/l, leg length/width, head w/h/d, head centre height, head back z, head pitch
const Q={
  cow:{bw:12,bh:10,bl:18,ll:12,lw:4,hw:8,hh:8,hd:6,hy:20,hz:-9},
  sheep:{bw:10,bh:10,bl:16,ll:12,lw:3,inset:1.2,hw:6,hh:6,hd:8,hy:20,hz:-8},
  goat:{bw:9,bh:10,bl:16,ll:10,lw:3,hw:5,hh:7,hd:8,hy:20,hz:-8,hp:-0.35},
  wolf:{bw:6,bh:6,bl:12,ll:8,lw:2,hw:6,hh:6,hd:4,hy:13,hz:-7},
  fox:{bw:6,bh:6,bl:10,ll:6,lw:2,hw:8,hh:6,hd:6,hy:11,hz:-5},
  cat:{bw:4,bh:5,bl:13,ll:6,lw:2,hw:5,hh:4,hd:5,hy:10,hz:-6.5},
  horse:{bw:10,bh:10,bl:22,ll:14,lw:4,noHead:1},
  llama:{bw:12,bh:10,bl:18,ll:13,lw:4,noHead:1},
  polarbear:{bw:14,bh:14,bl:24,ll:10,lw:6,hw:9,hh:9,hd:8,hy:21,hz:-12},
  panda:{bw:17,bh:15,bl:24,ll:9,lw:6,hw:13,hh:10,hd:9,hy:20,hz:-12},
  boar:{bw:16,bh:14,bl:26,ll:10,lw:6,hw:12,hh:9,hd:14,hy:18,hz:-13,hp:-0.4},
};
const GOLD_ITEMS=new Set();
function defineMobs(){
  const meat=[I.PORK,I.BEEF,I.MUTTON,I.CHICKEN,I.RABBIT,I.ROTTEN,I.COOKED_BEEF,I.PORK_COOKED];
  // ---- animals
  mdef('pig','ブタ',{hp:10,hw:0.45,hh:0.9,model:'pig',drops:[[I.PORK,1,3]],food:[I.APPLE],voice:'pig'});
  mdef('cow','ウシ',{hp:10,hw:0.45,hh:1.4,q:Q.cow,drops:[[I.BEEF,1,3],[I.LEATHER,0,2]],food:[I.APPLE],voice:'moo'});
  mdef('sheep','ヒツジ',{hp:8,hw:0.45,hh:1.3,q:Q.sheep,drops:[[I.MUTTON,1,2],[B.WOOL_W,1,1]],food:[I.APPLE],voice:'baa'});
  mdef('chicken','ニワトリ',{hp:4,hw:0.2,hh:0.7,model:'chicken',drops:[[I.CHICKEN,1,1],[I.FEATHER,0,2]],food:[I.APPLE],voice:'cluck',slowFall:1});
  mdef('goat','ヤギ',{hp:10,hw:0.4,hh:1.3,q:Q.goat,food:[I.APPLE],voice:'bleat',ram:1});
  mdef('wolf','オオカミ',{hp:8,hw:0.3,hh:0.85,q:Q.wolf,kind:'neutral',dmg:4,spd:1.6,food:meat,tame:[I.BONE],voice:'bark'});
  mdef('fox','キツネ',{hp:10,hw:0.3,hh:0.7,q:Q.fox,spd:1.7,voice:'yip',food:[I.APPLE]});
  mdef('cat','ネコ',{hp:10,hw:0.25,hh:0.7,q:Q.cat,spd:1.5,tame:[I.COD,I.SALMON],food:[I.COD,I.SALMON],voice:'meow'});
  mdef('horse','ウマ',{hp:24,hw:0.65,hh:1.6,q:Q.horse,spd:1.5,ride:{h:1.35,spd:9.5,jump:11.5},food:[I.APPLE],voice:'neigh'});
  mdef('llama','ラマ',{hp:22,hw:0.45,hh:1.85,q:Q.llama,kind:'neutral',atk:'spit',dmg:1,ride:{h:1.5,spd:6.5,jump:9},food:[I.APPLE],voice:'hum'});
  mdef('polarbear','シロクマ',{hp:30,hw:0.65,hh:1.4,q:Q.polarbear,kind:'neutral',dmg:6,spd:1.6,drops:[[I.COD,0,2],[I.SALMON,0,1]],voice:'growl'});
  mdef('panda','パンダ',{hp:20,hw:0.65,hh:1.25,q:Q.panda,spd:0.8,food:[B.BAMBOO],drops:[[B.BAMBOO,0,2]],voice:'panda'});
  mdef('rabbit','ウサギ',{hp:3,hw:0.2,hh:0.5,model:'rabbit',move:'hop',spd:2.4,drops:[[I.RABBIT,0,1],[I.LEATHER,0,1,0.3]],food:[B.FLOWER_Y,B.FLOWER_R],voice:'squeak'});
  mdef('turtle','カメ',{hp:30,hw:0.6,hh:0.4,model:'turtle',move:'amph',spd:0.55,drops:[[I.BONE_MEAL,0,2]],voice:'none'});
  mdef('frog','カエル',{hp:10,hw:0.25,hh:0.5,model:'frog',move:'hop',amph:1,spd:1.6,food:[I.SLIMEBALL],voice:'croak'});
  mdef('axolotl','ウーパールーパー',{hp:14,hw:0.3,hh:0.4,model:'axolotl',move:'amph',spd:1.4,food:[I.COD],voice:'chirp'});
  mdef('parrot','オウム',{hp:6,hw:0.25,hh:0.9,model:'parrot',move:'fly',drops:[[I.FEATHER,1,2]],voice:'tweet'});
  mdef('bat','コウモリ',{hp:6,hw:0.25,hh:0.9,model:'bat',move:'fly',voice:'squeak2'});
  mdef('bee','ハチ',{hp:10,hw:0.3,hh:0.6,model:'bee',move:'fly',kind:'neutral',dmg:2,fx:['poison',1,8],voice:'buzz',food:[B.FLOWER_R,B.FLOWER_Y,B.FLOWER_B,B.FLOWER_PINK]});
  mdef('cod','タラ',{hp:3,hw:0.25,hh:0.3,model:'fish',fish:{l:7,h:4,w:2},move:'swim',drops:[[I.COD,1,1],[I.BONE_MEAL,0,1,0.05]],voice:'none'});
  mdef('salmon','サケ',{hp:3,hw:0.3,hh:0.4,model:'fish',fish:{l:10,h:5,w:3},move:'swim',drops:[[I.SALMON,1,1]],voice:'none'});
  mdef('tropical','熱帯魚',{hp:3,hw:0.2,hh:0.4,model:'fish',fish:{l:5,h:5,w:2,fin:1},move:'swim',drops:[[I.COD,0,1]],voice:'none'});
  mdef('squid','イカ',{hp:10,hw:0.45,hh:1.1,model:'squid',move:'swim',spd:0.8,drops:[[I.INK_SAC,1,3]],voice:'none'});
  mdef('dolphin','イルカ',{hp:10,hw:0.45,hh:0.6,model:'fish',fish:{l:13,h:7,w:8,dolphin:1},move:'swim',spd:2.6,drops:[[I.COD,0,1]],voice:'click'});
  // ---- people & helpers
  mdef('villager','村人',{hp:20,hw:0.3,hh:1.9,model:'biped',bp:{straw:1},spd:0.9,voice:'hmm'});
  mdef('golem','鉄の番人',{hp:100,hw:0.7,hh:2.6,model:'biped',bp:{sc:1.4,bw:12,bd:7,lw:5,legL:11,armL:16,golem:1},kind:'guard',dmg:12,spd:0.9,drops:[[I.IRON_INGOT,3,5]],voice:'clank',knock:1.6});
  mdef('snowman','ゆきだるま',{hp:4,hw:0.35,hh:1.85,model:'snowman',kind:'guard',atk:'snow',spd:0.9,drops:[[B.SNOW,0,2]],voice:'none'});
  // ---- monsters of the overworld
  mdef('walker','夜歩き',{hp:20,hw:0.3,hh:1.9,model:'biped',skin:6,bp:{reach:1},kind:'hostile',dmg:3,spd:1.15,burn:1,drops:[[I.ROTTEN,0,2],[I.IRON_INGOT,0,1,0.03]],voice:'groan'});
  mdef('husk','砂漠の夜歩き',{hp:20,hw:0.3,hh:1.9,model:'biped',bp:{reach:1},kind:'hostile',dmg:3,spd:1.15,fx:['hunger',1,10],drops:[[I.ROTTEN,0,2]],voice:'groan2'});
  mdef('drowned','水底の夜歩き',{hp:20,hw:0.3,hh:1.9,model:'biped',bp:{reach:1},kind:'hostile',dmg:3,spd:1.1,move:'amph',burn:1,drops:[[I.ROTTEN,0,2],[I.COPPER_INGOT,0,1,0.11]],voice:'gurgle'});
  mdef('skeleton','ガイコツ',{hp:20,hw:0.3,hh:1.9,model:'biped',bp:{lw:2,held:I.BOW},kind:'hostile',atk:'bow',dmg:3,spd:1.1,burn:1,drops:[[I.BONE,0,2],[I.ARROW,0,2]],voice:'rattle'});
  mdef('stray','氷のガイコツ',{hp:20,hw:0.3,hh:1.9,model:'biped',bp:{lw:2,held:I.BOW},kind:'hostile',atk:'bow',dmg:3,spd:1.1,burn:1,arrowFx:['slowness',1,20],drops:[[I.BONE,0,2],[I.ARROW,0,2]],voice:'rattle'});
  mdef('spider','クモ',{hp:16,hw:0.65,hh:0.9,model:'spider',kind:'hostile',dmg:2,spd:1.7,climb:1,dayCalm:1,drops:[[I.STRING,1,2],[I.SPIDER_EYE,0,1,0.33]],voice:'hiss'});
  mdef('cavespider','洞窟グモ',{hp:12,hw:0.35,hh:0.5,model:'spider',sc:0.7,kind:'hostile',dmg:2,fx:['poison',1,7],spd:1.8,climb:1,drops:[[I.STRING,1,2],[I.SPIDER_EYE,0,1,0.33]],voice:'hiss'});
  mdef('slime','スライム',{hp:16,hw:0.5,hh:1,model:'slime',move:'hop',kind:'hostile',dmg:4,spd:1.2,drops:[[I.SLIMEBALL,0,2]],voice:'squish'});
  mdef('witch','魔女',{hp:26,hw:0.3,hh:1.95,model:'biped',bp:{hat:1},kind:'hostile',atk:'potion',spd:1,drops:[[I.GLOWSTONE_DUST,0,2],[I.SPIDER_EYE,0,1],[I.STICK,0,2],[I.GUNPOWDER,0,1]],voice:'cackle'});
  mdef('boomshroom','バクダケ',{hp:20,hw:0.3,hh:1.55,model:'boom',kind:'hostile',atk:'explode',spd:1.15,drops:[[I.GUNPOWDER,0,2]],voice:'none'});
  mdef('shadow','影法師',{hp:40,hw:0.35,hh:2.6,model:'shade',kind:'stare',dmg:7,spd:2.0,tele:1,wet:1,drops:[[I.SHADOW_PEARL,0,1]],voice:'warble'});
  // ---- monsters of the Nether
  mdef('boarman','イノシシ族',{hp:16,hw:0.3,hh:1.95,model:'biped',bp:{snout:1,ears:1,tusks:1,mane:1,held:I.GOLD_SWORD},kind:'gold',dmg:5,spd:1.3,fireImmune:0,drops:[[I.GOLD_NUGGET,1,4],[I.GOLD_INGOT,0,1,0.1]],voice:'snort'});
  mdef('boar','大イノシシ',{hp:40,hw:0.7,hh:1.4,q:Q.boar,kind:'hostile',dmg:6,spd:1.35,toss:1,drops:[[I.PORK,2,4],[I.LEATHER,0,1]],voice:'grunt'});
  mdef('firespirit','火の精',{hp:20,hw:0.35,hh:1.6,model:'fire',move:'fly',kind:'hostile',atk:'fireball',fireImmune:1,wet:1,drops:[[I.FLAME_ROD,0,1]],voice:'breath'});
  mdef('jelly','浮遊クラゲ',{hp:10,hw:1.5,hh:3.4,model:'jelly',move:'fly',kind:'hostile',atk:'bigfire',fireImmune:1,drops:[[I.GUNPOWDER,0,2],[I.GLOWSTONE_DUST,0,1]],voice:'wail',sight:48});
  mdef('magmaslime','溶岩スライム',{hp:16,hw:0.5,hh:1,model:'slime',move:'hop',kind:'hostile',dmg:5,spd:1.3,fireImmune:1,drops:[[I.FLAME_POWDER,0,1,0.25]],voice:'squish2'});
  mdef('darkskel','黒骨の剣士',{hp:20,hw:0.35,hh:2.35,model:'biped',bp:{sc:1.22,lw:2,helm:1,held:I.STONE_SWORD},kind:'hostile',dmg:8,fx:['wither',1,10],spd:1.25,fireImmune:1,drops:[[I.BONE,0,2],[I.COAL,0,1]],voice:'rattle2'});
  // ---- the End (not in the egg list)
  mdef('crystal','虚晶',{hp:1,hw:0.8,hh:2.4,model:'crystal',kind:'crystal',move:'none',egg:false,voice:'none'});
  mdef('dragon','虚竜',{hp:200,hw:3.5,hh:3,model:'dragon',kind:'boss',move:'boss',egg:false,voice:'roar',fireImmune:1});
  for(const id of[I.GOLD_INGOT,I.GOLD_NUGGET,I.GOLD_SWORD,I.GOLD_AXE,I.GOLD_SPEAR,B.GOLD_BLOCK,B.GOLD_ORE,B.NETHER_GOLD_ORE])if(id!==undefined)GOLD_ITEMS.add(id);
  // spawn eggs
  MOB_ORDER.forEach((type,i)=>{const id=EGG_BASE+i;idef(id,MOB[type].name+'のスポーンエッグ',(MT[type]&&MT[type].egg)||T.EGG,{egg:type,stack:64,cat:'egg'});});
}
const isEgg=id=>!!(ITEMS[id]&&ITEMS[id].egg);
// ---------------------------------------------------------------- spawn tables
const ANIMALS={[BI.PLAINS]:[['pig',10],['cow',8],['sheep',12],['chicken',10],['horse',5],['rabbit',2],['bee',2]],
  [BI.FOREST]:[['pig',8],['cow',8],['sheep',10],['chicken',10],['wolf',3],['bee',2]],[BI.BIRCH]:[['pig',8],['cow',8],['sheep',10],['chicken',10],['bee',3]],
  [BI.DARK]:[['pig',6],['cow',6],['sheep',6],['chicken',6]],[BI.TAIGA]:[['wolf',6],['fox',8],['rabbit',4],['sheep',6],['pig',4],['cow',4]],
  [BI.SNOWY]:[['rabbit',8],['polarbear',2],['fox',3]],[BI.ICESPIKES]:[['rabbit',6],['polarbear',3]],
  [BI.JUNGLE]:[['parrot',8],['panda',4],['chicken',6],['pig',4],['cat',2]],[BI.SAVANNA]:[['horse',6],['llama',4],['cow',6],['sheep',6],['chicken',4]],
  [BI.SWAMP]:[['frog',10],['axolotl',3]],[BI.MUSHROOM]:[['cow',10]],[BI.CHERRY]:[['bee',6],['rabbit',4],['pig',4],['sheep',4]],
  [BI.DESERT]:[['rabbit',6]],[BI.BADLANDS]:[['rabbit',3]],[BI.STONY]:[['goat',8],['llama',2]],[BI.SNOWPEAK]:[['goat',8]],[BI.BEACH]:[['turtle',6]],[BI.MEADOW]:[['sheep',8],['rabbit',5],['bee',4],['cow',4],['horse',2]],[BI.SNOWTAIGA]:[['wolf',6],['fox',8],['rabbit',6]]};
const WATER_MOBS={[BI.OCEAN]:[['cod',10],['squid',6],['dolphin',3],['salmon',3]],[BI.WARMOCEAN]:[['tropical',14],['dolphin',2],['squid',2]],
  [BI.FROZENOCEAN]:[['salmon',10],['squid',3]],[BI.RIVER]:[['salmon',8],['cod',4]],[BI.DEEPOCEAN]:[['cod',8],['squid',8],['dolphin',3]],[BI.SWAMP]:[['axolotl',4],['frog',4]],def:[['cod',6],['salmon',6],['squid',3]]};
const pickW=list=>{let s=0;for(const e of list)s+=e[1];let r=Math.random()*s;for(const e of list){r-=e[1];if(r<=0)return e[0];}return list[0][0];};
// ---------------------------------------------------------------- making, hurting and killing creatures
let mobUid=1;
function makeMob(type,x,y,z,o){
  const d=MOB[type]||MOB.pig;o=o||{};
  const m={type:d.type,def:d,uid:mobUid++,pos:[x,y,z],vel:[0,0,0],yaw:Math.random()*6.28,headYaw:0,hw:d.hw,hh:d.hh,hp:d.hp,maxHp:d.hp,onGround:false,collH:false,hurtT:0,deathT:0,
    walk:0,walkAmp:0,ai:{t:0,mx:0,mz:0,my:0,flee:0,atk:Math.random(),sound:3+Math.random()*8,hop:Math.random()},burnT:0,anger:0,fx:{},t:Math.random()*10,age:0};
  if(d.model==='slime'){m.size=o.size||[1,2,4][(Math.random()*3)|0];m.hw=0.26*m.size;m.hh=0.52*m.size;m.hp=m.maxHp=m.size*m.size;}
  if(o.baby){m.baby=true;m.age=-240;m.hw*=0.55;m.hh*=0.55;}
  if(type==='sheep'&&Math.random()<0.05)m.wool=[B.WOOL_K,B.WOOL_BR,B.WOOL_GR][(Math.random()*3)|0];
  if(type==='drowned'&&Math.random()<0.15)m.held=I.TRIDENT;
  if(o.persist)m.persist=true;
  return m;
}
function addMob(type,x,y,z,o){if(!MOB[type])return null;const m=makeMob(type,x,y,z,o);mobs.push(m);return m;}
function setBaby(m,b){if(!!m.baby===b)return;const k=b?0.55:1/0.55;m.baby=b;m.hw*=k;m.hh*=k;}
let lastHitMob=null,lastAttacker=null;
function mobHurt(m,dmg,dir,src){
  if(m.deathT>0||m.invul)return;
  if(m.type==='dragon'&&typeof dragonHurt==='function'){dragonHurt(m,dmg,src);return;}
  if(m.type==='crystal'){m.hp=0;m.deathT=0.0001;crystalBoom(m);return;}
  if(m.def.tele&&src==='proj'){mobTeleport(m,12);return;}
  const hp0=m.hp;
  const res=m.fx.resistance?1-0.2*Math.min(5,m.fx.resistance.lvl):1;dmg*=res;
  m.hp-=dmg;m.hurtT=0.4;mobSound(m,'hurt');
  const kb=m.def.knock?0.2:1;
  // knocked back: thrown away from the blow with a little hop; for a moment it does not steer against it (kbT)
  if(dir){const hl=Math.hypot(dir[0],dir[2]);if(hl>0.05){m.hitDx=dir[0]/hl;m.hitDz=dir[2]/hl;m.flinch=0.4;}
    m.vel[0]=m.vel[0]*0.25+dir[0]*5.2*kb;m.vel[2]=m.vel[2]*0.25+dir[2]*5.2*kb;if(m.def.move!=='fly')m.vel[1]=Math.max(m.vel[1],4.8*kb);m.kbT=0.05+0.21*kb;}
  if(src==='player'||src==='proj'){lastHitMob=m;
    if(m.def.kind==='passive'||m.def.kind==='guard'&&m.type==='snowman')m.ai.flee=5;
    if(m.def.kind==='neutral'||m.def.kind==='gold'||m.def.kind==='stare'||m.def.kind==='hostile'||m.type==='golem'){m.anger=30;
      // the whole pack / swarm joins in
      for(const o of mobs)if(o!==m&&o.type===m.type&&!o.tame&&Math.hypot(o.pos[0]-m.pos[0],o.pos[2]-m.pos[2])<16)o.anger=30;}
    if(m.type==='villager')for(const o of mobs)if(o.type==='golem'&&Math.hypot(o.pos[0]-m.pos[0],o.pos[2]-m.pos[2])<24)o.anger=30;
    if(m.def.tele&&Math.random()<0.4)setTimeout(()=>mobTeleport(m,10),120);
  }
  if(typeof hpPop==='function')hpPop(m,hp0-Math.max(0,m.hp));
  if(m.hp<=0){m.hp=0;m.deathT=0.0001;mobSound(m,'die');m.killer=src;}
}
function mobDrops(m){
  if(m.baby||!gameRules.doMobLoot)return;
  if(m.type==='sheep'&&m.sheared){for(const[id,a,b]of m.def.drops)if(id===I.MUTTON)spawnItem(m.pos[0],m.pos[1]+0.4,m.pos[2],id,a+((Math.random()*(b-a+1))|0));return;}
  if(m.boatOf&&I['BOAT_'+m.boatOf])spawnItem(m.pos[0],m.pos[1]+0.4,m.pos[2],I['BOAT_'+m.boatOf],1);if(m.saddled)spawnItem(m.pos[0],m.pos[1]+0.4,m.pos[2],I.SADDLE,1);if(m.leashed)spawnItem(m.pos[0],m.pos[1]+0.4,m.pos[2],I.LEAD,1);
  for(const[id,a,b,ch]of m.def.drops){if(ch!==undefined&&Math.random()>ch)continue;let n=a+((Math.random()*(b-a+1))|0);
    let iid=id;if(m.type==='sheep'&&id===B.WOOL_W&&m.wool)iid=m.wool;
    if(m.burnT>0||m.onFire>0){const c=SMELT[iid];if(c&&!isBlockId(c)&&ITEMS[c]&&ITEMS[c].food)iid=c;}
    if(n>0)spawnItem(m.pos[0],m.pos[1]+0.4,m.pos[2],iid,n);}
  if(m.def.model==='slime'&&m.size>1)for(let k=0;k<2+((Math.random()*3)|0);k++){const s=addMob(m.type,m.pos[0]+(Math.random()-0.5)*m.hw,m.pos[1]+0.3,m.pos[2]+(Math.random()-0.5)*m.hw,{size:m.size>>1});if(s){s.vel=[(Math.random()-0.5)*4,4,(Math.random()-0.5)*4];}}
}
function mobTeleport(m,R){
  for(let k=0;k<24;k++){const x=Math.floor(m.pos[0]+(Math.random()-0.5)*2*R),z=Math.floor(m.pos[2]+(Math.random()-0.5)*2*R);let y=Math.floor(m.pos[1]+(Math.random()-0.5)*R);
    for(let n=0;n<16&&y>1&&!SOLID[world.getBlock(x,y-1,z)];n++)y--;
    if(!SOLID[world.getBlock(x,y-1,z)]||LIQUID[world.getBlock(x,y-1,z)])continue;let ok=true;for(let h=0;h<3;h++){const id=world.getBlock(x,y+h,z);if(SOLID[id]||LIQUID[id])ok=false;}if(!ok)continue;
    tpSparks(m.pos);m.pos=[x+0.5,y,z+0.5];m.vel=[0,0,0];tpSparks(m.pos);sfx.teleport&&sfx.teleport(m.pos);return true;}
  return false;
}
function tpSparks(p){for(let i=0;i<14;i++){if(particles.length>900)particles.shift();particles.push({x:p[0]+(Math.random()-0.5)*0.8,y:p[1]+Math.random()*2.6,z:p[2]+(Math.random()-0.5)*0.8,vx:(Math.random()-0.5)*1.5,vy:(Math.random()-0.5)*1.5,vz:(Math.random()-0.5)*1.5,life:0.6+Math.random()*0.5,tile:T.SHADOW_PEARL,u:0,v:0,s:0.06,full:true,glow:true});}}
function hearts(p){for(let i=0;i<5;i++){if(particles.length>900)particles.shift();particles.push({x:p[0]+(Math.random()-0.5)*0.8,y:p[1]+Math.random()*0.6,z:p[2]+(Math.random()-0.5)*0.8,vx:0,vy:0.9,vz:0,life:1.2,tile:T.HEART_P||T.SMOKE,u:0,v:0,s:0.11,smoke:true,full:true});}}
function fxBits(p,tile,n,sp,s){for(let i=0;i<n;i++){if(particles.length>900)particles.shift();particles.push({x:p[0]+(Math.random()-0.5)*0.4,y:p[1]+(Math.random()-0.5)*0.4,z:p[2]+(Math.random()-0.5)*0.4,vx:(Math.random()-0.5)*sp,vy:Math.random()*sp,vz:(Math.random()-0.5)*sp,life:0.4+Math.random()*0.5,tile,u:0,v:0,s:s||0.07,full:true,smoke:true,glow:true});}}
// ---------------------------------------------------------------- what the player can target
let gameRules={doDaylightCycle:true,doMobSpawning:true,mobGriefing:true,keepInventory:false,doMobLoot:true,doTileDrops:true,doWeatherCycle:true,doFireTick:true,showCoordinates:false,naturalRegeneration:true,doImmediateRespawn:false,commandBlockOutput:true,fallDamage:true,drowningDamage:true,fireDamage:true,randomTickSpeed:3,spawnRadius:10,playersSleepingPercentage:100,sendCommandFeedback:true,announceAdvancements:true};
const GAMERULE_DEFAULTS=Object.assign({},gameRules);
let difficulty=2,advMode=false,specMode=false;
const DIFF_NAMES=['peaceful','easy','normal','hard'],DIFF_JP=['ピースフル','イージー','ノーマル','ハード'];
function playerTarget(){return mode==='survival'&&!specMode&&!player.dead&&state!=='title'&&!(player.fx&&player.fx.invisibility&&Math.random()<0.6);}
const diffMul=()=>[0,0.5,1,1.5][difficulty];
function mobAttack(m,dmg){
  const n=Math.max(1,Math.round(dmg*diffMul()));
  if(hurt(n,'mob:'+m.type,m.pos)){lastAttacker=m;if(m.def.fx&&!(m.type==='cavespider'&&difficulty<2)){const[f,l,t]=m.def.fx;addEffect(player,f,l-1,t);}
    if(m.def.toss){player.vel[1]=Math.max(player.vel[1],9);}
    if(m.def.knock){player.vel[1]=Math.max(player.vel[1],7);}
    return true;}
  return false;
}
// line of sight between two points (eye heights), ignores see-through blocks
function canSee(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz),n=Math.ceil(d/0.45);
  for(let i=1;i<n;i++){const t=i/n,id=world.getBlock(Math.floor(a[0]+dx*t),Math.floor(a[1]+dy*t),Math.floor(a[2]+dz*t));if(OPAQUE[id])return false;}
  return true;
}

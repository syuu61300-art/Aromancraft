// ================================================================ items II: armour, shield, wings, potions & brewing, throwables, fishing, boats, travel tools, music
const ARMOR=[null,null,null,null,null];   // head, chest, legs, feet, off-hand
const ARMOR_PART_JP=['ヘルメット','チェストプレート','レギンス','ブーツ'],ARMOR_PARTS=['HELMET','CHEST','LEGS','BOOTS'];
const ARMOR_STATS={LEATHER:[[1,3,2,1],5,0],COPPER:[[2,4,3,1],11,0],CHAIN:[[2,5,4,1],15,0],IRON:[[2,6,5,2],15,0],GOLD:[[2,5,3,1],7,0],DIAMOND:[[3,8,6,3],33,2],NETHERITE:[[3,8,6,3],37,3]};
const DISC_TITLES=['朝焼けの道','港のワルツ','森のこだま','星くず行進曲','雨上がり','洞窟の灯','風見鶏','雪の子守歌'];
function defineItems5(){
  const m=(k,name,o,tile)=>{const id=ni(k);idef(id,name,T[tile||k],o);return id;};
  for(const[k,jp]of ARMOR_MATS){const[def,mul,tough]=ARMOR_STATS[k];
    ARMOR_PARTS.forEach((part,i)=>{const nm=k==='LEATHER'?['革の帽子','革の上着','革のズボン','革のブーツ'][i]:jp+'の'+ARMOR_PART_JP[i];
      m(k+'_'+part,nm,{stack:1,armor:{part:i,def:def[i],tough,mat:k},tool:{type:'armor',tier:0,speed:1,dur:[11,16,15,13][i]*mul,dmg:1}});});}
  m('TURTLE_HELMET','カメの甲羅',{stack:1,armor:{part:0,def:2,tough:0,mat:'TURTLE'},tool:{type:'armor',tier:0,speed:1,dur:275,dmg:1}});
  m('ELYTRA','エリトラ',{stack:1,armor:{part:1,def:0,tough:0,mat:'ELYTRA',glide:true},tool:{type:'armor',tier:0,speed:1,dur:432,dmg:1}});
  m('SHIELD','盾',{stack:1,shield:true,tool:{type:'shield',tier:0,speed:1,dur:336,dmg:1}});
  m('ROCKET','ロケット花火');m('TOTEM','不死のトーテム',{stack:1});
  m('POT_AWKWARD','奇妙なポーション',{stack:1,drink:true});
  for(const[k,jp,fx]of POTIONS){m('POT_'+k,jp+'のポーション',{stack:1,drink:true,potion:{fx,form:0}});m('SPLASH_'+k,'スプラッシュ'+jp+'のポーション',{stack:1,throw:'potion',potion:{fx,form:1}});
    m('LING_'+k,'残留する'+jp+'のポーション',{stack:1,throw:'potion',potion:{fx,form:2}});}
  m('FERMENTED_EYE','発酵したクモの目');m('MAGMA_CREAM','マグマクリーム');m('RABBIT_FOOT','ウサギの足');m('SNOWBALL','雪玉',{stack:16,throw:'snow'});
  m('FISHING_ROD','釣り竿',{stack:1,tool:{type:'rod',tier:0,speed:1,dur:64,dmg:1}});
  for(const w of WOODS){if(w[0]==='CRIMSON'||w[0]==='WARPED')continue;m('BOAT_'+w[0],w[0]==='BAMBOO'?'竹のいかだ':w[1]+'のボート',{stack:1,boat:w[0]});}
  m('NAME_TAG','名札');m('SADDLE','サドル',{stack:1});m('LEAD','リード');m('COMPASS','コンパス');m('CLOCK','時計');m('MAP_EMPTY','白紙の地図');m('MAP','地図',{stack:1});m('SPYGLASS','望遠鏡',{stack:1});
  for(let i=0;i<8;i++)m('DISC_'+i,'レコード「'+DISC_TITLES[i]+'」',{stack:1,disc:i});
  m('BUNDLE','バンドル',{stack:1});m('TRIAL_KEY','試練の鍵');m('EXP_BOTTLE','経験値瓶',{throw:'exp'});
  ITEMS[I.EGG].throw='egg';ITEMS[I.SHADOW_PEARL].throw='pearl';
  Object.assign(ITEMS[I.MILK_BUCKET],{drink:true,milk:true,leaves:I.BUCKET});ITEMS[I.HONEY_BOTTLE].cure='poison';ITEMS[I.WATER_BOTTLE].drink=true;ITEMS[I.WATER_BOTTLE].leaves=I.GLASS_BOTTLE;
  for(const k of['POT_AWKWARD',...POTIONS.map(p=>'POT_'+p[0])])ITEMS[I[k]].leaves=I.GLASS_BOTTLE;
  // drops: rabbit's foot, discs from bombs
  if(MOB.rabbit)MOB.rabbit.drops.push([I.RABBIT_FOOT,0,1,0.1]);
  if(MOB.boomshroom)for(let i=0;i<8;i++)MOB.boomshroom.drops.push([I['DISC_'+i],0,1,0.012]);
  if(MOB.pig&&MOB.pig.ride===undefined)MOB.pig.ride={h:0.85,spd:3.2,jump:0,saddle:true};
  mdef('boat','ボート',{hp:4,hw:0.7,hh:0.55,model:'boat',kind:'passive',spd:0,egg:false,drops:[],ride:{h:0.15,spd:16,jump:0},noBreed:1,boat:1});
}
function defineRecipes6(){
  const MAT={LEATHER:I.LEATHER,COPPER:I.COPPER_INGOT,IRON:I.IRON_INGOT,GOLD:I.GOLD_INGOT,DIAMOND:I.DIAMOND};
  const PAT=[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']];
  for(const k in MAT)ARMOR_PARTS.forEach((p,i)=>shaped(PAT[i],{M:MAT[k]},I[k+'_'+p]));
  ARMOR_PARTS.forEach((p,i)=>shapeless([I['DIAMOND_'+p],I.NETHERITE_INGOT],I['NETHERITE_'+p]));
  ARMOR_PARTS.forEach((p,i)=>shaped(PAT[i],{M:I.IRON_NUGGET},I['CHAIN_'+p]));
  shaped(['WIW','WWW',' W '],{W:B.PLANKS,I:I.IRON_INGOT},I.SHIELD);shapeless([I.PAPER,I.GUNPOWDER],I.ROCKET,3);
  shaped(['FSF','FFF','F F'],{F:I.FEATHER,S:I.SHADOW_PEARL},I.ELYTRA);shaped([' G ','GEG',' G '],{G:B.GOLD_BLOCK,E:I.EMERALD},I.TOTEM);
  shapeless([I.SPIDER_EYE,B.MUSH_B,I.SUGAR],I.FERMENTED_EYE);shapeless([I.SLIMEBALL,I.FLAME_POWDER],I.MAGMA_CREAM);shapeless([B.SNOW],I.SNOWBALL,4);shaped(['SS','SS'],{S:I.SNOWBALL},B.SNOW);
  shaped(['  S',' SX','S X'],{S:I.STICK,X:I.STRING},I.FISHING_ROD);
  for(const w of WOODS){const it=I['BOAT_'+w[0]];if(!it)continue;const pl=Object.keys(FAMILY).map(Number).find(p=>FAMILY[p].door===B[w[0]+'_DOOR']);if(pl)shaped(['P P','PPP'],{P:pl},it);}
  shaped(['PS','P '],{P:I.PAPER,S:I.STRING},I.NAME_TAG);shaped([' L ','LIL'],{L:I.LEATHER,I:I.IRON_INGOT},I.SADDLE);shaped(['SS ','SB ','  S'],{S:I.STRING,B:I.SLIMEBALL},I.LEAD,2);
  shaped([' I ','IRI',' I '],{I:I.IRON_INGOT,R:I.REDSTONE},I.COMPASS);shaped([' G ','GRG',' G '],{G:I.GOLD_INGOT,R:I.REDSTONE},I.CLOCK);
  shaped(['PPP','PCP','PPP'],{P:I.PAPER,C:I.COMPASS},I.MAP_EMPTY);shaped(['A','C','C'],{A:I.AMETHYST_SHARD,C:I.COPPER_INGOT},I.SPYGLASS);shaped(['S','L'],{S:I.STRING,L:I.LEATHER},I.BUNDLE);
  for(let i=RECIPES.length-1;i>=0;i--){const r=RECIPES[i];if(r.out===undefined||(r.cells&&r.cells.some(c=>c===undefined))||(r.ins&&r.ins.some(c=>c===undefined)))RECIPES.splice(i,1);}
}
// ---------------------------------------------------------------- equipment: armour points, damage, the HUD bar
const armorOf=i=>{const s=ARMOR[i];return s&&ITEMS[s.id]&&ITEMS[s.id].armor||null;};
function armorPoints(){let d=0,t=0;for(let i=0;i<4;i++){const a=armorOf(i);if(a){d+=a.def;t+=a.tough;}}return[d,t];}
const NOARMOR=new Set(['void','kill','starve','drown','magic','wither','fall','poison','berry']);
function armorAbsorb(n,cause){
  if(NOARMOR.has(cause))return n;const[d,t]=armorPoints();if(!d)return n;
  const eff=Math.min(20,Math.max(d/5,d-4*n/(t+8)));n=n*(1-eff/25);
  for(let i=0;i<4;i++){const s=ARMOR[i],a=armorOf(i);if(!s||!a)continue;s.d=(s.d||0)+Math.max(1,Math.floor(n/4));const tool=toolOf(s.id);
    if(tool&&s.d>=tool.dur){ARMOR[i]=null;sfx.breakTool&&sfx.breakTool();toast(itemName(s.id)+'が壊れた');}}
  return n;
}
function holdingShield(){const s=inv[sel];if(s&&ITEMS[s.id]&&ITEMS[s.id].shield)return'main';if(ARMOR[4]&&ITEMS[ARMOR[4].id]&&ITEMS[ARMOR[4].id].shield)return'off';return null;}
function shieldUp(){return!!holdingShield()&&(player.sneak||(typeof placeHeld!=='undefined'&&placeHeld&&holdingShield()==='main'))&&!eating.on;}
function shieldBlocks(src){
  if(!src||!shieldUp())return false;const f=[Math.sin(player.yaw),0,-Math.cos(player.yaw)],dx=src[0]-player.pos[0],dz=src[2]-player.pos[2],l=Math.hypot(dx,dz)||1;
  return(f[0]*dx+f[2]*dz)/l>0.1;
}
function useTotem(){
  let slot=null;if(inv[sel]&&inv[sel].id===I.TOTEM)slot=()=>{inv[sel]=null;};else if(ARMOR[4]&&ARMOR[4].id===I.TOTEM)slot=()=>{ARMOR[4]=null;};
  if(!slot)return false;slot();const p=player;p.hp=1;p.dead=false;clearEffects(p);addEffect(p,'regeneration',1,45);addEffect(p,'absorption',1,5);addEffect(p,'fire_resistance',0,40);
  for(let i=0;i<40;i++)particles.push({x:p.pos[0]+(Math.random()-0.5),y:p.pos[1]+Math.random()*2,z:p.pos[2]+(Math.random()-0.5),vx:(Math.random()-0.5)*6,vy:Math.random()*6,vz:(Math.random()-0.5)*6,life:1.4,tile:T.TOTEM,u:0.3,v:0.3,s:0.08,smoke:false});
  toast('不死のトーテムが身代わりになった！');sfx.levelUp?sfx.levelUp():sfx.respawn();invChanged();return true;
}
const STAT2={};
function buildArmorIcons(){
  const ch=['.XX...XX.','XLLX.XLLX','XLMMXMMLX','.XMMMMMX.','.XMMMMMX.','.XMMMMMX.','.XMMMMMX.','.XXXXXXX.','.........'];
  STAT2.full=pix(ch,{X:[60,60,66],L:[240,240,246],M:[200,200,208]});STAT2.half=pix(ch.map(r=>[...r].map((c,x)=>x>4&&(c==='L'||c==='M')?'E':c).join('')),{X:[60,60,66],L:[240,240,246],M:[200,200,208],E:[60,60,66,140]});
  STAT2.empty=pix(ch.map(r=>r.replace(/[LM]/g,'E')),{X:[60,60,66],E:[60,60,66,140]});
}
function renderArmorBar(){
  let el=$('armorbar');if(!el){el=document.createElement('div');el.id='armorbar';el.style.cssText='position:absolute;left:0;bottom:calc(var(--slot)*0.36 + 6px);display:flex';const st=$('stats');if(!st)return;st.appendChild(el);}
  const[d]=armorPoints();let h='';if(mode==='survival'&&state!=='title'&&d>0){if(!STAT2.full)buildArmorIcons();for(let i=0;i<10;i++){const v=d-i*2;h+=`<span class="ic" style="background-image:url(${v>=2?STAT2.full:v>=1?STAT2.half:STAT2.empty})"></span>`;}}
  if(el._v!==h){el.innerHTML=h;el._v=h;}
}
function equipArmor(id){
  const a=ITEMS[id].armor;const cur=ARMOR[a.part],s=inv[sel];ARMOR[a.part]={id:s.id,n:1,d:s.d||0};
  if(mode==='survival'||!cur){inv[sel]=cur;}if(mode==='creative'&&cur)inv[sel]=cur;
  sfx.place(B.IRON_BLOCK,player.pos);toast(itemName(id)+'を装備しました');invChanged();return true;
}
// ---------------------------------------------------------------- potions
const POT_TIME={instant_health:0,instant_damage:0,regeneration:45,speed:180,slowness:90,strength:180,weakness:90,fire_resistance:180,water_breathing:180,night_vision:180,invisibility:180,jump_boost:180,poison:45,slow_falling:90};
function applyPotion(target,fx,scale){
  scale=scale===undefined?1:scale;
  if(target===player){if(fx==='instant_health'){player.hp=Math.min(20,player.hp+4*scale);renderStats();return;}if(fx==='instant_damage'){hurt(6*scale,'magic');return;}
    addEffect(player,fx,0,POT_TIME[fx]*scale);if(typeof renderEffects==='function')renderEffects();return;}
  const m=target;const undead=m.def&&(m.def.undead||m.def.burn);
  if(fx==='instant_health'){if(undead)mobHurt(m,6*scale,null,'magic');else m.hp=Math.min(m.maxHp||m.def.hp,m.hp+4*scale);return;}
  if(fx==='instant_damage'){if(undead)m.hp=Math.min(m.maxHp||m.def.hp,m.hp+4*scale);else mobHurt(m,6*scale,null,'magic');return;}
  if(typeof addEffect==='function')addEffect(m,fx,0,POT_TIME[fx]*scale);
}
// brewing: [ingredient] -> { from : to }
const BREW={};
function defineBrewing(){
  const add=(ing,from,to)=>{if(ing===undefined||from===undefined||to===undefined)return;(BREW[ing]=BREW[ing]||{})[from]=to;};
  add(I.NETHER_WART,I.WATER_BOTTLE,I.POT_AWKWARD);
  const ING={HEALING:I.GLISTER_MELON,REGEN:I.CRYSTAL_ITEM,SWIFT:I.SUGAR,STRENGTH:I.FLAME_POWDER,FIRE_RES:I.MAGMA_CREAM,WATER_BR:I.PUFFERFISH,NIGHT:I.GOLDEN_CARROT,LEAP:I.RABBIT_FOOT,POISON:I.SPIDER_EYE,SLOW_FALL:I.FEATHER};
  for(const k in ING)add(ING[k],I.POT_AWKWARD,I['POT_'+k]);
  add(I.FERMENTED_EYE,I.WATER_BOTTLE,I.POT_WEAK);
  const COR={HEALING:'HARMING',POISON:'HARMING',SWIFT:'SLOW',LEAP:'SLOW',NIGHT:'INVIS'};
  for(const a in COR)for(const f of['POT_','SPLASH_','LING_'])add(I.FERMENTED_EYE,I[f+a],I[f+COR[a]]);
  for(const[k]of POTIONS){add(I.GUNPOWDER,I['POT_'+k],I['SPLASH_'+k]);add(I.DRAGON_BREATH,I['SPLASH_'+k],I['LING_'+k]);}
}
function brewTile(x,y,z){return getTile(x,y,z,'brew');}
function tickBrewing(dt){
  for(const t of world.tiles.values()){if(t.type!=='brew')continue;const s=t.slots;while(s.length<5)s.push(null);
    if(!(t.fuel>0)&&s[4]&&s[4].id===I.FLAME_POWDER){t.fuel=20;s[4].n--;if(s[4].n<=0)s[4]=null;}
    const ing=s[0],table=ing&&BREW[ing.id],can=table&&[1,2,3].some(i=>s[i]&&table[s[i].id]!==undefined);
    if(can&&t.fuel>0){t.t=(t.t||0)+dt;if(t.t>=10){t.t=0;t.fuel--;for(const i of[1,2,3])if(s[i]&&table[s[i].id]!==undefined)s[i]={id:table[s[i].id],n:1,d:0};ing.n--;if(ing.n<=0)s[0]=null;
        sfx.grow&&sfx.grow([t.x+0.5,t.y+0.5,t.z+0.5]);if(state==='container'&&ctTile===t)refreshContainer();}}
    else t.t=0;
  }
}
// lingering clouds
const potClouds=[];
function tickPotClouds(dt){
  for(let i=potClouds.length-1;i>=0;i--){const c=potClouds[i];c.t-=dt;c.tick-=dt;
    if(Math.random()<0.6)particles.push({x:c.x+(Math.random()-0.5)*c.r*2,y:c.y+0.1,z:c.z+(Math.random()-0.5)*c.r*2,vx:0,vy:0.3,vz:0,life:0.8,tile:T['POT_'+c.k]||T.POTION,u:0.5,v:0.7,s:0.06,smoke:false});
    if(c.tick<=0){c.tick=1;const near=(p)=>Math.hypot(p[0]-c.x,p[2]-c.z)<c.r&&Math.abs(p[1]-c.y)<2;if(near(player.pos))applyPotion(player,c.fx,0.25);for(const m of mobs)if(m.deathT<=0&&near(m.pos))applyPotion(m,c.fx,0.25);}
    if(c.t<=0)potClouds.splice(i,1);}
}
// ---------------------------------------------------------------- throwing things
function throwItem(id){
  const it=ITEMS[id];if(it.throw==='pearl'){const now=performance.now();if(now<pearlReadyT)return null;pearlReadyT=now+1000;}
  const{o,d}=launchDir();
  const q=addProj('thrown',o,d,it.throw==='potion'?16:22,{g:it.throw==='potion'?16:20,drag:0.1,tile:iconTile(id),item:id,kind2:it.throw});
  sfx.toss?sfx.toss():sfx.bowShoot&&sfx.bowShoot(0.3);startSwing();if(mode==='survival')consumeHeld(1);
  return q;
}
function pearlFree(x,y,z){for(const dx of[-0.3,0.3])for(const dz of[-0.3,0.3])for(const dy of[0.05,0.9,1.75])if(SOLID[world.getBlock(Math.floor(x+dx),Math.floor(y+dy),Math.floor(z+dz))])return false;return true;}
// the cheapest free spot: backing off along the flight costs little, dropping a little more, climbing a lot (so a pearl
// that hits the top of a wall or the underside of a roof leaves you in front of the wall, under the roof)
const PEARL_TRY=(()=>{const L=[];for(const back of[0,0.3,0.6,0.9,1.2,1.6])for(const dy of[0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,0.3,0.6])L.push([back,dy,back+(dy<0?-dy*0.8:dy*4)]);return L.sort((a,b)=>a[2]-b[2]);})();
function pearlLand(p,v){const h=Math.hypot(v[0],v[2]),bx=h>0.01?-v[0]/h:0,bz=h>0.01?-v[2]/h:0;
  for(const[back,dy]of PEARL_TRY){const x=p[0]+bx*back,y=p[1]+dy,z=p[2]+bz*back;if(pearlFree(x,y,z))return[x,y,z];}
  return[p[0],p[1]+0.1,p[2]];}
let pearlReadyT=0;
function thrownHit(q,pos,mob){
  const k=q.kind2,it=ITEMS[q.item]||{};
  if(q.remote){for(let i=0;i<5;i++)particles.push({x:pos[0],y:pos[1],z:pos[2],vx:(Math.random()-0.5)*3,vy:Math.random()*3,vz:(Math.random()-0.5)*3,life:0.45,tile:q.tile,u:0.4,v:0.4,s:0.05,smoke:false});return;}
  if(k==='snow'){for(let i=0;i<6;i++)particles.push({x:pos[0],y:pos[1],z:pos[2],vx:(Math.random()-0.5)*3,vy:Math.random()*3,vz:(Math.random()-0.5)*3,life:0.5,tile:T.SNOWBALL,u:0.4,v:0.4,s:0.05,smoke:false});
    if(mob)mobHurt(mob,['firespirit','jelly'].includes(mob.type)?3:0.01,hitDir(q),'proj');}
  else if(k==='egg'){if(mob)mobHurt(mob,0.01,hitDir(q),'proj');if(Math.random()<0.125&&typeof addMob==='function'){const c=addMob('chicken',pos[0],pos[1],pos[2],{baby:true});if(c)c.persist=true;}
    for(let i=0;i<6;i++)particles.push({x:pos[0],y:pos[1],z:pos[2],vx:(Math.random()-0.5)*3,vy:Math.random()*3,vz:(Math.random()-0.5)*3,life:0.5,tile:T.EGG,u:0.4,v:0.4,s:0.05,smoke:false});}
  else if(k==='pearl'){if(player.dead)return;tpSparks(player.pos);player.pos=pearlLand(pos,q.vel||[0,0,0]);player.vel=[0,0,0];player.fall=0;
    hurt(2,'fall');sfx.teleport&&sfx.teleport(pos);tpSparks(player.pos);}
  else if(k==='potion'&&it.potion){const fx=it.potion.fx;sfx.glassBreak&&sfx.glassBreak(pos);
    for(let i=0;i<24;i++)particles.push({x:pos[0],y:pos[1],z:pos[2],vx:(Math.random()-0.5)*5,vy:Math.random()*4,vz:(Math.random()-0.5)*5,life:0.9,tile:iconTile(q.item),u:0.5,v:0.7,s:0.06,smoke:false});
    if(it.potion.form===2){potClouds.push({x:pos[0],y:Math.floor(pos[1]),z:pos[2],r:3,t:10,tick:0.2,fx,k:POTIONS.find(p=>p[2]===fx)[0]});}
    else{const near=(p,r)=>Math.hypot(p[0]-pos[0],p[1]-pos[1],p[2]-pos[2])<r;if(near(player.pos,4))applyPotion(player,fx,0.75);for(const m of mobs)if(m.deathT<=0&&near(m.pos,4))applyPotion(m,fx,0.75);}}
  else if(k==='exp'){for(let i=0;i<20;i++)particles.push({x:pos[0],y:pos[1],z:pos[2],vx:(Math.random()-0.5)*4,vy:Math.random()*5,vz:(Math.random()-0.5)*4,life:1.2,tile:T.EXP_BOTTLE,u:0.5,v:0.6,s:0.05,smoke:false});sfx.glassBreak&&sfx.glassBreak(pos);}
}
// ---------------------------------------------------------------- fishing
const fishing={q:null,wait:0,bite:0};
const fishLoot=()=>[[I.COD,60],[I.SALMON,25],[I.TROPICAL_FISH,4],[I.PUFFERFISH,8],[I.NAME_TAG,1],[I.SADDLE,1],[I.BOW,1],[I.LEATHER_BOOTS,2],[B.LILY_PAD||I.STICK,3],[I.STRING,3],[I.BONE,3],[I.INK_SAC,2],[I.DISC_7,0.4]].filter(e=>e[0]!==undefined);
function castRod(){
  if(fishing.q){reelIn();return;}
  const{o,d}=launchDir();fishing.q=addProj('thrown',o,d,14,{g:16,drag:0.4,tile:T.BOBBER,kind2:'bobber',bobber:true});fishing.wait=0;fishing.bite=0;startSwing();sfx.toss?sfx.toss():0;
}
function reelIn(){
  const q=fishing.q;fishing.q=null;if(!q)return;const i=projs.indexOf(q);if(i>=0)projs.splice(i,1);startSwing();
  if(fishing.bite>0){const FL=fishLoot();let tot=0;for(const e of FL)tot+=e[1];let r=Math.random()*tot,got=I.COD;for(const e of FL){r-=e[1];if(r<=0){got=e[0];break;}}
    const p=q.pos,dx=player.pos[0]-p[0],dy=player.pos[1]+1-p[1],dz=player.pos[2]-p[2];spawnItem(p[0],p[1]+0.3,p[2],got,1,0,dx*1.1,dy*1.1+4,dz*1.1);sfx.splash&&sfx.splash(false);if(mode==='survival')damageTool();}
  fishing.bite=0;
}
function tickFishing(dt){
  const q=fishing.q;if(!q)return;const s=inv[sel];
  if(!s||s.id!==I.FISHING_ROD||player.dead||!projs.includes(q)||Math.hypot(q.pos[0]-player.pos[0],q.pos[2]-player.pos[2])>32){const i=projs.indexOf(q);if(i>=0)projs.splice(i,1);fishing.q=null;return;}
  if(q.inWater){fishing.wait-=dt;if(fishing.bite>0){fishing.bite-=dt;q.pos[1]=q.wy-0.25;if(fishing.bite<=0)fishing.wait=4+Math.random()*12;}
    else if(fishing.wait<=0){if(fishing.wait===0)fishing.wait=5+Math.random()*15;else{fishing.bite=1.1;sfx.splash&&sfx.splash(false);
      for(let i=0;i<10;i++)particles.push({x:q.pos[0]+(Math.random()-0.5)*0.6,y:q.wy,z:q.pos[2]+(Math.random()-0.5)*0.6,vx:(Math.random()-0.5)*2,vy:2+Math.random()*2,vz:(Math.random()-0.5)*2,life:0.6,tile:T.WATER,u:0.3,v:0.3,s:0.05,smoke:false});}}
    else q.pos[1]=q.wy+Math.sin(performance.now()/400)*0.03;}
}
// ---------------------------------------------------------------- music: jukeboxes play original melodies
const jukes=new Map();
function discMelody(i){const r=mulberry32(9001+i*131),scale=[[0,2,4,7,9],[0,2,3,5,7,8,10],[0,2,4,5,7,9,11],[0,3,5,7,10]][i%4],root=[57,60,62,55,64,59,53,65][i],notes=[];
  const beat=[0.32,0.38,0.28,0.42,0.36,0.3,0.4,0.45][i];let t=0;
  for(let bar=0;bar<24;bar++){const motif=bar%4;for(let k=0;k<8;k++){if(r()<0.18&&k%2){t+=beat;continue;}const deg=Math.floor((Math.sin((bar*8+k)*0.37+i)+1)*scale.length*0.9+r()*2)%(scale.length*2);
      const n=root+scale[deg%scale.length]+12*Math.floor(deg/scale.length)-(motif===3&&k>5?12:0);notes.push([t,n,beat*(r()<0.25?2:1)]);t+=beat;}}
  return{notes,len:t+1};}
function playDisc(x,y,z,disc){
  stopJuke(x,y,z);const mel=discMelody(disc),key=x+','+y+','+z,j={x,y,z,disc,mel,t:0,next:0,id:null};jukes.set(key,j);toast('[[note]] '+DISC_TITLES[disc]);}
function stopJuke(x,y,z){jukes.delete(x+','+y+','+z);}
function tickJukes(dt){
  for(const[k,j]of jukes){if(world.getBlock(j.x,j.y,j.z)!==B.JUKEBOX){jukes.delete(k);continue;}j.t+=dt;
    while(j.next<j.mel.notes.length&&j.mel.notes[j.next][0]<=j.t){const[,n,dur]=j.mel.notes[j.next++];const f=440*Math.pow(2,(n-69)/12);if(sfx.tone)sfx.tone(f,dur*0.95,[j.x+0.5,j.y+0.5,j.z+0.5],'triangle',0.5);
      if(Math.random()<0.4)particles.push({x:j.x+0.5,y:j.y+1.1,z:j.z+0.5,vx:(Math.random()-0.5),vy:1,vz:(Math.random()-0.5),life:1,tile:T.NOTE_BLOCK,u:0.45,v:0.45,s:0.07,smoke:false});}
    if(j.t>j.mel.len){j.t=0;j.next=0;}}
}
// ---------------------------------------------------------------- held tools: compass, clock, map, spyglass
function holdInfo(){
  let el=$('holdinfo');if(!el){el=document.createElement('div');el.id='holdinfo';el.style.cssText='position:absolute;left:50%;bottom:calc(var(--slot)*1.9 + 20px);transform:translateX(-50%);color:#fff;text-shadow:0 2px 0 #000;font-size:15px;pointer-events:none;white-space:nowrap';document.body.appendChild(el);}
  let mp=$('heldmap');const id=state==='play'?heldId():0,off=ARMOR[4]&&ARMOR[4].id;let txt='';
  const has=k=>id===I[k]||off===I[k];
  if(has('COMPASS')){if(curDim!==0)txt='コンパスがくるくる回っている…';else{const dx=spawnPoint[0]-player.pos[0],dz=spawnPoint[2]-player.pos[2],d=Math.hypot(dx,dz);
    const a=Math.atan2(dx,-dz)-player.yaw,dirs=['[[dir0]]','[[dir1]]','[[dir2]]','[[dir3]]','[[dir4]]','[[dir5]]','[[dir6]]','[[dir7]]'],k=((Math.round(a/(Math.PI/4))%8)+8)%8;txt='スポーン地点 '+dirs[k]+' '+Math.round(d)+'m';}}
  if(has('CLOCK')){const t=(dayTime%1+1)%1,h=Math.floor((t*24+6)%24),mi=Math.floor((t*24*60)%60);txt+=(txt?'　':'')+(curDim!==0?'時計の針が狂っている…':'[[clock]] '+h+':'+String(mi).padStart(2,'0')+(t<0.5?'（昼）':'（夜）'));}
  const rb=player.riding;if(rb&&rb.def&&rb.def.boat&&rb.bilge>0.02)txt=(txt?txt+'　':'')+'船内の水 '+Math.round(rb.bilge*100)+'%（バケツでくみ出せます）';
  if(el._v!==txt){el.innerHTML=icoHTML(txt);el._v=txt;}
  const showMap=has('MAP');
  if(showMap){if(!mp){mp=document.createElement('canvas');mp.id='heldmap';mp.width=mp.height=128;mp.style.cssText='position:absolute;right:12px;top:48px;width:192px;height:192px;image-rendering:pixelated;border:6px solid #c8b88a;border-radius:4px;background:#e2d6aa;pointer-events:none';document.body.appendChild(mp);}
    mp.style.display='block';const now=performance.now();if(!mp._t||now-mp._t>700){mp._t=now;drawHeldMap(mp);}}
  else if(mp)mp.style.display='none';
}
const MAPCOL=new Map();
function mapColor(id){let c=MAPCOL.get(id);if(c)return c;const t=FT[id*6+2],tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16;let r=0,g=0,b=0,n=0;
  for(let y=0;y<16;y+=3)for(let x=0;x<16;x+=3){const i=((ty+y)*AT+tx+x)*4;if(ATLAS[i+3]<128)continue;r+=ATLAS[i];g+=ATLAS[i+1];b+=ATLAS[i+2];n++;}c=n?[r/n,g/n,b/n]:[120,120,120];MAPCOL.set(id,c);return c;}
function drawHeldMap(cv){
  const g=cv.getContext('2d'),im=g.createImageData(128,128),px=Math.floor(player.pos[0]),pz=Math.floor(player.pos[2]);
  for(let z=0;z<128;z++)for(let x=0;x<128;x++){const wx=px+x-64,wz=pz+z-64,c=world.getChunk(wx>>4,wz>>4);const i=(z*128+x)*4;
    if(!c){im.data[i]=226;im.data[i+1]=214;im.data[i+2]=170;im.data[i+3]=255;continue;}
    let y=Math.min(H-1,c.maxY+1),id=0;for(;y>0;y--){id=c.blocks[bidx(wx&15,y,wz&15)];if(id&&!INVIS[id])break;}
    const col=id===B.WATER?[64,96,200]:mapColor(id),sh2=0.75+((y-SEA)/60);
    im.data[i]=clamp(col[0]*sh2,0,255)*0.85+30;im.data[i+1]=clamp(col[1]*sh2,0,255)*0.85+28;im.data[i+2]=clamp(col[2]*sh2,0,255)*0.85+20;im.data[i+3]=255;}
  g.putImageData(im,0,0);g.fillStyle='#d22';g.save();g.translate(64,64);g.rotate(player.yaw);g.beginPath();g.moveTo(0,-5);g.lineTo(4,4);g.lineTo(-4,4);g.closePath();g.fill();g.restore();
}
let spyglassOn=false;
function spyglassTick(){const want=state==='play'&&heldId()===I.SPYGLASS&&typeof placeHeld!=='undefined'&&placeHeld;
  if(want!==spyglassOn){spyglassOn=want;let v=$('spyview');if(!v){v=document.createElement('div');v.id='spyview';v.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 32vmin,#000 33vmin);display:none';document.body.appendChild(v);}
    v.style.display=want?'block':'none';}}
// ---------------------------------------------------------------- right-click with these items
function useItem5(id){
  const it=ITEMS[id];if(!it)return false;
  if(it.armor){return equipArmor(id);}
  if(it.shield&&!ARMOR[4]&&player.sneak){ARMOR[4]=inv[sel];inv[sel]=null;toast('盾をもう片方の手に持ちました');invChanged();return true;}
  if(it.throw&&!advMode){throwItem(id);return true;}
  if(id===I.FISHING_ROD){castRod();return true;}
  if(id===I.ROCKET){if(player.gliding){player.boostT=1.6;if(mode==='survival')consumeHeld(1);sfx.fireShot&&sfx.fireShot(player.pos,false);return true;}
    if(target&&!target.ent){const t=target;fireworkBurst([t.x+t.nx+0.5,t.y+t.ny+0.5,t.z+t.nz+0.5]);if(mode==='survival')consumeHeld(1);return true;}return false;}
  if(it.boat&&!advMode){const l=liquidTarget(6);let p=null;if(l)p=[l.x+0.5,l.y+0.9,l.z+0.5];else if(target&&!target.ent)p=[target.x+target.nx+0.5,target.y+target.ny,target.z+target.nz+0.5];if(!p)return false;
    const m=addMob('boat',p[0],p[1],p[2],{persist:true});if(m){m.boatOf=it.boat;m.yaw=player.yaw;if(mode==='survival')consumeHeld(1);startSwing();}return true;}
  if(id===I.MAP_EMPTY){swapHeld(I.MAP);toast('地図を作りました');return true;}
  if(id===I.SPYGLASS||id===I.COMPASS||id===I.CLOCK||id===I.MAP)return true;
  if(it.disc!==undefined&&target&&!target.ent&&world.getBlock(target.x,target.y,target.z)===B.JUKEBOX){const t=target;const k=t.x+','+t.y+','+t.z,cur=jukes.get(k);
    if(cur)spawnItem(t.x+0.5,t.y+1.2,t.z+0.5,I['DISC_'+cur.disc],1);playDisc(t.x,t.y,t.z,it.disc);if(mode==='survival')consumeHeld(1);return true;}
  return false;
}
function fireworkBurst(p){const cols=[T.DYE_RED,T.DYE_YELLOW,T.DYE_LIGHT_BLUE,T.DYE_LIME,T.DYE_MAGENTA];const c=cols[(Math.random()*cols.length)|0];
  for(let i=0;i<50;i++){const a=Math.random()*6.28,b=Math.random()*3.14-1.57,s=5+Math.random()*3;particles.push({x:p[0],y:p[1]+6,z:p[2],vx:Math.cos(a)*Math.cos(b)*s,vy:Math.sin(b)*s,vz:Math.sin(a)*Math.cos(b)*s,life:1.2,tile:c,u:0.4,v:0.4,s:0.07,smoke:false});}
  sfx.boom&&setTimeout(()=>sfx.lever&&sfx.lever(p,2),300);}
// block-side handling: jukebox ejects, brewing stand opens
function useBlock5(x,y,z,id){
  if(id===B.JUKEBOX){const k=x+','+y+','+z,cur=jukes.get(k);if(cur){spawnItem(x+0.5,y+1.2,z+0.5,I['DISC_'+cur.disc],1);stopJuke(x,y,z);toast('レコードを取り出しました');return true;}
    const h=heldId();if(ITEMS[h]&&ITEMS[h].disc!==undefined)return false;toast('レコードを入れると音楽が流れます');return true;}
  if(id===B.BREWING_STAND){openContainer('brew',brewTile(x,y,z));return true;}
  return false;
}
function tickItems5(dt){
  tickBrewing(dt);tickPotClouds(dt);tickFishing(dt);tickJukes(dt);holdInfo();spyglassTick();renderArmorBar();
  if(typeof tickDrops==='function')tickDrops(dt);
  const hd=ARMOR[0];if(hd&&hd.id===I.TURTLE_HELMET&&player.inWater&&!player.headWater)addEffect(player,'water_breathing',0,10);
}

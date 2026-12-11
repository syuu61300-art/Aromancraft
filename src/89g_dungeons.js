// ================================================================ 巨大ダンジョン — an original take on the classic "huge generated dungeons" mod
// Three kinds of great buildings appear across the world (about one per 256x256 area, matching the land around them):
//   天空の塔 (sky tower)      — grasslands & forests: seven storeys of stone with a spiral stair, the boss waits on the roof
//   砂の大神殿 (sand temple)  — deserts & badlands: a stepped pyramid with a pillared great hall inside
//   氷の城 (ice castle)       — snowy lands: a walled keep of ice with four towers and a throne hall
// Each has monster cages, treasure chests (filled the first time you open them) and a boss (see 大型ボス).
XMOD_LIST.push(['dungeons','巨大ダンジョン','天空の塔・砂の大神殿・氷の城が世界のあちこちに生まれ、宝箱とボスが待つ（新しく作られる場所に出ます）']);
const DUN={cache:new Map(),chests:new Map(),list:new Map()};
function dunOn(){const M=settings.mod;return!!(M&&M.unlocked&&!(M.x&&M.x.dungeons===false));}
// where (if anywhere) the dungeon of one 256x256 region stands
function dunAt(w,rx,rz){
  const key=w.seed+':'+rx+':'+rz;if(DUN.cache.has(key))return DUN.cache.get(key);
  let d=null;const s=w.seed;
  if(hash2(rx,rz,s+1201)<0.42){
    const x=rx*256+48+((hash2(rx,rz,s+1202)*160)|0),z=rz*256+48+((hash2(rx,rz,s+1203)*160)|0);w.column(x,z);const h=w._h,b=w._b;
    let type=null;
    if([BI.PLAINS,BI.MEADOW,BI.FOREST,BI.BIRCH,BI.TAIGA,BI.SAVANNA,BI.CHERRY].includes(b))type='tower';
    else if([BI.DESERT,BI.BADLANDS].includes(b))type='temple';
    else if([BI.SNOWY,BI.ICESPIKES,BI.SNOWTAIGA].includes(b))type='castle';
    // never right next to where a world starts, nor on a village
    if(type&&h>SEA+1&&h<SEA+36&&Math.hypot(x,z)>200&&!(w.villageNear&&w.villageNear(x,z,40))){
      const floors=type==='tower'?Math.max(3,Math.min(7,Math.floor((H-8-h)/8))):0;
      d={type,x,z,y:h,floors,key:rx+':'+rz,R:type==='tower'?9:type==='temple'?22:16};
      d.top=type==='tower'?h+floors*8+6:type==='temple'?h+22:h+24;
      // where the boss waits: on the tower roof, in the temple's great hall, in the castle keep
      d.boss=type==='tower'?[x+0.5,h+floors*8+1,z+0.5]:type==='temple'?[x+0.5,h+1,z-4.5]:[x+0.5,h+1,z-2.5];
    }
  }
  DUN.cache.set(key,d);return d;
}
const DUN_LOOT={
  tower:[['IRON_INGOT',2,6,8],['GOLD_INGOT',1,4,6],['DIAMOND',1,2,3],['EMERALD',1,4,4],['BREAD',2,5,6],['ARROW',6,16,6],['NAME_TAG',1,1,2],['SADDLE',1,1,2],['EXP_BOTTLE',2,6,4],['SEAL_CRYSTAL',2,5,5],['GOLDEN_APPLE',1,1,2],['DISC_2',1,1,1]],
  temple:[['GOLD_INGOT',2,7,9],['IRON_INGOT',1,5,6],['DIAMOND',1,3,4],['EMERALD',2,6,6],['BONE',2,6,6],['STRING',2,6,4],['GUNPOWDER',1,5,4],['GOLDEN_APPLE',1,2,3],['SEAL_CRYSTAL2',1,3,3],['TOTEM',1,1,1],['DISC_3',1,1,1]],
  castle:[['DIAMOND',1,3,5],['IRON_INGOT',2,6,6],['EMERALD',1,4,4],['ARROW',8,20,6],['BREAD',2,6,5],['EXP_BOTTLE',3,8,5],['SEAL_CRYSTAL2',1,3,3],['NETHERITE_SCRAP',1,1,1],['GOLDEN_APPLE',1,2,2],['DISC_4',1,1,1]],
};
function dunFill(t,type,seed){
  let r=seed>>>0;const rnd=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296;};
  const L=DUN_LOOT[type].filter(e=>I[e[0]]!==undefined),tot=L.reduce((a,e)=>a+e[3],0);
  const n=5+((rnd()*5)|0);
  for(let k=0;k<n;k++){let q=rnd()*tot,e=L[0];for(const x of L){q-=x[3];if(q<=0){e=x;break;}}
    const slot=(rnd()*27)|0;if(t.slots[slot])continue;const cnt=Math.min(maxStack(I[e[0]]),e[1]+((rnd()*(e[2]-e[1]+1))|0));t.slots[slot]={id:I[e[0]],n:cnt,d:0};}
}
if(typeof getTile==='function'){const _gt=getTile;getTile=function(x,y,z,type){const k=tileKey(x,y,z),had=world.tiles.has(k),t=_gt.apply(this,arguments);
  if(!had&&type==='chest'&&curDim===0){const info=DUN.chests.get(x+','+y+','+z);if(info)dunFill(t,info.type,(x*73856093)^(y*19349663)^(z*83492791)^world.seed);}return t;};}
// ---------------------------------------------------------------- the buildings, block by block (dx,dy,dz from the centre of the ground floor)
const WALL_MIX=(x,y,z,s)=>{const v=hash3(x,y,z,s);return v<0.18?B.MOSSY_STONEBRICK:v<0.3?B.CRACKED_STONEBRICK:B.STONEBRICK;};
function towerBlock(d,dx,dy,dz,wx,wy,wz){
  const r=Math.max(Math.abs(dx),Math.abs(dz))+Math.min(Math.abs(dx),Math.abs(dz))*0.42,R=7.3,topY=d.floors*8;
  if(dy<0){if(r<=R+0.5)return dy>=-6?B.STONEBRICK:undefined;return undefined;}             // foundation down into the ground
  if(r>R+0.6){if(dy===topY+1&&r<=R+1.6&&r>R+0.6)return(((wx+wz)&1)?B.STONEBRICK:undefined);return undefined;}
  const wall=r>R-1;
  if(dy>topY+2)return undefined;
  if(dy===topY+1||dy===topY+2){if(wall&&dy===topY+1)return B.STONEBRICK;if(wall&&dy===topY+2)return((Math.abs(dx)+Math.abs(dz))%2?B.STONEBRICK:0);return 0;}
  if(wall){
    if(dy%8===4&&(Math.abs(dx)<=0||Math.abs(dz)<=0))return B.IRON_BARS!==undefined?B.IRON_BARS:B.GLASS;     // windows
    if(dy>=1&&dy<=3&&dx===0&&dz>R-1.5)return 0;                                                       // front door
    return dy%8===0?B.CHISELED_STONEBRICK:WALL_MIX(wx,wy,wz,1301);}
  // spiral stair around the inside of the wall: one turn every two storeys, with an opening in each floor above it
  const ang=Math.atan2(dz,dx),a=Math.round(((ang/(Math.PI*2))+1)%1*16)%16,sr=Math.hypot(dx,dz);
  const onRing=sr>=4.2&&sr<=6.1,rel=((dy-a)%16+16)%16;
  if(onRing&&rel===0&&dy>0&&dy<topY)return B.STONEBRICK;
  if(onRing&&dy%8===0&&rel>=1&&rel<=4)return 0;
  if(dy%8===0)return dy===0?B.STONEBRICK:(hash3(wx,wy,wz,1302)<0.5?B.SPRUCE_PLANKS:B.DARK_OAK_PLANKS);  // floors
  if(dy===topY)return B.STONEBRICK;
  // furniture: a lantern hanging in each storey, cages and chests on alternate floors
  const fl=Math.floor(dy/8),ly=dy%8;
  if(dx===0&&dz===0&&ly===7)return B.LANTERN;
  if(dx===0&&dz===0&&ly===1&&fl%2===0&&fl>0)return B.SPAWNER;
  if(dx===-2&&dz===-2&&ly===1&&fl%2===1)return B.CHEST;
  if(ly===1&&Math.abs(dx)===3&&Math.abs(dz)===3&&fl%2===0&&hash3(wx,wy,wz,1303)<0.5)return B.BOOKSHELF;
  return 0;
}
function templeBlock(d,dx,dy,dz,wx,wy,wz){
  const ax=Math.abs(dx),az=Math.abs(dz),m=Math.max(ax,az),half=20-dy;           // a stepped pyramid: every level one block smaller
  if(dy<0)return m<=20?(dy>=-5?B.SANDSTONE:undefined):undefined;
  if(dy>20)return undefined;
  if(m>half)return undefined;
  // great hall inside
  const inHall=m<=Math.min(12,half-2)&&dy>=1&&dy<=11,ent=dz>=12&&ax<=1&&dy>=1&&dy<=3&&dz<=20;
  if(ent)return 0;
  if(inHall){
    if((ax===6||ax===11)&&(az===6||az===11)&&ax<=12&&az<=12)return dy===11?B.CHISELED_SANDSTONE:B.CUT_SANDSTONE;   // pillars
    if(dy===1&&dx===0&&dz===0)return B.GOLD_BLOCK;
    if(dy===1&&((ax===10&&az===0)||(ax===0&&az===10&&dz<0)))return B.SPAWNER;
    if(dy===1&&ax===11&&az===9)return B.CHEST;
    if(dy===10&&(ax===3||az===3)&&m<=3)return B.LANTERN;
    return 0;}
  if(m===12&&dy===0)return B.CHISELED_SANDSTONE;
  if(dy===0)return B.SMOOTH_SANDSTONE;
  const edge=m===half;
  if(edge&&dy%4===2)return B.TC_ORANGE!==undefined?B.TC_ORANGE:B.RED_SANDSTONE;
  if(edge)return dy%2?B.CUT_SANDSTONE:B.SANDSTONE;
  return hash3(wx,wy,wz,1311)<0.15?B.CUT_SANDSTONE:B.SANDSTONE;
}
function castleBlock(d,dx,dy,dz,wx,wy,wz){
  const ax=Math.abs(dx),az=Math.abs(dz),m=Math.max(ax,az);
  if(dy<0)return m<=15?(dy>=-5?B.PACKED_ICE:undefined):undefined;
  // four round corner towers
  const tx=ax-12,tz=az-12,tr=Math.hypot(tx,tz);
  if(tr<=3.6){if(dy>22)return undefined;if(dy===22)return tr>2.6&&((ax+az)&1)?B.PACKED_ICE:undefined;if(dy===21)return B.PACKED_ICE;
    if(tr>2.6)return dy%5===3&&(tx===0||tz===0)?B.ICE:(hash3(wx,wy,wz,1321)<0.25?B.BLUE_ICE:B.PACKED_ICE);return dy===0||dy%7===0?B.PACKED_ICE:0;}
  if(m>12)return undefined;
  if(dy===0)return m<=11?B.BLUE_ICE:B.PACKED_ICE;
  // outer walls with battlements
  if(m===12){if(dy>15)return undefined;if(dy===15)return((ax+az)&1)?B.PACKED_ICE:undefined;if(dz>0&&ax<=1&&dy<=4&&dz===12)return 0;return dy%6===3&&(ax%4===0||az%4===0)?B.ICE:B.PACKED_ICE;}
  // the keep in the middle
  if(m<=7){if(dy>18)return undefined;if(dy===18)return m===7&&((ax+az)&1)?B.BLUE_ICE:undefined;if(dy===17)return B.PACKED_ICE;
    if(m===7){if(dz===7&&ax<=1&&dy<=5)return 0;return dy%5===2&&(ax%3===0||az%3===0)?B.ICE:B.BLUE_ICE;}
    if(dy===1&&dx===0&&dz===-5)return B.DIAMOND_BLOCK;
    if(dy===1&&ax===5&&az===5&&dz<0)return B.CHEST;
    if(dy===16&&ax%4===0&&az%4===0)return B.SEA_LANTERN!==undefined?B.SEA_LANTERN:B.GLOWSTONE;
    return 0;}
  // courtyard
  if(dy===1&&((ax===9&&az===0)||(ax===0&&az===9&&dz<0)))return B.SPAWNER;
  if(dy===1&&ax===10&&az===10&&dz<0)return B.CHEST;
  return 0;
}
const DUN_BUILD={tower:towerBlock,temple:templeBlock,castle:castleBlock};
const DUN_SPAWNER={tower:['walker','skeleton'],temple:['husk','spider'],castle:['stray','skeleton']};
MODHOOK.gen.push((w,c)=>{
  if(w.dim!==0||w.arena||!dunOn())return;
  const bx=c.cx*16,bz=c.cz*16,rx0=Math.floor((bx-40)/256),rx1=Math.floor((bx+56)/256),rz0=Math.floor((bz-40)/256),rz1=Math.floor((bz+56)/256);
  for(let rz=rz0;rz<=rz1;rz++)for(let rx=rx0;rx<=rx1;rx++){
    const d=dunAt(w,rx,rz);if(!d)continue;
    if(bx+15<d.x-d.R-2||bx>d.x+d.R+2||bz+15<d.z-d.R-2||bz>d.z+d.R+2)continue;
    DUN.list.set(d.key,d);
    const f=DUN_BUILD[d.type],BL=c.blocks,y0=Math.max(1,d.y-6),y1=Math.min(H-1,d.top);
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,dx=wx-d.x,dz=wz-d.z;if(Math.abs(dx)>d.R+2||Math.abs(dz)>d.R+2)continue;
      for(let wy=y0;wy<=y1;wy++){const id=f(d,dx,wy-d.y,dz,wx,wy,wz);if(id===undefined)continue;BL[bidx(x,wy,z)]=id;
        if(id===B.CHEST)DUN.chests.set(wx+','+wy+','+wz,{type:d.type});
        else if(id===B.SPAWNER){const k=tileKey(wx,wy,wz);if(!w.tiles.has(k)){const L=DUN_SPAWNER[d.type];w.tiles.set(k,{type:'spawner',x:wx,y:wy,z:wz,mob:L[(hash3(wx,wy,wz,1331)*L.length)|0]});}}}}
  }
});
// the nearest dungeon (for the map, the compass message and the bosses)
function dunNear(x,z,R){let best=null,bd=R;for(const d of DUN.list.values()){const k=Math.hypot(d.x-x,d.z-z);if(k<bd){bd=k;best=d;}}return best;}
const DUN_JP={tower:'天空の塔',temple:'砂の大神殿',castle:'氷の城'};
XMOD_TICK.push(dt=>{
  if(!world||state==='title'||!dunOn()||curDim!==0)return;
  DUN.msgT=(DUN.msgT||0)-dt;if(DUN.msgT>0)return;DUN.msgT=1;
  const d=dunNear(player.pos[0],player.pos[2],60);
  if(d&&DUN.lastSeen!==d.key){DUN.lastSeen=d.key;message(`${DUN_JP[d.type]}が見える…`,2500);}
});

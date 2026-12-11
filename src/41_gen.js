// ================================================================ world generation: overworld biomes & structures, the Nether, the End
const BI={PLAINS:0,DESERT:1,SNOWY:2,STONY:3,FOREST:4,BIRCH:5,DARK:6,TAIGA:7,JUNGLE:8,SAVANNA:9,SWAMP:10,BADLANDS:11,MUSHROOM:12,ICESPIKES:13,CHERRY:14,SNOWPEAK:15,
  OCEAN:16,WARMOCEAN:17,FROZENOCEAN:18,BEACH:19,MEADOW:20,RIVER:21,DEEPOCEAN:22,SNOWTAIGA:23};
const BIOMES=[['plains','平原'],['desert','砂漠'],['snowy_plains','雪原'],['stony_peaks','岩山'],['forest','森'],['birch_forest','シラカバの森'],['dark_forest','暗い森'],['taiga','タイガ'],
  ['jungle','ジャングル'],['savanna','サバンナ'],['swamp','沼'],['badlands','荒野'],['mushroom_fields','キノコ島'],['ice_spikes','氷樹の雪原'],['cherry_grove','サクラの林'],['snowy_peaks','雪山'],
  ['ocean','海'],['warm_ocean','暖かい海'],['frozen_ocean','凍った海'],['beach','砂浜'],['meadow','牧草地'],['river','川'],['deep_ocean','深海'],['snowy_taiga','雪のタイガ']];
const NBI={WASTES:0,CRIMSON:1,WARPED:2,SOUL:3,BASALT:4};
const NBIOMES=[['nether_wastes','ネザーの荒地'],['crimson_forest','真紅の森'],['warped_forest','歪んだ森'],['soul_sand_valley','ソウルサンドの谷'],['basalt_deltas','玄武岩の三角州']];
const DIM_NAMES=['オーバーワールド','ネザー','ジ・エンド'],DIM_IDS=['overworld','the_nether','the_end'];
const SNOWY_B=new Set([BI.SNOWY,BI.ICESPIKES,BI.SNOWPEAK,BI.FROZENOCEAN,BI.SNOWTAIGA]);
// trees: 0 oak 1 birch 2 spruce 3 jungle 4 acacia 5 dark oak 6 cherry 7 big red mushroom 8 big brown mushroom 9 ice spike 10 jungle bush 11 swamp oak
TREE_LOG.push(B.JUNGLE_LOG,B.ACACIA_LOG,B.DARK_OAK_LOG,B.CHERRY_LOG);
Object.assign(SAPLING_TYPE,{[B.SAPLING_JUNGLE]:3,[B.SAPLING_ACACIA]:4,[B.SAPLING_DARK_OAK]:5,[B.SAPLING_CHERRY]:6});
const GM=4,GW=24;              // generation margin: columns from -4..19 are worked out so big trees and structures cross chunk borders cleanly
World.prototype.dim=0;
World.prototype.initNoise2=function(){if(this.nHu)return;const s=this.seed;
  this.nHu=new Simplex(s+606);this.nCo=new Simplex(s+1414);this.nEr=new Simplex(s+1515);this.nRv=new Simplex(s+1616);this.nCv=new Simplex(s+1717);this.nT2=new Simplex(s+1818);this.nW=new Simplex(s+707);this.nN1=new Simplex(s+808);this.nN2=new Simplex(s+909);this.nN3=new Simplex(s+1010);this.nNB=new Simplex(s+1111);this.nNB2=new Simplex(s+1212);this.nE=new Simplex(s+1313);
  this.RH2=new Int16Array(GW*GW);this.RB2=new Uint8Array(GW*GW);this.RF2=new Float32Array(GW*GW);};
// the climate of a column: temperature, humidity, continentalness (how far from the sea), erosion (flat or rugged) and weirdness (rare variants)
World.prototype.climate=function(wx,wz){
  const co=this.nCo.noise2(wx/1200,wz/1200)*0.8+this.nCo.noise2(wx/420+70,wz/420-30)*0.3;
  const er=this.nEr.noise2(wx/720,wz/720)*0.85+this.nEr.noise2(wx/220-40,wz/220+90)*0.2;
  const tp=this.nT.noise2(wx/900,wz/900)*0.9+this.nT2.noise2(wx/240,wz/240)*0.15;
  const hu=this.nHu.noise2(wx/800+50,wz/800-70)*0.9+this.nHu.noise2(wx/230,wz/230)*0.15;
  const wd=this.nW.noise2(wx/380-20,wz/380+90);
  return{co,er,tp,hu,wd};
};
const BTABLE=[ // [temperature band][humidity band]
  [BI.SNOWY,BI.SNOWY,BI.SNOWY,BI.SNOWTAIGA,BI.SNOWTAIGA],
  [BI.PLAINS,BI.PLAINS,BI.FOREST,BI.TAIGA,BI.TAIGA],
  [BI.PLAINS,BI.PLAINS,BI.FOREST,BI.BIRCH,BI.DARK],
  [BI.SAVANNA,BI.SAVANNA,BI.FOREST,BI.JUNGLE,BI.JUNGLE],
  [BI.DESERT,BI.DESERT,BI.DESERT,BI.SAVANNA,BI.JUNGLE]];
const band=(v,cuts)=>{let i=0;while(i<cuts.length&&v>=cuts[i])i++;return i;};
World.prototype.column=function(wx,wz){
  if(this.dim!==0){this._h=64;this._b=0;this._f=0;return;}
  this.initNoise2();
  const c=this.climate(wx,wz),n=this.nH;let e=0,amp=1,f=1/256,norm=0;
  for(let o=0;o<5;o++){e+=amp*n.noise2(wx*f+o*17.3,wz*f-o*9.1);norm+=amp;amp*=0.5;f*=2;}
  e/=norm;
  // continentalness → base height (deep sea, sea, coast, inland)
  const C=c.co;let h;
  if(C<-0.5)h=SEA-30+(C+1)*24;else if(C<-0.22)h=SEA-18+(C+0.5)/0.28*14;else if(C<-0.08)h=SEA-4+(C+0.22)/0.14*6;else h=SEA+2+(C+0.08)*24;
  // erosion → relief: low erosion builds mountains, high erosion flattens everything
  const rough=1-smooth(-0.55,0.55,c.er),inland=smooth(-0.12,0.25,C);
  const ridge=1-Math.abs(this.nM.noise2(wx/260+31.7,wz/260-17.3));
  h+=e*(3+rough*15*inland+2);
  h+=Math.pow(ridge,3)*rough*rough*70*inland;
  h+=smooth(0.2,0.8,C)*rough*12;
  // rivers wind through the land in gently sloping valleys; high up they fade into dry valleys
  // instead of stopping at a cliff, so there are no sudden walls or cracks beside them
  const rv=Math.abs(this.nRv.noise2(wx/460,wz/460));
  const wr=smooth(-0.14,-0.06,C)*(1-smooth(SEA+26,SEA+46,h));
  let riverK=0;
  if(wr>0){const chan=1-smooth(0.013,0.04,rv),cap=SEA+1+Math.max(0,rv-0.04)*72;
    let h1=Math.min(h,cap);h1=lerp(h1,SEA-3,chan);h=lerp(h,h1,wr);riverK=chan*wr;}
  // mushroom islands rise out of the deep sea on a slope rather than as a wall
  const W=c.wd,mk=smooth(0.47,0.57,W)*(1-smooth(-0.68,-0.58,C));
  if(mk>0)h=lerp(h,Math.max(h,SEA+2+Math.max(0,W-0.55)*40+e*3),mk);
  // temperature falls with height
  let T=c.tp-Math.max(0,h-SEA-26)/55;const Hm=c.hu;
  let b;
  if(riverK>0.6&&h<SEA)b=T<-0.45?BI.FROZENOCEAN:BI.RIVER;
  else if(C<-0.62&&W>0.55&&h>=SEA-1)b=BI.MUSHROOM;
  else if(h<SEA-1)b=T<-0.45?BI.FROZENOCEAN:T>0.42?BI.WARMOCEAN:h<SEA-16?BI.DEEPOCEAN:BI.OCEAN;
  else if(h<=SEA+1&&C<0.02)b=T<-0.45?BI.SNOWY:BI.BEACH;
  else if(h>SEA+50)b=T<0.12?BI.SNOWPEAK:BI.STONY;
  else if(h>SEA+28&&rough>0.4)b=T<-0.3?BI.SNOWTAIGA:(Hm>0.05&&W>0.1?BI.CHERRY:T>0.45?BI.SAVANNA:BI.MEADOW);
  else{
    const tb=band(T,[-0.45,-0.15,0.2,0.45]),hb=band(Hm,[-0.35,-0.1,0.1,0.3]);
    b=BTABLE[tb][hb];
    if(b===BI.SNOWY&&W>0.45)b=BI.ICESPIKES;
    if(b===BI.DESERT&&hb>=1&&W>0.15)b=BI.BADLANDS;
    if(b===BI.FOREST&&tb===2&&W<-0.5)b=BI.BIRCH;
    if((tb===2||tb===3)&&hb===4&&rough<0.35&&h<SEA+10)b=BI.SWAMP;
  }
  // swamps are flat and low; the land around them eases down to them instead of dropping at the edge
  {const sw=smooth(0.25,0.35,Hm)*smooth(-0.2,-0.1,T)*(1-smooth(0.4,0.5,T))*(1-smooth(0.3,0.4,rough))*(1-smooth(SEA+7,SEA+13,h));
    const want=b===BI.SWAMP?Math.max(sw,0.75):sw;
    if(want>0&&h>=SEA-1)h=lerp(h,Math.min(h,SEA-1+(h-SEA)*0.2),want);}
  // badland mesas rise gradually from the edge of the biome instead of standing up as a wall
  if(b===BI.BADLANDS&&h>SEA+3){const k=smooth(0.15,0.42,W)*smooth(-0.35,-0.2,Hm)*(1-smooth(-0.05,0.1,Hm))*smooth(0.45,0.62,T)*smooth(SEA+3,SEA+10,h)*(1-smooth(SEA+18,SEA+28,h)*smooth(0.3,0.4,rough))*clamp(1-riverK*2.5,0,1);
    const t=(h-SEA)*1.18+5,hp=SEA+Math.floor(t/5)*5+(hash2(wx>>3,wz>>3,this.seed+71)<0.5?0:1);h=lerp(h,hp,k);}
  h=Math.max(6,Math.min(H-20,Math.floor(h)));
  this._h=h;this._b=b;this._f=this.nF.noise2(wx/170,wz/170);this._c=c;
};
// what lies under the ground here: lush caves, dripstone caves, the deep dark
World.prototype.caveBiome=function(wx,wz){
  const c=this.climate(wx,wz),v=this.nCv.noise2(wx/180,wz/180);
  if(c.er<-0.25&&v>0.35)return 3;if(c.hu>0.3&&v>-0.05)return 1;if(c.co>0.3&&v<-0.15)return 2;return 0;
};
// amethyst geodes: one per 64x64 cell at most, deep in the stone
World.prototype.geodeAt=function(cx,cz){const s=this.seed;if(hash2(cx,cz,s+901)>0.22)return null;
  return{x:cx*64+12+((hash2(cx,cz,s+902)*40)|0),z:cz*64+12+((hash2(cx,cz,s+903)*40)|0),y:12+((hash2(cx,cz,s+904)*24)|0),r:4.2+hash2(cx,cz,s+905)*1.3};};
World.prototype.biomeAt=function(x,z){if(this.dim===1)return this.netherBiome(x,z);this.column(x,z);return this._b;};
World.prototype.biomeName=function(b){return this.dim===1?NBIOMES[b][1]:this.dim===2?'ジ・エンド':BIOMES[b][1];};
const TREE_RATE={[BI.PLAINS]:[0.0018,0],[BI.FOREST]:[0.03,-1],[BI.BIRCH]:[0.03,1],[BI.DARK]:[0.07,5],[BI.TAIGA]:[0.035,2],[BI.SNOWY]:[0.004,2],[BI.JUNGLE]:[0.06,3],
  [BI.SAVANNA]:[0.004,4],[BI.SWAMP]:[0.012,11],[BI.CHERRY]:[0.014,6],[BI.MUSHROOM]:[0.01,-2],[BI.ICESPIKES]:[0.008,9],[BI.STONY]:[0.0012,2],[BI.SNOWPEAK]:[0.0008,2],[BI.MEADOW]:[0.0016,-1],[BI.SNOWTAIGA]:[0.03,2]};
World.prototype.isTree=function(wx,wz,h,b){const t=TREE_RATE[b];if(!t||h<=SEA||h>SEA+58)return false;if(this.villageNear&&this.villageNear(wx,wz,14))return false;return hash2(wx,wz,this.seed+11)<t[0];};
World.prototype.treeType=function(wx,wz,b){const t=TREE_RATE[b];let k=t?t[1]:0;
  if(k===-1)k=hash2(wx,wz,this.seed+14)<0.25?1:0;if(k===-2)k=hash2(wx,wz,this.seed+15)<0.5?7:8;
  if(k===5&&hash2(wx,wz,this.seed+16)<0.05)k=hash2(wx,wz,this.seed+17)<0.5?7:8;
  if(k===3&&hash2(wx,wz,this.seed+18)<0.35)k=10;return k;};
const _baseTree=World.prototype.treeShape;
World.prototype.treeShape=function(type,x,y,z,wx,wz,put){
  const s=this.seed,r=(k)=>hash2(wx,wz,s+k);
  const blob=(cx,cy,cz,rad,leaf,cut)=>{for(let dy=-rad;dy<=rad;dy++)for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){const d=dx*dx+dy*dy*1.6+dz*dz;if(d<=rad*rad+0.6&&!(cut&&hash3(wx+dx,y+dy,wz+dz,s+19)<cut))put(cx+dx,cy+dy,cz+dz,leaf,true);}};
  if(type<=2)return _baseTree.call(this,type,x,y,z,wx,wz,put);
  if(type===3){const th=8+((r(12)*7)|0);for(let i=0;i<th;i++)put(x,y+i,z,B.JUNGLE_LOG,false);
    for(let dy=th-2;dy<=th+1;dy++){const rad=dy>th?1:dy>=th?2:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(Math.abs(dx)===rad&&Math.abs(dz)===rad)continue;put(x+dx,y+dy,z+dz,B.JUNGLE_LEAVES,true);}}
    if(r(21)<0.5)put(x+1,y+th-4,z,B.JUNGLE_LEAVES,true);return;}
  if(type===10){put(x,y,z,B.JUNGLE_LOG,false);blob(x,y+1,z,2,B.JUNGLE_LEAVES,0.15);return;}
  if(type===4){const th=4+((r(12)*2)|0),dir=((r(22)*4)|0),dx=[1,-1,0,0][dir],dz=[0,0,1,-1][dir];let cx=x,cz=z,cy=y;
    for(let i=0;i<th;i++){put(cx,cy,cz,B.ACACIA_LOG,false);if(i>=th-2){cx+=dx;cz+=dz;}cy++;}
    for(let ddz=-3;ddz<=3;ddz++)for(let ddx=-3;ddx<=3;ddx++){if(Math.abs(ddx)===3&&Math.abs(ddz)===3)continue;put(cx+ddx,cy,cz+ddz,B.ACACIA_LEAVES,true);}
    for(let ddz=-1;ddz<=1;ddz++)for(let ddx=-1;ddx<=1;ddx++)put(cx+ddx,cy+1,cz+ddz,B.ACACIA_LEAVES,true);return;}
  if(type===5){const th=6+((r(12)*3)|0);for(let i=0;i<th;i++)for(const[a,b2]of[[0,0],[1,0],[0,1],[1,1]])put(x+a,y+i,z+b2,B.DARK_OAK_LOG,false);
    for(let dy=th-2;dy<=th+1;dy++){const rad=dy>th?2:3;for(let dz=-rad;dz<=rad+1;dz++)for(let dx=-rad;dx<=rad+1;dx++){if((dx===-rad||dx===rad+1)&&(dz===-rad||dz===rad+1))continue;put(x+dx,y+dy,z+dz,B.DARK_OAK_LEAVES,true);}}return;}
  if(type===6){const th=5+((r(12)*2)|0);let cx=x;for(let i=0;i<th;i++){if(i===th-2)cx+=r(23)<0.5?1:-1;put(cx,y+i,z,B.CHERRY_LOG,false);}
    blob(cx,y+th,z,3,B.CHERRY_LEAVES,0.1);return;}
  if(type===7){const th=5+((r(12)*3)|0);for(let i=0;i<th;i++)put(x,y+i,z,B.MUSH_STEM,false);
    for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)put(x+dx,y+th,z+dz,B.MUSH_CAP_R,true);
    for(let dy=1;dy<=3;dy++)for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){if((Math.abs(dx)===3||Math.abs(dz)===3)&&!(Math.abs(dx)===3&&Math.abs(dz)===3))put(x+dx,y+th-dy,z+dz,B.MUSH_CAP_R,true);}return;}
  if(type===8){const th=5+((r(12)*3)|0);for(let i=0;i<th;i++)put(x,y+i,z,B.MUSH_STEM,false);
    for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){if(Math.abs(dx)===3&&Math.abs(dz)===3)continue;put(x+dx,y+th,z+dz,B.MUSH_CAP_B,true);}return;}
  if(type===9){const th=7+((r(12)*(r(24)<0.15?22:9))|0),br=th>16?3:2;for(let i=0;i<th;i++){const rad=br*(1-i/th);for(let dz=-br;dz<=br;dz++)for(let dx=-br;dx<=br;dx++)if(dx*dx+dz*dz<=rad*rad+0.3)put(x+dx,y+i-1,z+dz,B.PACKED_ICE,false);}return;}
  if(type===11){const th=4+((r(12)*3)|0);for(let i=0;i<th;i++)put(x,y+i,z,B.LOG,false);
    for(let dy=th-2;dy<=th;dy++){const rad=dy===th?1:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(Math.abs(dx)===rad&&Math.abs(dz)===rad&&rad>1)continue;put(x+dx,y+dy,z+dz,B.LEAVES,true);}}return;}
};
// ---------------------------------------------------------------- structures (overworld)
// villages: one possible site per 320x320 cell
World.prototype.villageAt=function(cx,cz){
  const key=cx+','+cz;this._vil=this._vil||new Map();if(this._vil.has(key))return this._vil.get(key);
  let v=null;const s=this.seed;
  if(hash2(cx,cz,s+501)<0.6){const x=cx*320+64+((hash2(cx,cz,s+502)*192)|0),z=cz*320+64+((hash2(cx,cz,s+503)*192)|0);this.column(x,z);const b=this._b,h=this._h;
    if([BI.PLAINS,BI.SAVANNA,BI.DESERT,BI.TAIGA,BI.SNOWY].includes(b)&&h>=SEA+2&&h<=SEA+22){
      const houses=[],n=4+((hash2(cx,cz,s+504)*3)|0);
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+hash2(cx,cz,s+505+i)*0.6,r=10+hash2(cx,cz,s+520+i)*6;const hx=Math.round(x+Math.cos(a)*r),hz=Math.round(z+Math.sin(a)*r);this.column(hx,hz);houses.push({x:hx,z:hz,y:this._h,w:2+(i%2),d:2});}
      v={x,z,y:h,b,houses};}}
  this._vil.set(key,v);return v;};
World.prototype.villageNear=function(x,z,r){const cx=Math.floor(x/320),cz=Math.floor(z/320);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=this.villageAt(cx+a,cz+b);if(v&&Math.abs(v.x-x)<26+r&&Math.abs(v.z-z)<26+r)return v;}return null;};
World.prototype.buildVillage=function(c,v){
  const bx=c.cx*16,bz=c.cz*16,BL=c.blocks,inC=(x,z)=>x>=bx&&x<bx+16&&z>=bz&&z<bz+16,set=(x,y,z,id)=>{if(inC(x,z)&&y>0&&y<H)BL[bidx(x-bx,y,z-bz)]=id;},get=(x,y,z)=>inC(x,z)?BL[bidx(x-bx,y,z-bz)]:0;
  const desert=v.b===BI.DESERT,snowy=v.b===BI.SNOWY,wall=desert?B.SANDSTONE:v.b===BI.SAVANNA?B.ACACIA_PLANKS:v.b===BI.TAIGA||snowy?B.SPRUCE_PLANKS:B.PLANKS,
    post=desert?B.SANDSTONE:v.b===BI.SAVANNA?B.ACACIA_LOG:v.b===BI.TAIGA||snowy?B.SPRUCE_LOG:B.LOG,path=desert?B.SANDSTONE:B.GRAVEL;
  // paths from the well to each house
  for(const h of v.houses){const n=Math.max(Math.abs(h.x-v.x),Math.abs(h.z-v.z));for(let i=0;i<=n;i++){const px=Math.round(lerp(v.x,h.x,i/n)),pz=Math.round(lerp(v.z,h.z,i/n));
    for(const[ox,oz]of[[0,0],[1,0]]){const X=px+ox,Z=pz+oz;if(!inC(X,Z))continue;this.column(X,Z);const y=this._h;if(y>SEA)set(X,y,Z,path);set(X,y+1,Z,0);}}}
  // the well
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const X=v.x+dx,Z=v.z+dz;for(let y=v.y-3;y<=v.y+4;y++)set(X,y,Z,0);
    const edge=Math.abs(dx)===2||Math.abs(dz)===2;for(let y=v.y-3;y<=v.y;y++)set(X,y,Z,edge?B.COBBLE:(y===v.y-3?B.COBBLE:B.WATER));
    if(edge)set(X,v.y+1,Z,B.COBBLE);if(Math.abs(dx)===2&&Math.abs(dz)===2)for(let y=v.y+2;y<=v.y+3;y++)set(X,y,Z,post);if(v.y+4)set(X,v.y+4,Z,wall);}
  // houses
  for(const h of v.houses){const w=h.w,d=h.d,y0=h.y;
    for(let dz=-d-1;dz<=d+1;dz++)for(let dx=-w-1;dx<=w+1;dx++){const X=h.x+dx,Z=h.z+dz;if(!inC(X,Z))continue;
      for(let y=y0-4;y<=y0;y++){if(!SOLID[get(X,y,Z)]||y===y0)set(X,y,Z,B.COBBLE);}
      const edge=Math.abs(dx)===w+1||Math.abs(dz)===d+1,corner=Math.abs(dx)===w+1&&Math.abs(dz)===d+1;
      for(let y=y0+1;y<=y0+3;y++){let id=0;if(corner)id=post;else if(edge){id=wall;if(y===y0+2&&(dx===0||dz===0))id=B.GLASS;}set(X,y,Z,id);}
      set(X,y0+4,Z,edge?post:wall);for(let y=y0+5;y<=y0+8;y++)set(X,y,Z,0);
      if(Math.abs(dx)<=w&&Math.abs(dz)<=d)set(X,y0+5,Z,(Math.abs(dx)<w&&Math.abs(dz)<d)?wall:0);}
    // door facing the well, a torch inside
    const sx=Math.sign(v.x-h.x),sz=Math.sign(v.z-h.z),dxd=Math.abs(v.x-h.x)>Math.abs(v.z-h.z)?(w+1)*sx:0,dzd=dxd?0:(d+1)*(sz||1);
    set(h.x+dxd,y0+1,h.z+dzd,0);set(h.x+dxd,y0+2,h.z+dzd,0);set(h.x,y0+3,h.z,B.TORCH);
    if(hash2(h.x,h.z,this.seed+530)<0.4)set(h.x-w,y0+1,h.z-d,B.CRAFT);}
};
// the stronghold portal room: one per world, 420–640 blocks from the origin, reached by a spiral stair
World.prototype.stronghold=function(){if(this._sh)return this._sh;const a=hash2(1,2,this.seed+600)*Math.PI*2,r=420+hash2(3,4,this.seed+601)*220;
  const x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r);this.column(x,z+11);return this._sh={x,z,y:20,sy:this._h};};
World.prototype.buildStronghold=function(c){
  const S=this.stronghold(),bx=c.cx*16,bz=c.cz*16;if(bx>S.x+12||bx+15<S.x-12||bz>S.z+16||bz+15<S.z-12)return;
  const BL=c.blocks,inC=(x,z)=>x>=bx&&x<bx+16&&z>=bz&&z<bz+16,set=(x,y,z,id)=>{if(inC(x,z)&&y>0&&y<H)BL[bidx(x-bx,y,z-bz)]=id;};
  const brick=(x,y,z)=>{const v=hash3(x,y,z,this.seed+602);return v<0.18?B.MOSSY:B.STONEBRICK;};
  const y0=S.y;
  for(let dz=-7;dz<=7;dz++)for(let dx=-6;dx<=6;dx++){const X=S.x+dx,Z=S.z+dz;if(!inC(X,Z))continue;
    for(let y=y0;y<=y0+7;y++){const wall=Math.abs(dx)===6||Math.abs(dz)===7||y===y0||y===y0+7;set(X,y,Z,wall?brick(X,y,Z):0);}
    if((Math.abs(dx)===5&&Math.abs(dz)%4===1)&&!(Math.abs(dz)===7))set(X,y0+4,Z,B.TORCH);}
  // dais with the frames around lava
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const X=S.x+dx,Z=S.z+dz,ring=Math.abs(dx)===2||Math.abs(dz)===2;set(X,y0+1,Z,ring?B.STONEBRICK:B.LAVA);
    if(ring&&!(Math.abs(dx)===2&&Math.abs(dz)===2))set(X,y0+2,Z,hash3(X,y0,Z,this.seed+603)<0.1?B.END_FRAME_EYE:B.END_FRAME);}
  // corridor south to the stair shaft
  for(let dz=7;dz<=9;dz++)for(let dx=-1;dx<=1;dx++)for(let y=y0+1;y<=y0+3;y++)set(S.x+dx,y,S.z+dz,0);
  for(let dz=7;dz<=9;dz++)for(const dx of[-2,2])for(let y=y0;y<=y0+4;y++)set(S.x+dx,y,S.z+dz,brick(S.x+dx,y,S.z+dz));
  for(let dz=7;dz<=9;dz++)for(let dx=-1;dx<=1;dx++){set(S.x+dx,y0,S.z+dz,B.STONEBRICK);set(S.x+dx,y0+4,S.z+dz,B.STONEBRICK);}
  // spiral stair: 5x5 shaft, a pillar in the middle and one step per level going round
  const cx=S.x,cz=S.z+12,ring=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]],top=Math.max(S.sy+1,y0+6);
  for(let y=y0;y<=top;y++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const X=cx+dx,Z=cz+dz;const edge=Math.abs(dx)===2||Math.abs(dz)===2;
    if(edge){if(y<=S.sy-1||y<y0+5)set(X,y,Z,brick(X,y,Z));else if(y===S.sy)set(X,y,Z,B.STONEBRICK);else set(X,y,Z,0);}
    else if(dx===0&&dz===0)set(X,y,Z,y<=S.sy?B.STONEBRICK:0);else set(X,y,Z,0);}
  for(let y=y0+1;y<=top;y++){const k=(y-y0)%8,[dx,dz]=ring[k];set(cx+dx,y-1,cz+dz,B.STONEBRICK);if(k===0)set(cx+2,y+1,cz,B.TORCH);}
  for(let y=y0+1;y<=y0+3;y++)for(let dx=-1;dx<=1;dx++)set(S.x+dx,y,S.z+10,0);
};
// ruined portals: a broken obsidian frame with a few loose blocks — the first obsidian you can find
World.prototype.ruinAt=function(cx,cz){const key=cx+','+cz;this._rp=this._rp||new Map();if(this._rp.has(key))return this._rp.get(key);
  let r=null;const s=this.seed;if(hash2(cx,cz,s+801)<0.6){const x=cx*192+40+((hash2(cx,cz,s+802)*112)|0),z=cz*192+40+((hash2(cx,cz,s+803)*112)|0);this.column(x,z);
    // remember the ground height before anything else runs: the village check below works out other columns
    const h=this._h;if(h>SEA&&h<SEA+40&&!this.villageNear(x,z,10))r={x,z,y:h+1};}
  this._rp.set(key,r);return r;};
World.prototype.buildRuin=function(c,r){
  const bx=c.cx*16,bz=c.cz*16,BL=c.blocks,inC=(x,z)=>x>=bx&&x<bx+16&&z>=bz&&z<bz+16,set=(x,y,z,id)=>{if(inC(x,z)&&y>0&&y<H)BL[bidx(x-bx,y,z-bz)]=id;};
  const s=this.seed,miss1=1+((hash2(r.x,r.z,s+804)*4)|0),miss2=(miss1+2)%6;
  const get=(x,y,z)=>inC(x,z)&&y>=0&&y<H?BL[bidx(x-bx,y,z-bz)]:B.STONE;
  // the floor never hangs in the air: fill any gap under it down to the ground (netherrack, then stone)
  for(let dz=-2;dz<=2;dz++)for(let dx=-3;dx<=4;dx++){const x=r.x+dx,z=r.z+dz;if(!inC(x,z))continue;
    for(let y=r.y-2,n=0;y>0&&n<14;y--,n++){const id=get(x,y,z);if(SOLID[id]&&!CROSS[id]&&!LEAFY[id])break;set(x,y,z,n<2?B.NETHERRACK:B.STONE);}}
  for(let dz=-2;dz<=2;dz++)for(let dx=-3;dx<=4;dx++){if(hash2(r.x+dx,r.z+dz,s+805)<0.75)set(r.x+dx,r.y-1,r.z+dz,hash2(r.x+dx,r.z+dz,s+806)<0.15?B.MAGMA:B.NETHERRACK);for(let y=r.y;y<r.y+6;y++)if(Math.abs(dz)>0||dx<-1||dx>2)set(r.x+dx,y,r.z+dz,0);}
  let k=0;for(let u=-1;u<=2;u++)for(let v=-1;v<=4;v++){const fr=u===-1||u===2||v===-1||v===4;if(!fr){set(r.x+u,r.y+v,r.z,0);continue;}const corner=(u===-1||u===2)&&(v===-1||v===4);
    if(corner){if(hash2(r.x+u,r.y+v,s+807)<0.5)set(r.x+u,r.y+v,r.z,B.OBSIDIAN);continue;}k++;set(r.x+u,r.y+v,r.z,(k===miss1+3||k===miss2+3)&&v>0?0:B.OBSIDIAN);}
  set(r.x+3,r.y,r.z+1,B.OBSIDIAN);set(r.x-2,r.y,r.z-1,B.OBSIDIAN);set(r.x+3,r.y,r.z-1,B.GOLD_BLOCK!==undefined&&hash2(r.x,r.z,s+808)<0.3?B.GOLD_BLOCK:B.NETHERRACK);
};
// ---------------------------------------------------------------- overworld chunk
World.prototype.genOverworld=function(c){
  this.initNoise2();
  const s=this.seed,bx=c.cx*CS,bz=c.cz*CS,BL=c.blocks,RH=this.RH2,RB=this.RB2,RF=this.RF2;
  for(let z=-GM;z<16+GM;z++)for(let x=-GM;x<16+GM;x++){const i=(z+GM)*GW+(x+GM);this.column(bx+x,bz+z);RH[i]=this._h;RB[i]=this._b;RF[i]=this._f;}
  let maxH=SEA;for(let i=0;i<GW*GW;i++)if(RH[i]>maxH)maxH=RH[i];
  const nyMax=Math.min(CNY,(maxH>>2)+2);
  for(let iy=0;iy<nyMax;iy++)for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++){
    const wx=bx+ix*4,wy=iy*4,wz=bz+iz*4,k=(iy*5+iz)*5+ix;
    CA[k]=this.nC.noise3(wx/40,wy/24,wz/40);CB[k]=this.nC2.noise3(wx/40,wy/24,wz/40);}
  const spawns=[];
  const TB=[B.TERRA_WHITE,B.TERRA_ORANGE,B.TERRACOTTA,B.TERRA_YELLOW,B.TERRA_BROWN,B.TERRA_ORANGE,B.TERRA_RED,B.TERRACOTTA,B.TERRA_WHITE,B.TERRA_YELLOW];
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const ri=(z+GM)*GW+(x+GM),h=RH[ri],bio=RB[ri],wx=bx+x,wz=bz+z;
    let top,fill,deep=B.STONE;
    switch(bio){
      case BI.DEEPOCEAN:top=hash2(wx>>2,wz>>2,s+9)<0.7?B.GRAVEL:B.SAND;fill=top;break;
      case BI.RIVER:{const r=hash2(wx,wz,s+3);top=hash2(wx>>2,wz>>2,s+19)<0.15?B.CLAY:r<0.7?B.SAND:B.GRAVEL;fill=top;break;}
      case BI.OCEAN:case BI.FROZENOCEAN:{const r=hash2(wx,wz,s+3);top=hash2(wx>>2,wz>>2,s+9)<0.12?B.CLAY:r<0.55?B.SAND:r<0.85?B.GRAVEL:B.DIRT;fill=top===B.DIRT?B.DIRT:top;break;}
      case BI.WARMOCEAN:top=B.SAND;fill=B.SAND;break;
      case BI.BEACH:top=B.SAND;fill=B.SAND;break;
      case BI.DESERT:top=B.SAND;fill=B.SAND;deep=B.SANDSTONE;break;
      case BI.BADLANDS:top=h>SEA+14&&hash2(wx,wz,s+70)<0.9?TB[(h+((hash2(wx>>4,wz>>4,s+72)*3)|0))%10]:B.RED_SAND;fill=B.TERRACOTTA;deep=B.TERRACOTTA;break;
      case BI.STONY:top=hash2(wx>>1,wz>>1,s+73)<0.2?B.GRAVEL:B.STONE;fill=B.STONE;break;
      case BI.SNOWPEAK:top=h>SEA+48?B.SNOW:B.STONE;fill=B.STONE;break;
      case BI.SNOWY:case BI.ICESPIKES:case BI.SNOWTAIGA:top=B.SNOWY;fill=B.DIRT;break;
      case BI.JUNGLE:top=B.GRASS_LUSH;fill=B.DIRT;break;
      case BI.SAVANNA:top=B.GRASS_DRY;fill=B.DIRT;break;
      case BI.SWAMP:top=h<SEA?(hash2(wx>>1,wz>>1,s+76)<0.5?B.MUD:B.CLAY):B.GRASS_SWAMP;fill=B.DIRT;break;
      case BI.MUSHROOM:top=B.MYCELIUM;fill=B.DIRT;break;
      case BI.TAIGA:top=hash2(wx>>1,wz>>1,s+74)<0.3?B.PODZOL:B.GRASS;fill=B.DIRT;break;
      case BI.DARK:top=hash2(wx>>1,wz>>1,s+75)<0.15?B.PODZOL:B.GRASS;fill=B.DIRT;break;
      default:top=B.GRASS;fill=B.DIRT;
    }
    const yMax=Math.max(h,SEA),ix=x>>2,fx=(x&3)/4,iz=z>>2,fz=(z&3)/4,frozen=SNOWY_B.has(bio),dsY=8+((hash2(wx>>3,wz>>3,s+40)*5)|0);
    for(let y=0;y<=yMax;y++){
      let id;
      if(y===0)id=B.BEDROCK;
      else if(y<=3&&hash3(wx,y,wz,s)<0.65-y*0.2)id=B.BEDROCK;
      else if(y<h-6){id=this.ore(wx,y,wz);if(y<dsY){if(id===B.STONE)id=B.DEEPSLATE;else if(DS_ORE[id])id=DS_ORE[id];}else if(id===B.STONE&&y<SEA-8&&hash3(wx>>2,y>>2,wz>>2,s+41)<0.04)id=B.TUFF;}
      else if(y<h-3)id=deep===B.STONE?this.ore(wx,y,wz):(bio===BI.BADLANDS?TB[y%10]:deep);
      else if(y<h)id=bio===BI.BADLANDS&&y>SEA+2?TB[y%10]:fill;
      else if(y===h)id=top;
      else id=(y===SEA&&frozen)?B.ICE:B.WATER;
      if(y>4&&y<h-4){const a=tri(CA,ix,y>>2,iz,fx,(y&3)/4,fz),b2=tri(CB,ix,y>>2,iz,fx,(y&3)/4,fz);if(a*a+b2*b2<0.012)id=y<=10?B.LAVA:0;}
      BL[bidx(x,y,z)]=id;
    }
    // under the ground: lush caves, dripstone caves and the deep dark
    const cb=this.caveBiome(wx,wz);
    if(cb)for(let y=5;y<h-8;y++){const i=bidx(x,y,z);if(BL[i]!==0)continue;const dn=BL[i-256],upb=BL[i+256],q=hash3(wx,y,wz,s+42);
      if(cb===1){if(dn===B.STONE||dn===B.DEEPSLATE||dn===B.DIRT||dn===B.TUFF){BL[i-256]=B.MOSS;if(q<0.08)BL[i]=q<0.03?B.AZALEA_F:B.AZALEA;else if(q<0.25)BL[i]=B.TALLGRASS;}
        else if((upb===B.STONE||upb===B.DEEPSLATE||upb===B.MOSS)&&q<0.14){const n=1+((q*40)|0)%4;for(let k=0;k<n&&y-k>4&&BL[i-256*k]===0;k++)BL[i-256*k]=B.CAVE_VINES;}
        else if(upb===B.STONE&&q>0.9)BL[i+256]=B.MOSS;}
      else if(cb===2){if(dn===B.STONE||dn===B.DEEPSLATE||dn===B.TUFF){BL[i-256]=B.DRIPSTONE;if(q<0.16)BL[i]=B.POINTED_DRIPSTONE;}
        else if(upb===B.STONE||upb===B.DEEPSLATE||upb===B.TUFF){BL[i+256]=B.DRIPSTONE;if(q<0.2&&BL[i]===0)BL[i]=B.POINTED_DRIPSTONE;}}
      else if(cb===3&&y<24){if(dn===B.STONE||dn===B.DEEPSLATE||dn===B.TUFF){if(q<0.75)BL[i-256]=q<0.008?B.SCULK_CATALYST:B.SCULK;}
        else if(upb===B.DEEPSLATE&&q<0.3)BL[i+256]=B.SCULK;}}
    for(let gz=-1;gz<=1;gz++)for(let gx=-1;gx<=1;gx++){const g=this.geodeAt(Math.floor(wx/64)+gx,Math.floor(wz/64)+gz);if(!g)continue;const dx=wx-g.x,dz=wz-g.z;if(dx*dx+dz*dz>g.r*g.r+2)continue;
      for(let y=Math.max(2,g.y-6);y<=g.y+6&&y<h-4;y++){const d=Math.hypot(dx,(y-g.y)*1.1,dz),i=bidx(x,y,z);if(d>g.r+0.3)continue;
        if(d>g.r-1)BL[i]=B.CALCITE;else if(d>g.r-2)BL[i]=hash3(wx,y,wz,s+43)<0.12?B.AMETHYST_BUD:B.AMETHYST;else BL[i]=hash3(wx,y,wz,s+44)<0.1&&d>g.r-3?B.AMETHYST_CLUSTER:0;}}
    // warm seas grow coral on the floor
    if(bio===BI.WARMOCEAN&&h<SEA-2&&hash2(wx,wz,s+76)<0.18){const k=(hash2(wx,wz,s+77)*5)|0,n=1+((hash2(wx,wz,s+78)*3)|0);for(let i=1;i<=n&&h+i<SEA-1;i++)BL[bidx(x,h+i,z)]=B.CORAL_TUBE+k;}
    const up=bidx(x,h+1,z),r=hash2(wx,wz,s+5),f=RF[ri];
    if(h>=SEA&&BL[bidx(x,h,z)]!==B.WATER){
      const grassy=top===B.GRASS||top===B.GRASS_LUSH||top===B.GRASS_DRY||top===B.GRASS_SWAMP||top===B.PODZOL;
      if(grassy){
        if(bio===BI.CHERRY){if(r<0.14)BL[up]=B.FLOWER_PINK;else if(r<0.2)BL[up]=B.TALLGRASS;}
        else if(bio===BI.MEADOW){const FL=[B.ALLIUM,B.OXEYE,B.FLOWER_Y,B.FLOWER_B,B.TULIP_P,B.FLOWER_R];if(r<0.2)BL[up]=B.TALLGRASS;else if(r<0.32)BL[up]=FL[(hash2(wx>>2,wz>>2,s+80)*FL.length)|0];}
        else if(bio===BI.JUNGLE){if(r<0.12)BL[up]=B.FERN;else if(r<0.22)BL[up]=B.TALLGRASS;else if(r<0.226)BL[up]=B.MELON;else if(r<0.24&&x>0&&x<15&&z>0&&z<15){const n=2+((hash2(wx,wz,s+79)*4)|0);for(let k=1;k<=n;k++)BL[bidx(x,h+k,z)]=B.BAMBOO;}}
        else if(bio===BI.TAIGA){if(r<0.08)BL[up]=B.FERN;else if(r<0.12)BL[up]=B.TALLGRASS;else if(r<0.124)BL[up]=B.PUMPKIN;else if(f>0.2&&r<0.13)BL[up]=B.MUSH_B;}
        else if(bio===BI.SAVANNA){if(r<0.18)BL[up]=B.TALLGRASS;}
        else if(bio===BI.SWAMP){if(r<0.08)BL[up]=B.TALLGRASS;else if(r<0.1)BL[up]=r<0.09?B.MUSH_B:B.MUSH_R;else if(r<0.11)BL[up]=B.FLOWER_B;}
        else{if(r<0.10)BL[up]=B.TALLGRASS;else if(bio===BI.PLAINS&&r<0.104)BL[up]=[B.TULIP_R,B.TULIP_O,B.TULIP_W,B.TULIP_P,B.OXEYE][(hash2(wx>>3,wz>>3,s+81)*5)|0];
          else if(bio===BI.FOREST&&r<0.103)BL[up]=B.LILY_VALLEY;else if(r<0.11)BL[up]=B.FLOWER_R;else if(r<0.12)BL[up]=B.FLOWER_Y;else if(r<0.126)BL[up]=B.FLOWER_B;
          else if(bio===BI.DARK&&r<0.15)BL[up]=r<0.14?B.MUSH_R:B.MUSH_B;else if(f>0.3&&r<0.132)BL[up]=r<0.129?B.MUSH_R:B.MUSH_B;else if(bio===BI.PLAINS&&r<0.1305)BL[up]=B.PUMPKIN;}
        if(c.cx%2===0&&c.cz%3===0&&hash2(wx,wz,s+31)<0.012&&spawns.length<4)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);
      }else if(top===B.MYCELIUM){if(r<0.03)BL[up]=r<0.015?B.MUSH_R:B.MUSH_B;if(hash2(wx,wz,s+31)<0.004&&spawns.length<3)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);}
      else if((bio===BI.DESERT||bio===BI.BADLANDS)&&(top===B.SAND||top===B.RED_SAND)&&h>SEA+1){
        if(r<0.005&&x>0&&x<15&&z>0&&z<15){const n=1+(((r*100000)|0)%3);let ok=true;
          for(let k=1;k<=n&&ok;k++)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(SOLID[BL[bidx(x+dx,h+k,z+dz)]])ok=false;
          if(ok)for(let k=1;k<=n;k++)BL[bidx(x,h+k,z)]=B.CACTUS;}
        else if(r<0.014)BL[up]=B.DEAD_BUSH;
        if(hash2(wx,wz,s+31)<0.002&&spawns.length<2)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);}
      else if(top===B.SNOWY&&hash2(wx,wz,s+31)<0.003&&spawns.length<2)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);
      else if(top===B.SAND&&bio===BI.BEACH&&hash2(wx,wz,s+31)<0.002&&spawns.length<2)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);
      else if((top===B.STONE||top===B.SNOW)&&hash2(wx,wz,s+31)<0.002&&spawns.length<2)spawns.push([wx+0.5,h+1,wz+0.5,null,bio]);
    }
    if(h<SEA-2&&hash2(wx,wz,s+32)<(bio===BI.RIVER?0.002:0.004)&&spawns.length<5)spawns.push([wx+0.5,SEA-1.5,wz+0.5,'water',bio]);
  }
  // sugar cane: only on sand or grass whose side actually touches water at the same level (checked on the finished blocks of this chunk)
  for(let z=1;z<15;z++)for(let x=1;x<15;x++){const g=BL[bidx(x,SEA,z)];
    if((g!==B.SAND&&g!==B.GRASS&&g!==B.GRASS_LUSH&&g!==B.GRASS_SWAMP)||BL[bidx(x,SEA+1,z)]!==0)continue;
    if(BL[bidx(x+1,SEA,z)]!==B.WATER&&BL[bidx(x-1,SEA,z)]!==B.WATER&&BL[bidx(x,SEA,z+1)]!==B.WATER&&BL[bidx(x,SEA,z-1)]!==B.WATER)continue;
    const wx=bx+x,wz=bz+z;if(hash2(wx,wz,s+7)>=0.18)continue;
    const n=1+((hash2(wx,wz,s+8)*3)|0);for(let k=1;k<=n;k++){if(BL[bidx(x,SEA+k,z)]!==0)break;BL[bidx(x,SEA+k,z)]=B.SUGARCANE;}}
  const put=(x,y,z,id,oa)=>this.put(c,x,y,z,id,oa);
  for(let z=-GM;z<16+GM;z++)for(let x=-GM;x<16+GM;x++){
    const ri=(z+GM)*GW+(x+GM),h=RH[ri];
    if(this.isTree(bx+x,bz+z,h,RB[ri]))this.treeShape(this.treeType(bx+x,bz+z,RB[ri]),x,h+1,z,bx+x,bz+z,put);
  }
  // structures
  const vcx=Math.floor((bx+8)/320),vcz=Math.floor((bz+8)/320);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=this.villageAt(vcx+a,vcz+b);
    if(v&&bx<=v.x+28&&bx+15>=v.x-28&&bz<=v.z+28&&bz+15>=v.z-28){this.buildVillage(c,v);
      if(v.x>=bx&&v.x<bx+16&&v.z>=bz&&v.z<bz+16){for(let i=0;i<4;i++)spawns.push([v.x+0.5+(i-1.5)*2,v.y+1,v.z+3.5,'villager',v.b]);spawns.push([v.x+3.5,v.y+1,v.z+0.5,'golem',v.b]);}}}
  const rcx=Math.floor((bx+8)/192),rcz=Math.floor((bz+8)/192);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const r=this.ruinAt(rcx+a,rcz+b);if(r&&bx<=r.x+5&&bx+15>=r.x-4&&bz<=r.z+3&&bz+15>=r.z-3)this.buildRuin(c,r);}
  this.buildStronghold(c);
  c.spawns=spawns;
};
// ---------------------------------------------------------------- the Nether
const NL=31;                   // lava sea level
World.prototype.netherBiome=function(x,z){this.initNoise2();const t1=this.nNB.noise2(x/200,z/200),t2=this.nNB2.noise2(x/210+50,z/210-30);
  if(t1>0.38)return NBI.CRIMSON;if(t1<-0.38)return NBI.WARPED;if(t2>0.42)return NBI.SOUL;if(t2<-0.45)return NBI.BASALT;return NBI.WASTES;};
World.prototype.fortressAt=function(cx,cz){const key=cx+','+cz;this._ft=this._ft||new Map();if(this._ft.has(key))return this._ft.get(key);
  let f=null;if(hash2(cx,cz,this.seed+700)<0.55)f={x:cx*256+96+((hash2(cx,cz,this.seed+701)*64)|0),z:cz*256+96+((hash2(cx,cz,this.seed+702)*64)|0),y:64,L:60};
  this._ft.set(key,f);return f;};
World.prototype.inFortress=function(x,y,z){if(this.dim!==1)return false;const f=this.fortressAt(Math.floor(x/256),Math.floor(z/256));if(!f||y<f.y-1||y>f.y+7)return false;
  const dx=Math.abs(x-f.x),dz=Math.abs(z-f.z);return(dx<=7&&dz<=7)||(dx<=f.L&&dz<=2.5)||(dz<=f.L&&dx<=2.5);};
const NCA=new Float32Array(5*5*33),NCB=new Float32Array(5*5*33);
World.prototype.genNether=function(c){
  this.initNoise2();
  const s=this.seed,bx=c.cx*16,bz=c.cz*16,BL=c.blocks;
  for(let iy=0;iy<33;iy++)for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++){const wx=bx+ix*4,wy=iy*4,wz=bz+iz*4,k=(iy*5+iz)*5+ix;
    NCA[k]=this.nN1.noise3(wx/34,wy/22,wz/34)+this.nN2.noise3(wx/14,wy/12,wz/14)*0.35;NCB[k]=this.nN3.noise3(wx/60,wy/40,wz/60);}
  const bias=y=>{let b=-0.12;if(y<NL+4)b+=(NL+4-y)*0.07;if(y>96)b+=(y-96)*0.045;return b;};
  const spawns=[];
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,ix=x>>2,fx=(x&3)/4,iz=z>>2,fz=(z&3)/4,nb=this.netherBiome(wx,wz);
    for(let y=0;y<H;y++){let id;
      if(y===0||y===H-1||(y<=4&&hash3(wx,y,wz,s+703)<0.7-y*0.15)||(y>=H-5&&hash3(wx,y,wz,s+704)<0.7-(H-1-y)*0.15))id=B.BEDROCK;
      else{const iy=Math.min(31,y>>2),fy=(y&3)/4,d=tri(NCA,ix,iy,iz,fx,fy,fz)+tri(NCB,ix,iy,iz,fx,fy,fz)*0.6+bias(y);
        if(d>0){id=B.NETHERRACK;const r=hash3(wx,y,wz,s+705);
          if(nb===NBI.BASALT&&r<0.55)id=r<0.4?B.BASALT:B.BLACKSTONE;else if(nb===NBI.SOUL&&r<0.25)id=B.SOUL_SOIL;
          else if(r<0.012)id=B.QUARTZ_ORE;else if(r<0.018)id=B.NETHER_GOLD_ORE;else if(y>=8&&y<=22&&r<0.0195)id=B.ANCIENT_DEBRIS;}
        else id=y<=NL?B.LAVA:0;}
      BL[bidx(x,y,z)]=id;}
    // surfaces: floors get the biome's ground, ceilings grow glowstone
    for(let y=H-6;y>5;y--){const i=bidx(x,y,z),id=BL[i],up=BL[i+256],dn=BL[i-256];
      if(id&&id!==B.LAVA&&id!==B.BEDROCK&&up===0){const r=hash3(wx,y,wz,s+706);
        if(nb===NBI.CRIMSON){BL[i]=B.CRIMSON_NYLIUM;if(r<0.06)BL[i+256]=B.CRIMSON_ROOTS;else if(r<0.09)BL[i+256]=B.CRIMSON_FUNGUS;else if(r<0.1)BL[i+256]=B.NETHER_WART_BLOCK;}
        else if(nb===NBI.WARPED){BL[i]=B.WARPED_NYLIUM;if(r<0.06)BL[i+256]=B.WARPED_ROOTS;else if(r<0.09)BL[i+256]=B.WARPED_FUNGUS;}
        else if(nb===NBI.SOUL){BL[i]=r<0.6?B.SOUL_SAND:B.SOUL_SOIL;if(y>1)BL[i-256]=B.SOUL_SAND;}
        else if(nb===NBI.BASALT){BL[i]=r<0.08?B.MAGMA:r<0.6?B.BASALT:B.BLACKSTONE;}
        else if(r<0.01&&y<=NL+2)BL[i]=B.MAGMA;
        if(r>0.995&&spawns.length<3)spawns.push([wx+0.5,y+1,wz+0.5,null,nb]);}
      if(id===B.NETHERRACK&&dn===0&&y>60&&hash3(wx>>2,y>>2,wz>>2,s+707)<0.05){for(let k=1;k<=1+((hash3(wx,y,wz,s+708)*4)|0)&&y-k>NL;k++){if(BL[i-256*k]!==0)break;BL[i-256*k]=B.GLOWSTONE;}BL[i]=B.GLOWSTONE;}
    }
  }
  // huge fungi (kept inside the chunk)
  for(let z=3;z<13;z++)for(let x=3;x<13;x++){const wx=bx+x,wz=bz+z;if(hash2(wx,wz,s+709)>0.012)continue;const nb=this.netherBiome(wx,wz);if(nb!==NBI.CRIMSON&&nb!==NBI.WARPED)continue;
    for(let y=NL+2;y<100;y++){const id=BL[bidx(x,y,z)];if((id===B.CRIMSON_NYLIUM||id===B.WARPED_NYLIUM)&&!BL[bidx(x,y+1,z)]){const cr=nb===NBI.CRIMSON,th=4+((hash2(wx,wz,s+710)*6)|0);
      let ok=true;for(let k=1;k<=th+2;k++)if(y+k>=H-5||(BL[bidx(x,y+k,z)]&&!CROSS[BL[bidx(x,y+k,z)]])){ok=false;break;}if(!ok)break;
      for(let k=1;k<=th;k++)BL[bidx(x,y+k,z)]=cr?B.CRIMSON_STEM:B.WARPED_STEM;
      for(let dy=-2;dy<=1;dy++){const rad=dy===1?1:dy===-2?3:2;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){const X=x+dx,Z=z+dz,Y=y+th+dy;if(dx===0&&dz===0&&dy<1)continue;
        if(Math.abs(dx)===rad&&Math.abs(dz)===rad&&rad>1)continue;if(dy===-2&&Math.abs(dx)<rad&&Math.abs(dz)<rad)continue;if(BL[bidx(X,Y,Z)])continue;
        BL[bidx(X,Y,Z)]=hash3(wx+dx,Y,wz+dz,s+711)<0.08?B.SHROOMLIGHT:(cr?B.NETHER_WART_BLOCK:B.WARPED_WART_BLOCK);}}
      break;}}}
  // fortress: a cross of bridges/corridors with a central room
  const fcx=Math.floor((bx+8)/256),fcz=Math.floor((bz+8)/256);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const f=this.fortressAt(fcx+a,fcz+b);if(!f)continue;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,dx=Math.abs(wx-f.x),dz=Math.abs(wz-f.z);
      const room=dx<=7&&dz<=7,cx=dx<=f.L&&dz<=2,cz=dz<=f.L&&dx<=2;if(!room&&!cx&&!cz)continue;
      const W=room?7:2,ex=room?(dx===7||dz===7):(cx&&!cz?dz===2:dx===2)&&!(cx&&cz&&dx<=2&&dz<=2&&!(dx===2&&dz===2)),endWall=!room&&((cx&&dx===f.L)||(cz&&dz===f.L));
      for(let y=f.y;y<=f.y+6;y++){let id=0;
        if(y===f.y||y===f.y+6)id=B.NETHER_BRICKS;else if(ex||endWall){id=B.NETHER_BRICKS;if(y>=f.y+2&&y<=f.y+3&&((wx+wz)%3===0)&&!room)id=0;}
        BL[bidx(x,y,z)]=id;}
      if(!room&&!ex&&(wx+wz)%9===0)BL[bidx(x,f.y+5,z)]=0;
      if((dx%8===0&&dz%8===0)||(room&&(dx===7&&dz===7))){for(let y=f.y-1;y>2;y--){const id=BL[bidx(x,y,z)];if(id&&id!==B.LAVA)break;BL[bidx(x,y,z)]=B.NETHER_BRICKS;}}
      if(room&&dx===0&&dz===0)BL[bidx(x,f.y+1,z)]=B.SPAWNER;
      if(room&&dx===5&&dz===5&&wx>f.x&&wz>f.z)BL[bidx(x,f.y+1,z)]=B.CHEST;
      if(room&&(dx===6&&dz%4===0)&&!(dz===0))BL[bidx(x,f.y+3,z)]=B.GLOWSTONE;
    }}
  c.spawns=spawns;
};
// ---------------------------------------------------------------- the End
const END_ISLAND=86,END_PILLARS=[];
for(let i=0;i<10;i++){const a=i/10*Math.PI*2+0.3;END_PILLARS.push({x:Math.round(Math.cos(a)*43),z:Math.round(Math.sin(a)*43),r:2+(i*7)%3,h:74+((i*37)%10)*3});}
World.prototype.endTop=function(x,z){this.initNoise2();const r=Math.hypot(x,z);if(r>END_ISLAND+8)return-1;const n=this.nE.noise2(x/40,z/40)*3+this.nE.noise2(x/12,z/12);
  const edge=END_ISLAND+n*4;if(r>edge)return-1;return Math.floor(62+n-Math.pow(r/edge,3)*8);};
World.prototype.genEnd=function(c){
  this.initNoise2();
  const bx=c.cx*16,bz=c.cz*16,BL=c.blocks,st=this.endState||{};
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,top=this.endTop(wx,wz);if(top<0)continue;
    const r=Math.hypot(wx,wz),bot=Math.floor(top-4-(1-Math.pow(Math.min(1,r/END_ISLAND),1.6))*34-this.nE.noise2(wx/18+9,wz/18)*3);
    for(let y=Math.max(1,bot);y<=top;y++)BL[bidx(x,y,z)]=B.END_STONE;}
  for(const p of END_PILLARS){if(p.x+p.r<bx||p.x-p.r>bx+15||p.z+p.r<bz||p.z-p.r>bz+15)continue;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;if((wx-p.x)**2+(wz-p.z)**2>p.r*p.r+0.5)continue;for(let y=40;y<=p.h;y++)BL[bidx(x,y,z)]=B.OBSIDIAN;}
    if(p.x>=bx&&p.x<bx+16&&p.z>=bz&&p.z<bz+16)BL[bidx(p.x-bx,p.h+1,p.z-bz)]=B.BEDROCK;}
  // the exit fountain at the centre (the portal opens when the boss is gone)
  if(bx<=4&&bx+15>=-4&&bz<=4&&bz+15>=-4){
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,d=Math.hypot(wx,wz);if(d>3.6)continue;
      for(let y=58;y<=61;y++)BL[bidx(x,y,z)]=B.BEDROCK;
      if(d>2.6)BL[bidx(x,62,z)]=B.BEDROCK;else BL[bidx(x,62,z)]=st.dragonDead?B.END_PORTAL:0;
      if(wx===0&&wz===0){for(let y=62;y<=65;y++)BL[bidx(x,y,z)]=B.BEDROCK;if(st.dragonDead&&!st.eggTaken)BL[bidx(x,66,z)]=B.DRAGON_EGG;}
      for(let y=63;y<70;y++)if(!(wx===0&&wz===0))BL[bidx(x,y,z)]=0;}}
  // arrival platform
  if(bx<=102&&bx+15>=98&&bz<=2&&bz+15>=-2)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;if(Math.abs(wx-100)<=2&&Math.abs(wz)<=2){BL[bidx(x,48,z)]=B.OBSIDIAN;for(let y=49;y<=51;y++)BL[bidx(x,y,z)]=0;}}
  c.spawns=[];
};
World.prototype.generate=function(c){
  if(this.dim===1)this.genNether(c);else if(this.dim===2)this.genEnd(c);else this.genOverworld(c);
  for(const f of MODHOOK.gen)f(this,c);
  const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)c.blocks[i]=id;
  this.finalize(c);
};

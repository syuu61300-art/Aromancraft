// ================================================================ 1v1: nine more arenas — 火山の闘技場・雪の砦・空中庭園・砂漠の遺跡,
// 桜の神社・ジャングルの遺跡・港の倉庫街・ネザーの要塞・エンドの浮島
// Every map has the size of the castle arena: a round floor of radius 34, a low wall round it, the invisible barrier fence
// at 35.6–37.8 up to the barrier ceiling (y 100), and scenery of its own all around outside. The start points stay at
// x = ±22.5, z = 0.5: both players drop out of the sky onto them. Every map is mirror-symmetric in x and in z, so both
// sides are the same. Nothing the arena is made of can be broken or blown up, only what the players put down (arenaKeep).
// The host picks the map (or a random one) under the 1v1 button; the guest gets it with the world (88_mp.js: ar = map+1),
// and a new match after "もう一度" may move to another random map (the 'go' message carries it as am).
const AR_MAPS=[
  {id:'castle',name:'城の闘技場',icon:'tower',time:0.25},
  {id:'volcano',name:'火山の闘技場',icon:'volcano',time:0.462,col:arVolcano,sky:[[0.34,0.1,0.07],[0.9,0.4,0.18],0.62],fog:[0.42,0.16,0.08],fogE:115,embers:1},
  {id:'snow',name:'雪の砦',icon:'snow',time:0.21,col:arSnow,biome:BI.SNOWY,snow:1,sky:[[0.6,0.68,0.78],[0.86,0.9,0.95],0.55],fog:[0.84,0.88,0.93],fogE:105},
  {id:'sky',name:'空中庭園',icon:'cloud',time:0.23,col:arSkyGarden,voidY:AR.G-14,barLo:AR.G-30,sky:[[0.22,0.5,0.98],[0.74,0.88,1.0],0.45]},
  {id:'desert',name:'砂漠の遺跡',icon:'pyramid',time:0.31,col:arDesert,biome:BI.DESERT,sky:[[0.34,0.55,0.86],[0.98,0.86,0.64],0.5],fog:[0.93,0.83,0.66],fogE:150},
  {id:'shrine',name:'桜の神社',icon:'torii',time:0.33,col:arShrine,biome:BI.CHERRY,sky:[[0.42,0.6,0.95],[1.0,0.84,0.88],0.45],fog:[0.98,0.88,0.9],fogE:160,fx:'petal'},
  {id:'jungle',name:'ジャングルの遺跡',icon:'jungle',time:0.29,col:arJungle,biome:BI.JUNGLE,rain:0.3,sky:[[0.36,0.55,0.6],[0.7,0.82,0.72],0.5],fog:[0.56,0.7,0.58],fogE:115,fx:'firefly'},
  {id:'harbor',name:'港の倉庫街',icon:'anchor',time:0.19,col:arHarbor,biome:BI.OCEAN,sky:[[0.5,0.64,0.8],[0.86,0.88,0.9],0.5],fog:[0.78,0.83,0.88],fogE:135},
  {id:'nether',name:'ネザーの要塞',icon:'portal',time:0.3,col:arNether,skyDim:1,sky:[[0.22,0.04,0.05],[0.5,0.14,0.1],0.88],fog:[0.36,0.09,0.08],fogE:105,fx:'spore'},
  {id:'end',name:'エンドの浮島',icon:'endIsle',time:0.27,col:arEnd,skyDim:2,voidY:AR.G-40,sky:[[0.04,0.02,0.07],[0.2,0.1,0.26],0.92],fog:[0.12,0.06,0.17],fogE:140,fx:'spark'},
];
function arenaMapOf(w){return AR_MAPS[(w&&w.arenaMap)|0]||AR_MAPS[0];}
function arenaPick(prev){const s=settings.duelMap;if(s!=null&&s!=='random'&&AR_MAPS[s|0])return s|0;
  let k;do{k=Math.floor(Math.random()*AR_MAPS.length);}while(AR_MAPS.length>1&&k===prev);return k;}
// smooth value noise 0..1
function arVN(x,z,cell,seed){const gx=Math.floor(x/cell),gz=Math.floor(z/cell),fx=x/cell-gx,fz=z/cell-gz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash3(gx,0,gz,seed),b=hash3(gx+1,0,gz,seed),c=hash3(gx,0,gz+1,seed),d=hash3(gx+1,0,gz+1,seed);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
// one chunk of a map: every column goes to the map's own column function, then the fence and the ceiling go in
function arMapGen(c,M){
  const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,G=AR.G;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const wx=bx+x,wz=bz+z,ax=wx+0.5,az=wz+0.5,r=Math.hypot(ax,az);if(r>AR.SEA)continue;
    const S=(y,id)=>{if(y>=0&&y<H)BL[bidx(x,y,z)]=id;},F=(y0,y1,id)=>{for(let y=Math.max(0,y0);y<=y1&&y<H;y++)BL[bidx(x,y,z)]=id;};
    const fx=Math.abs(ax),fz=Math.abs(az);
    M.col({S,F,r,wx,wz,ax,az,fx,fz,qx:fx-0.5,qz:fz-0.5,G});
    if(r<=AR.BAR+0.2){if(r>AR.WALL)F(M.barLo||G,AR.TOP,B.BARRIER);S(AR.TOP,B.BARRIER);}
  }
  c.spawns=[];
}
{const _ga=World.prototype.genArena;World.prototype.genArena=function(c){const M=AR_MAPS[this.arenaMap|0];if(!M||!M.col)return _ga.call(this,c);arMapGen(c,M);};}
const arKeyMap=list=>{const m=new Map();for(const e of list)m.set(e[0]+','+e[1],e);return m;};
const AR_FLOWERS=()=>[B.FLOWER_R,B.FLOWER_Y,B.TULIP_P,B.TULIP_W,B.ALLIUM,B.OXEYE,B.AZURE_BLUET,B.FLOWER_PINK,B.FLOWER_B];

// ================================================================ 火山の闘技場
// A plateau of black rock. In the middle a low crater with a pool of lava; two lava rivers cut across between the start
// points and the middle (bridges at the centre line and halfway out, or jump the two blocks); clusters of basalt columns
// for cover, two little lava pools, obsidian boulders. Outside: a burnt plain with lava lakes, basalt spires, and two
// volcanoes on the horizon with lava running down their sides.
const VO_COLS=arKeyMap([[18,5,3],[19,6,4],[18,6,2],[8,13,4],[9,12,5],[9,13,3],[23,14,5],[24,15,3],[22,15,4],[17,22,6],[18,23,4],[16,23,3],[6,24,4],[7,25,6],[28,9,3],[29,10,5],[4,30,3]]);
const VO_POOLS=[[21,19],[5,18]],VO_ROCKS=arKeyMap([[26,24,2],[27,24,1],[26,25,1],[13,28,2],[14,28,1]]);
const VO_PEAKS=[[0,-128,72,64,9],[104,86,44,38,6]];   // x, z, radius, height, crater
function arVolcano(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arVolcanoOut(o);return;}
  S(0,B.BEDROCK);F(1,G-6,B.STONE);F(G-5,G-2,B.BLACKSTONE);
  const n=arVN(fx,fz,5,3101);S(G-1,n<0.38?B.BLACKSTONE:n<0.7?B.BASALT:B.SMOOTH_BASALT);
  if(r>AR.R){if(r<=AR.WALL){F(G,G+2,hash3(qx,0,qz,3102)<0.3?B.CRACKED_PB_BRICKS:B.PB_BRICKS);if(hash3(qx,1,qz,3103)<0.1)S(G+2,B.MAGMA);}return;}
  // the crater: a pool of lava in a plateau one block high, a few spikes on its rim, glowing cracks
  if(r<2.5){S(G-1,B.OBSIDIAN);S(G,B.LAVA);return;}
  const rn=r+(arVN(fx,fz,2.5,3104)-0.5)*1.4;
  if(rn<7.2){const h=hash3(qx,2,qz,3105);S(G,rn<4.3&&h<0.2?B.BASALT:h<0.55?B.BLACKSTONE:B.BASALT);if(rn<4.3&&h<0.2)F(G+1,G+1+(h<0.08?1:0),B.BASALT);else if(h>0.86)S(G,B.MAGMA);return;}
  // the lava rivers, bridged at the middle line and halfway out
  const bridge=qz<=1||qz===14||qz===15;
  if((qx===12||qx===13)&&r<32.6){if(bridge){S(G-1,B.P_BLACKSTONE);S(G-2,B.BLACKSTONE);}else{S(G-1,B.LAVA);S(G-2,B.MAGMA);}return;}
  if((qx===11||qx===14)&&r<32.6&&!bridge&&hash3(qx,4,qz,3107)<0.28)S(G-1,B.MAGMA);
  // the start pad
  {const d=Math.hypot(fx-22.5,fz);if(d<3.3){S(G-1,B.PB_BRICKS);return;}if(d<3.9){S(G-1,B.GILDED_BS);return;}}
  if(qx===26&&qz===3){F(G,G+1,B.PB_BRICKS);S(G+2,B.LANTERN);return;}
  // basalt columns, boulders, small lava pools with a lip
  {const c=VO_COLS.get(qx+','+qz);if(c){F(G,G-1+c[2],B.BASALT);return;}}
  {const c=VO_ROCKS.get(qx+','+qz);if(c){F(G,G-1+c[2],B.OBSIDIAN);return;}}
  for(const[px,pz]of VO_POOLS){const dx=qx-px,dz=qz-pz;if(dx>=0&&dx<=1&&dz>=0&&dz<=1){S(G-1,B.LAVA);S(G-2,B.MAGMA);return;}
    if(dx>=-1&&dx<=2&&dz>=-1&&dz<=2){S(G,B.BLACKSTONE_SLAB);return;}}
  if(hash3(qx,5,qz,3108)<0.035&&r>9)S(G-1,B.MAGMA);
}
function arVolcanoH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),G=AR.G,ramp=Math.min(1,Math.max(0,(r-AR.BAR)/16));
  let h=G-1+Math.round(ramp*(arVN(wx,wz,23,3111)*7-1.5));
  for(const V of VO_PEAKS){const d=Math.hypot(wx+0.5-V[0],wz+0.5-V[1]);if(d<V[2])h=Math.max(h,G-1+Math.round(V[3]*(1-d/V[2])*(0.94+0.12*arVN(wx,wz,7,3112))));}
  return h;}
function arVolcanoOut(o){const{S,F,r,wx,wz}=o,G=AR.G;S(0,B.BEDROCK);
  let h=arVolcanoH(wx,wz),lava=false;
  for(const V of VO_PEAKS){const d=Math.hypot(wx+0.5-V[0],wz+0.5-V[1]);if(d>=V[2])continue;
    if(d<V[4]){const rim=G-1+Math.round(V[3]*(1-V[4]/V[2]));h=rim-2;F(1,h-1,B.BLACKSTONE);S(h,B.MAGMA);S(h+1,B.LAVA);return;}
    // lava running down the slope in narrow streams
    const a=Math.atan2(wz+0.5-V[1],wx+0.5-V[0]),k=Math.floor((a+Math.PI)/(Math.PI*2)*28+Math.sin(d*0.22)*0.6);
    if(hash3(k,7,V[0],3113)<0.3&&Math.abs(((a+Math.PI)/(Math.PI*2)*28+Math.sin(d*0.22)*0.6)-k-0.5)<0.13+0.002*d)lava=true;}
  F(1,h-7,B.STONE);F(h-6,h-1,B.BLACKSTONE);
  const n=arVN(wx,wz,6,3114);S(h,lava?B.LAVA:n<0.4?B.BLACKSTONE:n<0.75?B.BASALT:B.TUFF);
  if(lava){S(h-1,B.MAGMA);return;}
  // lava lakes on the low plain
  if(r>46&&h<=G&&arVN(wx,wz,17,3115)<0.25){S(h,B.BLACKSTONE);S(h-1,B.BLACKSTONE);S(h,B.LAVA);return;}
  // basalt spires
  const C=11,cx=Math.floor(wx/C),cz=Math.floor(wz/C);
  if(r>44&&hash3(cx,0,cz,3116)<0.33){const sx=cx*C+1+Math.floor(hash3(cx,1,cz,3117)*8),sz=cz*C+1+Math.floor(hash3(cx,2,cz,3118)*8);
    if(wx>=sx&&wx<=sx+1&&wz>=sz&&wz<=sz+1){const hh=3+Math.floor(hash3(cx,3,cz,3119)*10)-(wx-sx)*2-(wz-sz);if(hh>0)F(h+1,h+hh,B.BASALT);}}
  else if(hash3(wx,8,wz,3120)<0.012)S(h,B.MAGMA);
}

// ================================================================ 雪の砦
// Deep snow. In the middle a frozen pond (slippery packed ice) round an ice fountain with a sea lantern on top. Each start
// point is inside a little fort: snow walls with battlements, spruce corner towers with lanterns, a plank floor, open
// toward the middle. Snow huts (かまくら) to hide in, snowy spruces, ice spikes, snowmen, drifts by the wall. Outside:
// snowy mountains, spruce forest and frozen lakes. It snows.
const SN_TREES=[[15,27],[24,21],[5,29],[29,13],[19,12]],SN_SPIKES=[[26,17,6],[20,25,5]],SN_MEN=arKeyMap([[14,9]]);
function arSnowTree(qx,qz,tx,tz,S,F,G){const dx=qx-tx,dz=qz-tz;if(Math.abs(dx)>2||Math.abs(dz)>2)return false;const ad=Math.abs(dx)+Math.abs(dz);
  if(!dx&&!dz){F(G,G+5,B.SPRUCE_LOG);S(G+6,B.SPRUCE_LEAVES);S(G+7,B.SNOW_LAYER);return true;}
  let top=-1;for(const[y,rad]of[[2,2],[3,1],[4,2],[5,1]])if(ad<=rad){S(G+y,B.SPRUCE_LEAVES);top=G+y;}
  if(top>0){S(top+1,B.SNOW_LAYER);return true;}return false;}
function arSnow(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arSnowOut(o);return;}
  S(0,B.BEDROCK);F(1,G-4,B.STONE);F(G-3,G-2,B.DIRT);S(G-1,arVN(fx,fz,6,3201)<0.22?B.SNOWY:B.SNOW);
  if(r>AR.R){if(r<=AR.WALL){F(G,G+1,B.PACKED_ICE);S(G+2,(qx+qz)%2?B.SNOW:B.PACKED_ICE);}return;}
  // the frozen pond and the ice fountain
  if(r<6.6){S(G-1,B.PACKED_ICE);S(G-2,B.ICE);if(fx<1&&fz<1){F(G,G+2,B.PACKED_ICE);S(G+3,B.SEA_LANTERN);}else if(r>=1.7&&r<2.5)S(G,B.PACKED_ICE);return;}
  if(r<7.4){if(hash3(qx,0,qz,3202)<0.5)S(G,B.SNOW_LAYER);return;}
  // the forts round the start points
  if(qx>=18&&qx<=27&&qz<=7){
    if((qz===7&&(qx===18||qx===27))){F(G,G+3,B.SPRUCE_LOG);S(G+4,B.LANTERN);return;}
    if(qx===27||qz===7){F(G,G+1,B.SNOW);if((qx+qz)%2===0)S(G+2,B.SNOW);return;}
    if(qx===18){if(qz>=3)S(G,B.SNOW);return;}
    S(G-1,B.SPRUCE_PLANKS);return;}
  // snow huts: a dome with a hollow inside and a door toward the middle line
  {const d=Math.hypot(fx-10.5,fz-17.5);if(d<3.3){const ho=Math.round(Math.sqrt(3.3*3.3-d*d)),hi=d<2.3?Math.round(Math.sqrt(2.3*2.3-d*d)):0,door=fz<17.5&&Math.abs(fx-10.5)<1.1;
    for(let y=0;y<ho;y++){if(y<hi||(door&&y<2))continue;S(G+y,B.SNOW);}return;}}
  for(const[tx,tz]of SN_TREES)if(arSnowTree(qx,qz,tx,tz,S,F,G))return;
  for(const[tx,tz,h]of SN_SPIKES){const dx=qx-tx,dz=qz-tz;if(!dx&&!dz){F(G,G+h,B.PACKED_ICE);return;}if(Math.abs(dx)+Math.abs(dz)===1){F(G,G+(h>>1),B.PACKED_ICE);return;}}
  if(SN_MEN.has(qx+','+qz)){F(G,G+1,B.SNOW);S(G+2,B.CARVED_PUMPKIN);return;}
  // drifts along the wall
  if(r>29.5){const v=arVN(fx,fz,4,3203);if(v>0.55)S(G,B.SNOW);if(v>0.76)S(G+1,B.SNOW);}
  else if(hash3(qx,1,qz,3204)<0.05)S(G,B.SNOW_LAYER);
}
function arSnowH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),ramp=Math.min(1,Math.max(0,(r-40)/55)),m=arVN(wx,wz,30,3211),m2=arVN(wx,wz,11,3212);
  return AR.G-1+Math.round(ramp*(m*m*48+m2*7));}
function arSnowOut(o){const{S,F,r,wx,wz}=o,G=AR.G;S(0,B.BEDROCK);
  const h=arSnowH(wx,wz),steep=Math.max(Math.abs(arSnowH(wx+1,wz)-h),Math.abs(arSnowH(wx,wz+1)-h))>=2;
  F(1,h-4,B.STONE);F(h-3,h-1,steep?B.STONE:B.DIRT);
  if(r>45&&h<=G&&arVN(wx,wz,19,3213)<0.27){S(h,B.ICE);S(h-1,B.WATER);return;}   // a frozen lake
  S(h,steep&&h<G+20?B.STONE:h>G+16?B.SNOW:B.SNOWY);if(steep)return;
  if(h<G+22&&r>42){const C=7,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=cx0+i,cz=cz0+j;if(hash3(cx,0,cz,3214)>0.42)continue;
      const tx=cx*C+1+Math.floor(hash3(cx,1,cz,3215)*5),tz=cz*C+1+Math.floor(hash3(cx,2,cz,3216)*5);if(Math.abs(wx-tx)>2||Math.abs(wz-tz)>2)continue;
      const th=arSnowH(tx,tz);if(Math.hypot(tx+0.5,tz+0.5)<42)continue;
      const SS=(y,id)=>{if(y>h)S(y,id);},FF=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)SS(y,id);};
      if(arSnowTree(wx,wz,tx,tz,SS,FF,th+1))return;}}
  else if(h>=G+22&&hash3(wx,3,wz,3217)<0.3)S(h+1,B.SNOW_LAYER);
}

// ================================================================ 空中庭園
// Floating islands over nothing. A big garden island in the middle (a quartz fountain, hedges, flowers, arches where the
// bridges arrive), an island for each start point with a cherry tree, two side islands with a quartz pavilion, little
// islets in the corners with a lantern, and stepping stones between them (jump!). A plank bridge leads from each start
// island to the middle, a narrow one from the middle to the side islands. Fall off and you are out of the round.
// Outside: more islands drifting at every height, and clouds far below.
const SG_IS=[[0,0,9.6,1],[22.5,0,6.3,2],[0,21,5.6,3],[15.5,15.5,3.2,4],[19.2,7.8,1.4,5],[17.9,10.6,1.4,5],[10.1,17.4,1.4,5],[7.6,18.3,1.4,5],[8.9,8.9,1.3,5],[11.1,11.1,1.3,5]];
function arSkyGarden(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arSkyOut(o);return;}
  // the cherry tree on each start island: its crown may reach out past the edge of the island
  {const d=Math.hypot(fx-25.5,fz-3.5);if(d<2.7)for(let y=G+2;y<=G+7;y++)if((y-G-4.3)*(y-G-4.3)+d*d<2.7*2.7)S(y,B.CHERRY_LEAVES);}
  let I=null,bd=99;for(const q of SG_IS){const d=Math.hypot(fx-q[0],fz-q[1])/q[2];if(d<bd){bd=d;I=q;}}
  const edge=1+(arVN(fx,fz,3,3301)-0.5)*(I[3]===5?0.1:0.18);
  if(bd<edge){
    // the island: a cone of earth and stone under a grass top, roots hanging below
    const depth=Math.round((1-bd/edge)*I[2]*0.9+1+arVN(fx,fz,4,3302)*2.2);
    F(G-1-depth,G-4,hash3(qx,0,qz,3303)<0.15?B.MOSSY:B.STONE);F(G-3,G-2,B.DIRT);S(G-1,B.GRASS);
    if(depth>3&&hash3(qx,1,qz,3304)<0.12)S(G-2-depth,B.HANGING_ROOTS);
    const k=I[3],flower=()=>{if(hash3(qx,2,qz,3305)<0.16){const L=AR_FLOWERS();S(G,L[Math.floor(hash3(qx,3,qz,3306)*L.length)]);}};
    if(k===1){
      if(fx<1&&fz<1){F(G,G+2,B.QUARTZ_PILLAR);S(G+3,B.SEA_LANTERN);return;}
      if(r<2.1){S(G-1,B.SMOOTH_QUARTZ);S(G,B.WATER);return;}
      if(r<3.0){S(G,B.SMOOTH_QUARTZ);return;}
      // arches where the bridges come in
      if(qx===8&&qz<=2){if(qz===2)F(G,G+2,B.QUARTZ_PILLAR);S(G+3,B.SMOOTH_QUARTZ);S(G+4,B.LEAVES);return;}
      if(qz===8&&qx<=1){if(qx===1)F(G,G+2,B.QUARTZ_PILLAR);S(G+3,B.SMOOTH_QUARTZ);S(G+4,B.LEAVES);return;}
      const path=fz<2||fx<1;if(path){S(G-1,B.DIRT_PATH);return;}
      if(r>=5.6&&r<6.5&&Math.abs(fx-fz)>1.3){S(G,B.LEAVES);if(hash3(qx,4,qz,3307)<0.3)S(G+1,B.LEAVES);return;}
      flower();return;}
    if(k===2){
      if(fz<2&&fx<22.5){S(G-1,B.DIRT_PATH);return;}
      if(qx===25&&qz===3){F(G,G+3,B.CHERRY_LOG);S(G+4,B.CHERRY_LEAVES);return;}
      if(Math.hypot(fx-25.5,fz-3.5)>1.6)flower();return;}
    if(k===3){
      if(qx===2&&(qz===19||qz===23)){F(G,G+2,B.QUARTZ_PILLAR);S(G+3,B.SMOOTH_QUARTZ);return;}
      if(fx<3.5&&Math.abs(fz-21)<3.0){S(G+3,B.SMOOTH_QUARTZ);if(fx<1)S(G-1,B.DIRT_PATH);return;}
      if(fx<1){S(G-1,B.DIRT_PATH);return;}
      flower();return;}
    if(k===4){if(qx===15&&qz===15){F(G,G+1,B.OAK_FENCE);S(G+2,B.LANTERN);return;}flower();return;}
    return;}
  // the bridges: planks on beams
  if(fz<2&&fx>=8.5&&fx<17){S(G-1,B.SPRUCE_PLANKS);if(qx%3===0)S(G-2,B.SPRUCE_LOG);return;}
  if(fx<1&&fz>=8.5&&fz<16.5){S(G-1,B.SPRUCE_PLANKS);if(qz%3===0)S(G-2,B.SPRUCE_LOG);return;}
}
function arSkyOut(o){const{S,F,wx,wz}=o,G=AR.G;
  if(arVN(wx,wz,19,3311)>0.62)F(G-27,G-26,B.WP_CLOUD);
  const C=26,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const gx=cx0+i,gz=cz0+j;if(hash3(gx,0,gz,3312)>0.6)continue;
    const R=3+hash3(gx,1,gz,3313)*7,ix=gx*C+C/2+(hash3(gx,2,gz,3314)-0.5)*(C-2*R-2),iz=gz*C+C/2+(hash3(gx,3,gz,3315)-0.5)*(C-2*R-2);
    if(Math.hypot(ix,iz)<AR.BAR+R+5)continue;
    const d=Math.hypot(wx+0.5-ix,wz+0.5-iz)/R;if(d>=1)continue;
    const top=G-16+Math.round(hash3(gx,4,gz,3316)*42),depth=Math.round((1-d)*R*0.9+1+arVN(wx,wz,4,3317)*2);
    F(top-depth,top-3,B.STONE);F(top-2,top-1,B.DIRT);S(top,B.GRASS);
    // a tree on the bigger islands
    if(R>5.5){const tx=Math.floor(ix),tz=Math.floor(iz),dx=wx-tx,dz=wz-tz;
      if(!dx&&!dz){F(top+1,top+4,B.LOG);S(top+5,B.LEAVES);}
      else if(Math.abs(dx)<=2&&Math.abs(dz)<=2){const ad=Math.abs(dx)+Math.abs(dz);if(ad<=3)F(top+3,top+4,B.LEAVES);if(ad<=1)S(top+5,B.LEAVES);}}
    else if(hash3(wx,5,wz,3318)<0.1){const L=AR_FLOWERS();S(top+1,L[Math.floor(hash3(wx,6,wz,3319)*L.length)]);}
    return;}
}

// ================================================================ 砂漠の遺跡
// Sand and the ruins of a temple. In the middle a raised platform with an altar and a gold block, columns round it (some
// broken) and stone beams across their tops. Broken walls and a fallen pillar to hide behind, an oasis with palms on each
// side, cacti (they prick), dead bushes, a few dunes. Each start point has a sandstone pad and an obelisk behind it.
// Outside: dunes to the horizon, three pyramids, and a far oasis.
const DS_COLS=arKeyMap([[5,5,4],[2,5,4],[5,2,4],[6,4,2],[3,3,1],[6,6,2]]);
const DS_WALLS=arKeyMap([[15,10,3],[16,10,2],[17,10,3],[18,10,1],[19,10,2],[26,8,2],[26,9,3],[26,10,1],[26,12,2],[26,13,3]]);
const DS_CACTI=arKeyMap([[12,24,2],[27,17,3],[9,30,2],[21,27,2],[30,6,2]]);
const DS_PALMS=[[3,17],[2,24]],DS_PYR=[[0,-132,34],[112,96,20],[-110,-60,14]],DS_OASIS=[-86,64];
function arPalm(qx,qz,tx,tz,S,F,G){const dx=qx-tx,dz=qz-tz;if(Math.abs(dx)>3||Math.abs(dz)>3)return false;
  if(!dx&&!dz){F(G,G+4,B.JUNGLE_LOG);S(G+5,B.JUNGLE_LEAVES);return true;}
  const ax=Math.abs(dx),az=Math.abs(dz);
  if((dx===0||dz===0)&&ax+az<=3){S(ax+az===3?G+4:G+5,B.JUNGLE_LEAVES);return true;}
  if(ax===az&&ax<=2){S(ax===2?G+4:G+5,B.JUNGLE_LEAVES);return true;}
  return false;}
function arDesert(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arDesertOut(o);return;}
  S(0,B.BEDROCK);F(1,G-5,B.STONE);F(G-4,G-2,B.SANDSTONE);S(G-1,B.SAND);
  if(r>AR.R){if(r<=AR.WALL){const h=2+Math.floor(hash3(Math.floor(Math.atan2(fz,fx)*12),0,0,3401)*3);F(G,G+h-2,B.SANDSTONE);S(G+h-1,B.CUT_SANDSTONE);}return;}
  // the temple
  if(fx<8&&fz<8){S(G-1,B.SANDSTONE);S(G,fx<7&&fz<7?B.SMOOTH_SANDSTONE:B.CUT_SANDSTONE);
    if(fx<1&&fz<1){F(G+1,G+2,B.CHISELED_SANDSTONE);S(G+3,B.GOLD_BLOCK);return;}
    const c=DS_COLS.get(qx+','+qz);if(c){F(G+1,G+c[2],B.CUT_SANDSTONE);if(c[2]>=4)S(G+c[2]+1,B.CHISELED_SANDSTONE);return;}
    if((qz===5&&qx>=2&&qx<=5)||(qx===5&&qz>=2&&qz<=5))S(G+5,B.SMOOTH_SANDSTONE);
    return;}
  // the start pad and its obelisk
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,B.SMOOTH_SANDSTONE);return;}if(d<3.9){S(G-1,B.CUT_SANDSTONE);return;}}
  if(qx===26&&qz===3){F(G,G+2,B.CUT_SANDSTONE);S(G+3,B.CHISELED_SANDSTONE);S(G+4,B.GOLD_BLOCK);return;}
  // the oasis with its palms
  {const d=Math.hypot(fx,fz-20.5);
    for(const[tx,tz]of DS_PALMS)if(arPalm(qx,qz,tx,tz,S,F,G)){if(d<3.2){S(G-1,B.WATER);S(G-2,B.SAND);}else if(d<4.6)S(G-1,B.GRASS);return;}
    if(d<3.2){S(G-1,B.WATER);S(G-2,B.SAND);return;}
    if(d<4.6){S(G-1,B.GRASS);if(hash3(qx,0,qz,3402)<0.35)S(G,B.TALLGRASS);return;}}
  {const w=DS_WALLS.get(qx+','+qz);if(w){F(G,G+w[2]-1,B.SANDSTONE);if(w[2]>=3)S(G+w[2]-1,B.CUT_SANDSTONE);return;}}
  if(qz===20&&qx>=20&&qx<=24){S(G,B.CUT_SANDSTONE);return;}   // a fallen pillar
  if(qz===20&&qx===25){F(G,G+2,B.CUT_SANDSTONE);return;}
  {const c=DS_CACTI.get(qx+','+qz);if(c){F(G,G+c[2]-1,B.CACTUS);return;}}
  // a few low dunes, dead bushes
  const nearStart=Math.hypot(fx-22.5,fz)<6;
  if(r>10&&!nearStart){const v=arVN(fx,fz,7,3403);if(v>0.7){S(G,B.SAND);if(v>0.83)S(G+1,B.SAND);return;}}
  if(r>9&&!nearStart&&hash3(qx,1,qz,3404)<0.02)S(G,B.DEAD_BUSH);
}
function arDesertH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),ramp=Math.min(1,Math.max(0,(r-AR.BAR)/24));
  return AR.G-1+Math.round(ramp*(arVN(wx,wz,31,3411)*10+arVN(wx,wz,9,3412)*2.5));}
function arDesertOut(o){const{S,F,wx,wz}=o,G=AR.G;S(0,B.BEDROCK);
  let h=arDesertH(wx,wz);
  const od=Math.hypot(wx+0.5-DS_OASIS[0],wz+0.5-DS_OASIS[1]);if(od<14)h=Math.round(h+(G-1-h)*Math.min(1,(14-od)/5));
  F(1,h-5,B.STONE);F(h-4,h-1,B.SANDSTONE);S(h,B.SAND);
  for(const P of DS_PYR){const m=Math.max(Math.abs(wx+0.5-P[0]),Math.abs(wz+0.5-P[1]));if(m<P[2]){const top=G-1+Math.floor(P[2]-m);
    if(top>h){const step=Math.floor(P[2]-m);F(h+1,top,B.SANDSTONE);S(top,P[2]-m<1.5?B.GOLD_BLOCK:step%4===0?B.CUT_SANDSTONE:B.SMOOTH_SANDSTONE);}return;}}
  if(od<7.5){S(h,B.WATER);S(h-1,B.SAND);return;}
  if(od<10){S(h,B.GRASS);const a=Math.atan2(wz+0.5-DS_OASIS[1],wx+0.5-DS_OASIS[0]);
    for(let k=0;k<5;k++){const pa=k/5*Math.PI*2+0.4,tx=Math.floor(DS_OASIS[0]+Math.cos(pa)*8.6),tz=Math.floor(DS_OASIS[1]+Math.sin(pa)*8.6);if(arPalm(wx,wz,tx,tz,S,F,h+1))return;}
    if(hash3(wx,0,wz,3413)<0.3)S(h+1,B.TALLGRASS);return;}
  if(hash3(wx,1,wz,3414)<0.012)S(h+1,B.DEAD_BUSH);else if(hash3(wx,2,wz,3415)<0.004)F(h+1,h+2,B.CACTUS);
}

// ================================================================ 桜の神社
// A shrine garden in spring. In the middle a vermilion hall on a stone platform, open on every side, under a roof of
// dark tiles (an offering box inside, lanterns hanging at the eaves). On the path from each start point a tunnel of
// four torii, on the cross path one big torii between two bamboo groves, a koi pond with an arched bridge in each
// corner of the inner garden, stone lanterns, cherry trees round the outer garden with petals on the ground and in the
// air, a bell house at each end of the cross path. A white wall with a tiled top. Outside: hills of cherry trees, a
// five-storey pagoda, a snow-capped mountain on the horizon.
const SH_TREES=[[26,12],[17,25],[6,29],[22,19]],SH_LANT=arKeyMap([[9,4],[17,4],[3,9],[3,17],[26,3],[28,7],[12,28]]);
const SH_MT=[-30,178,100,80],SH_PAG=[76,-64];
// a cherry tree: 2 where the trunk stands, 1 under the crown, 0 elsewhere
function arCherry(qx,qz,tx,tz,S,F,G){const dx=qx-tx,dz=qz-tz;if(dx>3||dx<-3||dz>3||dz<-3)return 0;
  const d=Math.hypot(dx,dz);let k=0;
  if(!dx&&!dz){F(G,G+4,B.CHERRY_LOG);k=2;}
  for(let y=G+4;y<=G+7;y++){const e=((y-G-5.3)/1.9)**2+(d/3.4)**2;
    if(e<1&&!(k===2&&y<=G+4)&&!(e>0.78&&hash3(qx,y,qz,3501)<0.4)){S(y,B.CHERRY_LEAVES);if(!k)k=1;}}
  return k;}
function arShrine(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arShrineOut(o);return;}
  S(0,B.BEDROCK);F(1,G-4,B.STONE);F(G-3,G-2,B.DIRT);S(G-1,arVN(fx,fz,5,3502)<0.18?B.MOSS:B.GRASS);
  if(r>AR.R){if(r<=AR.WALL){S(G,B.STONEBRICK);S(G+1,B.CALCITE);S(G+2,B.DS_TILES);}return;}
  // the hall
  if(qx<=6&&qz<=5){S(G,qx===6||qz===5?B.P_ANDESITE_SLAB:B.P_ANDESITE);
    if((qx===5||qx===2)&&qz===4){F(G+1,G+4,B.CONCRETE_RED);}
    else{if(qz===4&&qx<=5||qx===5&&qz<=4)S(G+4,B.CONCRETE_RED);
      if((qx===3&&qz===4)||(qx===5&&qz===2))S(G+3,B.LANTERN);
      if(!qx&&!qz)S(G+1,B.DARK_OAK_PLANKS);}
    S(G+5,B.DS_TILES);if(qx<=5&&qz<=3)S(G+6,B.DS_TILES);if(qx<=4&&qz<=1)S(G+7,B.DS_TILES);if(qx===4&&!qz)S(G+8,B.GOLD_BLOCK);
    return;}
  // the start pad, the bell houses
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,B.P_ANDESITE);return;}if(d<3.9){S(G-1,B.STONEBRICK);return;}}
  if(qx<=3&&qz>=26&&qz<=30){if(qx<=2&&qz>=27&&qz<=29){S(G-1,B.P_ANDESITE);if(qx===2&&qz!==28)F(G,G+3,B.DARK_OAK_LOG);if(!qx&&qz===28)S(G+3,B.BELL);}
    S(G+4,B.DS_TILES);if(qx<=2&&qz>=27&&qz<=29)S(G+5,B.DS_TILES);return;}
  // the torii: a tunnel of four on the path from the start point, one big one on the cross path
  if((qx===10||qx===12||qx===14||qx===16)&&qz<=4){
    if(qz===2)F(G,G+4,B.CONCRETE_RED);else if(qz<2)S(G+3,B.CONCRETE_RED);
    if(qz<=3)S(G+4,B.CONCRETE_RED);S(G+5,B.CONCRETE_BLACK);if(qz<=1)S(G-1,B.GRAVEL);return;}
  if(qz===12&&qx<=5){if(qx===3)F(G,G+5,B.CONCRETE_RED);else if(qx<3)S(G+4,B.CONCRETE_RED);
    if(qx<=4)S(G+5,B.CONCRETE_RED);S(G+6,B.CONCRETE_BLACK);if(qx<=1)S(G-1,B.GRAVEL);return;}
  // stone lanterns
  if(SH_LANT.has(qx+','+qz)){S(G,B.P_ANDESITE);S(G+1,B.ANDESITE_WALL);S(G+2,B.LANTERN);S(G+3,B.ANDESITE_SLAB);return;}
  // the koi ponds and their arched bridges
  {const d=Math.hypot(fx-11.5,fz-11.5);
    if(d<4.3&&Math.abs(fz-11.5)<1.6){const a=Math.abs(fx-11.5);
      if(d<3.4){S(G-1,B.WATER);S(G-2,B.WATER);S(G-3,B.CLAY);}
      if(a<2.5){S(G,B.CHERRY_PLANKS);S(G+1,B.CHERRY_P_SLAB);}else if(a<3.5)S(G,B.CHERRY_PLANKS);else S(G,B.CHERRY_P_SLAB);return;}
    if(d<3.4){S(G-1,B.WATER);S(G-2,B.WATER);S(G-3,B.CLAY);return;}
    if(d<4.1){S(G-1,B.MOSSY);if(hash3(qx,0,qz,3503)<0.22)S(G,B.MOSSY);return;}}
  // bamboo groves either side of the cross path
  if(qx>=4&&qx<=8&&qz>=14&&qz<=19&&r<19.6){S(G-1,B.PODZOL);const h=hash3(qx,1,qz,3504);if(h<0.55)F(G,G+3+Math.floor(h*7),B.BAMBOO);return;}
  // gravel paths
  if((qz<=1&&fx>=7.5)||(qx<=1&&fz>=6.5)){S(G-1,B.GRAVEL);return;}
  // cherry trees, petals under them, flowers elsewhere
  let shade=false;for(const[tx,tz]of SH_TREES){const k=arCherry(qx,qz,tx,tz,S,F,G);if(k===2)return;if(k)shade=true;}
  if(shade){if(hash3(qx,2,qz,3505)<0.4)S(G,B.CARPET_PINK);return;}
  if(hash3(qx,3,qz,3506)<0.03){const L=AR_FLOWERS();S(G,L[Math.floor(hash3(qx,4,qz,3507)*L.length)]);}
}
function arShrineH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),ramp=Math.min(1,Math.max(0,(r-AR.BAR)/34));
  let h=AR.G-1+Math.round(ramp*(arVN(wx,wz,29,3511)*15+arVN(wx,wz,8,3512)*3));
  const d=Math.hypot(wx+0.5-SH_MT[0],wz+0.5-SH_MT[1]);if(d<SH_MT[2])h=Math.max(h,AR.G-1+Math.round(SH_MT[3]*Math.pow(1-d/SH_MT[2],1.35)));
  return h;}
function arShrineOut(o){const{S,F,r,wx,wz}=o,G=AR.G;S(0,B.BEDROCK);
  // the pagoda: five storeys, vermilion and dark wood in turn, each under its own roof, a spire on top
  {const m=Math.max(Math.abs(wx+0.5-SH_PAG[0]),Math.abs(wz+0.5-SH_PAG[1]));
    if(m<6){const base=arShrineH(SH_PAG[0],SH_PAG[1]);F(1,base-1,B.STONE);S(base,B.P_ANDESITE);
      for(let k=0;k<5;k++){const y=base+1+k*5;if(m<3.6-k*0.45)F(y,y+3,k%2?B.DARK_OAK_PLANKS:B.CONCRETE_RED);if(m<5.6-k*0.5)S(y+4,B.DS_TILES);}
      if(m<1){F(base+26,base+29,B.CHAIN);S(base+30,B.GOLD_BLOCK);}
      return;}}
  const h=arShrineH(wx,wz);F(1,h-4,B.STONE);F(h-3,h-1,B.DIRT);
  if(h>G+54){S(h,B.SNOW);return;}
  if(h>G+38){S(h,arVN(wx,wz,5,3518)<0.5?B.STONE:B.ANDESITE);return;}
  S(h,B.GRASS);
  if(r>44&&h<G+30){const C=9,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=cx0+i,cz=cz0+j;if(hash3(cx,0,cz,3513)>0.5)continue;
      const tx=cx*C+2+Math.floor(hash3(cx,1,cz,3514)*5),tz=cz*C+2+Math.floor(hash3(cx,2,cz,3515)*5);if(Math.abs(wx-tx)>3||Math.abs(wz-tz)>3)continue;
      if(Math.hypot(tx+0.5,tz+0.5)<44)continue;const th=arShrineH(tx,tz)+1;
      const SS=(y,id)=>{if(y>h)S(y,id);},FF=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)SS(y,id);};
      if(arCherry(wx,wz,tx,tz,SS,FF,th))return;}}
  if(hash3(wx,3,wz,3516)<0.03){const L=AR_FLOWERS();S(h+1,L[Math.floor(hash3(wx,4,wz,3517)*L.length)]);}
}

// ================================================================ ジャングルの遺跡
// Deep jungle round an overgrown stepped temple. The temple in the middle climbs in three steps to a roofed altar with
// an emerald idol; a shallow river runs across the arena between the two sides (a raised plank bridge where it meets
// the ring of start points, stepping stones nearer the temple); giant jungle trees roof the sky with leaves; broken
// pillars, bamboo along the banks, ferns, bushes and melons; a mossy wall grown over with leaves. Light rain, fireflies.
// Outside: jungle hills, the river running on to the horizon, an old stepped pyramid among the trees.
const JG_TREES=[[12,7],[6,15],[28,12],[16,27],[5,30]];
const JG_RUINS=arKeyMap([[16,3,4],[16,6,2],[9,12,2],[3,18,3],[27,6,3],[21,19,2],[12,26,4],[13,26,2]]);
const JG_ZIG=[-104,-76,24];
// a jungle tree: 2 where the trunk stands, 1 under the crown
function arJungleTree(qx,qz,tx,tz,S,F,G,big){const dx=qx-tx,dz=qz-tz,R=big?4.3:3.2;if(Math.abs(dx)>R||Math.abs(dz)>R)return 0;
  const d=Math.hypot(dx,dz),top=G+(big?8:6);let k=0;
  if(!dx&&!dz){F(G,top,B.JUNGLE_LOG);k=2;}
  const L=(y,rr)=>{if(d<rr&&!(d>rr-0.9&&hash3(qx,y,qz,3601)<0.35)&&!(k===2&&y<=top)){S(y,B.JUNGLE_LEAVES);if(!k)k=1;}};
  L(top,R);L(top+1,R-1.1);L(top+2,R-2.4);if(big)L(G+4,2.1);
  return k;}
function arJungle(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arJungleOut(o);return;}
  S(0,B.BEDROCK);F(1,G-4,B.STONE);F(G-3,G-2,B.DIRT);
  {const n=arVN(fx,fz,6,3602);S(G-1,n<0.2?B.MOSS:n>0.74?B.PODZOL:B.GRASS);}
  if(r>AR.R){if(r<=AR.WALL){F(G,G+1,hash3(qx,0,qz,3603)<0.4?B.MOSSY_STONEBRICK:B.STONEBRICK);if(hash3(qx,1,qz,3604)<0.6)S(G+2,B.JUNGLE_LEAVES);}return;}
  // the temple: three steps up to an altar under a roof on four posts
  const m=Math.max(fx,fz);
  if(m<7.5){const h=m<3.5?2:m<5.5?1:0,v=hash3(qx,h,qz,3605);
    F(G,G+h,v<0.45?B.MOSSY_STONEBRICK:v<0.75?B.STONEBRICK:v<0.9?B.CRACKED_STONEBRICK:B.MOSSY);
    if(m<1){S(G+3,B.CHISELED_STONEBRICK);S(G+4,B.EMERALD_BLOCK);}
    if(qx===2&&qz===2)F(G+3,G+5,B.MOSSY_STONEBRICK);
    if(m<4){S(G+6,B.MOSSY_STONEBRICK);if(m<2.5&&hash3(qx,2,qz,3606)<0.7)S(G+7,B.JUNGLE_LEAVES);}
    if(qx===6&&qz===6)S(G+1,B.LANTERN);
    return;}
  // giant trees (their crowns reach over the river too)
  let shade=false;for(const[tx,tz]of JG_TREES){const k=arJungleTree(qx,qz,tx,tz,S,F,G,true);if(k===2)return;if(k)shade=true;}
  // the river: a raised bridge on the ring of start points, stepping stones nearer the temple
  if(qx<=1){
    if(qz>=20&&qz<=24){S(G-1,B.WATER);S(G-2,B.SAND);S(G,B.JUNGLE_PLANKS);if(qz===20||qz===24)S(G+1,B.JUNGLE_FENCE);return;}
    if(qz===12||qz===13){S(G-1,B.MOSSY);S(G-2,B.STONE);return;}
    S(G-1,B.WATER);S(G-2,B.SAND);S(G-3,B.SAND);return;}
  if(qx===2&&qz>=20&&qz<=24){S(G,B.JUNGLE_P_SLAB);return;}
  // the start pad and its lamp
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,B.STONEBRICK);return;}if(d<3.9){S(G-1,B.CHISELED_STONEBRICK);return;}}
  if(qx===26&&qz===3){F(G,G+1,B.MOSSY_STONEBRICK_WALL);S(G+2,B.LANTERN);return;}
  // broken pillars
  {const c=JG_RUINS.get(qx+','+qz);if(c){F(G,G+c[2]-1,hash3(qx,4,qz,3607)<0.5?B.MOSSY_STONEBRICK:B.CRACKED_STONEBRICK);return;}}
  // bamboo and mud along the banks (not on the ring of start points)
  const ring=r>19.4&&r<24.6;
  if(qx<=3&&fz>8&&!ring){if(qx===2)S(G-1,B.MUD);const h=hash3(qx,5,qz,3608);if(h<0.32){F(G,G+3+Math.floor(h*12),B.BAMBOO);return;}}
  // bushes, ferns, melons
  const nearStart=Math.hypot(fx-22.5,fz)<6;if(nearStart)return;
  const h=hash3(qx,6,qz,3609);
  if(h<0.045&&r>9){S(G,B.JUNGLE_LEAVES);if(h<0.015&&!ring)S(G+1,B.JUNGLE_LEAVES);return;}
  if(h<0.05)S(G,B.MELON);else if(h<0.17)S(G,shade?B.FERN:B.TALLGRASS);
}
function arJungleH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),ramp=Math.min(1,Math.max(0,(r-AR.BAR)/30));
  let h=ramp*(arVN(wx,wz,27,3611)*20+arVN(wx,wz,7,3612)*3);
  const rv=Math.abs(wx+0.5)-2;if(rv<12)h*=Math.max(0,rv)/12;   // the river valley
  return AR.G-1+Math.round(h);}
function arJungleOut(o){const{S,F,r,wx,wz}=o,G=AR.G;S(0,B.BEDROCK);
  const h=arJungleH(wx,wz);F(1,h-4,B.STONE);F(h-3,h-1,B.DIRT);
  if(Math.abs(wx+0.5)<2){S(G-1,B.WATER);S(G-2,B.SAND);S(G-3,B.SAND);return;}
  // the old pyramid: steps two blocks high, a shrine on top
  {const m=Math.max(Math.abs(wx+0.5-JG_ZIG[0]),Math.abs(wz+0.5-JG_ZIG[1]));
    if(m<JG_ZIG[2]){const base=G-1,top=base+2+Math.floor((JG_ZIG[2]-m)/2)*2,v=hash3(wx,0,wz,3613);
      if(top>h)F(h+1,top,v<0.5?B.MOSSY_STONEBRICK:v<0.8?B.STONEBRICK:B.MOSSY);
      if(m<2.6){const t=Math.max(top,h);F(t+1,t+3,m<1.6?B.CHISELED_STONEBRICK:B.MOSSY_STONEBRICK);S(t+4,m<1?B.EMERALD_BLOCK:B.MOSSY_STONEBRICK_SLAB);}
      else if(hash3(wx,1,wz,3614)<0.18)S(Math.max(top,h)+1,B.JUNGLE_LEAVES);
      return;}}
  S(h,B.GRASS);
  if(r>43){const C=8,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=cx0+i,cz=cz0+j;if(hash3(cx,0,cz,3615)>0.62)continue;
      const tx=cx*C+1+Math.floor(hash3(cx,1,cz,3616)*6),tz=cz*C+1+Math.floor(hash3(cx,2,cz,3617)*6);if(Math.abs(wx-tx)>4||Math.abs(wz-tz)>4)continue;
      if(Math.hypot(tx+0.5,tz+0.5)<43||Math.abs(tx+0.5)<4)continue;const th=arJungleH(tx,tz)+1;
      const SS=(y,id)=>{if(y>h)S(y,id);},FF=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)SS(y,id);};
      if(arJungleTree(wx,wz,tx,tz,SS,FF,th,hash3(cx,3,cz,3618)<0.35))return;}}
  const f=hash3(wx,2,wz,3619);if(f<0.05)S(h+1,B.JUNGLE_LEAVES);else if(f<0.16)S(h+1,B.FERN);
}

// ================================================================ 港の倉庫街
// A dockyard in the morning mist. Shipping containers in every colour make walls and steps (climb onto them from the
// crates beside them), a yellow gantry crane straddles the middle with a pallet hanging from its hook, painted lines on
// the concrete, street lamps, a basin of sea water at each end of the cross path with a wooden pier and bollards.
// Outside: the open sea, a cargo ship piled with containers, a lighthouse on a rock, warehouses along the far shore.
const HB_CONT=[[9,4,14,6,0,'RED'],[4,9,6,14,0,'BLUE'],[4,9,6,11,2,'YELLOW'],[10,10,14,12,0,'ORANGE'],[24,8,29,10,0,'GREEN'],[24,8,26,10,2,'WHITE'],[24,15,26,20,0,'LIGHT_BLUE'],[13,22,18,24,0,'PURPLE']];
const HB_CRATES=[[15,5,0,1],[5,15,0,1],[5,12,2,1],[15,11,0,1],[30,9,0,1],[27,9,2,1],[23,18,0,2],[22,18,0,1],[22,14,0,1],[19,23,0,1],[12,23,0,1],[17,25,0,1]];
const HB_LAMPS=arKeyMap([[18,6],[6,18],[30,4],[11,29],[19,26]]);
const HB_LH=[66,-60],HB_SHIP=[-18,88],HB_COLS=['RED','BLUE','YELLOW','ORANGE','GREEN','WHITE','LIGHT_BLUE','PURPLE','CYAN','LIME','GRAY','BROWN'];
function arHarbor(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arHarborOut(o);return;}
  S(0,B.BEDROCK);F(1,G-5,B.STONE);F(G-4,G-2,B.COBBLE);
  S(G-1,arVN(fx,fz,7,3801)<0.3?B.P_ANDESITE:B.SMOOTH_STONE);
  if(r>AR.R){if(r<=AR.WALL){F(G,G+1,B.CONCRETE_GRAY);S(G+2,B.SMOOTH_STONE_SLAB);}return;}
  // the basins with their piers
  if(fz>25.5&&fx<10&&r<32.5){
    if(qx===0&&fz<31){S(G-1,B.SPRUCE_PLANKS);F(G-4,G-2,qz%3===0?B.SPRUCE_LOG:B.WATER);S(G-5,B.SAND);if(qz===30){F(G,G+1,B.SPRUCE_FENCE);S(G+2,B.LANTERN);}return;}
    F(G-4,G-1,B.WATER);S(G-5,B.SAND);return;}
  if(fz>24.5&&fx<11&&r<33.5){S(G-1,B.STONEBRICK);if((qx+qz)%4===0&&qx>0)S(G,B.P_BLACKSTONE_WALL);return;}
  // the start pad: hazard stripes round it, a lamp behind
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,B.CONCRETE_LIGHT_GRAY);return;}if(d<3.9){S(G-1,(qx+qz)%2?B.CONCRETE_YELLOW:B.CONCRETE_BLACK);return;}}
  if(qx===26&&qz===3||HB_LAMPS.has(qx+','+qz)){F(G,G+2,B.DARK_OAK_FENCE);S(G+3,B.LANTERN);return;}
  // the gantry crane: four legs, two girders, the trolley, the chain and the pallet on the hook
  if(qx===7&&qz===3){F(G,G+9,B.CONCRETE_YELLOW);S(G+10,B.CONCRETE_YELLOW);return;}
  if((qz===3&&qx<=7)||(qx===7&&qz<=3))S(G+10,B.CONCRETE_YELLOW);
  if(qx<=1&&qz<=3)S(G+11,B.CONCRETE_BLACK);
  if(!qx&&!qz)F(G+6,G+10,B.CHAIN);
  if(qx<=1&&qz<=1)F(G+4,G+5,B.STRIP_OAK_WOOD);
  // painted lines: a cross under the crane, hazard squares round its legs, lanes along the paths
  if(qx>=6&&qx<=8&&qz>=2&&qz<=4)S(G-1,(qx+qz)%2?B.CONCRETE_YELLOW:B.CONCRETE_BLACK);
  else if(r<6&&qx===qz)S(G-1,B.CONCRETE_YELLOW);
  else if((qz===0&&qx%3!==0&&fx>8&&fx<18.5)||(qx===0&&qz%3!==0&&fz>8&&fz<22))S(G-1,B.CONCRETE_WHITE);
  // the containers, stacked two high in places, ribbed along their length, doors at the ends
  for(const c of HB_CONT){if(qx<c[0]||qx>c[2]||qz<c[1]||qz>c[3])continue;const alongX=c[2]-c[0]>c[3]-c[1];
    const end=alongX?(qx===c[0]||qx===c[2]):(qz===c[1]||qz===c[3]),rib=(alongX?qx:qz)%2;
    F(G+c[4],G+c[4]+1,end?B.IRON_BLOCK:rib?B['TC_'+c[5]]:B['CONCRETE_'+c[5]]);}
  // crates and bales to climb from
  for(const c of HB_CRATES)if(c[0]===qx&&c[1]===qz)F(G+c[2],G+c[2]+c[3]-1,hash3(qx,1,qz,3802)<0.35?B.HAY:B.STRIP_OAK_WOOD);
}
function arHarborOut(o){const{S,F,r,wx,wz}=o,G=AR.G,ax=wx+0.5,az=wz+0.5;S(0,B.BEDROCK);
  // the quay the yard stands on, its edge lined with bollards
  if(r<46){F(1,G-5,B.STONE);F(G-4,G-2,B.COBBLE);S(G-1,r>44.6?B.STONEBRICK:B.SMOOTH_STONE);if(r>44.6&&hash3(wx,0,wz,3811)<0.1)S(G,B.P_BLACKSTONE_WALL);return;}
  // the far shore: a quay with warehouses
  if(az<-118+arVN(wx,0,40,3812)*8){F(1,G,B.STONE);S(G,B.SMOOTH_STONE);
    const C=16,cx=Math.floor(wx/C),cz=Math.floor(wz/C),lx=wx-cx*C,lz=wz-cz*C,w=8+Math.floor(hash3(cx,0,cz,3813)*5);
    if(cz*C+C<-122&&lx>=2&&lx<2+w&&lz>=2&&lz<12){const hb=6+Math.floor(hash3(cx,1,cz,3814)*14),col=HB_COLS[Math.floor(hash3(cx,2,cz,3815)*HB_COLS.length)];
      F(G+1,G+hb,(lx===2||lx===1+w||lz===2||lz===11)?B['CONCRETE_'+col]:B.CONCRETE_GRAY);if(hash3(cx,3,cz,3816)<0.5)S(G+hb+1,B.SMOOTH_STONE_SLAB);}
    return;}
  // the sea
  const bed=G-7-Math.round(Math.min(1,(r-46)/30)*6+arVN(wx,wz,13,3817)*3);
  F(1,bed-1,B.STONE);S(bed,B.SAND);F(bed+1,G-1,B.WATER);
  // the lighthouse on its rock
  {const d=Math.hypot(ax-HB_LH[0],az-HB_LH[1]);
    if(d<10){const rock=G-1+Math.round((1-d/10)*4+arVN(wx,wz,3,3818)*2);if(rock>=G-1){F(bed,rock,B.STONE);S(rock,d<7?B.P_ANDESITE:B.STONE);}
      const t0=G+3;if(d<4.3)S(t0+22,B.CONCRETE_WHITE);
      if(d<3.2){for(let y=Math.max(rock+1,G);y<t0+22;y++)S(y,Math.floor((y-t0)/4)%2?B.CONCRETE_RED:B.CONCRETE_WHITE);
        F(t0+23,t0+25,d<1.7?B.GLOWSTONE:B.GLASS);S(t0+26,B.CONCRETE_RED);if(d<1.7)S(t0+27,B.CONCRETE_RED);}
      return;}}
  // the cargo ship: a red hull below the water, black above, a deck piled with containers, the bridge and funnel aft
  {const dx=ax-HB_SHIP[0],dz=Math.abs(az-HB_SHIP[1]),w=dx>16?7.5*(34-dx)/18:dx<-32?0:7.5;
    if(dz<w){F(G-4,G-1,B.TC_RED);F(G,G+2,B.CONCRETE_BLACK);S(G+3,dz>w-1.1?B.CONCRETE_BLACK:B.CONCRETE_GRAY);if(dz>w-1.1){S(G+4,B.CONCRETE_BLACK);return;}
      if(dx<-24&&dx>=-31&&dz<6){F(G+4,G+11,B.CONCRETE_WHITE);S(G+12,B.GLASS);S(G+13,B.CONCRETE_WHITE);if(dx<-27.5&&dx>=-30&&dz<1.6)F(G+14,G+18,dz<0.6?B.CONCRETE_BLACK:B.TC_RED);return;}
      if(dx>=-22&&dx<14&&dz<6){const cell=Math.floor((dx+22)/6.5),row=Math.floor((az-HB_SHIP[1]+6)/3);if((dx+22)-cell*6.5<6){
        const n=1+Math.floor(hash3(cell,row,0,3819)*3);for(let lv=0;lv<n;lv++)F(G+4+lv*2,G+5+lv*2,B['CONCRETE_'+HB_COLS[Math.floor(hash3(cell,row,lv,3820)*HB_COLS.length)]]);}}
      return;}}
}

// ================================================================ ネザーの要塞
// A fortress in the nether, split down the middle: one half crimson (red nylium, crimson fungi), the other warped
// (blue). In the middle a portal frame of obsidian round a pane of violet glass; stairs climb from the middle to two
// long nether-brick bridges that run from end to end on either side (walk along the top, or underneath between the
// piers), each ending in a fortified platform with steps down. Giant fungi, blackstone ruins, glowstone in the floor,
// soul lanterns, drifting spores. Outside: netherrack hills, lakes of lava, and fortress bridges striding across.
const NT_FUNGI=[[14,6],[4,18],[24,14],[20,24]];
const NT_RUINS=arKeyMap([[17,10,3],[18,10,2],[16,11,1],[27,6,3],[28,7,2],[15,22,3],[16,22,2],[3,12,2],[3,13,1]]);
// a giant fungus, crimson or warped: 2 where the stem stands, 1 under the cap
function arFungus(qx,qz,tx,tz,S,F,G,cr){const dx=qx-tx,dz=qz-tz;if(dx>3||dx<-3||dz>3||dz<-3)return 0;const d=Math.hypot(dx,dz);let k=0;
  const W=cr?B.NETHER_WART_BLOCK:B.WARPED_WART_BLOCK;
  if(!dx&&!dz){F(G,G+5,cr?B.CRIMSON_STEM:B.WARPED_STEM);k=2;}
  if(d<2.7){S(G+6,W);if(!k)k=1;}
  if(d<1.7)S(G+7,W);
  if(d>=1.7&&d<2.7&&hash3(qx,6,qz,3704)<0.7)S(G+5,hash3(qx,7,qz,3705)<0.25?B.SHROOMLIGHT:W);
  return k;}
function arNether(o){const{S,F,r,fx,fz,qx,qz,ax}=o,G=AR.G,cr=ax<0;
  if(r>AR.BAR+0.2){arNetherOut(o);return;}
  S(0,B.BEDROCK);F(1,G-2,B.NETHERRACK);
  {const n=arVN(fx,fz,5,3701);S(G-1,n<0.22?B.NETHERRACK:n>0.8?B.SOUL_SOIL:cr?B.CRIMSON_NYLIUM:B.WARPED_NYLIUM);if(hash3(qx,0,qz,3702)<0.016)S(G-1,B.GLOWSTONE);}
  if(r>AR.R){if(r<=AR.WALL){F(G,G+1,B.NETHER_BRICKS);if(hash3(Math.floor(Math.atan2(fz,fx)*24),0,0,3703)<0.5)S(G+2,cr?B.RED_NETHER_BRICKS:B.NETHER_BRICKS);}return;}
  // the stairs from the middle up to the bridges
  if(qz<=1&&qx>=4&&qx<=6){F(G,G+qx-4,B.NETHER_BRICKS);return;}
  // the bridges: a deck on piers, a low wall along both edges (open where the stairs arrive)
  if(qx>=7&&qx<=11&&qz<=24){S(G+2,B.NETHER_BRICKS);
    if((qx===7||qx===11)&&!(qx===7&&qz<=2))S(G+3,B.NETHER_BRICKS_WALL);
    if(qz%7===3)F(G,G+1,B.NETHER_BRICKS);
    return;}
  // the platforms at their ends, and the steps down from them
  if(qx>=6&&qx<=12&&qz>=25&&qz<=29){F(G,G+2,B.NETHER_BRICKS);
    if((qx===6||qx===12||qz===29)&&(qx+qz)%2===0&&!(qx===12&&qz>=26&&qz<=27))S(G+3,B.NETHER_BRICKS);
    if(qx===9&&qz===28)S(G+3,B.SOUL_LANTERN);
    return;}
  if(qz>=26&&qz<=27&&qx>=13&&qx<=14){F(G,G+14-qx,B.NETHER_BRICKS);return;}
  // the middle: a floor of two kinds of brick, the portal frame, four lamps
  if(r<6.6){S(G-1,(qx+qz)%2?B.NETHER_BRICKS:B.RED_NETHER_BRICKS);
    if(qx===0&&qz<=2){if(qz===2)F(G,G+5,B.OBSIDIAN);else{S(G,B.OBSIDIAN);F(G+1,G+4,B.SGLASS_PURPLE);S(G+5,B.OBSIDIAN);}return;}
    if(qx===4&&qz===4){F(G,G+1,B.NETHER_BRICKS_WALL);S(G+2,B.SHROOMLIGHT);}
    return;}
  // the start pad and its lamp
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,cr?B.CRIMSON_PLANKS:B.WARPED_PLANKS);return;}if(d<3.9){S(G-1,B.CHISELED_NETHER_BRICKS);return;}}
  if(qx===26&&qz===3){F(G,G+1,B.NETHER_BRICKS_WALL);S(G+2,B.SOUL_LANTERN);return;}
  {const c=NT_RUINS.get(qx+','+qz);if(c){F(G,G+c[2]-1,hash3(qx,1,qz,3706)<0.5?B.BLACKSTONE:B.CRACKED_PB_BRICKS);return;}}
  for(const[tx,tz]of NT_FUNGI){const k=arFungus(qx,qz,tx,tz,S,F,G,cr);if(k===2)return;}
  // roots and little fungi on the nylium
  const h=hash3(qx,2,qz,3707);if(h<0.05&&r>8){const g=cr?(h<0.012?B.CRIMSON_FUNGUS:B.CRIMSON_ROOTS):(h<0.012?B.WARPED_FUNGUS:B.WARPED_ROOTS);S(G,g);}
}
function arNetherH(wx,wz){const r=Math.hypot(wx+0.5,wz+0.5),ramp=Math.min(1,Math.max(0,(r-AR.BAR)/26));
  const v=arVN(wx,wz,24,3711),ridge=1-Math.abs(arVN(wx,wz,41,3712)*2-1);
  return AR.G-1+Math.round(ramp*(v*v*30+ridge*ridge*22-7+arVN(wx,wz,6,3713)*3));}
function arNetherOut(o){const{S,F,r,wx,wz}=o,G=AR.G,ax=wx+0.5,az=wz+0.5;S(0,B.BEDROCK);
  const h=arNetherH(wx,wz);
  if(h<G-2){F(1,h,B.NETHERRACK);F(h+1,G-3,B.LAVA);}
  else{const steep=Math.max(Math.abs(arNetherH(wx+1,wz)-h),Math.abs(arNetherH(wx,wz+1)-h))>=2;F(1,h-1,B.NETHERRACK);
    const n=arVN(wx,wz,9,3714);S(h,steep?(n<0.5?B.NETHERRACK:B.BASALT):n<0.18?B.SOUL_SAND:ax<0?B.CRIMSON_NYLIUM:B.WARPED_NYLIUM);
    if(h>G+18&&hash3(wx,0,wz,3715)<0.03)F(h+1,h+1+Math.floor(hash3(wx,1,wz,3716)*2),B.GLOWSTONE);
    else if(!steep&&r>44){const C=10,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=cx0+i,cz=cz0+j;if(hash3(cx,0,cz,3717)>0.4)continue;
        const tx=cx*C+2+Math.floor(hash3(cx,1,cz,3718)*6),tz=cz*C+2+Math.floor(hash3(cx,2,cz,3719)*6);if(Math.abs(wx-tx)>3||Math.abs(wz-tz)>3)continue;
        const th=arNetherH(tx,tz);if(th<G-2||Math.hypot(tx+0.5,tz+0.5)<44)continue;
        const SS=(y,id)=>{if(y>h)S(y,id);},FF=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)SS(y,id);};
        if(arFungus(wx,wz,tx,tz,SS,FF,th+1,tx<0))break;}}}
  // fortress bridges striding over the land: one east to west, one north to south
  const BR=(across,along)=>{const a=Math.abs(across);if(a>=2.6)return;S(G+14,B.NETHER_BRICKS);if(a>=1.9)S(G+15,B.NETHER_BRICKS_WALL);
    const k=((along%18)+18)%18;if(k<2.2)F(Math.min(h,G-3),G+13,B.NETHER_BRICKS);};
  if(Math.abs(az-80)<2.6)BR(az-80,ax);else if(Math.abs(ax+86)<2.6)BR(ax+86,az);
}

// ================================================================ エンドの浮島
// An island of end stone hanging in a black and violet void. In the middle a purpur dais with an obsidian obelisk and
// an amethyst crystal, a ring of purpur floating high above it; round it twelve obsidian spires topped with end rods;
// a purpur tower in each corner with steps up to a battlemented top; violet glass stalks; paths of end bricks; sparks
// drifting up. Outside: nothing but the void, with smaller islands at every height, some with towers or spires.
const EN_SPIRES=[[13,5,9],[5,13,11],[10,10,7]];
function arEnd(o){const{S,F,r,fx,fz,qx,qz}=o,G=AR.G;
  if(r>AR.BAR+0.2){arEndOut(o);return;}
  const depth=8+Math.round(Math.max(0,AR.BAR+2-r)*0.55+arVN(fx,fz,4,3901)*3);
  F(G-1-depth,G-2,B.END_STONE);S(G-1,hash3(qx,0,qz,3902)<0.012?B.OBSIDIAN:B.END_STONE);
  if(r>AR.R){if(r<=AR.WALL){F(G,G+1,B.END_BRICKS);S(G+2,B.PURPUR_SLAB);}return;}
  if(r>=6&&r<7)S(G+9,B.PURPUR_PILLAR);   // the floating ring
  // the dais and the obelisk with its crystal
  if(r<5.2){S(G,r<4.2?B.PURPUR:B.PURPUR_SLAB);if(fx<1&&fz<1){F(G+1,G+4,B.OBSIDIAN);S(G+5,B.AMETHYST);S(G+6,B.END_ROD);}return;}
  // the spires
  for(const[tx,tz,h]of EN_SPIRES){const dx=qx-tx,dz=qz-tz;if(dx<-1||dx>1||dz<-1||dz>1)continue;F(G,G+h-1,B.OBSIDIAN);if(!dx&&!dz)S(G+h,B.END_ROD);return;}
  // the towers and their steps
  if(qx>=22&&qx<=26&&qz>=15&&qz<=19){F(G,G+3,B.PURPUR);const corner=(qx===22||qx===26)&&(qz===15||qz===19);
    if(corner){S(G+4,B.PURPUR_PILLAR);S(G+5,B.END_ROD);}else if((qx===26||qz===19)&&(qx+qz)%2===0)S(G+4,B.PURPUR_PILLAR);return;}
  if(qx===21&&qz>=15&&qz<=18){F(G,G+qz-15,B.END_BRICKS);return;}
  // the start pad and its lamp
  {const d=Math.hypot(fx-22.5,fz);if(d<3.2){S(G-1,B.PURPUR);return;}if(d<3.9){S(G-1,B.END_BRICKS);return;}}
  if(qx===26&&qz===3){F(G,G+1,B.PURPUR_PILLAR);S(G+2,B.END_ROD);return;}
  // paths of end bricks
  if((qz<=1&&fx>5&&fx<19)||(qx<=1&&fz>5)){S(G-1,B.END_BRICKS);return;}
  // violet glass stalks
  const ring=r>19.4&&r<24.6,h=hash3(qx,1,qz,3903);
  if(!ring&&r>9&&h<0.022&&Math.hypot(fx-22.5,fz)>6){const n=1+Math.floor(h*120);F(G,G+n-1,B.PURPUR_PILLAR);S(G+n,B.SGLASS_MAGENTA);}
}
function arEndOut(o){const{S,F,wx,wz}=o,G=AR.G;
  const C=30,cx0=Math.floor(wx/C),cz0=Math.floor(wz/C);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const gx=cx0+i,gz=cz0+j;if(hash3(gx,0,gz,3911)>0.55)continue;
    const R=3+hash3(gx,1,gz,3912)*8,ix=gx*C+C/2+(hash3(gx,2,gz,3913)-0.5)*(C-2*R-2),iz=gz*C+C/2+(hash3(gx,3,gz,3914)-0.5)*(C-2*R-2);
    if(Math.hypot(ix,iz)<AR.BAR+R+6)continue;
    const dd=Math.hypot(wx+0.5-ix,wz+0.5-iz),d=dd/R;if(d>=1)continue;
    const top=G-22+Math.round(hash3(gx,4,gz,3915)*50),depth=Math.round((1-d)*R*1.1+1+arVN(wx,wz,4,3916)*2);
    F(top-depth,top,B.END_STONE);
    const kind=hash3(gx,5,gz,3917);
    if(R>6&&kind<0.45){const m=Math.max(Math.abs(wx+0.5-ix),Math.abs(wz+0.5-iz)),th=8+Math.round(hash3(gx,6,gz,3918)*14);
      if(m<2.6)F(top+1,top+th,B.PURPUR);if(m<3.6)S(top+th+1,B.PURPUR_SLAB);if(m<0.8)S(top+th+2,B.END_ROD);}
    else if(kind<0.8&&dd<1.5)F(top+1,top+5+Math.round(hash3(gx,7,gz,3919)*9),B.OBSIDIAN);
    return;}
}

// ================================================================ the rules of every arena
// nothing the arena is made of can be broken (mining) or blown up (70_game.js explode), only what the players put down
function arenaKeep(x,y,z){if(!world||!world.arena||y<0||y>=H)return false;const m=world.edits.get(ckey(x>>4,z>>4));return!(m&&m.has(bidx(x&15,y,z&15)));}
{const _mt=miningTick;miningTick=function(dt){if(world&&world.arena&&target&&!target.ent&&arenaKeep(target.x,target.y,target.z)){mining.active=false;return;}return _mt.apply(this,arguments);};}
// the look: sky, fog, the biome (snow falls in the snow fort, the oasis grass is dry), the castle only in the castle arena
{const _sky=skyState;skyState=function(){const b=_sky.apply(this,arguments);if(world&&world.arena&&curDim===0){const M=arenaMapOf(world);if(M.sky){const[z,h,k]=M.sky;b.zen=mixc(b.zen,z,k);b.hor=mixc(b.hor,h,k);}}return b;};}
{const _sd=skyDim;skyDim=function(){if(world&&world.arena&&curDim===0){const M=arenaMapOf(world);if(M.skyDim)return M.skyDim;}return _sd.apply(this,arguments);};}
{const _wf=wpFog;wpFog=function(s,e,col,special,under){if(world&&world.arena&&!special&&!under){const M=arenaMapOf(world);if(M.fog)return[s,Math.min(e,M.fogE||e),M.fog.slice(),1];}return _wf.apply(this,arguments);};}
{const _ba=World.prototype.biomeAt;World.prototype.biomeAt=function(x,z){if(this.arena&&this.dim===0){const M=AR_MAPS[this.arenaMap|0];if(M&&M.biome!==undefined)return M.biome;}return _ba.apply(this,arguments);};}
{const _dc=drawCastleMesh;drawCastleMesh=function(all){if(world&&world.arena&&(world.arenaMap|0)>0)return;return _dc.apply(this,arguments);};}
if(sfx&&sfx.rainTick){const _rt=sfx.rainTick;sfx.rainTick=function(){if(world&&world.arena&&arenaMapOf(world).snow)return;return _rt.apply(this,arguments);};}
// the time of day and the weather of the map
function arenaApply(){if(!world||!world.arena)return;const M=arenaMapOf(world);dayTime=M.time;
  if(typeof weather!=='undefined'){const rn=M.snow?0.5:M.rain||0;weather.kind=rn?'rain':'clear';weather.rain=rn;weather.thunder=0;weather.t=1e9;}}

// ---- the match: the map is picked as the room opens, can change between matches, travels to the other player
{const _ds=duelSetup;duelSetup=function(host){if(host&&world&&world.arena&&world.arenaMap===undefined)world.arenaMap=arenaPick(-1);const r=_ds.apply(this,arguments);arenaApply();return r;};}
{const _dr=duelReset;duelReset=function(){const r=_dr.apply(this,arguments);arenaApply();return r;};}
{const _nm=duelNewMatch;duelNewMatch=function(){const r=_nm.apply(this,arguments);
  if(DUEL.host&&DUEL.played&&world&&world.arena&&(settings.duelMap==null||settings.duelMap==='random'))world.arenaMap=arenaPick(world.arenaMap|0);
  DUEL.played=false;return r;};}
// (the map travels in the host's match state now: 89i_duel.js dmApply)
// ---- every start point on firm ground. In the drop-in battle the start points go round a ring at any angle, so one
// could fall on water, lava, a cactus or (in the sky garden) on nothing at all. Such a start point slides along the ring
// (and a little in or out) to the nearest good spot. It is worked out from the map's own plan, not from the blocks
// loaded, so it comes out the same on every machine and before the ground there has been made.
function arColTop(M,wx,wz){const col=new Array(H).fill(0),ax=wx+0.5,az=wz+0.5,r=Math.hypot(ax,az),fx=Math.abs(ax),fz=Math.abs(az);
  const S=(y,id)=>{if(y>=0&&y<H)col[y]=id;},F=(y0,y1,id)=>{for(let y=Math.max(0,y0);y<=y1&&y<H;y++)col[y]=id;};
  M.col({S,F,r,wx,wz,ax,az,fx,fz,qx:fx-0.5,qz:fz-0.5,G:AR.G});
  for(let y=AR.TOP-1;y>0;y--){const b=col[y];if(!b||b===B.BARRIER)continue;if(SOLID[b]||LIQUID[b]||b===B.CACTUS)return{y,b};}
  return null;}
function arSpotOK(M,x,z){
  for(const[ox,oz]of[[0,0],[0.34,0.34],[-0.34,0.34],[0.34,-0.34],[-0.34,-0.34]]){const t=arColTop(M,Math.floor(x+ox),Math.floor(z+oz));
    if(!t||LIQUID[t.b]||t.b===B.CACTUS||t.b===B.MAGMA||BLOCKS[t.b]&&BLOCKS[t.b].hot||t.y<AR.G-2||t.y>AR.G+2)return false;}
  return true;}
const AR_SPOTS=new Map();
{const _sp=dmSpawn;dmSpawn=function(i,n,r){const s=_sp.apply(this,arguments);
  const mi=world&&world.arena?(world.arenaMap|0):-1,M=AR_MAPS[mi];if(!M||!M.col)return s;
  const key=mi+':'+s.pos[0]+':'+s.pos[2];let v=AR_SPOTS.get(key);
  if(!v){const x0=s.pos[0],z0=s.pos[2]-0.5,a0=Math.atan2(z0,x0),R0=Math.hypot(x0,z0);v=[x0,z0];
    search:for(let k=0;k<=14;k++)for(const sg of k?[1,-1]:[1])for(const dR of[0,-1.5,1.5]){const a=a0+sg*k*0.05,R=R0+dR,x=Math.round(Math.cos(a)*R*100)/100,z=Math.round(Math.sin(a)*R*100)/100;
      if(arSpotOK(M,x,z+0.5)){v=[x,z];break search;}}
    AR_SPOTS.set(key,v);}
  return{pos:[v[0],s.pos[1],v[1]+0.5],yaw:Math.atan2(-v[0],v[1])};};}
// what drifts in the air of a map: cherry petals on the wind, fireflies over the jungle floor, spores in the nether
// (red over the crimson half, blue over the warped), violet sparks rising over the end
MODHOOK.tex.push(()=>{
  const radial=(name,cols,R)=>sprite(name,S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);for(let i=0;i<cols.length;i++)if(d<R[i]){S.set(x,y,cols[i]);break;}}});
  sprite('AR_PETAL',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const u=(x-7.5)*0.8+(y-7.5)*0.6,v=-(x-7.5)*0.6+(y-7.5)*0.8,d=(u/6.8)**2+(v/4.3)**2;
    if(d<1)S.set(x,y,d>0.6?[234,138,176]:u<-1.2&&v<0.5?[255,228,238]:[250,184,208]);}});
  radial('AR_GLOW_Y',[[252,255,200],[214,250,112],[140,204,58]],[2.2,4.3,6.2]);
  radial('AR_SPORE_R',[[255,120,110],[214,52,58],[140,26,40]],[2.0,4.2,5.8]);
  radial('AR_SPORE_C',[[170,255,236],[64,222,200],[30,140,150]],[2.0,4.2,5.8]);
  sprite('AR_SPARK',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const ax=Math.abs(x-7.5),ay=Math.abs(y-7.5);
    if(ax+ay<3.1)S.set(x,y,ax+ay<1.6?[255,236,255]:[214,150,255]);else if((ax<0.6&&ay<7)||(ay<0.6&&ax<7))S.set(x,y,ax+ay<4.6?[214,150,255]:[150,84,222]);}});
});
const AR_FX={
  petal:{rate:12,make(p){const a=Math.random()*6.283,d=Math.random()*15;particles.push({x:p.pos[0]+Math.cos(a)*d-5,y:p.pos[1]+2+Math.random()*7,z:p.pos[2]+Math.sin(a)*d,
    vx:0.8+Math.random()*0.5,vy:-0.5-Math.random()*0.3,vz:(Math.random()-0.5)*0.3,life:7,tile:T.AR_PETAL,u:0,v:0,s:0.045+Math.random()*0.03,full:true,ph:Math.random()*6.283,
    fn:(q,dt)=>{q.ph+=dt*2.4;q.x+=(q.vx+Math.sin(q.ph)*0.5)*dt;q.y+=(q.vy+Math.cos(q.ph*1.3)*0.18)*dt;q.z+=(q.vz+Math.cos(q.ph*0.7)*0.45)*dt;if(q.y<AR.G-0.9)q.life=0;}});}},
  firefly:{rate:5,make(p){const a=Math.random()*6.283,d=3+Math.random()*16;particles.push({x:p.pos[0]+Math.cos(a)*d,y:AR.G+0.4+Math.random()*3,z:p.pos[2]+Math.sin(a)*d,
    life:3+Math.random()*3,tile:T.AR_GLOW_Y,u:0,v:0,s:0.035,s0:0.03+Math.random()*0.02,full:true,glow:true,ph:Math.random()*6.283,hx:Math.random()*6.283,
    fn:(q,dt)=>{q.ph+=dt*(1.5+Math.sin(q.hx)*0.5);q.hx+=dt*0.7;q.x+=Math.cos(q.hx)*0.5*dt;q.z+=Math.sin(q.hx*1.3)*0.5*dt;q.y+=Math.sin(q.ph*0.8)*0.25*dt;
      q.s=q.s0*Math.max(0.15,Math.sin(q.ph*2.2)*0.5+0.6)*Math.min(1,q.life);}});}},
  spore:{rate:14,make(p){const a=Math.random()*6.283,d=1+Math.random()*18,x=p.pos[0]+Math.cos(a)*d;particles.push({x,y:p.pos[1]-1+Math.random()*8,z:p.pos[2]+Math.sin(a)*d,
    life:4+Math.random()*3,tile:x<0?T.AR_SPORE_R:T.AR_SPORE_C,u:0,v:0,s:0.018+Math.random()*0.016,full:true,glow:true,ph:Math.random()*6.283,
    fn:(q,dt)=>{q.ph+=dt*1.6;q.x+=Math.sin(q.ph)*0.3*dt;q.z+=Math.cos(q.ph*0.8)*0.3*dt;q.y+=(Math.sin(q.ph*0.5)*0.12-0.12)*dt;if(q.life<0.8)q.s*=Math.exp(-2*dt);}});}},
  spark:{rate:10,make(p){const a=Math.random()*6.283,d=2+Math.random()*18;particles.push({x:p.pos[0]+Math.cos(a)*d,y:AR.G-0.5+Math.random()*4,z:p.pos[2]+Math.sin(a)*d,
    life:3+Math.random()*2.5,tile:T.AR_SPARK,u:0,v:0,s:0.03+Math.random()*0.025,full:true,glow:true,ph:Math.random()*6.283,
    fn:(q,dt)=>{q.ph+=dt*3;q.y+=(0.55+Math.sin(q.ph)*0.15)*dt;q.x+=Math.sin(q.ph*0.6)*0.2*dt;q.z+=Math.cos(q.ph*0.5)*0.2*dt;if(q.life<1)q.s*=Math.exp(-2.5*dt);}});}},
};
// per frame: falling off the sky garden, embers over the volcano, light snow and rain, what drifts in the air, the map's name before a round
XMOD_TICK.push(dt=>{
  if(!world||!world.arena||state==='title'||state==='loading')return;
  const M=arenaMapOf(world),p=player;
  if(DUEL.on&&M.voidY!==undefined&&p.pos[1]<M.voidY){
    if(DUEL.spec){p.pos[1]=M.voidY+0.5;p.vel[1]=Math.max(0,p.vel[1]);}
    else if(DUEL.phase==='fight'){if(!p.dead&&p.hp>0)die('void');}
    else if(DUEL.phase!=='wait'&&DUEL.phase!=='count'&&DUEL.spawn){p.pos=[DUEL.spawn[0],AR.G+5,DUEL.spawn[2]];p.vel=[0,0,0];p.fall=0;}}
  {const rn=M.snow?0.55:M.rain;if(rn&&typeof weather!=='undefined'&&weather.rain>rn)weather.rain=rn;}
  if(M.fx&&!liteOn()&&curDim===0&&particles.length<700){const f=AR_FX[M.fx];if(f&&Math.random()<dt*f.rate)f.make(p);}
  if(M.embers&&curDim===0&&Math.random()<dt*16&&particles.length<760){const a=Math.random()*6.283,d=2+Math.random()*20,tile=T.HB_ember;
    if(tile!==undefined)particles.push({x:p.pos[0]+Math.cos(a)*d,y:AR.G+Math.random()*2.5,z:p.pos[2]+Math.sin(a)*d,vx:(Math.random()-0.5)*0.6,vy:0.5+Math.random()*0.9,vz:(Math.random()-0.5)*0.6,
      life:2.2+Math.random()*2,tile,u:0,v:0,s:0.022+Math.random()*0.03,full:true,glow:true,ph:Math.random()*6.283,fn:(q,dt)=>{q.ph+=dt*2.2;q.x+=(q.vx+Math.sin(q.ph)*0.35)*dt;q.y+=q.vy*dt;q.z+=(q.vz+Math.cos(q.ph*0.8)*0.35)*dt;if(q.life<0.8)q.s*=Math.exp(-2*dt);}});}
  if(DUEL.on&&DUEL.ui){let el=DUEL.ui.mapEl;if(!el){el=DUEL.ui.mapEl=document.createElement('div');el.id='duel-map';
      el.style.cssText='position:absolute;left:50%;top:calc(22% + 44px);transform:translateX(-50%);font-size:14px;color:#ffe6a8;background:rgba(0,0,0,.4);padding:3px 12px;border-radius:5px;white-space:nowrap;display:none';DUEL.ui.root.appendChild(el);}
    const show=DUEL.phase==='wait'||DUEL.phase==='count'||DUEL.phase==='inter',key=show?M.id:'';
    if(el._k!==key){el._k=key;el.style.display=show?'block':'none';if(show)el.innerHTML=ico(M.icon)+' マップ：'+M.name;}}
});
// ---- choosing the map, under the 1v1 button
(function(){const b=document.getElementById('mp-duel');if(!b||document.getElementById('mp-duel-map'))return;
  {const st=document.createElement('style');st.textContent='#mp-duel-map button{white-space:nowrap}@media (max-width:560px){#mp-duel-map button{white-space:normal;font-size:11px;line-height:1.25;padding-left:3px;padding-right:3px}}';document.head.appendChild(st);}
  const row=document.createElement('div');row.id='mp-duel-map';row.style.cssText='margin:8px 0 2px;text-align:left';
  const opts=[['random','ランダム','dice']].concat(AR_MAPS.map((M,i)=>[String(i),M.name,M.icon]));
  row.innerHTML='<div style="font-size:12px;color:#9ab;margin-bottom:4px">対戦のマップ（1v1・個人戦。ルームを作る人が選びます）</div><div class="seg" style="flex-wrap:wrap;gap:6px">'+
    opts.map(([v,n,ic])=>`<button class="small" data-v="${v}" style="flex:1 0 30%">${ico(ic)} ${n}</button>`).join('')+'</div>';
  {const fb=document.getElementById('mp-ffa'),after=fb&&fb.nextElementSibling&&fb.nextElementSibling.classList.contains('note')?fb.nextElementSibling:fb;if(after)after.after(row);else b.parentNode.insertBefore(row,b.nextSibling);}
  const sync=()=>{const cur=settings.duelMap==null?'random':String(settings.duelMap);for(const e of row.querySelectorAll('button'))e.classList.toggle('on',e.dataset.v===cur);};sync();
  for(const e of row.querySelectorAll('button'))e.onclick=()=>{settings.duelMap=e.dataset.v==='random'?'random':+e.dataset.v;saveSettings();sync();};
})();

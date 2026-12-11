// ================================================================ textures: biome woods & soils, the Nether, the End, command & special blocks, new items
const tnz=(c,r,a)=>{const d=(r()-0.5)*a;return[clamp(c[0]+d,0,255),clamp(c[1]+d,0,255),clamp(c[2]+d,0,255)];};
const speck=(base,dark,lite,pd,pl)=>(x,y,r)=>{const v=r();if(v<pd)return tnz(dark,r,8);if(v>1-pl)return tnz(lite,r,8);return tnz(base,r,10);};
const grassTop=(c)=>(x,y,r)=>{const v=r();if(v>0.93)return sh(c,0.78);if(v<0.05)return sh(c,1.18);return tnz(c,r,24);};
const grassSide=(c)=>(x,y,r)=>{const fr=3+((hash3(x,0,0,5)*3)|0);if(y<fr-1||(y<fr&&r()<0.55))return tnz(c,r,24);return dirtPix(x,y,r);};
function crossPlant(name,fn){paint(nt(name),(x,y,r)=>fn(x,y,r)||CLEAR);}
function buildTex2(){
  // ---- woods
  const wood=(k,bark,barkD,ring1,ring2,plank,leaf,hole)=>{P(k+'_LOG_SIDE',logSide(bark,barkD));P(k+'_LOG_TOP',logTop(ring1,ring2,bark));P(k+'_PLANKS',plankPix(plank));
    P(k+'_LEAVES',(x,y,r)=>{if(r()<hole)return CLEAR;const d=(r()-0.5)*40;const c=leaf;return[clamp(c[0]+d*0.5,0,255),clamp(c[1]+d,0,255),clamp(c[2]+d*0.5,0,255),255];});};
  wood('JUNGLE',[110,86,44],[78,60,30],[184,140,98],[160,118,80],[160,116,82],[46,138,30],0.16);
  wood('ACACIA',[104,98,90],[76,72,66],[196,104,56],[172,86,44],[176,94,52],[110,140,44],0.24);
  wood('DARK_OAK',[66,48,30],[44,32,20],[110,82,52],[88,64,40],[72,50,30],[34,84,22],0.18);
  wood('CHERRY',[60,36,46],[40,24,32],[226,174,170],[206,150,150],[226,170,164],[244,170,206],0.2);
  P('CRIMSON_STEM_SIDE',(x,y,r)=>{const v=hash3(x,y>>1,0,31);return tnz(v<0.3?[92,24,30]:v>0.85?[160,50,60]:[124,34,44],r,10);});
  P('CRIMSON_STEM_TOP',logTop([118,62,72],[96,50,58],[124,34,44]));P('CRIMSON_PLANKS',plankPix([114,52,74]));
  P('WARPED_STEM_SIDE',(x,y,r)=>{const v=hash3(x,y>>1,0,32);return tnz(v<0.3?[30,70,74]:v>0.85?[40,180,160]:[52,96,100],r,10);});
  P('WARPED_STEM_TOP',logTop([64,120,110],[52,98,92],[52,96,100]));P('WARPED_PLANKS',plankPix([44,112,104]));
  const sap=(name,leaf,stem)=>sprite(name,S=>{for(let y=9;y<15;y++)S.set(7,y,stem);S.set(8,14,stem);
    for(const[x,y]of[[5,4],[6,3],[7,2],[8,3],[9,4],[4,6],[5,5],[6,5],[7,4],[8,5],[9,5],[10,6],[5,7],[6,7],[7,6],[8,7],[9,7],[7,8],[6,8],[8,8],[11,5],[3,7]])S.set(x,y,sh(leaf,0.8+hash3(x,y,1,5)*0.4));});
  sap('SAPLING_JUNGLE',[56,150,38],[96,72,40]);sap('SAPLING_ACACIA',[120,150,50],[110,100,90]);sap('SAPLING_DARK_OAK',[40,96,28],[60,44,28]);sap('SAPLING_CHERRY',[240,170,204],[70,44,52]);
  // ---- soils & biome blocks
  const dry=[176,170,86],lush=[60,170,40],swamp=[96,116,58];
  P('GRASS_DRY_TOP',grassTop(dry));P('GRASS_DRY_SIDE',grassSide(dry));
  P('GRASS_LUSH_TOP',grassTop(lush));P('GRASS_LUSH_SIDE',grassSide(lush));
  P('GRASS_SWAMP_TOP',grassTop(swamp));P('GRASS_SWAMP_SIDE',grassSide(swamp));
  P('PODZOL_TOP',speck([110,74,36],[78,50,24],[146,104,54],0.2,0.1));P('PODZOL_SIDE',(x,y,r)=>y<3?speck([110,74,36],[78,50,24],[146,104,54],0.2,0.1)(x,y,r):dirtPix(x,y,r));
  P('MYCELIUM_TOP',speck([118,98,118],[92,74,92],[160,140,160],0.18,0.12));P('MYCELIUM_SIDE',(x,y,r)=>y<3||(y<4&&r()<0.5)?speck([118,98,118],[92,74,92],[160,140,160],0.18,0.12)(x,y,r):dirtPix(x,y,r));
  P('RED_SAND',speck([190,104,40],[160,84,32],[214,130,60],0.12,0.08));
  for(const[k,c]of[['ORANGE',[164,86,38]],['YELLOW',[186,134,36]],['RED',[144,62,46]],['WHITE',[210,178,162]],['BROWN',[96,64,46]]])P('TERRA_'+k,(x,y,r)=>tnz(hash3(x,y>>2,0,41)<0.08?sh(c,0.9):c,r,6));
  P('PACKED_ICE',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,42);return tnz(v<0.2?[150,184,236]:[170,200,244],r,8);});
  P('MUSH_CAP_R',(x,y,r)=>{const sp=hash3(x>>1,y>>1,0,43)<0.12;return sp?[236,230,222]:tnz([200,40,38],r,12);});
  P('MUSH_CAP_B',(x,y,r)=>tnz(hash3(x,y,0,44)<0.15?[130,96,70]:[150,112,82],r,10));
  P('MUSH_STEM',(x,y,r)=>tnz(hash3(x,y>>2,0,45)<0.2?[200,194,180]:[218,212,200],r,8));
  P('MELON_SIDE',(x,y,r)=>{const st=(x+((y*0.4)|0))%4<2;return tnz(st?[90,150,34]:[60,116,22],r,10);});P('MELON_TOP',(x,y,r)=>tnz(Math.hypot(x-7.5,y-7.5)<2?[120,120,40]:[96,148,38],r,10));
  P('PUMPKIN_SIDE',(x,y,r)=>{const st=x%4===0;return tnz(st?[176,92,14]:[220,124,26],r,10);});P('PUMPKIN_TOP',(x,y,r)=>Math.hypot(x-7.5,y-7.5)<2?[96,120,30]:tnz([212,118,24],r,10));
  for(const[k,c,c2]of[['TUBE',[52,86,208],[86,124,236]],['BRAIN',[208,92,150],[236,130,182]],['BUBBLE',[160,40,170],[196,80,210]],['FIRE',[200,46,48],[236,90,70]],['HORN',[212,190,50],[240,220,90]]])
    P('CORAL_'+k,(x,y,r)=>{const v=Math.sin(x*1.3+Math.sin(y*0.9)*2)+Math.cos(y*1.1);return tnz(v>0.4?c2:c,r,10);});
  crossPlant('FERN',(x,y,r)=>{const cx=7.5+Math.sin(y*0.4)*1.5;const dx=Math.abs(x-cx);if(y>3&&dx<(16-y)*0.45&&((x+y)%2===0||dx<0.8))return tnz([62,128,42],r,24);});
  crossPlant('FLOWER_PINK',(x,y,r)=>{if(y>=9&&Math.abs(x-7.5+Math.sin(y)*0.5)<0.7)return[70,120,40];const d=Math.hypot(x-7.5,y-6);if(d<3.2)return d<1.2?[250,220,120]:tnz([246,160,200],r,16);});
  crossPlant('BAMBOO',(x,y,r)=>{if(x>=6&&x<=9){if(y%5===0)return[110,150,40];return tnz(x===6?[110,170,52]:[90,150,40],r,8);}if(y%5===1&&(x===10||x===11||x===5))return[80,150,40];});
  // ---- the Nether
  P('NETHERRACK',(x,y,r)=>{const v=hash3(x>>1,y,0,51);return tnz(v<0.25?[96,36,36]:v>0.85?[142,62,58]:[116,46,44],r,14);});
  P('NETHER_BRICKS',(x,y,r)=>{const row=y>>2,off=row%2?4:0;if(y%4===3||(x+off)%8===7)return tnz([28,14,18],r,6);return tnz([58,28,34],r,8);});
  P('RED_NETHER_BRICKS',(x,y,r)=>{const row=y>>2,off=row%2?4:0;if(y%4===3||(x+off)%8===7)return tnz([52,4,6],r,6);return tnz([96,14,16],r,8);});
  P('SOUL_SAND',(x,y,r)=>{const fx=x%8,fy=y%8;const face=(fx===2||fx===5)&&fy===3||fy===5&&fx>=2&&fx<=5;return tnz(face?[54,40,32]:[86,66,54],r,12);});
  P('SOUL_SOIL',speck([78,60,48],[58,44,34],[100,80,64],0.2,0.1));
  P('GLOWSTONE',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,52);return tnz(v<0.3?[184,128,64]:v>0.7?[255,236,170]:[238,190,110],r,12);});
  P('QUARTZ_ORE',(x,y,r)=>{if(hash3(x>>1,y>>1,1,53)<0.18)return tnz([236,226,214],r,8);const v=hash3(x>>1,y,0,51);return tnz(v<0.25?[96,36,36]:[116,46,44],r,14);});
  P('NETHER_GOLD_ORE',(x,y,r)=>{if(hash3(x>>1,y>>1,2,54)<0.16)return tnz([250,206,60],r,10);const v=hash3(x>>1,y,0,51);return tnz(v<0.25?[96,36,36]:[116,46,44],r,14);});
  P('MAGMA',(x,y,r)=>{const v=Math.abs(Math.sin(x*0.9+Math.sin(y*0.7)*2)+Math.sin(y*1.1-x*0.3));return v<0.35?tnz([255,150,40],r,20):tnz([90,30,20],r,12);});
  P('BASALT_SIDE',(x,y,r)=>tnz(x%5===0?[56,56,62]:[80,80,88],r,10));P('BASALT_TOP',(x,y,r)=>tnz(Math.hypot(x-7.5,y-7.5)>6?[60,60,66]:[90,90,98],r,10));
  P('BLACKSTONE',speck([44,40,48],[28,26,32],[66,60,70],0.2,0.12));
  P('CRIMSON_NYLIUM_TOP',speck([150,28,30],[110,16,20],[190,60,50],0.2,0.1));
  P('CRIMSON_NYLIUM_SIDE',(x,y,r)=>{const fr=3+((hash3(x,0,0,55)*3)|0);if(y<fr)return tnz([150,28,30],r,16);const v=hash3(x>>1,y,0,51);return tnz(v<0.25?[96,36,36]:[116,46,44],r,14);});
  P('WARPED_NYLIUM_TOP',speck([40,124,110],[24,90,82],[70,170,140],0.2,0.1));
  P('WARPED_NYLIUM_SIDE',(x,y,r)=>{const fr=3+((hash3(x,0,0,56)*3)|0);if(y<fr)return tnz([40,124,110],r,16);const v=hash3(x>>1,y,0,51);return tnz(v<0.25?[96,36,36]:[116,46,44],r,14);});
  P('NETHER_WART_BLOCK',speck([126,14,14],[90,6,8],[160,34,30],0.25,0.12));
  P('WARPED_WART_BLOCK',speck([22,124,124],[12,90,92],[50,160,150],0.25,0.12));
  P('SHROOMLIGHT',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,57);return tnz(v<0.3?[220,120,50]:[252,180,90],r,12);});
  crossPlant('CRIMSON_FUNGUS',(x,y,r)=>{if(y>=8&&x>=7&&x<=8)return[200,170,110];if(y>=4&&y<8&&Math.abs(x-7.5)<4.2-(y-4)*0.3)return tnz([180,30,30],r,20);if(y===8&&(x===5||x===10))return[250,160,60];});
  crossPlant('WARPED_FUNGUS',(x,y,r)=>{if(y>=8&&x>=7&&x<=8)return[200,170,110];if(y>=4&&y<8&&Math.abs(x-7.5)<4.2-(y-4)*0.3)return tnz([30,140,130],r,20);if(y===8&&(x===5||x===10))return[250,160,60];});
  crossPlant('CRIMSON_ROOTS',(x,y,r)=>{const on=x%3===0||hash3(x,0,0,58)<0.3;if(on&&y>=16-3-((hash3(x,1,0,59)*9)|0))return tnz([170,26,40],r,20);});
  crossPlant('WARPED_ROOTS',(x,y,r)=>{const on=x%3===1||hash3(x,0,0,60)<0.3;if(on&&y>=16-3-((hash3(x,1,0,61)*9)|0))return tnz([36,160,140],r,20);});
  P('NETHER_PORTAL',(x,y,r)=>{const v=Math.sin(x*0.8+y*0.35)+Math.sin(y*0.9-x*0.5);const k=0.6+0.4*Math.sin(v*2);return[110*k+40,30*k+10,220*k+30,200];});
  // ---- the End
  P('END_STONE',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,62);return tnz(v<0.15?[200,200,140]:v>0.85?[236,236,184]:[220,222,160],r,10);});
  P('END_BRICKS',(x,y,r)=>{const row=y>>3,off=row%2?8:0;if(y%8===7||(x+off)%16===15)return tnz([180,182,128],r,6);return tnz([226,228,170],r,8);});
  P('PURPUR',(x,y,r)=>{const e=x%8===0||y%8===0;return tnz(e?[140,100,140]:[168,124,168],r,8);});
  P('END_FRAME_SIDE',(x,y,r)=>{if(y<4)return tnz([60,108,100],r,10);return tnz([222,226,176],r,10);});
  P('END_FRAME_TOP',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d<3.2)return tnz([40,72,66],r,8);if(d>6.5)return tnz([60,108,100],r,10);return tnz([220,224,174],r,10);});
  P('END_FRAME_EYE',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5)),e=Math.hypot(x-7.5,y-7.5);if(e<2.6)return e<1.1?[20,40,30]:tnz([70,200,150],r,14);if(d>6.5)return tnz([60,108,100],r,10);return tnz([220,224,174],r,10);});
  P('END_PORTAL',(x,y,r)=>{const s=hash3(x,y,0,63);if(s>0.94)return[170,230,240];if(s>0.9)return[60,120,140];return tnz([10,16,24],r,8);});
  P('DRAGON_EGG',(x,y,r)=>{const v=Math.sin(x*1.1+y*0.7)+Math.sin(y*1.3-x*0.9);return v>1.1?[90,220,210]:tnz([18,40,46],r,10);});
  // ---- command & special blocks (original designs: a dark panel with a glowing prompt)
  const cmdTex=(name,col)=>P(name,(x,y,r)=>{
    if(x===0||y===0||x===15||y===15)return sh(col,0.55);
    if(x===1||y===1||x===14||y===14)return[46,48,56];
    const pr=(y>=5&&y<=10)&&((x===4&&(y===5||y===10))||(x===5&&(y===6||y===9))||(x===6&&(y===7||y===8)));const cur=y===10&&x>=8&&x<=11;
    if(pr||cur)return sh(col,1.25);
    if((x+y)%7===0)return[58,60,70];return tnz([34,36,44],r,6);});
  cmdTex('CMD_IMPULSE',[230,140,50]);cmdTex('CMD_CHAIN',[80,210,140]);cmdTex('CMD_REPEAT',[160,110,240]);
  P('CMD_SIDE',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[70,72,80];if((y===7||y===8)&&x>2&&x<13)return[100,104,116];return tnz([40,42,50],r,6);});
  sprite('BARRIER',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d>5.2&&d<7.2)S.set(x,y,[220,30,30]);else if(d<=5.2&&Math.abs(x-y)<1.3)S.set(x,y,[220,30,30]);}});
  sprite('LIGHT_ICON',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-6);if(d<4.6)S.set(x,y,d<2?[255,255,230]:[255,236,120]);}
    for(let y=11;y<15;y++)for(let x=6;x<10;x++)S.set(x,y,y%2?[160,160,170]:[120,120,130]);});
  P('SPAWNER',(x,y,r)=>{const bar=x%4===0||y%4===0;if(bar)return tnz((x+y)%8===0?[110,110,124]:[60,62,72],r,8);return CLEAR;});
  P('BUTTON',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d<3.6)return d<2.6?[170,170,176]:[110,110,118];return stonePix(x,y,r);});
  P('BUTTON_ON',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d<3.6)return d<2.6?[255,90,70]:[180,40,40];return stonePix(x,y,r);});
  P('LEVER',(x,y,r)=>{if(x>=6&&x<=9&&y>=11&&y<=14)return[120,120,126];if(Math.abs((x-7.5)+(y-12)*0.55)<1&&y>=3&&y<12)return[140,104,64];if(y<4&&Math.abs(x-11)<1.6)return[90,90,96];return stonePix(x,y,r);});
  P('LEVER_ON',(x,y,r)=>{if(x>=6&&x<=9&&y>=11&&y<=14)return[120,120,126];if(Math.abs((x-7.5)-(y-12)*0.55)<1&&y>=3&&y<12)return[140,104,64];if(y<4&&Math.abs(x-4)<1.6)return[255,80,60];return stonePix(x,y,r);});
  P('REDSTONE_BLOCK',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,64);return tnz(v<0.25?[150,14,10]:v>0.8?[255,60,40]:[200,26,18],r,12);});
  P('REDSTONE_LAMP',(x,y,r)=>{const e=x%5===0||y%5===0;return tnz(e?[60,40,30]:[110,70,44],r,8);});
  P('REDSTONE_LAMP_ON',(x,y,r)=>{const e=x%5===0||y%5===0;return tnz(e?[150,90,40]:[255,210,130],r,10);});
  // ---- items
  sprite('FLINT_STEEL',S=>{for(let i=0;i<7;i++){S.set(3+i,12-i,[150,152,160]);S.set(4+i,12-i,[110,112,120]);}for(const[x,y]of[[10,5],[11,4],[11,5],[12,6]])S.set(x,y,[180,182,190]);
    shadeFill(S,[[9,10],[10,10],[11,10],[9,11],[10,11],[11,11],[10,12],[11,12],[12,11],[12,12]],[60,60,66]);});
  sprite('SHEARS',S=>{for(let i=0;i<6;i++){S.set(5+i,3+i,[210,212,220]);S.set(10-i,3+i,[180,182,190]);}
    for(const[x,y]of[[4,10],[5,11],[4,12],[3,11],[11,10],[12,11],[11,12],[10,11]])S.set(x,y,[200,60,40]);});
  sprite('BONE',S=>{for(let i=0;i<8;i++)S.set(4+i,11-i,[236,232,214]);for(const[x,y]of[[3,11],[3,12],[4,12],[12,3],[12,4],[11,3]])S.set(x,y,[248,246,232]);});
  sprite('BONE_MEAL',S=>{for(let y=5;y<13;y++)for(let x=4;x<12;x++)if(Math.hypot(x-7.5,(y-9)*1.3)<4&&hash3(x,y,1,65)<0.8)S.set(x,y,[240,240,236]);});
  sprite('FEATHER',S=>{for(let i=0;i<10;i++){S.set(3+i,13-i,[200,200,200]);if(i>1){S.set(4+i,13-i,[244,244,244]);S.set(3+i,12-i,[236,236,236]);}}});
  sprite('LEATHER',S=>{const p=[];for(let y=3;y<13;y++)for(let x=3;x<13;x++)if(Math.abs(x-7.5)+Math.abs(y-8)*0.7<6)p.push([x,y]);shadeFill(S,p,[150,86,50]);});
  const meat=(name,c,bone)=>sprite(name,S=>{const p=[];for(let y=4;y<12;y++)for(let x=3;x<12;x++)if(Math.hypot(x-7,(y-8)*1.25)<4.4)p.push([x,y]);shadeFill(S,p,c);if(bone)for(const[x,y]of[[11,11],[12,12],[13,12],[12,13]])S.set(x,y,[240,236,220]);});
  meat('BEEF',[200,60,58],true);meat('COOKED_BEEF',[120,70,40],true);meat('MUTTON',[210,80,80],false);meat('COOKED_MUTTON',[140,84,50],false);
  meat('CHICKEN',[240,190,170],true);meat('COOKED_CHICKEN',[200,140,70],true);meat('RABBIT',[220,150,130],false);meat('COOKED_RABBIT',[160,100,60],false);
  const fishI=(name,c,c2)=>sprite(name,S=>{for(let x=3;x<12;x++){const w=Math.round(2.6*Math.sin((x-3)/9*Math.PI));for(let y=8-w;y<=8+w;y++)S.set(x,y,y<8?c2:c);}for(const[x,y]of[[12,6],[12,10],[13,5],[13,11],[12,8]])S.set(x,y,c2);S.set(5,7,[20,20,20]);});
  fishI('COD',[180,160,120],[150,130,96]);fishI('COOKED_COD',[210,180,130],[170,140,90]);fishI('SALMON',[200,90,70],[160,70,60]);fishI('COOKED_SALMON',[210,130,90],[170,96,64]);
  sprite('EGG',S=>{for(let y=3;y<14;y++)for(let x=4;x<12;x++){const dx=(x-7.5)/3.6,dy=(y-8.8)/(y<8.8?5.2:4.4);if(dx*dx+dy*dy<1)S.set(x,y,x<7&&y<8?[252,248,236]:[226,212,186]);}});
  sprite('INK_SAC',S=>{for(let y=4;y<13;y++)for(let x=4;x<12;x++)if(Math.hypot(x-7.5,(y-8.5)*0.9)<4)S.set(x,y,hash3(x,y,2,66)<0.2?[70,60,90]:[30,26,40]);});
  sprite('SPIDER_EYE',S=>{for(let y=4;y<13;y++)for(let x=4;x<12;x++){const d=Math.hypot(x-7.5,y-8.5);if(d<4)S.set(x,y,d<1.6?[40,0,0]:[180,30,40]);}});
  sprite('GUNPOWDER',S=>{for(let y=6;y<14;y++)for(let x=3;x<13;x++)if(Math.abs(x-7.5)<6-(13-y)*0.7&&hash3(x,y,3,67)<0.8)S.set(x,y,hash3(x,y,4,68)<0.4?[60,60,60]:[100,100,104]);});
  sprite('SLIMEBALL',S=>{for(let y=4;y<13;y++)for(let x=4;x<12;x++){const d=Math.hypot(x-7.5,y-8.5);if(d<4)S.set(x,y,d<2&&x<8&&y<8?[200,255,170]:[110,200,90]);}});
  sprite('GOLD_NUGGET',S=>{for(const[x,y]of[[6,7],[7,7],[8,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9],[9,6],[5,8]])S.set(x,y,x+y<14?[255,236,120]:[220,170,40]);});
  sprite('QUARTZ_ITEM',S=>{for(let y=3;y<13;y++)for(let x=5;x<11;x++)if(Math.abs(x-7.5)<2.6-Math.abs(y-8)*0.2)S.set(x,y,x<8?[250,246,240]:[214,206,196]);});
  sprite('GLOWSTONE_DUST',S=>{for(let y=6;y<14;y++)for(let x=3;x<13;x++)if(Math.abs(x-7.5)<6-(13-y)*0.7&&hash3(x,y,5,69)<0.8)S.set(x,y,hash3(x,y,6,70)<0.4?[200,150,60]:[255,220,120]);});
  sprite('SHADOW_PEARL',S=>{for(let y=4;y<13;y++)for(let x=4;x<12;x++){const d=Math.hypot(x-7.5,y-8.5);if(d<4)S.set(x,y,d<1.4?[230,250,255]:d<2.6?[70,150,170]:[24,60,74]);}});
  sprite('FLAME_POWDER',S=>{for(let y=6;y<14;y++)for(let x=3;x<13;x++)if(Math.abs(x-7.5)<6-(13-y)*0.7&&hash3(x,y,7,71)<0.8)S.set(x,y,hash3(x,y,8,72)<0.4?[255,120,30]:[255,200,60]);});
  sprite('FLAME_ROD',S=>{for(let i=0;i<10;i++){S.set(3+i,12-i,[255,170,50]);S.set(4+i,12-i,[220,110,30]);}S.set(13,2,[255,240,160]);});
  sprite('GUIDE_EYE',S=>{for(let y=4;y<13;y++)for(let x=4;x<12;x++){const d=Math.hypot(x-7.5,y-8.5);if(d<4)S.set(x,y,d<1.2?[10,20,20]:d<2.6?[60,210,150]:[30,110,90]);}});
  sprite('CRYSTAL_ITEM',S=>{for(let y=2;y<15;y++){const w=y<8?(y-2)*0.7:(14-y)*0.6;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)S.set(x,y,x<8?[200,250,255]:[120,200,230]);}});
  // projectiles & weather
  sprite('FIREBALL',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d<6.5)S.set(x,y,d<2.5?[255,250,200]:d<4.5?[255,170,40]:[200,60,20]);}});
  sprite('SNOWBALL',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d<5)S.set(x,y,x+y<14?[250,252,255]:[210,220,236]);}});
  sprite('POTION',S=>{for(let y=6;y<14;y++)for(let x=4;x<12;x++)if(Math.hypot(x-7.5,(y-10)*1.1)<4)S.set(x,y,x<7&&y<10?[220,160,255]:[150,70,200]);for(let y=2;y<6;y++)for(let x=6;x<10;x++)S.set(x,y,y===2?[140,100,60]:[200,220,240]);});
  sprite('RAIN',S=>{for(const[x,y0]of[[2,0],[7,5],[12,2],[4,9],[10,11],[14,7]])for(let k=0;k<4;k++)S.set(x,y0+k,[150,180,230]);});
  sprite('SNOWFLAKE',S=>{for(const[x,y]of[[2,2],[9,4],[13,10],[5,12],[11,1],[1,8],[7,9]]){S.set(x,y,[255,255,255]);S.set(x+1,y,[240,244,255]);S.set(x,y+1,[240,244,255]);}});
}

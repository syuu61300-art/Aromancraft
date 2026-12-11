// ================================================================ textures: colour families, woods, stones, plants, crops, workshop blocks (original pixel art)
const COLORS16=[['WHITE','白',[234,236,236]],['ORANGE','橙',[240,118,20]],['MAGENTA','赤紫',[190,68,180]],['LIGHT_BLUE','空色',[58,176,218]],['YELLOW','黄',[248,198,40]],
  ['LIME','黄緑',[112,186,26]],['PINK','桃',[238,140,172]],['GRAY','灰',[62,68,72]],['LIGHT_GRAY','薄灰',[142,142,134]],['CYAN','青緑',[22,138,146]],['PURPLE','紫',[122,42,172]],
  ['BLUE','青',[52,56,158]],['BROWN','茶',[114,72,40]],['GREEN','緑',[84,108,28]],['RED','赤',[160,38,34]],['BLACK','黒',[22,22,26]]];
const WOODS=[ // key, Japanese name, plank colour, bark, bark dark, ring1, ring2, leaf colour (null: leaves exist already)
  ['OAK','オーク',[166,132,80]],['SPRUCE','トウヒ',[118,84,52]],['BIRCH','シラカバ',[212,190,130]],['JUNGLE','ジャングル',[160,116,82]],['ACACIA','アカシア',[176,94,52]],
  ['DARK_OAK','ダークオーク',[72,50,30]],['MANGROVE','マングローブ',[118,52,46],[84,66,44],[62,48,32],[140,64,56],[118,52,46],[72,130,40]],['CHERRY','サクラ',[226,170,164]],
  ['PALE_OAK','ペールオーク',[226,218,210],[96,90,86],[70,66,62],[230,222,214],[208,198,190],[158,164,150]],['BAMBOO','竹',[196,176,80]],['CRIMSON','真紅',[114,52,74]],['WARPED','歪んだ',[44,112,104]]];
const mixc3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const apx=(tile,x,y)=>{const tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16,i=((ty+(y&15))*AT+tx+(x&15))*4;return[ATLAS[i],ATLAS[i+1],ATLAS[i+2],ATLAS[i+3]];};
function buildTex4(){
  // ---- sixteen colours
  for(const[k,,c]of COLORS16){
    P('CONCRETE_'+k,(x,y,r)=>tnz(c,r,5));
    P('POWDER_'+k,(x,y,r)=>{const v=r();return tnz(v<0.25?mixc3(c,[255,255,255],0.25):v>0.85?sh(c,0.8):mixc3(c,[200,190,170],0.12),r,14);});
    const tc=mixc3(sh(c,0.82),[150,92,66],0.42);P('TC_'+k,(x,y,r)=>tnz(tc,r,8));
    P('GLAZED_'+k,(x,y,r)=>{const l=mixc3(c,[255,255,255],0.55),d=sh(c,0.55),u=x,v=y;
      const a=Math.abs(u-7.5)+Math.abs(v-7.5);if(a<2.5)return l;if(a>11)return d;if((u<4&&v<4)||(u>11&&v>11))return(u+v)%3===0?l:d;
      if(((u+v)>>2)%2===0&&a>5)return tnz(c,r,6);if(a>=5&&a<6.5)return l;return tnz(mixc3(c,l,0.25),r,6);});
    P('SGLASS_'+k,(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[...sh(c,0.75),235];if((x+y)%6===0&&x>2&&x<13&&y>2&&y<13)return[...mixc3(c,[255,255,255],0.4),200];return[...c,105];});
    // head half: pillow at the far end (v small), blanket turned down; foot half: blanket with a hem at the end
    P('BED_HEAD_'+k,(x,y,r)=>{if(x===0||x===15)return sh(c,0.72);if(y>=2&&y<=7&&x>=2&&x<=13)return(y===2||y===7||x===2||x===13)?[206,206,204]:tnz([240,240,238],r,5);if(y<2||y<=8)return y===8?sh(c,0.8):tnz([226,226,222],r,5);if(y===9)return mixc3(c,[255,255,255],0.35);return tnz(c,r,8);});
    P('BED_FOOT_'+k,(x,y,r)=>{if(x===0||x===15)return sh(c,0.72);if(y>=14)return sh(c,y===15?0.62:0.8);if((x+y*3)%11===0)return sh(c,0.9);return tnz(c,r,8);});
    P('BED_SIDE_'+k,(x,y,r)=>{if(y>=13)return(x<3||x>12)?[108,76,44]:[0,0,0,0];if(y>=10)return plankPix([166,132,80])(x,y,r);if(y===7)return sh(c,1.1);return y<7?[0,0,0,0]:tnz(c,r,8);});
    sprite('BED_ICON_'+k,S=>{for(let x=1;x<=14;x++){for(let y=7;y<=9;y++)S.set(x,y,x<5?[238,238,236]:y===7?sh(c,1.15):c);S.set(x,10,[150,110,64]);S.set(x,11,[126,92,52]);}
      for(const x of[1,2,13,14])for(let y=12;y<=13;y++)S.set(x,y,[96,68,40]);for(let x=1;x<=4;x++)S.set(x,6,[250,250,248]);});
    P('CANDLE_'+k,(x,y,r)=>{if(x<7||x>8)return CLEAR;return tnz(x===7?c:sh(c,0.8),r,6);});
  }
  for(const[k,c]of[['WOOL_M',[190,68,180]],['WOOL_LM',[112,186,26]],['WOOL_LG',[150,150,146]],['WOOL_C',[22,138,146]]])P(k,wool(c));
  P('CANDLE_PLAIN',(x,y,r)=>{if(x<7||x>8)return CLEAR;return tnz(x===7?[232,214,176]:[210,190,150],r,6);});
  P('FLAME_TIP',(x,y,r)=>{const w=(16-y)*0.32-0.5*Math.max(0,4-y);if(Math.abs(x-7.5)>w||y<2)return CLEAR;return Math.abs(x-7.5)<w*0.45&&y>7?[255,250,200,250]:y<6?[255,140,40,250]:[255,196,70,250];});
  // ---- woods: new trees, stripped logs, doors, trapdoors
  for(const w of WOODS){const[k,,pc,bark,barkD,r1,r2,leaf]=w;
    if(bark){P(k+'_LOG_SIDE',logSide(bark,barkD));P(k+'_LOG_TOP',logTop(r1,r2,bark));P(k+'_PLANKS',plankPix(pc));P(k+'_LEAVES',leaves(leaf,0.2));}
    if(k==='BAMBOO'){P('BAMBOO_BLOCK_SIDE',(x,y,r)=>{const s=x%4;return tnz(s===0?[90,120,30]:s===3?[100,130,40]:[124,156,54],r,8);});
      P('BAMBOO_BLOCK_TOP',(x,y,r)=>{const s=(x%4===0||y%4===0);return tnz(s?[90,120,30]:[196,186,110],r,8);});P('BAMBOO_PLANKS',(x,y,r)=>{const s=y%4===3?0.7:x%8===0?0.8:1;return tnz(sh(pc,s),r,10);});
      P('BAMBOO_MOSAIC',(x,y,r)=>{const cx=x>>3,cy=y>>2,o=(x%8===0||y%4===3);return tnz(sh(pc,o?0.7:(cx+cy)%2?1:0.9),r,8);});}
    const stripC=mixc3(pc,[255,255,255],0.08);
    P('STRIP_'+k+'_SIDE',(x,y,r)=>tnz(sh(stripC,(hash3(x,0,0,91)<0.3?0.86:1)*(1+Math.sin(y*0.7+x)*0.03)),r,8));
    P('STRIP_'+k+'_TOP',logTop(mixc3(pc,[255,255,255],0.12),pc,sh(stripC,0.85)));
    const pk=k==='BAMBOO'?'BAMBOO_PLANKS':k==='OAK'?'PLANKS':k+'_PLANKS',pt=T[pk];
    P('DOOR_'+k+'_TOP',(x,y,r)=>{if(x===0||x===15||y===0)return sh(pc,0.6);if(y>2&&y<13&&x>2&&x<13)return(x===7||x===8||y===7)?sh(pc,0.7):k==='BAMBOO'||k==='CRIMSON'||k==='WARPED'?sh(pc,0.85):CLEAR;const p=apx(pt,x,y);return[p[0],p[1],p[2]];});
    P('DOOR_'+k+'_BOT',(x,y,r)=>{if(x===0||x===15||y===15)return sh(pc,0.6);if(x===13&&(y===1||y===2))return[60,60,64];if((x===3||x===12)&&y>2&&y<14)return sh(pc,0.75);if((y===3||y===13)&&x>2&&x<13)return sh(pc,0.75);const p=apx(pt,x,y);return[p[0],p[1],p[2]];});
    P('TRAP_'+k,(x,y,r)=>{if(x===0||x===15||y===0||y===15)return sh(pc,0.62);if((x===5||x===10)&&y>2&&y<13)return CLEAR;if(y===7||y===8)return sh(pc,0.75);const p=apx(pt,x,y);return[p[0],p[1],p[2]];});
  }
  {const ic=[196,198,204];P('DOOR_IRON_TOP',(x,y,r)=>{if(x===0||x===15||y===0)return sh(ic,0.7);if(y>2&&y<12&&x>2&&x<13&&(x-3)%4<2)return CLEAR;return metal(ic)(x,y,r);});
    P('DOOR_IRON_BOT',(x,y,r)=>{if(x===0||x===15||y===15)return sh(ic,0.7);if(x===12&&(y===1||y===2))return[60,60,64];if((y===4||y===10)&&x>2&&x<13)return sh(ic,0.8);return metal(ic)(x,y,r);});
    P('TRAP_IRON',(x,y,r)=>{if(x===0||x===15||y===0||y===15)return sh(ic,0.7);if((x===4||x===11)&&y>2&&y<13)return CLEAR;return metal(ic)(x,y,r);});}
  // ---- stones and minerals
  const stoneT=(name,base,dark,lite,pd,pl)=>P(name,speck(base,dark,lite,pd,pl));
  stoneT('ANDESITE',[136,136,138],[104,104,106],[170,170,170],0.2,0.15);stoneT('DIORITE',[196,196,196],[120,120,122],[236,236,236],0.18,0.2);stoneT('GRANITE',[154,106,88],[118,80,66],[196,148,130],0.2,0.18);
  const polished=(name,c)=>P(name,(x,y,r)=>{if(x===0||y===0)return sh(c,1.12);if(x===15||y===15)return sh(c,0.8);return tnz(c,r,6);});
  polished('P_ANDESITE',[132,134,134]);polished('P_DIORITE',[200,200,200]);polished('P_GRANITE',[160,108,90]);polished('P_DEEPSLATE',[72,72,78]);polished('P_TUFF',[106,110,100]);
  polished('P_BLACKSTONE',[56,50,60]);polished('SMOOTH_SANDSTONE',[220,206,156]);polished('SMOOTH_RED_SANDSTONE',[184,98,40]);polished('SMOOTH_QUARTZ',[234,228,222]);polished('SMOOTH_BASALT',[72,72,78]);
  const bricks=(name,c,mortar,bw,bh)=>P(name,(x,y,r)=>{bw=bw||8;bh=bh||4;const row=Math.floor(y/bh),off=(row%2)*(bw/2);if(y%bh===bh-1||(x+off)%bw===bw-1)return mortar;return tnz(sh(c,1+(hash3((x+off)/bw|0,row,0,92)-0.5)*0.12),r,10);});
  bricks('DS_BRICKS',[78,78,84],[40,40,44]);bricks('DS_TILES',[60,60,66],[30,30,34],4,4);bricks('TUFF_BRICKS',[104,108,98],[70,74,66]);bricks('MUD_BRICKS',[140,104,80],[104,76,58]);
  bricks('PB_BRICKS',[54,48,58],[30,26,34]);bricks('QUARTZ_BRICKS',[230,224,218],[196,190,184]);bricks('PRISMARINE_BRICKS',[96,170,150],[60,110,96]);bricks('END_BRICKS2',[220,222,164],[180,182,128]);
  const cracks=(name,src)=>P(name,(x,y,r)=>{const p=apx(T[src],x,y);const k=hash3(x,y,0,93);const crack=(Math.abs(x-y-2)<1&&y>3&&y<12)||(Math.abs(x+y-20)<1&&x>8);return crack?[30,30,32]:[p[0]*(k<0.1?0.85:1),p[1]*(k<0.1?0.85:1),p[2]*(k<0.1?0.85:1)];});
  cracks('CRACKED_STONEBRICK','STONEBRICK');cracks('CRACKED_DS_BRICKS','DS_BRICKS');cracks('CRACKED_NETHER_BRICKS','NETHER_BRICKS');cracks('CRACKED_PB_BRICKS','PB_BRICKS');
  P('MOSSY_STONEBRICK',(x,y,r)=>{const p=apx(T.STONEBRICK,x,y);return hash3(x>>1,y>>1,0,94)<0.35?tnz([86,118,52],r,16):[p[0],p[1],p[2]];});
  const chis=(name,c,mark)=>P(name,(x,y,r)=>{if(x===0||y===0||x===15||y===15)return sh(c,0.75);if(x===1||y===1)return sh(c,1.1);const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d<5&&d>3.5)return sh(c,0.8);if(mark&&d<2)return sh(c,mark);return tnz(c,r,6);});
  chis('CHISELED_STONEBRICK',[124,124,126],0.7);chis('CHISELED_DS',[66,66,72],0.7);chis('CHISELED_SANDSTONE',[216,202,152],0.78);chis('CHISELED_RED_SANDSTONE',[184,96,38],0.78);
  chis('CHISELED_QUARTZ',[232,226,220],0.85);chis('CHISELED_PB',[56,50,60],0.6);chis('CHISELED_NETHER_BRICKS',[58,28,34],0.6);chis('CHISELED_TUFF',[106,110,100],0.75);
  const cut=(name,c)=>P(name,(x,y,r)=>{if(y%8===0)return sh(c,0.82);if(y%8===7)return sh(c,1.08);return tnz(c,r,7);});
  cut('CUT_SANDSTONE',[218,204,154]);cut('CUT_RED_SANDSTONE',[184,98,40]);
  P('RED_SANDSTONE_SIDE',(x,y,r)=>{const p=apx(T.SANDSTONE_SIDE,x,y);return[p[0]*0.86,p[1]*0.5,p[2]*0.26];});
  P('RED_SANDSTONE_TOP',(x,y,r)=>tnz([186,100,40],r,10));
  const pillar=(name,top,c)=>{P(name+'_SIDE',(x,y,r)=>{if(x===0||x===15)return sh(c,0.82);if(x===3||x===12)return sh(c,0.9);return tnz(c,r,6);});
    P(name+'_TOP',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return d>6.5?sh(c,0.82):d>4&&d<5?sh(c,0.9):tnz(c,r,6);});};
  pillar('QUARTZ_PILLAR',0,[232,226,220]);pillar('PURPUR_PILLAR',0,[170,124,170]);pillar('P_BASALT',0,[78,78,84]);
  P('PRISMARINE',(x,y,r)=>{const v=Math.sin(x*0.6+y*0.3)+Math.sin(y*0.5-x*0.4);return tnz(v>0.6?[110,180,160]:v<-0.6?[80,140,150]:[96,160,148],r,12);});
  P('DARK_PRISMARINE',(x,y,r)=>{if(x%8===0||y%8===0)return[40,76,62];return tnz([56,96,78],r,10);});
  P('SEA_LANTERN',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>6.5)return[180,206,200,250];if((x+y)%5===0||(x-y+20)%5===0)return[230,250,246,250];return[200,230,224,250];});
  const COPPER_ST=[[204,112,74],[166,124,98],[110,152,112],[84,162,134]];
  ['COPPER_B','EXPOSED','WEATHERED','OXIDIZED'].forEach((n,i)=>{const c=COPPER_ST[i];P('CU_'+i,metal(c));
    P('CUT_CU_'+i,(x,y,r)=>{if(x%8===0||y%8===0)return sh(c,0.78);if(x%8===1||y%8===1)return sh(c,1.12);return tnz(c,r,8);});
    P('CU_GRATE_'+i,(x,y,r)=>{if(x%4===0||y%4===0)return sh(c,0.9);return CLEAR;});
    P('CU_BULB_'+i,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(x===0||y===0||x===15||y===15)return sh(c,0.8);if(d<4)return[255,220,140,250];return tnz(c,r,8);});});
  P('EMERALD_BLOCK',metal([42,196,96]));P('LAPIS_BLOCK',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,95);return tnz(v<0.2?[220,200,90]:[34,72,168],r,12);});
  P('NETHERITE_BLOCK',metal([70,62,66]));P('RAW_IRON_BLOCK',speck([200,160,130],[160,120,96],[232,196,170],0.2,0.2));P('RAW_GOLD_BLOCK',speck([222,170,46],[180,120,30],[250,214,90],0.2,0.2));
  P('RAW_COPPER_BLOCK',speck([170,100,72],[130,70,50],[210,140,100],0.2,0.2));P('PACKED_MUD',(x,y,r)=>tnz(hash3(x>>2,y>>2,0,96)<0.4?[132,98,70]:[146,108,78],r,8));
  ore('EMERALD_ORE',[60,220,110],81);ore('LAPIS_ORE',[40,80,200],82);ore('REDSTONE_ORE',[220,30,20],83);
  const dsOre=(name,col,seed)=>{const rr=mulberry32(seed),sp=[];for(let i=0;i<5;i++)sp.push([1+((rr()*12)|0),1+((rr()*13)|0)]);
    P(name,(x,y,r)=>{for(const[sx,sy]of sp){const dx=x-sx,dy=y-sy;if(dx>=0&&dx<=2&&dy>=0&&dy<=1&&!(dx===2&&dy===1))return tnz(col,r,24);}const p=apx(T.DEEPSLATE,x,y);return[p[0],p[1],p[2]];});};
  dsOre('DS_EMERALD',[60,220,110],84);dsOre('DS_LAPIS',[40,80,200],85);dsOre('DS_REDSTONE',[220,30,20],86);
  P('BLUE_ICE',(x,y,r)=>tnz((x+y)%7===0?[150,190,250]:[116,164,240],r,8));
  P('GILDED_BS',(x,y,r)=>{const p=apx(T.BLACKSTONE,x,y);return hash3(x>>1,y>>1,0,97)<0.2?[240,190,60]:[p[0],p[1],p[2]];});
  // ---- earth, plants, crops
  P('PATH_TOP',(x,y,r)=>tnz([148,122,66],r,14));P('PATH_SIDE',(x,y,r)=>y<2?tnz([148,122,66],r,12):dirtPix(x,y,r));
  P('COARSE_DIRT',(x,y,r)=>{const v=r();return v<0.2?[90,64,44]:v>0.8?[122,112,104]:dirtPix(x,y,r);});P('ROOTED_DIRT',(x,y,r)=>((x*3+y*7)%11===0||(x-y+20)%13===0)?[196,150,110]:dirtPix(x,y,r));
  P('FARM_DRY',(x,y,r)=>{if(y%4===0)return[92,64,42];return tnz([132,94,64],r,12);});P('FARM_WET',(x,y,r)=>{if(y%4===0)return[52,36,24];return tnz([82,58,38],r,10);});
  P('HAY_SIDE',(x,y,r)=>{if(y===3||y===12)return[150,50,40];return tnz((x+((y*3)%5))%3===0?[196,160,40]:[216,184,60],r,14);});P('HAY_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return tnz(d%3<1?[190,154,40]:[220,186,64],r,12);});
  P('BONE_SIDE',(x,y,r)=>tnz(x%5===0?[200,196,170]:[230,226,206],r,6));P('BONE_TOP',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return tnz(d>5.5?[226,222,200]:d>3?[200,194,170]:[230,226,206],r,6);});
  P('HONEYCOMB_BLOCK',(x,y,r)=>{const hx=(x+((y>>2)%2)*2)%4,edge=hx===0||y%4===0;return tnz(edge?[200,130,20]:[236,170,40],r,10);});
  P('HONEY_BLOCK',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[220,150,30,255];return[250,190,60,255];});P('SLIME_BLOCK',(x,y,r)=>{if(x===0||y===0||x===15||y===15||(x>4&&x<11&&y>4&&y<11&&(x===5||x===10||y===5||y===10)))return[90,170,70];return[120,200,96];});
  P('SPONGE',(x,y,r)=>hash3(x,y,0,98)<0.2?[150,140,40]:tnz([206,196,72],r,14));P('WET_SPONGE',(x,y,r)=>hash3(x,y,0,98)<0.2?[100,100,30]:tnz([160,158,60],r,12));
  P('KELP_BLOCK',(x,y,r)=>tnz((x+y)%4===0?[40,50,30]:[60,72,40],r,8));
  P('PUMPKIN_CARVED',(x,y,r)=>{if((y===5&&(x===4||x===5||x===10||x===11))||(y===6&&(x===4||x===11))||(y>=9&&y<=11&&x>=4&&x<=11&&!(y===9&&(x===6||x===9))))return[60,36,10];return tnz((x%4===0)?[190,104,20]:[220,130,30],r,10);});
  P('JACK_O',(x,y,r)=>{if((y===5&&(x===4||x===5||x===10||x===11))||(y===6&&(x===4||x===11))||(y>=9&&y<=11&&x>=4&&x<=11&&!(y===9&&(x===6||x===9))))return[255,220,90,250];return tnz((x%4===0)?[190,104,20]:[220,130,30],r,10);});
  crossPlant('COBWEB',(x,y,r)=>{if(x===y||x===15-y||x===7||y===7||(Math.abs(Math.hypot(x-7.5,y-7.5)-5)<0.6))return[230,230,236];});
  crossPlant('BERRY_BUSH',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-9)*1.2);if(d<6.5&&r()>0.25)return((x*7+y*3)%11===0)?[200,30,40]:tnz([46,96,44],r,18);});
  const crop=(name,stage,col,head)=>crossPlant(name,(x,y,r)=>{const h=4+stage*3;if(y<16-h)return;if((x+2)%4===0||(x+1)%5===0){if(head&&stage===3&&y<16-h+4)return tnz(head,r,20);return tnz(col,r,18);}});
  for(let s=0;s<4;s++){crop('WHEAT_'+s,s,s<3?[96,170,40]:[200,176,70],[214,190,80]);crop('CARROTS_'+s,s,[70,150,40],[240,130,30]);crop('POTATOES_'+s,s,[70,150,40],[210,180,90]);crop('BEETS_'+s,s,[70,140,40],[150,30,40]);}
  for(let s=0;s<3;s++)crop('WART_'+s,s,[150,30,36],[190,40,50]);
  const tall=(name,stem,bloom)=>{crossPlant(name+'_L',(x,y,r)=>{if(Math.abs(x-7.5)<1)return tnz(stem,r,10);if((x===4||x===11)&&y>4&&y<10)return tnz(stem,r,14);});
    crossPlant(name+'_U',(x,y,r)=>{if(y>8&&Math.abs(x-7.5)<1)return tnz(stem,r,10);const d=Math.hypot(x-7.5,y-6);if(d<4.5)return d<1.5&&bloom[1]?bloom[1]:tnz(bloom[0],r,16);});};
  tall('SUNFLOWER',[80,140,40],[[250,210,40],[110,70,30]]);tall('LILAC',[80,130,50],[[200,150,220]]);tall('ROSE_BUSH',[60,110,40],[[210,40,50]]);tall('PEONY',[80,130,50],[[240,180,210]]);
  tall('TALL_GRASS2',[96,160,50],[[96,170,56]]);tall('LARGE_FERN',[70,130,50],[[80,150,56]]);
  const flw=(name,petal,center)=>crossPlant(name,(x,y,r)=>{if(y>=8&&Math.abs(x-7.5)<0.7)return[68,124,40];const d=Math.hypot(x-7.5,y-5);if(d<1.2)return center;if(d<3.5)return tnz(petal,r,16);});
  flw('BLUE_ORCHID',[40,160,230],[200,240,250]);flw('AZURE_BLUET',[236,236,240],[220,220,120]);flw('WITHER_ROSE',[30,26,30],[60,40,40]);flw('TORCHFLOWER',[240,110,40],[255,220,80]);
  crossPlant('SPORE_BLOSSOM',(x,y,r)=>{const d=Math.hypot(x-7.5,y-4);if(d<5&&y<8)return d<2?[246,160,200]:tnz([90,150,60],r,14);});
  crossPlant('HANGING_ROOTS',(x,y,r)=>{if((x%3===1)&&y<10+((x*5)%5))return tnz([160,120,90],r,10);});
  crossPlant('SEA_PICKLE',(x,y,r)=>{if(y>8&&Math.abs(x-7.5)<2.2)return y<10?[180,220,90,250]:tnz([96,130,40],r,10);});
  // ---- workshop & decoration
  const frameT=(name,c,inner)=>P(name,(x,y,r)=>{if(x===0||y===0||x===15||y===15)return sh(c,0.6);return inner(x,y,r);});
  P('BLAST_FRONT',(x,y,r)=>{if(y>7&&y<14&&x>3&&x<12)return(y%2===0)?[60,60,64]:[30,30,32];return metal([110,110,116])(x,y,r);});P('BLAST_SIDE',metal([110,110,116]));P('BLAST_TOP',(x,y,r)=>stonePix(x,y,r));
  P('SMOKER_FRONT',(x,y,r)=>{if(y>7&&y<14&&x>3&&x<12)return[40,30,24];return plankPix([120,90,60])(x,y,r);});P('SMOKER_SIDE',(x,y,r)=>y<4?[80,80,84]:plankPix([120,90,60])(x,y,r));
  P('BARREL_SIDE',(x,y,r)=>{if(y===2||y===13)return[70,70,74];return tnz(x%4===0?[110,80,46]:[138,102,60],r,10);});P('BARREL_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(d>6.5)return[96,70,40];return tnz(y%3===0?[110,80,46]:[140,104,62],r,8);});
  frameT('ENDER_CHEST',[20,30,30],(x,y,r)=>y===7||y===8?[60,180,160]:tnz([26,44,44],r,8));
  P('ANVIL',metal([70,70,74]));P('GRINDSTONE',(x,y,r)=>tnz((x+y)%3===0?[120,120,120]:[150,150,150],r,8));
  P('SMITH_TOP',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[40,40,46];return tnz([60,60,70],r,8);});P('SMITH_SIDE',(x,y,r)=>y<4?[60,60,70]:plankPix([96,64,40])(x,y,r));
  P('CUTTER_TOP',(x,y,r)=>{if(y===7||y===8)return x>2&&x<13?[200,200,210]:[60,60,60];return tnz([130,130,130],r,8);});P('LOOM_TOP',(x,y,r)=>tnz(x%3===0?[220,200,160]:[180,140,90],r,8));
  P('CARTO_TOP',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[90,64,40];return(x>3&&x<12&&y>3&&y<12)?tnz((x+y)%4?[220,210,180]:[120,150,200],r,6):plankPix([140,104,62])(x,y,r);});
  P('FLETCH_TOP',(x,y,r)=>tnz(y%4===0?[210,200,170]:[200,180,120],r,8));P('LECTERN',(x,y,r)=>plankPix([150,110,64])(x,y,r));
  P('COMPOSTER',(x,y,r)=>{if(x===0||x===15||y===0||y===15)return[96,70,40];return y%5===0?[70,50,30]:plankPix([130,96,56])(x,y,r);});
  P('CAULDRON',metal([60,60,64]));P('BREWING',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return d<3?[200,160,60]:tnz([80,80,84],r,8);});
  P('ENCHANT_TOP',(x,y,r)=>{if(y<3)return tnz([180,40,40],r,8);if(x===0||x===15)return[30,20,40];return tnz([40,30,60],r,8);});P('ENCHANT_SIDE',(x,y,r)=>y<4?tnz([180,40,40],r,8):tnz((x+y)%5===0?[90,50,140]:[40,30,60],r,8));
  P('BEACON',(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d<3)return[180,250,250,250];if(d>6.5)return[200,240,240,255];return[120,200,210,255];});
  P('BELL',metal([240,200,60]));P('JUKEBOX_SIDE',(x,y,r)=>{if(x===0||x===15||y===0||y===15)return[80,56,36];return plankPix([120,84,52])(x,y,r);});P('JUKEBOX_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(d<4)return d<1.5?[200,40,40]:[30,30,30];return plankPix([120,84,52])(x,y,r);});
  P('NOTE_BLOCK',(x,y,r)=>{if(x===0||x===15||y===0||y===15)return[80,56,36];const n=(x>5&&x<9&&y>8&&y<12)||(x===8&&y>3&&y<11)||(x>8&&x<11&&y===4);return n?[30,24,20]:plankPix([120,84,52])(x,y,r);});
  P('ANCHOR_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return d<4?[160,80,255,250]:tnz([30,24,40],r,8);});P('ANCHOR_SIDE',(x,y,r)=>(x===7||x===8)&&y>3?[160,80,255,250]:tnz([30,24,40],r,8));
  P('CAMPFIRE_LOG',(x,y,r)=>{if(y<3||y>12)return[70,50,30];return logSide([96,74,44],[64,50,30])(x,y,r);});P('SOUL_FIRE_TIP',(x,y,r)=>{const w=(16-y)*0.32;if(Math.abs(x-7.5)>w||y<2)return CLEAR;return y<6?[60,200,230,250]:[150,240,255,250];});
  P('LANTERN',(x,y,r)=>{if(y<3||y>12||x<3||x>12)return[50,50,56];if(x===3||x===12)return[60,60,66];return[255,210,110,250];});P('SOUL_LANTERN',(x,y,r)=>{if(y<3||y>12||x<3||x>12)return[50,50,56];if(x===3||x===12)return[60,60,66];return[120,230,250,250];});
  P('CHAIN',(x,y,r)=>(x>6&&x<9)?((y%4<2)?[60,64,74]:[90,94,104]):CLEAR);P('IRON_BARS',(x,y,r)=>(x===0||x===15||x===7||x===8||y===0||y===15)?[110,112,118]:CLEAR);
  P('LADDER',(x,y,r)=>{if(x===2||x===3||x===12||x===13)return plankPix([150,110,64])(x,y,r);if(y%4===1||y%4===2)return x>3&&x<12?plankPix([150,110,64])(x,y,r):CLEAR;return CLEAR;});
  P('SCAFFOLD',(x,y,r)=>{if(x<2||x>13||y<2||y>13||x===y||x===15-y)return tnz([214,186,96],r,10);return CLEAR;});
  P('TARGET_SIDE',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return d<2||(d>4&&d<6)?[220,40,40]:[236,226,210];});P('END_ROD',(x,y,r)=>(x===7||x===8)?[250,246,240,250]:CLEAR);
  P('FLOWER_POT',(x,y,r)=>tnz(y<2?[112,58,40]:[146,78,54],r,8));P('CAKE_TOP',(x,y,r)=>{if((x*3+y*5)%13===0)return[220,40,60];return tnz([244,240,236],r,4);});P('CAKE_SIDE',(x,y,r)=>y<6?tnz([244,240,236],r,4):y===8?[210,60,70]:tnz([196,140,90],r,8));
  P('RAIL',(x,y,r)=>{if(x===3||x===12)return[120,120,126];if(y%4===1)return[110,80,50];return CLEAR;});P('RAIL_POWERED',(x,y,r)=>{if(x===3||x===12)return[230,190,60];if(y%4===1)return[110,80,50];if(x===7||x===8)return[200,40,30];return CLEAR;});
  P('ITEM_FRAME',(x,y,r)=>{if(x<2||x>13||y<2||y>13)return plankPix([150,110,64])(x,y,r);return tnz([140,100,70],r,6);});
  for(let i=0;i<6;i++)P('PAINTING_'+i,(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[110,74,40];const pal=[[[60,120,200],[240,220,120],[60,140,60]],[[230,140,60],[80,40,30],[250,230,200]],[[40,40,80],[230,230,240],[200,180,60]],
    [[120,180,90],[60,100,60],[240,200,80]],[[200,80,90],[40,50,90],[240,240,230]],[[100,160,200],[230,230,230],[60,60,60]]][i];
    const v=(Math.sin(x*0.5+i)+Math.cos(y*0.4*(i+1))+((x*y+i*7)%9)/9);return tnz(v>1.2?pal[1]:v>0.2?pal[0]:pal[2],r,10);});
  P('MOSS_CARPET',(x,y,r)=>{const p=apx(T.MOSS,x,y);return[p[0],p[1],p[2]];});
  P('SNOW_LAYER',(x,y,r)=>{const p=apx(T.SNOW,x,y);return[p[0],p[1],p[2]];});
  P('POWDER_SNOW',(x,y,r)=>tnz([244,248,252],r,6));
  for(const[k,,c]of COLORS16)sprite('DYE_'+k,S=>{const p=[];for(let y=4;y<=13;y++)for(let x=3;x<=12;x++){const dx=x-7.5,dy=y-9;if(dx*dx*0.8+dy*dy<17&&!(y<6&&Math.abs(dx)>2))p.push([x,y]);}
    for(let x=6;x<=9;x++)p.push([x,3]);shadeFill(S,p,c);S.set(6,6,mixc3(c,[255,255,255],0.6));S.set(7,2,[200,190,170]);S.set(8,2,[200,190,170]);});
}

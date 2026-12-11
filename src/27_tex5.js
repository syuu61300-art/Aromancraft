// ================================================================ item sprites: materials, crops, food, dyes (original pixel art)
function blobPts(cx,cy,rx,ry,seed,rough){const p=[];for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<1+(hash3(x,y,0,seed)-0.5)*(rough||0))p.push([x,y]);}return p;}
function buildTex5(){
  const lump=(name,c,seed,spots)=>sprite(name,S=>{shadeFill(S,blobPts(7.5,8.5,5,4.2,seed,0.8),c);if(spots)for(const[x,y]of[[5,7],[9,9],[7,10],[10,6]])S.set(x,y,spots);});
  const nug=(name,c)=>sprite(name,S=>{shadeFill(S,blobPts(6,9,3,2.4,7,0.4),c);shadeFill(S,blobPts(10,7,2.2,1.8,9,0.4),c);});
  const gem=(name,c,rows)=>sprite(name,S=>{const p=[];rows.forEach(([a,b],i)=>{for(let x=a;x<=b;x++)p.push([x,2+i]);});shadeFill(S,p,c);S.set(rows[2][0]+1,5,mixc3(c,[255,255,255],0.7));});
  gem('EMERALD',[50,210,110],[[7,8],[6,9],[5,10],[5,10],[4,11],[4,11],[4,11],[4,11],[5,10],[5,10],[6,9],[7,8]]);
  sprite('LAPIS',S=>{shadeFill(S,blobPts(6.5,7,3.6,3.2,11,0.6),[40,80,200]);shadeFill(S,blobPts(10,10.5,3,2.6,12,0.6),[30,64,176]);S.set(5,5,[200,210,255]);S.set(9,9,[220,200,90]);});
  sprite('REDSTONE',S=>{const p=[];for(let y=6;y<=13;y++)for(let x=2;x<=13;x++){const h=13-Math.abs(x-7.5)*0.9;if(y>=16-h*0.75&&hash3(x,y,0,13)<0.8)p.push([x,y]);}shadeFill(S,p,[200,20,16]);for(const[x,y]of[[6,9],[9,10],[4,12]])S.set(x,y,[255,90,70]);});
  lump('RAW_IRON',[208,168,138],21,[170,130,100]);lump('RAW_GOLD',[230,180,50],22,[250,220,110]);lump('RAW_COPPER',[200,110,72],23,[150,80,50]);
  nug('IRON_NUGGET',[214,214,220]);nug('COPPER_NUGGET',[210,120,76]);
  pixelArt('WHEAT',['..........y.y...','.........yYy....','........yYyY.y..','.........yYyYy..','.......yYyYyY...','......yYyYyY....','.....g.yYyY.....','....g.g.yY......','...g.g.g........','..g.g.g.........','.g.g.g..........','g.g.g...........'].map(r=>'....'+r),{y:[200,166,60],Y:[232,200,90],g:[150,150,60]});
  sprite('WHEAT_SEEDS',S=>{for(const[x,y]of[[4,6],[8,4],[11,8],[6,10],[9,12],[3,12],[12,12]]){S.set(x,y,[96,150,50]);S.set(x+1,y,[70,120,36]);S.set(x,y+1,[70,120,36]);}});
  sprite('BEET_SEEDS',S=>{for(const[x,y]of[[4,6],[8,4],[11,8],[6,10],[9,12],[3,12]]){S.set(x,y,[180,160,110]);S.set(x+1,y,[140,120,80]);S.set(x,y+1,[140,120,80]);}});
  sprite('CARROT',S=>{const p=[];for(let i=0;i<10;i++){const w=Math.max(0,2.2-i*0.22);for(let k=-w;k<=w;k+=1)p.push([5+i+k*0.7,10-i+k*0.7]);}for(let i=0;i<10;i++)p.push([3+i*0.8,12-i*0.8]);
    shadeFill(S,p.map(q=>[Math.round(q[0]),Math.round(q[1])]),[240,130,30]);for(const[x,y]of[[13,2],[12,1],[14,3],[13,4],[11,2]])S.set(x,y,[70,150,40]);});
  sprite('POTATO',S=>{shadeFill(S,blobPts(7.5,8.5,5.5,4,31,0.5),[206,170,90]);for(const[x,y]of[[5,7],[9,10],[10,6]])S.set(x,y,[150,120,60]);});
  sprite('BAKED_POTATO',S=>{shadeFill(S,blobPts(7.5,8.5,5.5,4,31,0.5),[214,150,60]);for(const[x,y]of[[6,6],[7,7],[8,8]])S.set(x,y,[250,220,140]);});
  sprite('POISON_POTATO',S=>{shadeFill(S,blobPts(7.5,8.5,5.5,4,31,0.5),[160,170,80]);for(const[x,y]of[[5,7],[9,10],[10,6]])S.set(x,y,[100,110,40]);});
  sprite('BEETROOT',S=>{shadeFill(S,blobPts(7,9.5,4.5,4,33,0.4),[150,30,44]);for(const[x,y]of[[9,4],[10,3],[11,2],[8,3],[12,3]])S.set(x,y,[80,140,50]);S.set(7,14,[120,24,36]);});
  sprite('SWEET_BERRIES',S=>{for(const[x,y]of[[5,8],[9,7],[7,11],[11,11]])shadeFill(S,blobPts(x,y,1.9,1.9,35,0),[200,30,50]);for(const[x,y]of[[7,4],[8,5],[6,5]])S.set(x,y,[70,120,40]);});
  sprite('NETHER_WART',S=>{for(const[x,y]of[[6,7],[10,8],[8,11]])shadeFill(S,blobPts(x,y,2.4,2,37,0.4),[160,30,40]);});
  sprite('HONEYCOMB',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=2;x<=13;x++){if(Math.abs(y-7.5)+Math.abs(x-7.5)*0.55<5.5)p.push([x,y]);}shadeFill(S,p,[236,170,40]);for(let x=4;x<=11;x+=3)for(let y=5;y<=10;y+=3)S.set(x,y,[190,120,20]);});
  const bottle=(name,liq)=>sprite(name,S=>{const g=[220,232,240];for(let y=5;y<=13;y++)for(let x=4;x<=11;x++){const d=Math.hypot(x-7.5,(y-9.5)*1.1);if(d<4.3){S.set(x,y,liq&&y>=7?(d>3.4?sh(liq,0.75):liq):d>3.4?g:[220,232,240,90]);}}
    for(let y=2;y<=4;y++){S.set(7,y,g);S.set(8,y,g);}S.set(6,2,[150,110,70]);S.set(9,2,[150,110,70]);S.set(6,7,[255,255,255]);});
  bottle('GLASS_BOTTLE',null);bottle('HONEY_BOTTLE',[240,170,40]);bottle('WATER_BOTTLE',[60,100,220]);bottle('DRAGON_BREATH',[200,100,200]);
  sprite('PRISMARINE_SHARD',S=>{const p=[];for(let i=0;i<9;i++){p.push([4+i,12-i]);p.push([5+i,12-i]);if(i>2&&i<7)p.push([5+i,13-i]);}shadeFill(S,p,[100,170,150]);});
  sprite('PRISMARINE_CRYSTALS',S=>{for(const[x,y]of[[5,6],[10,5],[7,10],[11,11]])shadeFill(S,blobPts(x,y,2,2,41,0.5),[200,236,220]);S.set(5,5,[255,255,255]);});
  sprite('DRIED_KELP',S=>{const p=[];for(let i=0;i<10;i++){p.push([5+i*0.7,13-i]);p.push([6+i*0.7,13-i]);}shadeFill(S,p.map(q=>[Math.round(q[0]),q[1]]),[70,80,44]);});
  sprite('KELP',S=>{const p=[];for(let y=2;y<=14;y++){const x=7+Math.round(Math.sin(y*0.7)*1.5);p.push([x,y]);p.push([x+1,y]);if(y%4===0)p.push([x+2,y]);}shadeFill(S,p,[60,130,50]);});
  sprite('PAPER',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=3+Math.round((12-y)*0.2);x<=12+Math.round((12-y)*0.2);x++)p.push([x,y]);shadeFill(S,p,[236,236,226]);});
  sprite('BOOK',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=3;x<=12;x++)p.push([x,y]);shadeFill(S,p,[130,60,40]);for(let y=4;y<=12;y++)S.set(12,y,[240,236,220]);for(let x=4;x<=11;x++)S.set(x,12,[240,236,220]);S.set(6,6,[220,190,90]);S.set(7,6,[220,190,90]);});
  sprite('ENCHANTED_BOOK',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=3;x<=12;x++)p.push([x,y]);shadeFill(S,p,[120,50,140]);for(let y=4;y<=12;y++)S.set(12,y,[240,236,220]);for(let x=4;x<=11;x++)S.set(x,12,[240,236,220]);for(const[x,y]of[[6,5],[8,7],[5,9],[9,4]])S.set(x,y,[250,220,255]);});
  sprite('SUGAR',S=>{const p=[];for(let y=8;y<=13;y++)for(let x=3;x<=12;x++){if(y>=13-(4-Math.abs(x-7.5)*0.6))p.push([x,y]);}shadeFill(S,p,[244,244,248]);});
  const pail=(name,liq)=>sprite(name,S=>{const m=[176,178,186];for(let y=5;y<=13;y++){const w=4.5-(y-5)*0.18;for(let x=Math.round(7.5-w);x<=Math.round(7.5+w);x++)S.set(x,y,y===5?(liq||[60,60,64]):x<=Math.round(7.5-w)+0||y===13?sh(m,0.75):m);}
    if(liq)for(let x=4;x<=11;x++){S.set(x,5,liq);S.set(x,6,sh(liq,0.9));}for(let x=4;x<=11;x++){const y=Math.round(3.4-Math.sin((x-3.5)/8*Math.PI)*1.6);S.set(x,y,[120,120,126]);}});
  pail('BUCKET',null);pail('WATER_BUCKET',[60,100,220]);pail('LAVA_BUCKET',[240,120,30]);pail('MILK_BUCKET',[248,248,244]);pail('POWDER_SNOW_BUCKET',[236,242,250]);
  sprite('FISH_BUCKET',S=>{const m=[176,178,186];for(let y=5;y<=13;y++){const w=4.5-(y-5)*0.18;for(let x=Math.round(7.5-w);x<=Math.round(7.5+w);x++)S.set(x,y,y===5?[60,100,220]:m);}for(const[x,y]of[[6,4],[7,3],[8,3],[9,4]])S.set(x,y,[230,150,80]);});
  // food
  sprite('BREAD',S=>{shadeFill(S,blobPts(7.5,9,6,3.2,51,0.3),[200,140,60]);for(const x of[5,8,11])S.set(x,8,[240,200,130]);});
  sprite('COOKIE',S=>{shadeFill(S,blobPts(7.5,8,5,5,53,0.2),[210,150,80]);for(const[x,y]of[[6,6],[9,8],[6,10],[10,5]])S.set(x,y,[90,50,20]);});
  sprite('PUMPKIN_PIE',S=>{const p=[];for(let y=6;y<=12;y++)for(let x=2;x<=13;x++)if(y>=6+Math.abs(x-7.5)*0.4)p.push([x,y]);shadeFill(S,p,[220,140,50]);for(let x=3;x<=12;x++)S.set(x,12,[190,130,70]);});
  sprite('MELON_SLICE',S=>{const p=[];for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-3);if(d<10&&y>3&&d>0)p.push([x,y]);}for(const[x,y]of p){const d=Math.hypot(x-7.5,y-3);S.set(x,y,d>9?[60,140,40]:d>8?[200,230,160]:[230,60,60]);}for(const[x,y]of[[6,7],[9,8],[7,10]])S.set(x,y,[30,20,20]);});
  sprite('GOLDEN_APPLE',S=>{shadeFill(S,blobPts(7.5,9,5,4.6,55,0.2),[246,206,62]);S.set(8,3,[110,80,40]);S.set(8,4,[110,80,40]);S.set(9,3,[96,160,60]);S.set(5,6,[255,250,200]);});
  sprite('GOLDEN_CARROT',S=>{const p=[];for(let i=0;i<10;i++)p.push([3+i,12-i],[4+i,12-i],[3+i,11-i]);shadeFill(S,p,[246,206,62]);for(const[x,y]of[[13,2],[12,1],[14,3]])S.set(x,y,[250,230,120]);});
  sprite('BEET_SOUP',S=>{for(let y=7;y<=12;y++)for(let x=3;x<=12;x++){const d=Math.hypot(x-7.5,(y-7)*1.6);if(d<5)S.set(x,y,y===7?[170,30,40]:[130,90,50]);}});
  sprite('RABBIT_STEW',S=>{for(let y=7;y<=12;y++)for(let x=3;x<=12;x++){const d=Math.hypot(x-7.5,(y-7)*1.6);if(d<5)S.set(x,y,y===7?((x%3)?[170,110,60]:[240,130,30]):[130,90,50]);}});
  sprite('SUS_STEW',S=>{for(let y=7;y<=12;y++)for(let x=3;x<=12;x++){const d=Math.hypot(x-7.5,(y-7)*1.6);if(d<5)S.set(x,y,y===7?((x%3)?[180,150,90]:[220,60,60]):[130,90,50]);}});
  sprite('CHORUS_FRUIT',S=>{shadeFill(S,blobPts(7.5,8,4.6,4.6,57,0.8),[150,110,170]);S.set(6,6,[220,190,230]);});
  sprite('CHORUS_POPPED',S=>{shadeFill(S,blobPts(7.5,8,4.6,4.6,57,0.8),[200,170,210]);S.set(6,6,[250,240,255]);});
  sprite('GLISTER_MELON',S=>{const p=[];for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-3);if(d<10&&y>3)p.push([x,y]);}for(const[x,y]of p){const d=Math.hypot(x-7.5,y-3);S.set(x,y,d>9?[230,190,50]:d>8?[250,230,150]:[230,80,60]);}S.set(8,8,[255,255,200]);});
  sprite('SPIDER_EYE_F',S=>{shadeFill(S,blobPts(7.5,8,4.5,4,59,0.3),[150,60,90]);S.set(7,7,[240,220,220]);});
  sprite('TROPICAL_FISH',S=>{shadeFill(S,blobPts(7,8,4.5,3,61,0.2),[240,130,40]);for(const[x,y]of[[12,6],[13,7],[13,9],[12,10],[12,8]])S.set(x,y,[240,230,220]);S.set(4,7,[20,20,20]);for(let y=6;y<=10;y++)S.set(7,y,[250,250,250]);});
  sprite('PUFFERFISH',S=>{shadeFill(S,blobPts(7.5,8,5,4.6,63,0.3),[230,200,60]);for(const[x,y]of[[2,8],[13,8],[7,2],[7,14],[4,4],[11,4]])S.set(x,y,[200,170,60]);S.set(5,7,[20,20,20]);});
}

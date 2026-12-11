// ================================================================ item sprites II: armour, shield, wings, potions, tools of travel and music (original pixel art)
const ARMOR_MATS=[['LEATHER','革',[150,96,56]],['COPPER','銅',[206,118,78]],['CHAIN','チェーン',[150,154,164]],['IRON','鉄',[214,216,222]],['GOLD','金',[246,206,62]],['DIAMOND','ダイヤモンド',[96,224,218]],['NETHERITE','ネザライト',[84,72,92]]];
const POTIONS=[['HEALING','治癒','instant_health'],['HARMING','負傷','instant_damage'],['REGEN','再生','regeneration'],['SWIFT','俊敏','speed'],['SLOW','鈍化','slowness'],['STRENGTH','力','strength'],
  ['WEAK','弱化','weakness'],['FIRE_RES','耐火','fire_resistance'],['WATER_BR','水中呼吸','water_breathing'],['NIGHT','暗視','night_vision'],['INVIS','透明化','invisibility'],['LEAP','跳躍','jump_boost'],
  ['POISON','毒','poison'],['SLOW_FALL','低速落下','slow_falling']];
const hexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const ARM_ART={
  HELMET:['................','................','................','....dmmmmmmd....','...dmllllllmd...','...mlmmmmmmlm...','...mm......mm...','...md......dm...','...dd......dd...'],
  CHEST:['................','...dd......dd...','..dmmd....dmmd..','..mllmddddmllm..','..mlmmmmmmmmlm..','..mmmmmmmmmmmm..','...dmmmmmmmmd...','....mmmlmmmm....','....mmmmmmmm....','....mmmmmmmm....','....dmmmmmmd....','....dddddddd....'],
  LEGS:['................','................','....dddddddd....','....mmmmmmmm....','....mlmmmmlm....','....mlm..mlm....','....mmm..mmm....','....mmm..mmm....','....mmm..mmm....','....mmd..dmm....','....ddd..ddd....'],
  BOOTS:['................','................','................','................','................','................','...dmm....mmd...','...mlm....mlm...','...mmm....mmm...','..dmmm....mmmd..','..dddd....dddd..']};
function buildTex7(){
  for(const[k,,c]of ARMOR_MATS){
    for(const part in ARM_ART)pixelArt(k+'_'+part,ARM_ART[part],{l:sh(c,1.3),m:c,d:sh(c,0.62)});
    P('ARM_'+k,(x,y,r)=>{if(k==='CHAIN'&&(x+y)%3===0)return CLEAR;const e=x===0||y===0||x===15||y===15;return tnz(e?sh(c,0.7):(x+y)%7===0?sh(c,1.2):c,r,k==='LEATHER'?14:6);});
  }
  pixelArt('TURTLE_HELMET',ARM_ART.HELMET,{l:[120,200,90],m:[70,150,60],d:[40,90,40]});P('ARM_TURTLE',(x,y,r)=>tnz((x%5===0||y%5===0)?[40,100,40]:[80,160,70],r,8));
  sprite('SHIELD',S=>{const p=[];for(let y=2;y<=14;y++){const w=y<10?5:5-(y-9)*0.9;for(let x=Math.round(7.5-w);x<=Math.round(7.5+w);x++)p.push([x,y]);}shadeFill(S,p,[150,110,64]);
    for(let y=2;y<=14;y++){S.set(7,y,[120,120,126]);S.set(8,y,[150,150,156]);}for(let x=3;x<=12;x++)S.set(x,6,[130,130,136]);});
  P('SHIELD_FACE',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[110,110,116];if(x===7||x===8||y===6)return[140,140,146];return plankPix([150,110,64])(x,y,r);});
  sprite('ELYTRA',S=>{for(let y=2;y<=14;y++)for(let x=1;x<=14;x++){const side=x<8?x:15-x,top=2+Math.abs(7.5-x)*0.2,bot=14-(7-side)*0.9;if(y>=top&&y<=bot&&side>=1+(y-2)*0.18)S.set(x,y,y>bot-1.5?[90,90,130]:(x+y)%4===0?[170,170,210]:[136,136,180]);}});
  P('ARM_ELYTRA',(x,y,r)=>tnz((x+y)%4===0?[170,170,210]:[136,136,180],r,8));
  sprite('ROCKET',S=>{for(let i=0;i<8;i++){S.set(4+i,11-i,[230,226,210]);S.set(5+i,11-i,[200,40,40]);S.set(4+i,12-i,[200,40,40]);}S.set(12,3,[60,60,60]);S.set(13,2,[60,60,60]);for(const[x,y]of[[3,13],[2,14],[3,12],[4,14]])S.set(x,y,[150,112,64]);});
  sprite('TOTEM',S=>{const p=[];for(let y=2;y<=14;y++)for(let x=4;x<=11;x++){const head=y<=7&&Math.abs(x-7.5)<3.6,body=y>7&&Math.abs(x-7.5)<2.6-(y-8)*0.1,arms=(y===8||y===9)&&Math.abs(x-7.5)<4;if(head||body||arms)p.push([x,y]);}
    shadeFill(S,p,[230,196,70]);for(const[x,y]of[[6,4],[9,4]])S.set(x,y,[40,120,60]);S.set(7,6,[180,130,40]);S.set(8,6,[180,130,40]);});
  const potion=(name,c,form)=>sprite(name,S=>{const g=[220,232,240];
    for(let y=5;y<=13;y++)for(let x=3;x<=12;x++){let d;if(form===1){d=Math.max(Math.abs(x-7.5)*1.05,Math.abs(y-9.8)*1.15);}else if(form===2){d=Math.abs(x-7.5)+Math.max(0,9-y)*0.9;d=d*0.95+Math.max(0,y-12)*2;}else d=Math.hypot(x-7.5,(y-9.5)*1.1);
      if(d<4.3)S.set(x,y,y>=7?(d>3.4?sh(c,0.7):c):d>3.4?g:[220,232,240,90]);}
    for(let y=2;y<=4;y++){S.set(7,y,g);S.set(8,y,g);}S.set(7,1,[150,110,70]);S.set(8,1,[150,110,70]);S.set(6,8,mixc3(c,[255,255,255],0.7));
    if(form===1){S.set(5,5,g);S.set(10,5,g);}if(form===2){S.set(4,4,[230,230,240]);S.set(11,3,[230,230,240]);}});
  potion('POT_AWKWARD',[60,90,220],0);
  for(const[k,,fx]of POTIONS){const c=hexRGB(EFFECTS[fx][1]);potion('POT_'+k,c,0);potion('SPLASH_'+k,c,1);potion('LING_'+k,c,2);}
  sprite('FERMENTED_EYE',S=>{shadeFill(S,blobPts(7.5,8,4.5,4,59,0.3),[160,90,70]);S.set(7,7,[240,220,220]);for(const[x,y]of[[5,10],[10,6],[9,11]])S.set(x,y,[90,140,60]);});
  sprite('MAGMA_CREAM',S=>{shadeFill(S,blobPts(7.5,8,4.5,4.2,71,0.3),[200,120,40]);for(const[x,y]of[[6,6],[9,9],[8,7]])S.set(x,y,[255,220,80]);});
  sprite('RABBIT_FOOT',S=>{const p=[];for(let y=3;y<=13;y++)for(let x=5;x<=10;x++){if(Math.abs(x-7.5)<(y>9?2.8:1.8))p.push([x,y]);}shadeFill(S,p,[200,170,130]);for(let x=5;x<=10;x++)S.set(x,13,[230,220,210]);});
  sprite('SNOWBALL',S=>{shadeFill(S,blobPts(7.5,8,4,4,73,0.3),[246,250,255]);});
  sprite('FISHING_ROD',S=>{for(let i=0;i<12;i++){S.set(2+i,13-i,i<4?[100,72,40]:[150,112,64]);}for(let y=2;y<=12;y++)S.set(14,y,[220,220,220]);S.set(14,12,[200,40,40]);S.set(13,13,[150,150,150]);});
  sprite('BOBBER',S=>{shadeFill(S,blobPts(7.5,8,3,3,75,0),[220,40,40]);for(let x=5;x<=10;x++){S.set(x,9,[240,240,240]);S.set(x,10,[240,240,240]);}});
  for(const w of WOODS){const pc=w[2];sprite('BOAT_'+w[0],S=>{const p=[];for(let y=7;y<=12;y++)for(let x=1;x<=14;x++){const inset=(y-7)*0.9;if(x>=1+inset&&x<=14-inset)p.push([x,y]);}shadeFill(S,p,pc);for(let x=3;x<=12;x++)S.set(x,8,sh(pc,0.6));
    for(const[x,y]of[[4,4],[5,5],[6,6],[11,4],[10,5],[9,6]])S.set(x,y,[110,80,50]);});}
  sprite('NAME_TAG',S=>{const p=[];for(let y=5;y<=11;y++)for(let x=3;x<=13;x++)if(!(x<5&&(y<6||y>10)))p.push([x,y]);shadeFill(S,p,[214,196,150]);S.set(4,8,[80,60,40]);for(let x=1;x<=3;x++)S.set(x,8-(x%2),[220,220,220]);});
  sprite('SADDLE',S=>{const p=[];for(let y=5;y<=10;y++)for(let x=3;x<=12;x++){if(y>=5+Math.abs(x-7.5)*0.35)p.push([x,y]);}shadeFill(S,p,[130,76,40]);for(let y=10;y<=13;y++){S.set(4,y,[90,90,96]);S.set(11,y,[90,90,96]);}S.set(4,13,[200,200,200]);S.set(11,13,[200,200,200]);});
  sprite('LEAD',S=>{for(let a=0;a<6.28;a+=0.15){S.set(7.5+Math.cos(a)*4.5,8+Math.sin(a)*4,[180,150,100]);}S.set(12,4,[120,190,80]);S.set(11,5,[120,190,80]);});
  sprite('COMPASS',S=>{const p=[];for(let y=3;y<=13;y++)for(let x=3;x<=12;x++)if(Math.hypot(x-7.5,y-8)<5)p.push([x,y]);shadeFill(S,p,[160,160,170]);for(let y=4;y<=12;y++)for(let x=4;x<=11;x++)if(Math.hypot(x-7.5,y-8)<3.6)S.set(x,y,[230,226,216]);
    S.set(7,6,[200,30,30]);S.set(8,5,[200,30,30]);S.set(8,9,[60,60,70]);S.set(7,10,[60,60,70]);});
  sprite('CLOCK',S=>{const p=[];for(let y=3;y<=13;y++)for(let x=3;x<=12;x++)if(Math.hypot(x-7.5,y-8)<5)p.push([x,y]);shadeFill(S,p,[240,200,60]);for(let y=4;y<=12;y++)for(let x=4;x<=11;x++)if(Math.hypot(x-7.5,y-8)<3.6)S.set(x,y,y<8?[90,150,230]:[40,40,80]);S.set(8,5,[255,240,140]);});
  sprite('MAP_EMPTY',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=3;x<=12;x++)p.push([x,y]);shadeFill(S,p,[226,214,170]);});
  sprite('MAP',S=>{const p=[];for(let y=3;y<=12;y++)for(let x=3;x<=12;x++)p.push([x,y]);shadeFill(S,p,[226,214,170]);for(let y=4;y<=11;y++)for(let x=4;x<=11;x++){const v=Math.sin(x*0.9)+Math.cos(y*0.8);S.set(x,y,v>0.8?[90,140,70]:v<-0.6?[80,120,200]:[200,186,130]);}S.set(7,7,[200,30,30]);});
  sprite('SPYGLASS',S=>{for(let i=0;i<10;i++){const c=i<4?[200,120,70]:[170,100,60];S.set(3+i,12-i,c);S.set(4+i,12-i,sh(c,0.8));S.set(3+i,11-i,sh(c,1.15));}S.set(13,2,[160,220,240]);S.set(12,2,[160,220,240]);});
  const DISC_C=[[220,60,60],[240,170,40],[90,190,80],[70,140,230],[170,90,220],[230,120,190],[60,200,200],[240,240,240]];
  DISC_C.forEach((c,i)=>sprite('DISC_'+i,S=>{for(let y=2;y<=13;y++)for(let x=2;x<=13;x++){const d=Math.hypot(x-7.5,y-7.5);if(d<6)S.set(x,y,d<1?[20,20,20]:d<2.4?c:(d>4.8?[50,50,56]:(Math.floor(d*2)%2?[34,34,38]:[44,44,50])));}}));
  sprite('BUNDLE',S=>{shadeFill(S,blobPts(7.5,9.5,5,4,77,0.3),[160,110,60]);for(let x=6;x<=9;x++)S.set(x,5,[120,80,40]);S.set(7,4,[200,180,120]);S.set(8,4,[200,180,120]);});
  sprite('TRIAL_KEY',S=>{for(let i=0;i<8;i++)S.set(5+i,10-i,[200,170,60]);for(let a=0;a<6.28;a+=0.3)S.set(4.5+Math.cos(a)*2.2,11.5+Math.sin(a)*2.2,[220,190,70]);S.set(11,5,[200,170,60]);S.set(10,4,[200,170,60]);});
  sprite('UI_SEARCH',S=>{for(let a=0;a<6.28;a+=0.12){S.set(6.5+Math.cos(a)*4,6.5+Math.sin(a)*4,[70,70,80]);S.set(6.5+Math.cos(a)*3.3,6.5+Math.sin(a)*3.3,[120,120,130]);}
    for(let y=4;y<=9;y++)for(let x=4;x<=9;x++)if(Math.hypot(x-6.5,y-6.5)<2.8)S.set(x,y,[170,210,240]);S.set(5,5,[240,250,255]);for(let i=0;i<5;i++){S.set(10+i,10+i,[110,80,50]);S.set(11+i,10+i,[90,64,40]);}});
  sprite('EXP_BOTTLE',S=>{for(let y=5;y<=13;y++)for(let x=4;x<=11;x++){const d=Math.hypot(x-7.5,(y-9.5)*1.1);if(d<4.3)S.set(x,y,d>3.4?[150,220,120]:[180,250,120]);}for(let y=2;y<=4;y++){S.set(7,y,[220,232,240]);S.set(8,y,[220,232,240]);}});
}

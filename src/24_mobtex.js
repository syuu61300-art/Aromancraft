// ================================================================ creature textures (all original designs)
// humanoid creatures get a full skin (same 14 parts as the player skins); other creatures get a few tiles each.
const MT={};          // MT[type] = {part: tile}
function grid(w,h,fn){return(x,y,r)=>{const[a,b]=lp(x,y,w,h);return tnz(fn(a,b,r),r,6);};}
function humanSkin(type,o){
  const t={},k='MS_'+type+'_',d=(n,w,h,fn)=>{t[n]=nt(k+n);paint(t[n],grid(w,h,fn));};
  const S=o.skin,C=o.cloth||S,PN=o.pants||C,SH=o.shoe||PN,HR=o.hair||S,E=o.eye||[20,20,20];
  d('headF',8,8,o.face||((x,y)=>{if(y<=1)return HR;if(y===4&&(x===2||x===5))return E;if(y===6&&x>=3&&x<=4)return sh(S,0.7);return S;}));
  d('headS',8,8,o.headS||((x,y)=>y<=1?HR:S));d('headB',8,8,o.headB||((x,y)=>y<=3?HR:S));d('headT',8,8,o.headT||(()=>HR));d('headU',8,8,()=>S);
  d('bodyF',8,12,o.bodyF||((x,y)=>y>=11?sh(PN,0.85):C));d('bodyB',8,12,o.bodyB||((x,y)=>y>=11?sh(PN,0.85):C));d('bodyS',4,12,o.bodyS||((x,y)=>y>=11?sh(PN,0.85):C));d('bodyT',8,4,()=>C);
  d('armS',4,12,o.armS||((x,y)=>y<=3?C:S));d('armT',4,4,()=>C);d('armU',4,4,()=>S);
  d('legS',4,12,o.legS||((x,y)=>y>=10?SH:PN));d('legU',4,4,()=>SH);
  MT[type]={skin:t};return t;
}
function tiles(type,parts){const o=MT[type]||(MT[type]={});for(const n in parts){o[n]=nt('MB_'+type+'_'+n);paint(o[n],parts[n]);}return o;}
// an 8x8 face drawn on a base colour: eyes at row ey, columns ex (pairs)
const faceOf=(base,eye,opt)=>grid(8,8,(x,y,r)=>{const o=opt||{};
  if(o.extra){const c=o.extra(x,y);if(c)return c;}
  if(y===(o.ey||3)&&(x===(o.ex||1)||x===7-(o.ex||1)))return eye;
  if(o.white&&y===(o.ey||3)&&(x===(o.ex||1)+(o.ex>3?-1:1)||x===7-(o.ex||1)-(o.ex>3?-1:1)))return o.white;
  return base;});
const fur=(c,var_,k)=>(x,y,r)=>{const v=hash3(x>>1,y,0,k||91);return tnz(v<0.2?sh(c,1-var_):v>0.85?sh(c,1+var_*0.6):c,r,10);};
function eggTex(type,c1,c2){MT[type]=MT[type]||{};sprite('EGG_'+type,S=>{for(let y=2;y<15;y++)for(let x=3;x<13;x++){const dx=(x-7.5)/4.4,dy=(y-8.8)/(y<8.8?6.2:5.4);
  if(dx*dx+dy*dy<1){const sp=hash3(x>>1,y>>1,3,(c1[0]+c2[1])|0)<0.25;S.set(x,y,sp?c2:(x<7&&y<7?sh(c1,1.15):c1));}}});MT[type].egg=T['EGG_'+type];}
function buildMobTex(){
  const BONE=[214,212,200],SOCK=[36,36,40];
  // ---- humanoids
  humanSkin('husk',{skin:[150,128,88],cloth:[160,140,100],pants:[110,94,68],hair:[120,100,70],eye:[60,40,20],
    bodyF:(x,y)=>(x*5+y*3)%6===0?[120,104,74]:y>=11?[96,82,60]:[160,140,100],armS:(x,y)=>y<=4?[160,140,100]:(y%3===0?[176,160,120]:[150,128,88])});
  humanSkin('drowned',{skin:[78,138,124],cloth:[50,92,106],pants:[40,70,90],hair:[36,92,60],eye:[140,255,236],
    bodyF:(x,y)=>(x*3+y*7)%5===0?[78,138,124]:y>=11?[36,60,76]:[50,92,106],headS:(x,y)=>y<=2||(x+y)%4===0?[36,92,60]:[78,138,124]});
  const skel=(type,bone,cloak,eye)=>humanSkin(type,{skin:bone,cloth:bone,pants:bone,hair:bone,eye,
    face:(x,y)=>{if(y>=3&&y<=4&&(x===1||x===2||x===5||x===6))return SOCK;if(y===6&&x>=2&&x<=5)return(x%2)?SOCK:sh(bone,0.8);if(y===5&&(x===3||x===4))return sh(bone,0.6);return bone;},
    bodyF:(x,y)=>{if(cloak&&(y<=2||x<=1||x>=6))return cloak;if(x===3||x===4)return sh(bone,0.85);if(y%2===1&&y<8)return SOCK;if(y>=8&&y<=9)return SOCK;return bone;},
    bodyB:(x,y)=>cloak&&y<=8?cloak:(x===3||x===4)?bone:SOCK,bodyS:(x,y)=>cloak&&y<=8?cloak:SOCK,
    armS:(x,y)=>cloak&&y<=3?cloak:(x===1||x===2)?bone:sh(bone,0.75),legS:(x,y)=>(x===1||x===2)?bone:sh(bone,0.72)});
  skel('skeleton',BONE,null,SOCK);skel('stray',[196,212,220],[70,92,124],SOCK);skel('darkskel',[60,60,66],null,[200,60,40]);
  tiles('darkskel',{helm:(x,y,r)=>tnz(y%5===0?[70,70,78]:[44,44,50],r,8),horn:(x,y,r)=>tnz([210,200,180],r,6),sash:(x,y,r)=>tnz([130,24,30],r,10)});
  humanSkin('villager',{skin:[214,166,128],cloth:[70,112,150],pants:[96,76,54],shoe:[64,46,30],hair:[110,74,40],eye:[50,80,140],
    face:(x,y)=>{if(y<=1)return[110,74,40];if(y===3&&(x===2||x===5))return[50,80,140];if(y===3&&(x===1||x===6))return[250,250,250];if(y===5&&(x===1||x===6))return[230,150,140];if(y===6&&(x===3||x===4))return[170,110,90];return[214,166,128];},
    headS:(x,y)=>y<=2?[110,74,40]:[214,166,128],headB:(x,y)=>y<=4?[110,74,40]:[214,166,128],
    bodyF:(x,y)=>y===7?[96,60,30]:y===7&&x===4?[220,190,80]:(x===3||x===4)&&y<3?[214,166,128]:y>=11?[96,76,54]:(x+y)%5===0?[62,100,136]:[70,112,150],
    armS:(x,y)=>y<=6?[70,112,150]:[214,166,128]});
  tiles('villager',{straw:(x,y,r)=>tnz((x+y)%3===0?[200,170,90]:[226,198,120],r,8),band:()=>[150,60,50]});
  humanSkin('witch',{skin:[226,206,186],cloth:[38,86,72],pants:[30,66,56],shoe:[30,24,30],hair:[60,30,40],eye:[160,60,200],
    face:(x,y)=>{if(y<=1)return[60,30,40];if(x===0||x===7)return[60,30,40];if(y===3&&(x===2||x===5))return[160,60,200];if(y===5&&(x===2||x===5))return[236,160,170];if(y===6&&(x===3||x===4))return[170,80,90];return[226,206,186];},
    headS:(x,y)=>y<=5?[60,30,40]:[226,206,186],headB:()=>[60,30,40],
    bodyF:(x,y)=>(x*7+y*3)%13===0?[230,210,120]:y===5?[120,80,40]:y>=11?[30,66,56]:[38,86,72],bodyB:(x,y)=>(x*5+y)%11===0?[230,210,120]:[38,86,72]});
  humanSkin('boarman',{skin:[128,100,82],cloth:[92,58,34],pants:[70,56,44],shoe:[48,36,28],hair:[52,40,34],eye:[255,190,60],
    face:(x,y)=>{if(y<=1)return[52,40,34];if(y===3&&(x===2||x===5))return[255,190,60];if(y===2&&(x>=1&&x<=2||x>=5&&x<=6))return[70,54,44];if((x+y*3)%7===0)return[112,88,72];return[128,100,82];},
    headS:(x,y)=>y<=1||(x+y)%5===0?[52,40,34]:[128,100,82],
    bodyF:(x,y)=>y===8?[200,160,60]:(x===3||x===4)&&y<8?[128,100,82]:y>=11?[70,56,44]:(x+y)%4===0?[80,50,30]:[92,58,34],armS:(x,y)=>y<=3?[92,58,34]:y===9?[200,160,60]:(x+y)%5===0?[112,88,72]:[128,100,82]});
  tiles('boarman',{tusk:(x,y,r)=>tnz([244,236,214],r,4),mane:(x,y,r)=>tnz((x+y)%2?[40,30,26]:[58,44,36],r,8)});
  const ST=[122,132,148],SD=[84,92,106],SG=[120,232,255];
  humanSkin('golem',{skin:ST,cloth:ST,pants:SD,shoe:[60,66,78],hair:SD,eye:SG,
    face:(x,y)=>{if(y===4&&x>=1&&x<=6)return x===1||x===6?[60,150,190]:SG;if(y===3||y===5)return SD;if(y===0||x===0||x===7)return SD;if(y===7&&x%2===0)return[160,168,182];return ST;},
    headT:(x,y)=>x===3||x===4?SD:ST,headS:(x,y)=>(y===4)?SD:(x+y)%6===0?[160,168,182]:ST,
    bodyF:(x,y)=>{const d=Math.hypot(x-3.5,y-4.5);if(d<1.3)return SG;if(d<2.1)return SD;if((x===0||x===7)&&y%3===1)return[170,178,192];if(y===9)return SD;return ST;},
    bodyB:(x,y)=>y%4===0?SD:ST,bodyS:(x,y)=>y%4===0?SD:ST,armS:(x,y)=>y%4===0?SD:(x+y)%7===0?[160,168,182]:ST,legS:(x,y)=>y%4===0?[60,66,78]:SD});
  tiles('shadow',{robe:(x,y,r)=>tnz((x+y*2)%9===0?[46,40,70]:y>12?[20,18,32]:[30,26,48],r,8),hood:(x,y,r)=>tnz(y<3?[40,36,62]:[30,26,48],r,8),
    face:grid(8,8,(x,y)=>{if(y===4&&(x===2||x===5))return[170,255,240,250];if(y===4&&(x===1||x===6))return[60,140,140];if(x===0||x===7||y===0)return[30,26,48];return[8,6,14];}),
    sleeve:(x,y,r)=>tnz(y>13?[16,14,24]:[34,30,54],r,8),wisp:(x,y,r)=>[110,90,190,250]});
  // ---- four-legged animals
  tiles('cow',{body:(x,y,r)=>{const v=hash3(x>>2,y>>2,0,81);return tnz(v<0.4?[60,44,34]:[236,232,224],r,8);},face:faceOf([236,232,224],[20,20,20],{ey:3,ex:1,extra:(x,y)=>x<=3&&y>=2&&y<=4?[60,44,34]:null}),
    head:fur([236,232,224],0.1),leg:(x,y,r)=>y>12?[60,50,44]:tnz([236,232,224],r,8),muzzle:grid(8,8,(x,y)=>y===3&&(x===2||x===5)?[90,60,60]:[230,170,160]),horn:(x,y,r)=>tnz([230,222,196],r,6)});
  tiles('sheep',{wool:(x,y,r)=>{const w=(x*3+y*5)%7===0;return tnz(w?[226,226,226]:[246,246,246],r,8);},skin:fur([222,196,180],0.08),
    face:faceOf([226,212,196],[30,30,30],{ey:3,ex:2,white:[250,250,250]}),head:fur([226,212,196],0.08),leg:(x,y,r)=>y>12?[90,80,70]:tnz([226,212,196],r,8)});
  tiles('goat',{body:fur([224,222,214],0.12),face:faceOf([224,222,214],[200,170,40],{ey:3,ex:1,extra:(x,y)=>y===3&&(x===2||x===5)?[20,20,20]:null}),head:fur([224,222,214],0.1),
    leg:(x,y,r)=>y>12?[70,66,60]:tnz([220,218,210],r,8),horn:(x,y,r)=>tnz([150,140,124],r,10)});
  tiles('wolf',{body:(x,y,r)=>tnz(y<5?[150,150,150]:[198,196,192],r,12),face:faceOf([210,208,204],[30,30,30],{ey:2,ex:2,extra:(x,y)=>y>=5&&x>=3&&x<=4?[30,30,30]:null}),
    head:fur([190,188,184],0.1),leg:fur([200,198,194],0.08),tail:fur([170,168,164],0.1)});
  tiles('fox',{body:(x,y,r)=>tnz(y>11?[240,236,226]:[222,120,48],r,12),face:faceOf([222,120,48],[30,30,30],{ey:2,ex:2,extra:(x,y)=>y>=4&&(x<=1||x>=6)?[240,236,226]:y>=5&&x>=3&&x<=4?[30,30,30]:null}),
    head:fur([222,120,48],0.08),leg:(x,y,r)=>y>8?[50,40,36]:tnz([222,120,48],r,8),tail:(x,y,r)=>tnz(y>11?[240,236,226]:[222,120,48],r,10),ear:(x,y,r)=>y<5?[50,40,36]:tnz([222,120,48],r,8)});
  tiles('cat',{body:(x,y,r)=>tnz((x+y*0.3)%5<2?[150,100,52]:[214,150,80],r,10),face:faceOf([214,150,80],[90,200,90],{ey:3,ex:1,extra:(x,y)=>y===5&&(x===3||x===4)?[220,120,120]:null}),
    head:fur([214,150,80],0.1),leg:fur([214,150,80],0.08),tail:(x,y,r)=>tnz(y%5<2?[150,100,52]:[214,150,80],r,8)});
  tiles('horse',{body:fur([132,86,50],0.1),face:grid(8,8,(x,y)=>{if(x>=3&&x<=4&&y>=1)return[236,232,224];if(y===2&&(x===1||x===6))return[20,16,14];return[132,86,50];}),
    head:fur([132,86,50],0.08),leg:(x,y,r)=>y>12?[40,30,24]:y>9?[236,232,224]:tnz([132,86,50],r,8),mane:(x,y,r)=>tnz([50,34,24],r,10)});
  tiles('llama',{body:(x,y,r)=>tnz((x*3+y)%5===0?[206,190,150]:[230,216,180],r,10),face:faceOf([230,216,180],[30,30,30],{ey:2,ex:1}),head:fur([230,216,180],0.08),leg:fur([222,206,170],0.08)});
  tiles('polarbear',{body:fur([240,240,236],0.06),face:faceOf([240,240,236],[20,20,20],{ey:2,ex:1}),head:fur([240,240,236],0.05),leg:fur([236,236,232],0.06),
    muzzle:grid(8,8,(x,y)=>y<=2&&x>=2&&x<=5?[30,30,30]:[230,228,222])});
  tiles('panda',{body:(x,y,r)=>tnz(y>=5&&y<=10?[36,36,40]:[240,240,236],r,6),face:grid(8,8,(x,y)=>{if((x===1||x===2||x===5||x===6)&&y>=2&&y<=4)return(y===3&&(x===2||x===5))?[250,250,250]:[36,36,40];if(y===5&&(x===3||x===4))return[36,36,40];return[240,240,236];}),
    head:fur([240,240,236],0.04),leg:(x,y,r)=>tnz([36,36,40],r,6),ear:(x,y,r)=>tnz([36,36,40],r,6)});
  tiles('rabbit',{body:fur([150,112,80],0.1),face:faceOf([150,112,80],[20,20,20],{ey:3,ex:1,extra:(x,y)=>y===5&&(x===3||x===4)?[230,160,170]:null}),head:fur([150,112,80],0.08),
    ear:(x,y,r)=>x>4&&x<11&&y>2?[230,170,170]:tnz([150,112,80],r,8)});
  tiles('boar',{body:(x,y,r)=>tnz(y<4?[180,110,80]:[132,66,52],r,14),face:grid(8,8,(x,y)=>{if(y===2&&(x===1||x===6))return[255,200,60];if(y>=5&&(x===1||x===6))return[250,246,230];if(y>=4&&x>=2&&x<=5)return(y===5&&(x===3||x===4))?[80,30,30]:[170,96,84];return[132,66,52];}),
    head:fur([132,66,52],0.12),leg:fur([110,56,44],0.1),mane:(x,y,r)=>tnz([196,150,100],r,16)});
  tiles('turtle',{shell:(x,y,r)=>{const hx=(x+((y>>2)%2)*2)%4,hy=y%4;return tnz(hx===0||hy===0?[40,90,40]:[70,140,60],r,10);},skin:fur([110,150,90],0.1),
    face:faceOf([110,150,90],[20,20,20],{ey:3,ex:1})});
  tiles('frog',{body:(x,y,r)=>tnz(y>10?[240,220,180]:[214,120,60],r,10),face:faceOf([214,120,60],[20,20,20],{ey:1,ex:1,extra:(x,y)=>y<=2&&(x<=2||x>=5)?[250,240,200]:null}),leg:fur([200,110,56],0.08)});
  tiles('axolotl',{body:fur([246,166,190],0.06),face:faceOf([246,166,190],[30,20,30],{ey:3,ex:1}),gill:(x,y,r)=>tnz([210,80,130],r,10)});
  // ---- birds, flyers, bugs
  tiles('chicken',{body:fur([246,246,240],0.05),face:grid(8,8,(x,y)=>{if(y===2&&(x===1||x===6))return[20,20,20];return[246,246,240];}),beak:(x,y,r)=>tnz([240,170,40],r,8),
    wattle:(x,y,r)=>tnz([210,30,30],r,8),leg:(x,y,r)=>tnz([230,160,40],r,8)});
  tiles('parrot',{body:(x,y,r)=>tnz(y>11?[40,90,200]:[220,40,40],r,10),face:faceOf([220,40,40],[20,20,20],{ey:3,ex:1}),beak:(x,y,r)=>tnz([60,60,60],r,6),wing:(x,y,r)=>tnz(x>8?[250,210,40]:[40,90,200],r,10)});
  tiles('bat',{body:fur([76,58,44],0.1),face:faceOf([76,58,44],[20,10,10],{ey:3,ex:1}),wing:(x,y,r)=>tnz((x+y)%5===0?[40,30,26]:[60,46,36],r,8)});
  tiles('bee',{body:(x,y,r)=>tnz(Math.floor(y/3)%2?[40,30,20]:[240,190,40],r,8),face:faceOf([240,190,40],[30,20,20],{ey:3,ex:1}),wing:(x,y,r)=>[230,240,250]});
  tiles('spider',{body:(x,y,r)=>tnz(hash3(x,y,0,82)<0.3?[60,52,48]:[40,34,32],r,10),face:grid(8,8,(x,y)=>{if((y===3||y===2)&&(x===1||x===2||x===5||x===6))return[220,30,30];if(y===4&&(x===3||x===4))return[220,30,30];return[40,34,32];}),
    leg:(x,y,r)=>tnz([36,30,28],r,8)});
  tiles('cavespider',{body:(x,y,r)=>tnz(hash3(x,y,0,83)<0.3?[40,80,96]:[20,48,60],r,10),face:grid(8,8,(x,y)=>{if((y===3||y===2)&&(x===1||x===2||x===5||x===6))return[220,30,30];return[20,48,60];}),
    leg:(x,y,r)=>tnz([20,40,50],r,8)});
  // ---- slimes
  tiles('slime',{skin:(x,y,r)=>tnz(y<3?[150,226,120]:hash3(x>>2,y>>2,0,84)<0.3?[86,170,74]:[104,192,88],r,6),
    face:grid(8,8,(x,y)=>{if((y===3||y===4)&&(x===2||x===5))return y===3?[250,255,250]:[20,50,24];if(y===6&&x>=3&&x<=4)return[50,110,50];if(y<2)return[150,226,120];return[104,192,88];})});
  tiles('magmaslime',{skin:(x,y,r)=>{const v=Math.abs(Math.sin(x*0.9+y*0.5)+Math.sin(y*0.8-x*0.4));return v<0.25?[255,180,60,250]:y<3?tnz([54,30,28],r,8):tnz([96,34,22],r,10);},
    face:grid(8,8,(x,y)=>{if((y===3||y===4)&&(x===2||x===5))return y===3?[255,240,170,250]:[255,140,40,250];if(y===6&&x>=2&&x<=5)return[255,150,40,250];if(y<2)return[54,30,28];return[96,34,22];})});
  // ---- water
  tiles('cod',{body:(x,y,r)=>tnz(y<6?[150,130,96]:[196,176,136],r,8),face:faceOf([180,160,120],[20,20,20],{ey:3,ex:1})});
  tiles('salmon',{body:(x,y,r)=>tnz(y<6?[150,50,50]:[210,96,80],r,8),face:faceOf([190,80,70],[20,20,20],{ey:3,ex:1})});
  tiles('tropical',{body:(x,y,r)=>tnz(x%6<2?[250,250,250]:[250,140,30],r,8),face:faceOf([250,140,30],[20,20,20],{ey:3,ex:1})});
  tiles('squid',{body:(x,y,r)=>tnz(hash3(x>>1,y>>1,0,85)<0.2?[60,90,140]:[34,56,100],r,8),face:faceOf([34,56,100],[220,220,240],{ey:4,ex:1}),arm:(x,y,r)=>tnz([30,50,90],r,8)});
  tiles('dolphin',{body:(x,y,r)=>tnz(y>10?[220,226,232]:[110,128,150],r,8),face:faceOf([110,128,150],[20,20,30],{ey:3,ex:1})});
  // ---- others
  tiles('snowman',{face:grid(8,8,(x,y)=>{if(y===2&&(x===2||x===5))return[20,20,20];if(y===4&&x>=3&&x<=4)return[240,130,30];if(y===6&&x>=2&&x<=5&&x%2===0)return[30,30,30];return[248,250,252];}),
    arm:(x,y,r)=>tnz([100,74,44],r,10)});
  tiles('boomshroom',{cap:(x,y,r)=>{const sp=hash3(x>>1,y>>1,0,86)<0.16;return sp?[244,240,230]:tnz([196,86,40],r,12);},
    stalk:(x,y,r)=>tnz([226,214,186],r,8),face:grid(8,8,(x,y)=>{if(y===2&&(x===1||x===2||x===5||x===6))return(x===2||x===5)?[30,20,20]:[226,214,186];if(y===1&&(x===1||x===6))return[120,90,60];
      if(y===5&&x>=2&&x<=5)return[60,40,30];return[226,214,186];}),foot:(x,y,r)=>tnz([180,160,130],r,8)});
  tiles('firespirit',{flame:(x,y,r)=>{const v=Math.sin(x*1.3+y*0.7)+Math.sin(y*1.1-x*0.6);return v>0.8?[255,246,170,250]:v>-0.4?[255,170,50,250]:[230,90,30,250];},
    face:grid(8,8,(x,y)=>{if(y===3&&(x===2||x===5))return[90,20,10];if(y===3&&(x===1||x===6))return[255,240,180,250];if(y===5&&x>=3&&x<=4)return[120,30,10];return y<3?[255,220,120,250]:[255,170,50,250];}),
    ember:()=>[255,230,140,250]});
  tiles('jelly',{bell:(x,y,r)=>{const v=Math.sin(x*0.7+y*0.2)*0.5+0.5;return y<4?[200,190,255,250]:tnz(v>0.75?[150,150,240]:[112,118,214],r,8);},
    face:grid(8,8,(x,y)=>{if(y===5&&(x===2||x===5))return[255,255,255,250];if(y===6&&(x===2||x===5))return[40,30,80];if(y===7&&x>=3&&x<=4)return[60,50,120];return[112,118,214];}),
    tentacle:(x,y,r)=>tnz(y%4===0?[190,200,255]:[130,140,230],r,8),frill:(x,y,r)=>(x+y)%3===0?[240,200,255,250]:[170,140,230,250]});
  tiles('crystal',{core:(x,y,r)=>{const f=Math.abs(x-y)<3||Math.abs(x+y-15)<2;return f?[230,200,255,250]:[150,100,230,250];},shard:()=>[200,170,255,250]});
  tiles('dragon',{scale:(x,y,r)=>{const p=(x+((y>>2)%2)*2)%4===0||y%4===0;return tnz(p?[30,44,58]:[48,66,84],r,8);},belly:(x,y,r)=>tnz(y%3===0?[90,110,120]:[120,140,148],r,8),
    wing:(x,y,r)=>{const bone=x%5===0||y===0;return tnz(bone?[40,56,70]:[70,96,110],r,8);},
    face:grid(8,8,(x,y)=>{if(y===3&&(x===1||x===2||x===5||x===6))return[150,255,240,250];if(y>=6&&x>=1&&x<=6)return[30,40,50];return[48,66,84];}),
    horn:(x,y,r)=>tnz([226,220,200],r,8),spine:(x,y,r)=>{const f=(x+y)%6<3;return f?[160,250,240,250]:[70,200,200,250];}});
  // spawn eggs
  const EGG={pig:[[238,160,168],[200,110,120]],cow:[[70,52,40],[236,232,224]],sheep:[[240,240,240],[230,190,180]],chicken:[[246,246,240],[210,30,30]],goat:[[224,222,214],[150,140,124]],
    wolf:[[200,198,194],[150,150,150]],fox:[[222,120,48],[240,236,226]],cat:[[214,150,80],[150,100,52]],horse:[[132,86,50],[50,34,24]],llama:[[230,216,180],[150,120,90]],
    polarbear:[[240,240,236],[200,200,196]],panda:[[240,240,236],[36,36,40]],rabbit:[[150,112,80],[230,170,170]],turtle:[[70,140,60],[200,200,170]],frog:[[214,120,60],[240,220,180]],
    axolotl:[[246,166,190],[210,80,130]],parrot:[[220,40,40],[40,90,200]],bat:[[76,58,44],[40,30,26]],bee:[[240,190,40],[40,30,20]],cod:[[180,160,120],[150,130,96]],
    salmon:[[190,80,70],[150,50,50]],tropical:[[250,140,30],[250,250,250]],squid:[[34,56,100],[90,120,170]],dolphin:[[110,128,150],[220,226,232]],villager:[[70,112,150],[214,166,128]],
    golem:[[122,132,148],[120,232,255]],snowman:[[248,250,252],[240,130,30]],walker:[[58,74,96],[150,255,210]],husk:[[150,128,88],[110,94,68]],drowned:[[78,138,124],[50,92,106]],
    skeleton:[[214,212,200],[110,110,110]],stray:[[196,212,220],[70,92,124]],spider:[[40,34,32],[220,30,30]],cavespider:[[20,48,60],[220,30,30]],slime:[[116,200,96],[70,140,60]],
    witch:[[38,86,72],[230,210,120]],boomshroom:[[196,86,40],[244,240,230]],shadow:[[30,26,48],[170,255,240]],boarman:[[128,100,82],[200,160,60]],boar:[[132,66,52],[196,150,100]],
    firespirit:[[255,170,50],[255,246,170]],jelly:[[112,118,214],[200,190,255]],magmaslime:[[96,34,22],[255,180,60]],darkskel:[[60,60,66],[30,30,34]]};
  for(const k in EGG)eggTex(k,EGG[k][0],EGG[k][1]);
  // a small heart for breeding and taming
  sprite('HEART_P',S=>{const m=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];m.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='X')S.set(x+4,y+5,y<2&&x<3?[255,140,150]:[230,40,60]);});});
}

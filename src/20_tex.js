// ---------------------------------------------------------------- procedural textures (16x16 tiles in a 512x512 atlas, 32 tiles per row)
const AT=1024,TPR=64;
const ATLAS=new Uint8ClampedArray(AT*AT*4);
const T={};let NT=0;
function nt(name){return T[name]=NT++;}
function paint(tile,fn){
  const tx=(tile%TPR)*16,ty=Math.floor(tile/TPR)*16,r=mulberry32(tile*7919+13);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const c=fn(x,y,r),i=((ty+y)*AT+tx+x)*4;
    ATLAS[i]=c[0];ATLAS[i+1]=c[1];ATLAS[i+2]=c[2];ATLAS[i+3]=c.length>3?c[3]:255;
  }
}
const P=(name,fn)=>paint(nt(name),fn);
const CLEAR=[0,0,0,0];
const sh=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const nz=(c,r,a)=>{const d=(r()-0.5)*a;return[c[0]+d,c[1]+d,c[2]+d];};
const dirtPix=(x,y,r)=>{const v=r();if(v<0.12)return[108,76,52];if(v>0.9)return[152,112,82];const d=(r()-0.5)*16;return[134+d,96+d,67+d];};
const stonePix=(x,y,r)=>{const v=r();const n=(hash3(x>>1,y,0,9)-0.5)*14;const d=(v-0.5)*14+n;return v>0.95?[100,100,100]:[124+d,124+d,124+d];};
const grassPix=(r)=>{const d=(r()-0.5)*26;return[92+d,156+d,52+d*0.5];};
const plankPix=(c)=>(x,y,r)=>{const row=y>>2,seam=(row%2)?3:11;if(y%4===3)return sh(c,0.62);if(x===seam)return sh(c,0.72);
  const g=Math.sin((x+row*5)*0.9)*0.035,d=(r()-0.5)*0.06+g+1;return sh(c,d);};
const COB_PTS=[];{const pr=mulberry32(4242);for(let i=0;i<9;i++)COB_PTS.push([pr()*16,pr()*16,90+pr()*45]);}
function cobble(x,y,r){
  let d1=1e9,d2=1e9,id=0;
  for(let i=0;i<COB_PTS.length;i++)for(let oy=-16;oy<=16;oy+=16)for(let ox=-16;ox<=16;ox+=16){
    const dx=x+0.5-(COB_PTS[i][0]+ox),dy=y+0.5-(COB_PTS[i][1]+oy),d=dx*dx+dy*dy;
    if(d<d1){d2=d1;d1=d;id=i;}else if(d<d2)d2=d;}
  const edge=Math.sqrt(d2)-Math.sqrt(d1);if(edge<0.9)return{c:[62,62,64],edge:true,id};
  const b=COB_PTS[id][2]-(edge<2?14:0),s=(r()-0.5)*12;return{c:[b+s,b+s,b+s+2],edge:false,id};
}
const logSide=(c,dk)=>(x,y,r)=>{const dark=hash3(x,0,0,21)<0.3||hash3(x,y>>2,0,22)<0.15,d=(r()-0.5)*12;const b=dark?dk:c;return[b[0]+d,b[1]+d,b[2]+d];};
const logTop=(c1,c2,bark)=>(x,y,r)=>{const dx=x-7.5,dy=y-7.5;if(Math.max(Math.abs(dx),Math.abs(dy))>6.6)return bark;
  const ring=Math.floor(Math.sqrt(dx*dx+dy*dy)*0.9)%2;return nz(ring?c1:c2,r,8);};
const leaves=(c,hole)=>(x,y,r)=>{if(r()<hole)return CLEAR;const d=(r()-0.5)*44;return[c[0]+d*0.5,c[1]+d,c[2]+d*0.4,255];};
const metal=(c)=>(x,y,r)=>{const d=(r()-0.5)*8;let k=1;
  if(x===0||y===0)k=1.28;else if(x===15||y===15)k=0.68;else if(x===1||y===1)k=1.12;else if(x===14||y===14)k=0.84;
  else if((x+y)%9===0)k=1.08;return[c[0]*k+d,c[1]*k+d,c[2]*k+d];};
const wool=(c)=>(x,y,r)=>{const w=((x+y)%4===0||(x-y+16)%4===0)?-10:0,d=(r()-0.5)*10+w;return[c[0]+d,c[1]+d,c[2]+d];};
function ore(name,col,seed){
  const rr=mulberry32(seed),sp=[];for(let i=0;i<5;i++)sp.push([1+((rr()*12)|0),1+((rr()*13)|0)]);
  P(name,(x,y,r)=>{for(const[sx,sy]of sp){const dx=x-sx,dy=y-sy;if(dx>=0&&dx<=2&&dy>=0&&dy<=1&&!(dx===2&&dy===1)){const d=(r()-0.5)*24;return[col[0]+d,col[1]+d,col[2]+d];}}return stonePix(x,y,r);});
}
// simple sprite helper: draw into a 16x16 buffer then paint it
function sprite(name,draw){
  const g=new Array(256).fill(null);
  const S={set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<16&&y>=0&&y<16)g[y*16+x]=c;},has(x,y){return x>=0&&y>=0&&x<16&&y<16&&!!g[y*16+x];},g};
  draw(S);paint(nt(name),(x,y)=>g[y*16+x]||CLEAR);
}
// fill a set of points with edge shading (light top-left, dark bottom-right)
function shadeFill(S,pts,mid){
  const set=new Set(pts.map(p=>Math.round(p[1])*16+Math.round(p[0])));
  const has=(x,y)=>set.has(y*16+x);
  for(const p of pts){const x=Math.round(p[0]),y=Math.round(p[1]);
    const tl=!has(x,y-1)||!has(x-1,y),br=!has(x,y+1)||!has(x+1,y);
    S.set(x,y,tl&&!br?sh(mid,1.3):br&&!tl?sh(mid,0.65):mid);}
}
const HANDLE=[124,92,52];
function handlePts(len){const p=[];for(let i=0;i<len;i++){p.push([2+i,13-i]);p.push([3+i,13-i]);}return p;}
function tool(name,type,mat){
  sprite(name,S=>{
    if(type==='sword'){
      shadeFill(S,[[1,14],[2,14],[1,13],[2,13],[3,12]],HANDLE);
      shadeFill(S,[[2,10],[3,11],[4,12],[5,13],[3,10],[5,12]],sh(mat,0.8));
      const b=[];for(let i=0;i<9;i++){b.push([5+i,10-i]);b.push([4+i,10-i]);b.push([5+i,9-i]);}b.push([14,1]);
      shadeFill(S,b,mat);return;
    }
    const hl=type==='shovel'?8:type==='axe'?8:9;
    shadeFill(S,handlePts(hl),HANDLE);
    const pts=[];
    if(type==='pick'){
      for(let t=0;t<=1.0001;t+=0.02){const a=[3,4],c=[14,1],b=[12,13];const x=(1-t)*(1-t)*a[0]+2*(1-t)*t*c[0]+t*t*b[0],y=(1-t)*(1-t)*a[1]+2*(1-t)*t*c[1]+t*t*b[1];
        pts.push([x,y]);pts.push([x-0.7,y-0.7]);pts.push([x+0.6,y+0.6]);}
    }else if(type==='axe'){
      for(let y=1;y<=8;y++)for(let x=5;x<=12;x++){const dx=x-8.6,dy=y-4.2;if(dx*dx*0.8+dy*dy<11&&x+y<=15)pts.push([x,y]);}
      pts.push([10,4],[11,4],[11,3],[12,3]);
    }else if(type==='shovel'){
      for(let y=0;y<=7;y++)for(let x=8;x<=15;x++){const dx=x-12,dy=y-3.4;if(dx*dx+dy*dy<8.6)pts.push([x,y]);}
    }
    const uniq=[];const seen=new Set();for(const p of pts){const k=Math.round(p[1])*16+Math.round(p[0]);if(!seen.has(k)){seen.add(k);uniq.push([Math.round(p[0]),Math.round(p[1])]);}}
    shadeFill(S,uniq,mat);
  });
}


// hand-drawn 16x16 pixel art: rows of 16 chars, '.' = transparent
function pixelArt(name,rows,pal){
  const g=rows.map(r=>(r+'................').slice(0,16));while(g.length<16)g.push('................');
  paint(nt(name),(x,y)=>{const ch=g[y][x];const c=pal[ch];return c?(c.length>3?c:[c[0],c[1],c[2],255]):CLEAR;});
}

// weapons are drawn in diagonal coordinates: u=x+y runs across the handle, v=y-x runs along it (tip at top right)
function diagArt(name,fn){sprite(name,S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=fn(x+y,y-x,x,y);if(c)S.set(x,y,c);}});}
const GUARD=[92,78,62],GRIP=[118,80,44];
// sword: three-pixel blade with a bright edge and darker spine, cross guard, wrapped grip and a small pommel
function swordArt(name,c){
  const L=sh(c,1.4),M=c,D=sh(c,0.62),T=sh(c,1.6);
  diagArt(name,(u,v)=>{
    if(v<=5&&v>=-15){if(u===14)return v<=-13?T:L;if(u===15)return v===-15?T:(v<=-11||v%4===1?sh(M,1.1):M);if(u===16&&v>=-14)return D;return null;}
    if(v===6&&u>=11&&u<=19)return u<=13?sh(GUARD,1.45):u>=17?sh(GUARD,0.6):sh(GUARD,1.1);
    if(v===7&&u>=10&&u<=20)return u<=12?sh(GUARD,1.25):u>=18?sh(GUARD,0.55):GUARD;
    if(v>=8&&v<=12&&(u===15||u===16))return (v>>1)%2?sh(GRIP,0.7):(u===15?sh(GRIP,1.2):GRIP);
    if(v>=13&&v<=15&&u>=14&&u<=16)return u===14||v===13?sh(GUARD,1.3):sh(GUARD,0.75);
    return null;
  });
}
// axe: a wooden haft with a flared head on the upper left; the bright cutting edge faces away from the hand
function axeArt(name,c){
  const L=sh(c,1.42),M=c,D=sh(c,0.64);
  diagArt(name,(u0,v0,x,y)=>{
    const u=x+y-1,v=y-1-x;
    if(u>=5&&u<=16){const w=2+3.6*Math.pow((16-u)/11,1.6);
      if(v>=-3-w-0.01&&v<=-3+w+0.01){if(u<=6)return sh(L,1.1);if(v<-3-w+1.2)return L;if(v>-3+w-1.2)return D;if(u>=15)return sh(M,0.8);return M;}}
    if((u===16||u===17)&&v>=-10&&v<=12)return u===16?sh(HANDLE,1.18):HANDLE;
    return null;
  });
}
// --- character skins (original designs) -------------------------------------
const SKINS=[
  {name:'ソラ',skin:[236,196,160],hair:[34,32,40],eye:[70,110,220],shirt:[204,52,52],shirt2:[245,245,245],pants:[84,86,98],shoe:[236,236,236],style:'hoodie'},
  {name:'コハク',skin:[246,210,180],hair:[122,74,42],eye:[160,96,32],shirt:[36,50,98],shirt2:[250,250,250],pants:[34,34,44],shoe:[70,44,32],style:'sailor',long:true},
  {name:'ゲン',skin:[214,160,122],hair:[64,44,32],eye:[40,40,44],shirt:[232,122,34],shirt2:[250,214,64],pants:[232,122,34],shoe:[52,52,56],style:'worker',hat:[250,206,44]},
  {name:'ユキ',skin:[250,228,214],hair:[236,240,248],eye:[206,64,124],shirt:[112,62,164],shirt2:[232,204,255],pants:[42,38,54],shoe:[30,30,34],style:'coat',long:true},
  {name:'ハナ',skin:[240,202,172],hair:[242,124,172],eye:[60,164,96],shirt:[250,216,72],shirt2:[255,255,255],pants:[72,112,192],shoe:[204,62,84],style:'tee'},
  {name:'メカ',skin:[150,156,172],hair:[106,112,128],eye:[64,240,255],shirt:[118,124,140],shirt2:[64,240,255],pants:[88,94,110],shoe:[58,62,72],style:'robot'},
  {name:'夜歩き',skin:[58,74,96],hair:[30,34,44],eye:[150,255,210],shirt:[70,66,74],shirt2:[46,44,52],pants:[44,46,58],shoe:[30,30,36],style:'walker'},
];
const SKIN_TILES=[];// per skin: {headF,headS,headB,headT,headU,bodyF,bodyB,bodyS,bodyT,armS,armT,armU,legS,legU}
const SKIN_FACES=[];// per skin: the same faces as plain pixels {w,h,px:[[r,g,b]...]} (the skin painter starts from these)
function lp(x,y,w,h){return[Math.floor(x*w/16),Math.floor(y*h/16)];}
function buildSkin(si){
  const s=SKINS[si],k='SK'+si+'_',tiles={},faces={},r0=()=>0.5;
  const def=(n,w,h,fn)=>{tiles[n]=nt(k+n);const px=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++){const c=fn(a,b,r0);px.push([clamp(Math.round(c[0]),0,255),clamp(Math.round(c[1]),0,255),clamp(Math.round(c[2]),0,255)]);}faces[n]={w,h,px};
    paint(tiles[n],(x,y,r)=>{const[a,b]=lp(x,y,w,h);return nz(fn(a,b,r),r,5);});};
  const hairTop=s.hat||s.hair;
  def('headF',8,8,(x,y)=>{
    if(s.style==='robot'){if(y===3||y===4)return x>=1&&x<=6?(y===3?s.eye:sh(s.eye,0.7)):s.skin;if(y===0)return s.hair;if(y===6&&x>=2&&x<=5)return sh(s.skin,0.6);return s.skin;}
    if(s.hat&&y<=1)return y===1?sh(s.hat,0.8):s.hat;
    if(y<=1)return s.hair;
    if(y===2&&(x===0||x===7||x===1&&s.long||x===6&&s.long))return s.hair;
    if(s.long&&(x===0||x===7)&&y<=6)return s.hair;
    if(y===4&&(x===2||x===5))return s.eye;
    if(y===4&&(x===1||x===6))return s.style==='walker'?s.eye:[250,250,250];
    if(y===3&&(x===1||x===2||x===5||x===6))return sh(s.hair,s.style==='walker'?1:0.9);
    if(y===6&&(x===3||x===4))return s.style==='walker'?[20,24,30]:sh(s.skin,0.72);
    if(y===5&&(x===1||x===6)&&s.style==='tee')return[250,160,170];
    return s.skin;});
  def('headS',8,8,(x,y)=>{if(s.hat&&y<=1)return s.hat;if(y<=2||(s.long&&y<=7&&x>=1))return s.hair;if(y===4&&(x===3||x===4))return sh(s.skin,0.82);return s.skin;});
  def('headB',8,8,(x,y)=>{if(s.hat&&y<=1)return s.hat;if(y<=5||s.long)return s.hair;return s.skin;});
  def('headT',8,8,(x,y)=>s.hat?(x===0||x===7||y===0||y===7?sh(s.hat,0.85):s.hat):hairTop);
  def('headU',8,8,()=>s.skin);
  def('bodyF',8,12,(x,y)=>{
    if(y>=11)return sh(s.pants,0.8);
    switch(s.style){
      case'hoodie':if(y>=6&&y<=8&&x>=2&&x<=5)return sh(s.shirt,0.8);if(y<=3&&(x===3||x===4))return s.shirt2;if(y===0)return sh(s.shirt,0.85);return s.shirt;
      case'sailor':if(y<=2&&Math.abs(x-3.5)>=y+0.5)return s.shirt2;if(y===3&&(x===3||x===4))return[210,40,50];if(y===2&&(x===3||x===4))return[210,40,50];return s.shirt;
      case'worker':if(y===5||y===8)return s.shirt2;if(y<=1&&(x===3||x===4))return sh(s.shirt,0.7);return s.shirt;
      case'coat':if(x===3||x===4)return y<1?s.skin:s.shirt2;if(y===6&&(x===1||x===6))return sh(s.shirt,0.7);return s.shirt;
      case'tee':if(y>=3&&y<=6&&x>=2&&x<=5&&((x+y)%2===0||y===4||x===3||x===4))return s.shirt2;if(y===0&&(x===3||x===4))return s.skin;return s.shirt;
      case'robot':if(y>=3&&y<=6&&x>=2&&x<=5)return(y===4||y===5)&&(x===3||x===4)?s.shirt2:sh(s.shirt,0.75);return s.shirt;
      case'walker':if((x*7+y*3)%5===0)return sh(s.shirt,0.7);if(y>=9&&(x%3===1))return s.skin;return s.shirt;
    }return s.shirt;});
  def('bodyB',8,12,(x,y)=>{if(y>=11)return sh(s.pants,0.8);if(s.style==='hoodie'&&y<=2)return sh(s.shirt,0.82);if(s.style==='sailor'&&y<=3)return s.shirt2;return s.shirt;});
  def('bodyS',4,12,(x,y)=>{if(y>=11)return sh(s.pants,0.8);if(s.style==='worker'&&(y===5||y===8))return s.shirt2;return s.shirt;});
  def('bodyT',8,4,()=>s.shirt);
  const longSleeve=s.style==='hoodie'||s.style==='coat'||s.style==='robot'||s.style==='worker';
  def('armS',4,12,(x,y)=>{if(y>=10)return s.style==='robot'?sh(s.skin,0.85):s.skin;if(y<=3||longSleeve&&y<=9)return(s.style==='worker'&&y===8)?s.shirt2:s.shirt;
    if(s.style==='walker'&&y>=4&&y<=6&&x===1)return sh(s.shirt,0.7);return s.skin;});
  def('armT',4,4,()=>s.shirt);
  def('armU',4,4,()=>s.skin);
  def('legS',4,12,(x,y)=>{if(y>=10)return y===10?sh(s.shoe,0.85):s.shoe;
    if(s.style==='sailor'){if(y<=3)return s.pants;if(y===9)return[245,245,245];return s.skin;}
    if(s.style==='worker'&&y===7)return s.shirt2;return s.pants;});
  def('legU',4,4,()=>s.shoe);
  SKIN_TILES[si]=tiles;SKIN_FACES[si]=faces;
}
const PIG={};
function buildPig(){
  const pink=[238,160,168];
  PIG.side=nt('PIG_SIDE');paint(PIG.side,(x,y,r)=>{const v=hash3(x>>1,y>>1,0,61);return nz(v<0.08?sh(pink,0.85):pink,r,8);});
  PIG.face=nt('PIG_FACE');paint(PIG.face,(x,y,r)=>{const[a,b]=lp(x,y,8,8);
    if(b===3&&(a===1||a===6))return[245,245,245];if(b===3&&(a===2||a===5))return[30,24,30];
    if(b>=5&&b<=6&&a>=2&&a<=5)return(b===5&&(a===2||a===5)||b===6&&(a===2||a===5))?[150,70,84]:[226,124,140];
    return nz(pink,r,6);});
  PIG.leg=nt('PIG_LEG');paint(PIG.leg,(x,y,r)=>{const[a,b]=lp(x,y,4,6);return b>=5?[120,80,72]:nz(pink,r,6);});
}

// --- crack overlay stages ----------------------------------------------------
const CRACK=[];
function buildCracks(){
  const rr=mulberry32(777),walks=[];
  for(let w=0;w<10;w++){let x=7.5,y=7.5,a=rr()*6.283;const pts=[];for(let i=0;i<10;i++){a+=(rr()-0.5)*1.4;x+=Math.cos(a)*1.1;y+=Math.sin(a)*1.1;pts.push([x,y]);}walks.push(pts);}
  for(let k=0;k<10;k++){
    const g=new Uint8Array(256);
    for(let w=0;w<=k;w++){const n=Math.min(10,3+k);for(let i=0;i<n;i++){const[x,y]=walks[w][i];const xi=Math.floor(x),yi=Math.floor(y);if(xi>=0&&xi<16&&yi>=0&&yi<16)g[yi*16+xi]=1;}}
    CRACK[k]=nt('CRACK'+k);paint(CRACK[k],(x,y)=>g[y*16+x]?[24,22,20,255]:CLEAR);
  }
  // soft round shadow drawn on the ground under players, mobs and items
  paint(nt('BLOB'),(x,y)=>{const d=Math.hypot(x-7.5,y-7.5)/7.6;return[8,8,10,d<1?Math.round(Math.pow(1-d*d,0.7)*190):0];});
}

function buildAtlas(){
  // ---- base blocks (v1) ----
  P('GRASS_TOP',(x,y,r)=>{const v=r();if(v>0.93)return[70,128,40];if(v<0.05)return[112,176,64];return grassPix(r);});
  P('DIRT',dirtPix);
  P('GRASS_SIDE',(x,y,r)=>{const fr=3+((hash3(x,0,0,5)*3)|0);if(y<fr-1||(y<fr&&r()<0.55))return grassPix(r);return dirtPix(x,y,r);});
  P('STONE',stonePix);
  P('COBBLE',(x,y,r)=>cobble(x,y,r).c);
  const oakP=[166,132,80];
  P('PLANKS',plankPix(oakP));
  P('LOG_SIDE',logSide([106,84,50],[72,56,33]));
  P('LOG_TOP',logTop([178,144,92],[150,118,72],[92,72,42]));
  P('LEAVES',leaves([50,116,36],0.22));
  P('SAND',(x,y,r)=>{const d=(r()-0.5)*14,s=r()>0.92?-18:0;return[219+d+s,207+d+s,160+d+s];});
  P('WATER',(x,y,r)=>{const w=Math.sin((x+y)*Math.PI/8)+Math.sin((2*x-y)*Math.PI/8);const d=w*9+(r()-0.5)*5;return[44+d,88+d,196+d,178];});
  P('GLASS',(x,y)=>{if(x===0||y===0||x===15||y===15)return[214,236,242,255];if((x-y===2&&x>3&&x<10)||(x-y===4&&x>6&&x<10))return[255,255,255,210];return CLEAR;});
  P('BRICK',(x,y,r)=>{const row=y>>2,off=(row%2)*4;if(y%4===3||(x+off)%8===7)return[188,180,170];const d=(r()-0.5)*18,b=hash3((x+off)>>3,row,0,31)*22;return[146+d+b,62+d*0.6+b*0.3,48+d*0.5];});
  P('SNOW',(x,y,r)=>nz([238,244,250],r,8));
  P('SNOW_SIDE',(x,y,r)=>{const fr=3+((hash3(x,0,0,7)*3)|0);if(y<fr)return nz([238,244,250],r,8);return dirtPix(x,y,r);});
  ore('COAL',[38,38,40],11);ore('IRON',[214,172,140],12);ore('GOLD',[250,212,58],13);ore('DIAMOND',[96,226,222],14);
  P('BEDROCK',(x,y,r)=>{const v=r(),c=v<0.3?40:v<0.6?70:v<0.85?96:132;return[c,c,c];});
  const flower=(name,petal,center)=>P(name,(x,y)=>{
    if(x===7&&y>=7)return[56,120,40];if((x===6&&y===11)||(x===5&&y===10)||(x===8&&y===12)||(x===9&&y===11))return[70,142,48];
    const dx=x-7,dy=y-4;if(Math.abs(dx)<=1&&Math.abs(dy)<=1)return(dx===0&&dy===0)?center:petal;
    if((Math.abs(dx)===2&&dy===0)||(dx===0&&Math.abs(dy)===2))return petal;return CLEAR;});
  flower('FLOWER_R',[212,40,44],[250,212,64]);flower('FLOWER_Y',[246,214,52],[196,132,28]);
  const gh=[9,12,6,14,8,11,13,7,10,12,5,13,9,11,7,10];
  P('TALLGRASS',(x,y,r)=>{const on=(x%2===0)||hash3(x,0,0,77)<0.5;if(on&&y>=16-gh[x]){const d=(r()-0.5)*30;return[70+d*0.5,142+d,44+d*0.4];}return CLEAR;});
  P('GRAVEL',(x,y,r)=>{const p=hash3(x>>1,y>>1,0,51),c=p<0.33?[130,124,120]:p<0.66?[104,98,96]:[154,146,140];return nz(c,r,14);});
  P('CACTUS_SIDE',(x,y,r)=>{if(x===0||x===15)return[30,80,30];if((x===3||x===8||x===12)&&y%4===1)return[214,222,170];const st=(x===2||x===7||x===11)?-18:0,d=(r()-0.5)*12+st;return[64+d,138+d,52+d];});
  P('CACTUS_TOP',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[30,80,30];const ring=((Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0)%3===0)?-14:0,d=(r()-0.5)*14;return[80+d+ring,150+d+ring,60+d+ring];});
  P('TNT_SIDE',(x,y,r)=>{if(y>=6&&y<=9){if(y===6||y===9)return[40,30,30];return(x%4===1)?[60,50,40]:[228,222,202];}const d=(r()-0.5)*14;return x%4===0?[118,24,20]:[200+d,44+d,36+d];});
  P('TNT_TOP',(x,y,r)=>{const cx=(x%4)-1.5,cy=(y%4)-1.5,d=Math.sqrt(cx*cx+cy*cy);if(d<0.8)return[90,30,25];if(d<1.9)return nz([205,50,40],r,14);return[60,20,18];});
  P('LAMP',(x,y,r)=>{const g=((x>>2)+(y>>2))%2,d=(r()-0.5)*30;if(x%4===0||y%4===0)return[196+d*0.3,150+d*0.3,80];return g?[255,236+d*0.3,160+d]:[250,214+d*0.3,120+d];});
  pixelArt('TORCH',[
    '................',
    '.......y........',
    '......yYy.......',
    '.....yYWYo......',
    '.....oYWWYo.....',
    '.....oyYWyo.....',
    '......occo......',
    '.......lw.......',
    '.......lw.......',
    '.......Lw.......',
    '.......lw.......',
    '.......lw.......',
    '.......Lw.......',
    '.......lw.......',
    '.......lw.......',
    '.......Lw.......'],{y:[255,200,60],Y:[255,226,110],W:[255,250,220],o:[240,120,30],c:[70,44,24],l:[150,108,62],L:[132,94,52],w:[104,72,40]});
  P('STONEBRICK',(x,y,r)=>{const row=y>>3,off=(row%2)*8;if(y%8===7||(x+off)%16===15)return[84,84,86];if(y%8===0||(x+off)%16===0)return[152,152,152];return nz([122,122,124],r,12);});
  const WOOLS={WOOL_W:[232,232,232],WOOL_R:[176,46,38],WOOL_B:[52,70,170],WOOL_Y:[240,196,40],WOOL_K:[34,34,40],WOOL_G:[92,152,42],
    WOOL_O:[236,128,40],WOOL_P:[128,52,170],WOOL_PK:[238,146,178],WOOL_LB:[90,170,226],WOOL_GR:[110,110,116],WOOL_BR:[118,76,46]};
  for(const k in WOOLS)P(k,wool(WOOLS[k]));
  P('SMOKE',(x,y,r)=>{const dx=x-7.5,dy=y-7.5,d=Math.sqrt(dx*dx+dy*dy);if(d>7)return CLEAR;const v=200+(r()-0.5)*30;return[v,v,v];});
  // ---- new blocks ----
  P('LAVA',(x,y,r)=>{const w=Math.sin((x+y)*Math.PI/8)+Math.sin((2*x-y)*Math.PI/8)*0.8;const v=clamp(w*0.3+0.5+(r()-0.5)*0.25,0,1);return[220+v*35,70+v*130,10+v*50];});
  P('SANDSTONE_SIDE',(x,y,r)=>{if(y<=2)return nz([226,214,168],r,6);if(y>=13)return nz([196,180,128],r,8);if(y===3||y===12)return[180,164,116];return nz([214,200,150],r,10);});
  P('SANDSTONE_TOP',(x,y,r)=>nz([222,210,162],r,8));
  P('BIRCH_SIDE',(x,y,r)=>{if(hash3(x>>1,y,0,41)<0.1||hash3(x>>2,y>>1,0,42)<0.05)return[44,40,38];return nz([218,216,206],r,10);});
  P('BIRCH_TOP',logTop([214,196,148],[192,172,124],[206,204,194]));
  P('BIRCH_LEAVES',leaves([108,150,58],0.22));
  P('BIRCH_PLANKS',plankPix([212,190,130]));
  P('SPRUCE_SIDE',logSide([78,56,34],[52,36,22]));
  P('SPRUCE_TOP',logTop([150,110,66],[124,88,52],[60,42,26]));
  P('SPRUCE_LEAVES',leaves([40,82,56],0.18));
  P('SPRUCE_PLANKS',plankPix([118,84,52]));
  P('CLAY',(x,y,r)=>nz(hash3(x>>2,y>>2,0,5)<0.2?[150,156,170]:[162,168,180],r,8));
  P('OBSIDIAN',(x,y,r)=>{const v=r();if(v<0.08)return[70,48,104];if(v<0.2)return[40,26,60];return nz([22,16,34],r,6);});
  P('MOSSY',(x,y,r)=>{const c=cobble(x,y,r);if(!c.edge&&(hash3(x>>1,y>>1,0,88)<0.45||hash3(c.id,0,0,3)<0.35))return nz([82,120,52],r,16);return c.c;});
  P('ICE',(x,y,r)=>{if((x-y===3&&x>4&&x<12)||(x-y===5&&x>7&&x<12))return[236,246,255,220];return[150+(r()-0.5)*10,192,242,172];});
  ore('COPPER',[204,112,64],15);
  // ancient debris: dark, layered rock with rings, found very deep
  P('DEBRIS_SIDE',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5),ring=Math.floor(d*0.9+hash3(x,y,0,51)*1.2)%3;const c=ring===0?[104,74,66]:ring===1?[82,58,54]:[66,46,46];return nz(c,r,10);});
  P('DEBRIS_TOP',(x,y,r)=>{const ring=Math.floor((Math.abs(x-7.5)+Math.abs(y-7.5))*0.7+hash3(x,y,1,52))%3;const c=ring===0?[112,82,72]:ring===1?[90,64,58]:[70,50,48];return nz(c,r,10);});
  P('CRAFT_TOP',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[92,64,36];if(x===5||x===10||y===5||y===10)return[118,86,48];return plankPix(oakP)(x,y,r);});
  P('CRAFT_SIDE',(x,y,r)=>{if(y<=2)return y===2?[92,64,36]:nz([150,112,66],r,10);
    if(x>=3&&x<=4&&y>=5&&y<=13)return[80,56,34];if(y>=4&&y<=5&&x>=2&&x<=6)return[150,150,160];
    if(x>=9&&x<=13&&y>=5&&y<=10&&(x-9)<=(y-4))return[178,178,188];if(x>=12&&x<=13&&y>=10&&y<=13)return[80,56,34];
    return plankPix(oakP)(x,y,r);});
  const fstone=(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[84,84,86];if(y===5||y===10)return[104,104,106];return nz([132,132,134],r,10);};
  P('FURNACE_SIDE',fstone);
  P('FURNACE_TOP',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[84,84,86];return nz([140,140,142],r,10);});
  P('FURNACE_FRONT',(x,y,r)=>{if(x>=4&&x<=11&&y>=8&&y<=13)return y===8?[60,60,62]:[26,22,22];if(x>=4&&x<=11&&y===3)return[70,70,72];return fstone(x,y,r);});
  P('FURNACE_FRONT_ON',(x,y,r)=>{if(x>=4&&x<=11&&y>=8&&y<=13){if(y===8)return[60,60,62];const f=(y-8)/5+(r()-0.5)*0.5;return f>0.55?[255,200,60]:f>0.25?[240,110,30]:[60,28,20];}if(x>=4&&x<=11&&y===3)return[70,70,72];return fstone(x,y,r);});
  const chestW=(x,y,r)=>{if(x===0||x===15||y===0||y===15||y===5)return[74,46,22];return nz([162,110,54],r,12);};
  P('CHEST_SIDE',chestW);
  P('CHEST_FRONT',(x,y,r)=>{if(x>=7&&x<=8&&y>=4&&y<=7)return y===7?[120,120,130]:[204,204,214];return chestW(x,y,r);});
  P('CHEST_TOP',(x,y,r)=>{if(x===0||x===15||y===0||y===15)return[74,46,22];return nz([170,116,58],r,12);});
  P('BOOKSHELF',(x,y,r)=>{if(y===0||y===15||y===7||y===8)return plankPix(oakP)(x,y+1,r);if(x===0||x===15)return[92,64,36];
    const cols=[[164,40,40],[40,80,164],[60,132,60],[156,124,40],[112,50,132],[44,44,48],[172,92,40]];const book=(x-1)>>1;const c=cols[(book*3+(y<8?1:4))%7];
    if(y===1||y===9)return sh(c,0.7);if((y===3||y===11)&&(x%2===0))return[220,200,120];return nz(c,r,10);});
  P('IRON_BLOCK',metal([212,214,220]));P('GOLD_BLOCK',metal([246,206,62]));P('DIAMOND_BLOCK',metal([110,226,220]));
  P('COAL_BLOCK',metal([40,40,44]));P('COPPER_BLOCK',metal([204,116,74]));
  P('SMOOTH_STONE',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[128,128,130];return nz([164,164,166],r,6);});
  P('QUARTZ',(x,y,r)=>{if(x===0||y===0||x===15||y===15)return[214,208,200];return nz([238,234,226],r,5);});
  P('TERRACOTTA',(x,y,r)=>nz([162,86,58],r,8));
  sprite('DEAD_BUSH',S=>{const c=[132,92,46];const br=[[7,15],[7,14],[7,13],[7,12],[6,11],[5,10],[4,9],[3,8],[8,11],[9,10],[10,9],[11,8],[12,7],[7,11],[7,10],[8,9],[8,8],[7,7],[4,8],[11,7],[9,7],[10,6],[6,8]];for(const p of br)S.set(p[0],p[1],c);});
  sprite('MUSH_R',S=>{for(let y=4;y<=8;y++)for(let x=3;x<=12;x++){const dx=(x-7.5)/4.8,dy=(y-8.5)/4.6;if(dx*dx+dy*dy<1)S.set(x,y,((x+y*3)%5===0&&y<8)?[250,250,250]:y===8?[170,30,30]:[214,40,40]);}
    for(let y=9;y<=14;y++)for(let x=6;x<=9;x++)S.set(x,y,x===6?[200,196,180]:[236,232,216]);});
  sprite('MUSH_B',S=>{for(let y=6;y<=9;y++)for(let x=2;x<=13;x++){const dx=(x-7.5)/5.8,dy=(y-9.5)/3.8;if(dx*dx+dy*dy<1)S.set(x,y,y===9?[120,84,60]:[160,116,82]);}
    for(let y=10;y<=14;y++)for(let x=6;x<=9;x++)S.set(x,y,x===6?[200,196,180]:[232,226,210]);});
  // stalks run the full height of the tile so stacked cane joins up with no gaps
  sprite('SUGARCANE',S=>{for(const[cx,o]of[[3,1],[8,3],[12,0]])for(let y=0;y<16;y++){const j=(y+o)%5===0;S.set(cx,y,j?[168,214,120]:[110,170,74]);S.set(cx+1,y,j?[140,194,96]:[86,146,56]);}
    S.set(5,6,[110,170,74]);S.set(6,5,[96,158,62]);S.set(10,9,[110,170,74]);S.set(11,8,[96,158,62]);S.set(2,11,[96,158,62]);S.set(1,10,[110,170,74]);});
  const SAP=['................','.......gg.......','.....ggGgg......','....gGggglg.....','...ggglgGggg....','..gGgggggglgg...','...gglGgGggG....',
    '....ggGsgGg.....','.....g.s.gG.....','...gG..s..gg....','..ggG..s...g....','...g...s........','.......s........','.......s........','.......S........','.......s........'];
  const SPR=['................','.......G........','......GgG.......','.....GglgG......','......GgG.......','.....GggggG.....','....GgglgggG....',
    '.....GgsgG......','....GgglsggG....','...GgggsgglgG...','....GGGsGGG.....','.......s........','.......s........','.......S........','.......s........','.......s........'];
  pixelArt('SAPLING_OAK',SAP,{g:[70,146,46],G:[44,104,30],l:[120,190,80],s:[112,80,42],S:[86,60,30]});
  pixelArt('SAPLING_BIRCH',SAP,{g:[124,170,66],G:[86,130,44],l:[170,210,110],s:[226,224,214],S:[50,46,44]});
  pixelArt('SAPLING_SPRUCE',SPR,{g:[44,96,62],G:[28,66,42],l:[80,140,96],s:[92,64,38],S:[64,44,26]});
  P('MOSS',(x,y,r)=>nz(hash3(x>>1,y>>1,0,91)<0.3?[74,104,36]:[88,122,44],r,12));
  flower('FLOWER_B',[70,110,230],[240,240,250]);
  // ---- items ----
  const pick=(name,c)=>pixelArt(name,['................','....mmmmmm......','...mllllllmm....','....dddddmllm...','.........hdllm..','........hH.dlm..',
    '.......hH...dlm.','......hH....dlm.','.....hH.....dlm.','....hH.......dm.','...hH...........','..hH............','.hH.............','hH..............'],{l:sh(c,1.3),m:c,d:sh(c,0.66),h:[150,112,64],H:[100,72,40]});
  pick('WOOD_PICK',[176,138,84]);tool('WOOD_SHOVEL','shovel',[176,138,84]);
  pick('STONE_PICK',[136,136,140]);tool('STONE_SHOVEL','shovel',[136,136,140]);
  pick('IRON_PICK',[214,216,222]);tool('IRON_SHOVEL','shovel',[214,216,222]);
  pick('DIAMOND_PICK',[96,224,218]);tool('DIAMOND_SHOVEL','shovel',[96,224,218]);
  buildSwords();buildWeapons();
  sprite('STICK',S=>shadeFill(S,(()=>{const p=[];for(let i=0;i<10;i++)p.push([3+i,12-i]);for(let i=0;i<9;i++)p.push([4+i,12-i]);return p;})(),HANDLE));
  sprite('COAL_ITEM',S=>{const p=[];for(let y=4;y<=13;y++)for(let x=3;x<=12;x++){const dx=x-7.5,dy=y-8.5;if(dx*dx+dy*dy<18+hash3(x,y,0,4)*6)p.push([x,y]);}shadeFill(S,p,[52,52,56]);});
  const ingot=(name,c)=>sprite(name,S=>{const p=[];for(let y=5;y<=11;y++){const inset=y<=6?(7-y):0;for(let x=2+inset;x<=13-inset;x++)p.push([x,y]);}shadeFill(S,p,c);for(let x=5;x<=10;x++)S.set(x,6,sh(c,1.35));});
  ingot('IRON_INGOT',[206,208,214]);ingot('GOLD_INGOT',[246,206,62]);ingot('COPPER_INGOT',[210,120,76]);ingot('NETHERITE_INGOT',[84,72,92]);
  sprite('NETHERITE_SCRAP',S=>{const p=[];for(let y=4;y<=12;y++)for(let x=3;x<=12;x++){const dx=x-7.5,dy=y-8;if(Math.abs(dx)+Math.abs(dy)*1.2<6.2+hash3(x,y,1,77)*1.6)p.push([x,y]);}shadeFill(S,p,[96,70,66]);
    for(const[x,y]of[[6,6],[9,8],[7,10]])S.set(x,y,[150,110,96]);S.set(8,7,[64,46,46]);});
  sprite('DIAMOND_ITEM',S=>{const rows=[[6,9],[4,11],[3,12],[3,12],[4,11],[5,10],[6,9],[7,8]];const p=[];rows.forEach(([a,b],i)=>{for(let x=a;x<=b;x++)p.push([x,4+i]);});shadeFill(S,p,[96,224,218]);S.set(6,6,[230,255,255]);S.set(5,7,[230,255,255]);});
  pixelArt('APPLE',[
    '................',
    '........sGG.....',
    '........sgGG....',
    '....ooo.s.ooo...',
    '...orrrosorrro..',
    '..orhhrrrrrrrRo.',
    '..orhrrrrrrrrRo.',
    '.orhrrrrrrrrrrRo',
    '.orrrrrrrrrrrrRo',
    '.orrrrrrrrrrrRRo',
    '.orrrrrrrrrrrRRo',
    '..orrrrrrrrrRRo.',
    '..oRrrrrrrrRRRo.',
    '...oRRrrrRRRRo..',
    '....oooRRRooo...',
    '.......ooo......'],{o:[96,12,18],r:[214,34,40],R:[156,18,28],h:[255,160,150],s:[104,66,32],g:[86,176,58],G:[46,118,34]});
  const chop=(name,c)=>pixelArt(name,[
    '................',
    '................',
    '......ooooo.....',
    '....oofffffoo...',
    '...ofpppppppfo..',
    '..ofpppppppppfo.',
    '..ofppPppppppfo.',
    '.ofpppPPppppppfo',
    '.ofppppPpppppfo.',
    '.ofpppppppppfo..',
    '..ofppppppffo...',
    '..obofffffoo....',
    '.obbBooooo......',
    'obbBo...........',
    'oBo.............',
    '.o..............'],c);
  chop('PORK',{o:[118,44,54],p:[238,134,146],P:[204,98,114],f:[255,226,222],b:[242,238,222],B:[198,192,172]});
  chop('PORK_COOKED',{o:[78,38,18],p:[176,100,48],P:[128,66,30],f:[222,172,108],b:[236,226,200],B:[190,178,150]});
  pixelArt('ROTTEN',[
    '................',
    '................',
    '................',
    '.......ooo......',
    '....oooMmmoo....',
    '...omgmmrmmmo...',
    '..ommmMmmgmmmo..',
    '..omrmmmmmMmgo..',
    '.omgmmMmmrmmmo..',
    '.ommmmmgmmmMo...',
    '..oMmrmmmmgmo...',
    '...ommmMmmmo....',
    '....oooommo.....',
    '........oo......'],{o:[62,48,30],m:[146,114,72],M:[104,82,50],g:[104,146,60],r:[156,82,70]});
  const BOWL=['oliiiiiiiiiiiilo','owlllllllllllwwo','.owwwwwwwwwwwwo.','..oWwwwwwwwwWo..','...oWWWWWWWWo...','....oooooooo....'];
  const bowlPal={o:[72,42,20],w:[164,112,60],W:[122,80,40],l:[198,148,86],i:[92,56,26]};
  pixelArt('BOWL',['','','','','','','','','.oooooooooooooo.'].concat(BOWL),bowlPal);
  pixelArt('STEW',['','','','','','',
    '....sSsmSsSs....',
    '..osSsSmsSsSso..',
    '.osSmsSsSsmSsso.'].concat(['olsSmsSsSsmSsslo'],BOWL.slice(1)),Object.assign({s:[170,104,58],S:[204,144,84],m:[206,52,46]},bowlPal));
  buildCracks();
  for(let i=0;i<SKINS.length;i++)buildSkin(i);
  buildPig();buildTex2();buildMobTex();buildTex3();buildTex4();buildTex5();buildTex6();buildTex7();
  for(const f of MODHOOK.tex)f();
}

// ================================================================ swords: 32x32 pixel art ("big sprites" = 2x2 atlas tiles)
// Each sword is drawn in sword space and laid on the diagonal (pommel bottom-left, tip top-right):
//   s = distance along the sword from the pommel end (0 … 44), t = across (0 = centre line, + = lower-right side, in shade).
// Pixels with alpha 250 glow (shaders draw them full bright).
const BIG=new Set();let bigCol=0,bigRow=56;
function nt2(name){if(bigCol>TPR-2){bigCol=0;bigRow+=2;}const t=bigRow*TPR+bigCol;bigCol+=2;BIG.add(t);return T[name]=t;}
const GLOW_A=250;
function bigArt(name,fn){
  const t=nt2(name),tx=(t%TPR)*16,ty=Math.floor(t/TPR)*16,px=(x,y)=>((ty+y)*AT+tx+x)*4;
  const buf=new Array(1024).fill(null);
  fn({set(x,y,c){if(x>=0&&y>=0&&x<32&&y<32)buf[y*32+x]=c||null;},get(x,y){return x>=0&&y>=0&&x<32&&y<32?buf[y*32+x]:null;}});
  // soft bevel on the silhouette: lit from the upper left
  const out=buf.map(c=>c&&c.slice());
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const c=buf[y*32+x];if(!c||c[3]===GLOW_A)continue;
    const e=(dx,dy)=>!(x+dx>=0&&y+dy>=0&&x+dx<32&&y+dy<32&&buf[(y+dy)*32+x+dx]);
    let k=1;if(e(1,0)||e(0,1))k*=0.74;else if(e(-1,0)||e(0,-1))k*=1.12;
    out[y*32+x]=[c[0]*k,c[1]*k,c[2]*k,c[3]===undefined?255:c[3]];}
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const c=out[y*32+x],i=px(x,y);
    if(!c){ATLAS[i]=ATLAS[i+1]=ATLAS[i+2]=0;ATLAS[i+3]=0;continue;}
    ATLAS[i]=clamp(Math.round(c[0]),0,255);ATLAS[i+1]=clamp(Math.round(c[1]),0,255);ATLAS[i+2]=clamp(Math.round(c[2]),0,255);ATLAS[i+3]=c[3]===undefined?255:c[3];}
}
function swordSprite(name,fn){
  bigArt(name,S=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const px=x+0.5,py=y+0.5,s=(px+(32-py))/Math.SQRT2,t=(px-(32-py))/Math.SQRT2;
    const c=fn(s,t,x,y);if(c)S.set(x,y,c);}});
}
const SW_N=(x,y,k)=>hash3(x,y,k,7781);           // per-pixel noise 0..1
const SW_S=(s,k)=>{const i=Math.floor(s),f=s-i,a=hash3(i,k,3,99),b=hash3(i+1,k,3,99);return a+(b-a)*f*f*(3-2*f);}; // smooth 1D noise
const cmix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const glow=c=>[c[0],c[1],c[2],GLOW_A];
// blade side shading: bright edge on the lit side, darker spine/edge in shade
function sideShade(c,t,w,lit,dark){if(t<-w+lit)return sh(c,1.16);if(t>w-dark)return sh(c,0.7);return c;}

function buildSwords(){
  // ---- 木の剣: chunky blocky planks, light grain on the blade, dark wood guard, grip and pommel
  swordSprite('WOOD_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),L=[184,142,92],M=[156,116,72],D=[118,84,50],K=[88,62,38];
    const grain=Math.sin(t*2.3+SW_S(s*0.3,1)*2.2)>-0.1;
    if(s>=16.6&&s<=42.6){let w=3.9;if(s>38)w=3.9-(s-38)*0.9;if(at<=w){
      let c=grain?L:M;if(SW_N(x,y,1)<0.04)c=D;if(SW_N(x>>2,y>>2,2)<0.05&&SW_N(x,y,5)<0.5)c=K;
      c=cmix(c,sh(c,0.9),SW_N(x,y,3)*0.6);return sideShade(c,t,w,1.1,1.3);}}
    if(s>=12.4&&s<16.6&&at<=8.8){const blk=Math.floor((at+0.6)/2.4);let c=blk%2?[132,94,58]:D;
      if(SW_N(x,y,4)<0.12)c=sh(c,0.85);if(s<13.4)c=sh(c,0.8);else if(s>15.6)c=sh(c,1.1);
      if(at>7.6&&(s<13.2||s>15.8))return null;return c;}
    if(s>=4.4&&s<12.4&&at<=1.75){let c=(Math.floor(s*0.9)%2)?K:[104,74,44];if(t>0.9)c=sh(c,0.8);return c;}
    if(s>=0.8&&s<4.4&&at<=2.6-(s<1.6?0.8:0)){let c=D;if(t<-1)c=sh(c,1.15);if(s<1.8)c=sh(c,0.82);return c;}
    return null;
  });
  // ---- 石の剣: rough granite blade with chipped edges, chunky stone guard, wood grip bound with leather, stone pommel
  swordSprite('STONE_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),G=[146,146,148],GL=[176,176,178],GD=[110,110,114];
    const speck=c=>{const n=SW_N(x,y,11);if(n<0.18)return sh(c,0.78);if(n>0.88)return sh(c,1.18);return c;};
    if(s>=16.8&&s<=42.4){const r=(SW_S(s*0.8,2)-0.5)*1.4;let w=3.7+r;
      const tip=s>37.5?(s-37.5)*1.15:0;if(t<-w+tip*0.4||t>w-tip)return null;if(at<=w){
      let c=speck(cmix(G,GD,SW_S(s*0.5+t,5)*0.5));if(SW_N(x>>1,y>>1,6)<0.06)c=GD;return sideShade(c,t,w,1.0,1.2);}}
    if(s>=11.8&&s<17.4){const j=(SW_S(t*0.9+20,7)-0.5)*1.4;const w=7.8+(t>0?0.6:0)+j;const top=17.4-(at>5.2?0.9:0)-(SW_N(x,y,8)<0.12?0.6:0),bot=11.8+(at>5.6?1.0:0);
      if(at<=w&&s>=bot&&s<top){let c=speck(GD);if(s>top-1.1)c=sh(GL,0.98);else if(s<bot+1.0)c=sh(c,0.72);if(t>w-1)c=sh(c,0.75);if(t<-w+1)c=sh(c,1.12);return c;}}
    if(s>=4.6&&s<12.2&&at<=1.7){const wrap=((s*1.05+t*0.9)%3+3)%3<1.1;let c=wrap?[60,44,34]:[112,82,52];if(!wrap&&SW_N(x,y,9)<0.25)c=sh(c,0.85);if(t>0.9)c=sh(c,0.8);return c;}
    if(s>=0.6&&s<4.6){const w=2.9+(SW_S(s*1.3,12)-0.5)*1.2;if(at<=w){let c=speck(G);if(s<1.6)c=sh(c,0.8);if(t<-1.3)c=sh(c,1.12);return c;}}
    return null;
  });
  // ---- 銅の剣: stepped copper blade with green patina in the recesses, wooden grip, diamond pommel with a patina inset
  swordSprite('COPPER_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),C=[204,122,86],CL=[236,160,124],CD=[156,86,60],PG=[98,172,142],PD=[66,136,114];
    const pat=(k,amt)=>{const n=SW_S(s*0.7+t*0.9,k)*0.6+SW_N(x,y,k)*0.4;return n<amt;};
    if(s>=17&&s<=42.6){let w=3.3;if(s>38.4)w=3.3-(s-38.4)*0.8;if(at<=w){
      let c=C;if(t<-w+1.2)c=CL;else if(t>w-1.3)c=CD;
      if(pat(21,0.36)||((t>w-1.3)&&pat(22,0.55)))c=SW_N(x,y,23)<0.5?PG:PD;
      if(at<0.5&&s>19&&s<38&&!pat(24,0.3))c=sh(CL,1.03);return c;}}
    if(s>=12.6&&s<17){const step=Math.floor(at/2);const sw=12.6+step*0.55;if(at<=7.8&&s>=sw&&s<sw+3.4){
      let c=C;if(s>sw+2.5)c=CL;else if(s<sw+0.9)c=CD;if(pat(25,0.4))c=PG;return c;}}
    if(s>=5.2&&s<12.6&&at<=1.5){let c=[132,100,64];if(t>0.6)c=[100,74,46];if(SW_N(x,y,26)<0.15)c=sh(c,0.86);return c;}
    if(s>=0.6&&s<5.2){const d=Math.abs(s-2.9)+at;if(d<=2.9){let c=C;if(d<1.3)c=SW_N(x,y,27)<0.6?PG:PD;else if(t>0.8||s<1.8)c=CD;return c;}}
    return null;
  });
  // ---- 鉄の剣: forged blade with a bright ridge, bevelled edges, scratches and a little rust; curved cross guard; leather grip; faceted pommel
  swordSprite('IRON_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),F=[184,188,196],R=[232,234,240],E=[132,136,146],RU=[150,104,70];
    if(s>=17.2&&s<=42.8){let w=3.1+(SW_S(s*1.3,31)-0.5)*0.35;const tip=s>37?(s-37)*0.55:0;w-=tip;if(at<=w&&w>0.2){
      let c=F;if(Math.abs(t+0.4)<0.6&&s<40)c=R;else if(t>w-1.2)c=E;else if(t<-w+0.9)c=sh(R,0.98);
      if(SW_N(x,y,32)<0.07)c=sh(c,0.84);if(SW_N(x>>1,y>>1,33)<0.035)c=RU;return c;}}
    if(s>=13&&s<18){const bend=Math.pow(Math.min(at,8)/8,2)*1.9;const s0=14.6+bend;if(at<=8.2&&s>=s0&&s<s0+2.3){
      let c=[118,122,130];if(s>s0+1.6)c=[168,172,180];if(at>7.2)c=sh(c,0.9);if(SW_N(x,y,34)<0.1)c=sh(c,0.85);return c;}}
    if(s>=5.4&&s<14.8&&at<=1.65){const wrap=((s*1.2-t*0.8)%2.4+2.4)%2.4<0.9;let c=wrap?[110,80,58]:[78,56,40];if(t>0.8)c=sh(c,0.82);return c;}
    if(s>=0.6&&s<5.4){const w=2.7-Math.max(0,Math.abs(s-3)-1.3)*0.9;if(at<=w){let c=[150,154,162];if(t<-0.8)c=[196,200,206];else if(t>0.9)c=[104,108,116];return c;}}
    return null;
  });
  // ---- 金の剣: gold blade with a darker fuller, winged guard with blue enamel and an emerald, blue grip with gold thread, emerald pommel
  swordSprite('GOLD_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),Gd=[236,190,62],GL=[255,232,130],GD=[186,136,38],FU=[198,148,40],BL=[58,82,184],EM=[36,176,92],EL=[150,250,180];
    if(s>=17.4&&s<=42.8){let w=3.4;const tip=s>37.2?(s-37.2)*0.62:0;w-=tip;if(at<=w&&w>0.2){
      let c=Gd;if(at<0.75&&s<39)c=FU;else if(t<-w+1.1)c=GL;else if(t>w-1.1)c=GD;
      if(s<20.5&&at<2.4&&at>0.9&&SW_N(x,y,41)<0.4)c=sh(GD,0.92);if(SW_N(x,y,42)<0.04)c=GL;return c;}}
    if(s>=11.8&&s<22){const up=Math.max(0,at-5.0)*0.9,s0=12.0+up,s1=17.6+up;if(at<=9.2&&s>=s0&&s<s1){
      if(Math.abs(s-14.8)+at<2.4)return Math.abs(s-15.3)+Math.abs(t+0.5)<0.9?EL:EM;
      let c=Gd;if(s>=s0+1.2&&s<s0+2.6&&at>2.6&&at<8.4)c=BL;else if(s>s1-1.2)c=GL;else if(s<s0+1.1)c=GD;
      if(at>8)c=sh(c,0.85);if(c!==BL&&SW_N(x,y,43)<0.1)c=sh(c,0.9);return c;}}
    if(s>=12.2&&s<12.8+0.01&&at<=1.9)return GD;
    if(s>=5.6&&s<12.2&&at<=1.6){const thread=((s*1.3+t*1.1)%2.6+2.6)%2.6<0.7;let c=thread?[214,170,60]:BL;if(!thread&&t>0.7)c=sh(BL,0.75);return c;}
    if(s>=5&&s<5.6&&at<=1.9)return GD;
    if(s>=0.5&&s<5){const w=2.8-Math.max(0,2.2-s)*0.7;if(at<=w){if(Math.abs(s-2.9)+at<1.2)return EM;let c=Gd;if(t<-1)c=GL;else if(t>1)c=GD;return c;}}
    return null;
  });
  // ---- ダイヤの剣: faceted crystal blade with a sparkling lattice and serrated edges; guard of dark wood diamonds framed in iron and gold; gem pommel
  swordSprite('DIAMOND_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),C1=[164,236,246],C2=[96,206,226],C3=[44,146,186],SP=[245,255,255],WD=[96,64,42],IR=[78,80,88],IL=[150,154,162],AU=[214,174,66];
    if(s>=17.2&&s<=43.4){const zig=Math.abs(((s*0.55)%1+1)%1-0.5)*2;let w=3.3+zig*0.9;if(s>39.4)w=Math.max(0,4.2-(s-39.4)*1.05);if(at<=w){
      const u=s+t,v=s-t,fu=((u/3.1)%1+1)%1,fv=((v/3.1)%1+1)%1,cell=(Math.floor(u/3.1)+Math.floor(v/3.1))&1;
      let c=cell?C2:C1;if(fu<0.22||fv<0.22)c=C3;if(fu<0.16&&fv<0.16)c=SP;if(t>w-1)c=sh(c,0.78);else if(t<-w+0.9)c=sh(c,1.08);
      if(SW_N(x,y,51)<0.03)c=SP;return c;}}
    if(s>=11.2&&s<19.4){
      for(const tc of[0,4.6,-4.6,8.7,-8.7]){const d=Math.abs(s-15.2)+Math.abs(t-tc);const r=tc===0?3.6:3.3;
        if(d<=r){if(d>r-0.9)return(tc===0||s>15.6)?IL:IR;if(tc!==0&&d<1.0)return AU;return tc===0?[118,122,130]:WD;}}
      if(Math.abs(s-15.2)<1.3&&at<=8.7)return s>15.6?sh(WD,1.12):sh(WD,0.8);
    }
    if(s>=5.4&&s<13.2&&at<=1.55){if(s<6.3||s>12.3)return AU;let c=WD;if(SW_N(x,y,52)<0.3)c=sh(WD,0.84);if(t>0.7)c=sh(c,0.8);return c;}
    if(s>=0.3&&s<5.4){const d=Math.abs(s-2.8)+at;if(d<=2.8){if(d<1.1)return Math.abs(s-3.1)+Math.abs(t+0.3)<0.6?SP:[70,170,230];if(d>2.0)return IR;return WD;}}
    return null;
  });
  // ---- ネザライトの剣: dark violet-grey blade with chipped edges, glowing rune line and glyphs, guard with glowing inlay, dark grip, faceted pommel
  swordSprite('NETHERITE_SWORD',(s,t,x,y)=>{
    const at=Math.abs(t),N=[78,68,86],NL=[124,112,138],ND=[46,40,54],NP=[104,84,124],RG=[204,140,255],RH=[132,78,186];
    if(s>=17.2&&s<=43.2){const chip=SW_N(Math.floor(s*1.4),t>0?1:0,61)<0.22?0.9:0;let w=3.5+(SW_S(s*0.9,62)-0.5)*0.9-chip;
      const tip=s>38?(s-38)*0.85:0;if(at<=w-tip&&w-tip>0.2){
      // rune channel down the middle, and glyphs near the guard
      if(s>=24&&s<=39.5&&at<0.55)return glow(RG);
      if(s>=24&&s<=39.5&&at<1.05)return RH;
      if(s>=18&&s<23.6){const ls=s-18;const g=(ls<1.2&&at<2)||(ls>2.2&&ls<3.2&&at<1.6&&at>0.6)||(ls>4.2&&ls<5.4&&(at<0.5||Math.abs(at-1.5)<0.45));
        if(g)return glow(RG);}
      let c=cmix(N,NP,SW_S(s*0.6+t*1.3,63)*0.7);if(SW_N(x,y,64)<0.12)c=sh(c,0.82);if(SW_N(x,y,65)>0.94)c=NL;
      return sideShade(c,t,w-tip,1.0,1.2);}}
    if(s>=12.6&&s<17.6){const flare=Math.max(0,at-5.5)*0.5;if(at<=8.4&&s>=13.2-flare*0.6&&s<16.6+flare){
      if(Math.abs(s-15)<0.45&&at>1.8&&at<7)return glow(RG);
      if(Math.abs(s-15)<0.95&&at>1.8&&at<7)return RH;
      let c=[66,58,72];if(s>15.9+flare*0.7)c=NL;else if(s<13.8)c=ND;if(SW_N(x,y,66)<0.12)c=sh(c,0.85);return c;}}
    if(s>=5.2&&s<12.6&&at<=1.6){const wrap=((s*1.25+t)%2.5+2.5)%2.5<1.0;let c=wrap?[74,62,66]:[50,42,46];if(t>0.8)c=sh(c,0.82);return c;}
    if(s>=0.4&&s<5.2){const w=2.8-Math.max(0,Math.abs(s-2.9)-1.2)*1.0;if(at<=w){let c=N;if(t<-0.7&&s>2.6)c=NL;else if(t>0.8||s<1.6)c=ND;return c;}}
    return null;
  });
}

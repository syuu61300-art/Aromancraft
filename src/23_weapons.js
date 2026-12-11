// ================================================================ axes, spears, mace, bow, crossbow, trident, wind charge (32x32 pixel art)
// Same sword space as the swords: s = along the item from the butt (0) to the tip (~44), t = across (− = upper-left, lit; + = lower-right, shade).
const RW={L:[160,118,72],M:[128,92,56],D:[94,66,40],K:[66,46,28]};          // worn wood
const ROPE=[[210,186,128],[168,142,92]];
function woodPix(s,t,x,y,k,pal){const P=pal||RW;const g=Math.sin(t*2.1+SW_S(s*0.35,k)*2.4);let c=g>0.3?P.L:g>-0.4?P.M:P.D;if(SW_N(x,y,k+3)<0.05)c=P.K;return c;}
function shaftPix(s,t,x,y,w,k,pal){const c=woodPix(s,t,x,y,k,pal);return t>w-0.8?sh(c,0.78):t<-w+0.7?sh(c,1.12):c;}
// rope lashing: an X over a band, as on the stone and wood tools
function lash(s,t,sc,hw,hs){const u=(s-sc)/hs,v=t/hw;if(Math.abs(u)>1||Math.abs(v)>1)return null;
  const a=Math.abs(u-v)<0.28,b=Math.abs(u+v)<0.28,band=Math.abs(u)>0.78;return (a||b||band)?(((s*2+t*3)|0)%2?ROPE[0]:ROPE[1]):null;}
// generic axe head on the upper-left of the haft: returns 'edge' | 'blade' | 'poll' | null
function axeHead(s,t,o){
  const sc=o.sc,dt=-t-o.neckT;                                  // dt: distance out from the haft side
  if(t<=o.neckT&&dt<=o.len){const k=clamp(dt/o.len,0,1),h=o.neckH+(o.edgeH-o.neckH)*Math.pow(k,o.pw||1.3);
    const lo=sc-h*(o.down||1),hi=sc+h*(o.up||1);if(s<lo||s>hi)return null;
    const edgeAt=o.len-(o.curve||0)*Math.pow((s-sc)/Math.max(h,0.1),2);if(dt>edgeAt)return null;
    return dt>edgeAt-(o.edgeW||1.4)?'edge':'blade';}
  if(t>o.neckT&&t<=(o.poll||0)&&Math.abs(s-sc)<=(o.pollH||0))return 'poll';
  return null;
}
function buildWeapons(){
  // ======================= AXES (drawn straight in pixel space: handle on the diagonal x+y=32.5, the head on its left)
  // region(px,py) → {r:'edge'|'blade'|'poll'|'handle'|'lash', n (across the handle, + = lower right), s (along the handle), k (0 at the handle … 1 at the edge)}
  const axeRegion=(px,py,o)=>{
    const n=(px+py-32.5)/Math.SQRT2,s=(px-py+25.5)/Math.SQRT2,hx=32.5-py;
    const xr=o.xr||22;
    if(o.lash&&Math.abs(n)<=o.hw+0.75&&py>=o.botN-2.6&&py<=o.botN+1.4&&s>0)return{r:'lash',n,s,k:0};
    if(px<=xr){const k=clamp((xr-px)/(xr-o.x0),0,1),kp=Math.pow(k,o.pw||1.3),yt=o.topN-kp*o.rise,yb=o.botN+kp*o.beard;
      if(py>=yt&&py<=yb){const ytl=o.topN-o.rise,ybl=o.botN+o.beard,yc=(ytl+ybl)/2,hh=(ybl-ytl)/2,xl=o.x0+(o.curve||0)*Math.pow((py-yc)/hh,2);
        if(px>=xl&&!(o.cut&&o.cut(px,py,k)))return{r:px<xl+(o.edgeW||1.4)?'edge':'blade',n,s,k,top:py<yt+1.1,bot:py>yb-1.1};}}
    if(px>xr&&px<=xr+(o.pollW||0)&&py>=(o.pollT||0)&&py<=(o.pollB||0))return{r:'poll',n,s,k:0,top:py<o.pollT+1,bot:py>o.pollB-1};
    if(Math.abs(n)<=(o.hw||1.45)+(o.wob?(SW_S(s*0.6,o.wob)-0.5)*0.6:0)&&s>=(o.s0||1.5)&&s<=(o.s1||28.6))return{r:'handle',n,s,k:0};
    return null;};
  const axePx=(name,o,paint)=>bigArt(name,S=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){const R=axeRegion(x+0.5,y+0.5,o);if(R){const c=paint(R,x,y);if(c)S.set(x,y,c);}}});
  const handleCol=(R,x,y,pal,k)=>{let c=shaftPix(R.s,R.n,x,y,1.45,k,pal);if(R.s<2.6)c=sh(c,0.8);return c;};
  const faceShade=(R,c)=>R.top?sh(c,1.12):R.bot?sh(c,0.76):c;
  // 木: a plank head lashed to a rough branch
  axePx('WOOD_AXE',{x0:7,xr:22,topN:3,botN:12.5,rise:0,beard:1.5,pw:1,curve:0,edgeW:1.2,pollW:0,lash:true,hw:1.55,wob:73},(R,x,y)=>{
    if(R.r==='lash')return (((x+y*2)>>1)%2)?ROPE[0]:ROPE[1];
    if(R.r==='handle')return handleCol(R,x,y,null,74);
    let c=woodPix(x*0.4,y*1.6,x,y,71);if(R.r==='edge')c=sh(c,1.1);if(y%5===2)c=RW.D;if(SW_N(x,y,72)<0.04)c=RW.K;return faceShade(R,c);});
  // 石: a chipped rock head, lashed with cord to a stick
  axePx('STONE_AXE',{x0:7,xr:21,topN:4.4,botN:12,rise:2,beard:3.4,pw:1.2,curve:2.4,edgeW:1.6,pollW:2.4,pollT:6,pollB:10,lash:true,hw:1.35,wob:75,
    cut:(px,py,k)=>k>0.55&&SW_N(Math.floor(px),Math.floor(py),76)<0.18*k},(R,x,y)=>{const G=[142,142,146];
    if(R.r==='lash')return (((x+y*2)>>1)%2)?ROPE[0]:ROPE[1];
    if(R.r==='handle')return handleCol(R,x,y,null,78);
    let c=G;const q=SW_N(x,y,77);if(q<0.2)c=sh(G,0.78);else if(q>0.86)c=sh(G,1.18);if(SW_S(x*0.9+y*0.7,79)>0.7)c=sh(c,0.86);if(R.r==='edge')c=sh(c,1.22);return faceShade(R,c);});
  // 金: an ornate crescent blade with a hammer back, a gold collar and butt cap
  axePx('GOLD_AXE',{x0:5,xr:19.6,topN:5.4,botN:11.4,rise:4,beard:5.4,pw:1.8,curve:3.6,edgeW:1.5,pollW:5.2,pollT:6.2,pollB:10.6,hw:1.35,s1:30},(R,x,y)=>{
    const G=[236,190,62],GL=[255,232,130],GD=[184,134,36],GK=[146,100,24];
    if(R.r==='handle'){if(R.s<3)return R.n>0.5?GD:GL;if(R.s>23&&R.s<26)return R.n>0.5?GD:G;return handleCol(R,x,y,{L:[110,78,48],M:[88,62,38],D:[66,46,28],K:[50,34,20]},82);}
    if(R.r==='edge')return GL;
    if(R.r==='poll'){let c=G;if(R.bot)c=GD;if(R.top)c=GL;if(x===Math.floor(32.5-y)+2)c=GK;return c;}
    let c=G;if(Math.abs(R.k-0.62)<0.07)c=GD;if(SW_N(x,y,81)<0.06)c=GL;if(R.k<0.18)c=GD;
    if((x===12&&y===6)||(x===12&&y===12))c=GL;return faceShade(R,c);});
  // 銅: a broad blade gone green with patina, copper showing where it is worn
  axePx('COPPER_AXE',{x0:6.5,xr:21,topN:3.6,botN:11.6,rise:1,beard:3.8,pw:1.1,curve:1.6,edgeW:1.3,pollW:3.4,pollT:5.4,pollB:10,hw:1.4},(R,x,y)=>{
    const C=[200,120,82],CL=[234,158,120],PG=[100,174,150],PL=[140,206,182],PD=[66,132,112];
    if(R.r==='handle')return handleCol(R,x,y,{L:[118,88,58],M:[96,70,44],D:[72,52,32],K:[54,40,26]},85);
    const pat=SW_S(x*0.6+y*0.9,83)*0.6+SW_N(x,y,84)*0.4;
    if(R.r==='edge')return pat<0.5?CL:C;
    let c=pat<0.3?C:pat<0.62?PG:pat<0.8?PL:PD;return faceShade(R,c);});
  // 鉄: a bearded blade with a bright edge, set on a plain haft
  axePx('IRON_AXE',{x0:6.5,xr:20.6,topN:4.2,botN:10.4,rise:1.4,beard:6.6,pw:1.5,curve:2.6,edgeW:1.7,pollW:3.4,pollT:5.6,pollB:9.8,hw:1.4},(R,x,y)=>{
    const F=[184,188,196],RR=[234,236,242],E=[128,132,142];
    if(R.r==='handle')return handleCol(R,x,y,null,87);
    if(R.r==='edge')return R.top?RR:sh(RR,0.95);
    if(R.r==='poll')return R.bot?E:F;
    let c=F;if(SW_N(x,y,86)<0.06)c=sh(c,0.85);if(R.k<0.2)c=E;return faceShade(R,c);});
  // ダイヤ: a big crystal blade with a small crystal spike behind, on a crystal haft
  bigArt('DIAMOND_AXE',S=>{const C1=[170,238,248],C2=[100,208,230],C3=[48,150,190],SP=[248,255,255];
    const gem=(dx,dy,r)=>{const d=Math.abs(dx)+Math.abs(dy);if(d>r)return null;let c=dx<0===dy<0?C1:C2;if(dx>0&&dy>0)c=C3;if(d>r-1)c=sh(c,0.8);if(d<1.1)c=SP;return c;};
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){const px=x+0.5,py=y+0.5,n=(px+py-32.5)/Math.SQRT2,s=(px-py+25.5)/Math.SQRT2;
      let c=gem(px-13.5,py-9.5,7.8)||gem(px-24.2,py-10.2,3.0);
      if(!c&&Math.abs(n)<=1.35&&s>=4&&s<=25.4){c=n>0.4?C3:n<-0.4?C1:C2;if(SW_N(x,y,88)<0.05)c=SP;}
      if(!c)c=gem(px-4.6,py-27.4,2.6);
      if(c)S.set(x,y,c);}});
  // ネザライト: a dark, notched blade with embers glowing in its cracks, a wrapped grip
  axePx('NETHERITE_AXE',{x0:5.6,xr:21,topN:3.6,botN:11.6,rise:2.4,beard:4.6,pw:1.2,curve:2.2,edgeW:1.3,pollW:3.8,pollT:4.6,pollB:10.6,hw:1.45,
    cut:(px,py,k)=>k>0.82&&(Math.floor(py)%4===1)},(R,x,y)=>{const N=[62,56,62],NL=[108,98,106],ND=[40,36,42],EM=[255,104,44];
    if(R.r==='handle'){const wrap=((R.s*1.2+R.n)%2.6+2.6)%2.6<1;let c=wrap?[72,62,64]:[46,40,44];if(R.n>0.7)c=sh(c,0.8);if(R.s<3)c=R.n<0?NL:N;return c;}
    let c=R.r==='edge'?NL:N;if(SW_N(x,y,90)<0.16)c=sh(c,0.8);
    if(R.r==='blade'&&SW_S(x*1.2+y*0.8,91)>0.78&&SW_N(x,y,92)<0.7)return glow(EM);if(R.r==='poll'&&R.bot)c=ND;if(R.k<0.15)c=ND;return faceShade(R,c);});

  // ======================= SPEARS
  const spearShaft=(s,t,x,y,s1,pal,k)=>s>=0.6&&s<=s1&&Math.abs(t)<=1.05?shaftPix(s,t,x,y,1.05,k,pal):null;
  // 木: a sharpened stick
  swordSprite('WOOD_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),pal={L:[196,160,108],M:[168,130,84],D:[130,96,58],K:[96,70,42]};
    if(s>38.5){const w=1.15*(1-(s-38.5)/5.8);if(at<=w)return t<-0.2?[226,198,150]:[196,166,118];return null;}
    if(s>=19.6&&s<=21.2&&t>0.9&&t<2.6)return pal.D;
    if(s>=0.6&&s<=38.5&&at<=1.15+(SW_S(s*0.5,93)-0.5)*0.4)return shaftPix(s,t,x,y,1.15,94,pal);
    return null;});
  // 石: a knapped stone point bound to a dark shaft
  swordSprite('STONE_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),G=[136,136,140];
    if(s>=30&&s<=44.4){const k=(s-30)/14.4,w=3.4*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.25)),0.75)*(k>0.8?(1-k)*5:1)+(SW_S(s*1.2,95)-0.5)*0.6;
      if(at<=w){let c=G;const f=Math.abs(((s*0.8+at*1.4)%2.2)-1.1)<0.3;if(f)c=sh(G,0.78);if(SW_N(x,y,96)>0.88)c=sh(G,1.18);if(t<-w+0.9)c=sh(c,1.14);if(t>w-0.9)c=sh(c,0.76);return c;}}
    if(s>=27&&s<=31.4&&at<=1.45)return (((s*2+t*2.5)|0)%2)?ROPE[0]:ROPE[1];
    return spearShaft(s,t,x,y,30,{L:[92,70,52],M:[72,54,40],D:[54,40,30],K:[40,30,22]},97);});
  // 金: an ornate gold point with small wings and a fuller
  swordSprite('GOLD_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),G=[238,192,62],GL=[255,234,132],GD=[184,134,36];
    if(s>=31.4&&s<=44.4){let w=s<34?2.6-(s-31.4)*0.25:2.0*(1-(s-34)/10.6)+0.2;if(s>=33.2&&s<34.4)w=2.9;
      if(at<=w){let c=G;if(at<0.5&&s<42)c=GD;else if(t<-w+0.8)c=GL;else if(t>w-0.8)c=GD;if(Math.abs(s-36)<0.4&&at<1.4&&at>0.5)c=GD;return c;}}
    if(s>=29.6&&s<31.4&&at<=1.5)return t>0.6?GD:GL;
    return spearShaft(s,t,x,y,29.6,{L:[132,84,52],M:[110,68,42],D:[86,52,32],K:[66,40,24]},98);});
  // 銅: a broad leaf point, green with patina, with a rivet at the socket
  swordSprite('COPPER_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),C=[200,120,82],PG=[98,172,148],PL=[140,206,180],PD=[66,132,112];
    if(s>=29.6&&s<=44.4){const k=(s-29.6)/14.8;const w=s<32.4?1.5:Math.min(3.3,1.5+(s-32.4)*0.9)*(k>0.62?(1-k)/0.38:1);
      if(at<=w){if(Math.abs(s-31.2)+at<0.9)return [222,190,150];const p=SW_S(s*0.7+t,99)*0.6+SW_N(x,y,100)*0.4;let c=p<0.3?C:p<0.62?PG:p<0.82?PL:PD;if(t>w-0.8)c=sh(c,0.8);return c;}}
    return spearShaft(s,t,x,y,29.6,{L:[134,96,62],M:[112,80,50],D:[88,62,38],K:[66,46,28]},101);});
  // 鉄: a narrow forged point with a bright ridge
  swordSprite('IRON_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),F=[184,188,196],R=[236,238,244],E=[128,132,142];
    if(s>=30&&s<=44.4){let w;if(s<32.6)w=1.15;else if(s<34)w=2.7;else w=2.2*(1-(s-34)/10.4)+0.15;
      if(at<=w){let c=F;if(Math.abs(t+0.25)<0.5)c=R;else if(t>w-0.8)c=E;if(SW_N(x,y,102)<0.06)c=sh(c,0.86);return c;}}
    return spearShaft(s,t,x,y,30,{L:[136,100,64],M:[112,82,52],D:[88,64,40],K:[66,48,30]},103);});
  // ダイヤ: a glowing crystal held in a dark forked socket on a dark shaft
  swordSprite('DIAMOND_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),C1=[180,246,255],C2=[90,220,240],C3=[40,170,206];
    if(s>=32.4&&s<=44.6){const k=(s-32.4)/12.2;const w=k<0.12?k/0.12*2.4:k>0.7?(1-k)/0.3*2.4:2.4;if(at<=w){
      const f=((s+t*1.6)/2.6|0)&1;let c=f?C1:C2;if(t>w-0.7)c=C3;if(at<w-0.8&&SW_N(x,y,104)<0.75)return glow(c);return c;}}
    if(s>=30&&s<=34.6&&at<=2.6&&(s<32.2||at>=1.5)){let c=[40,70,82];if(t<-1)c=[66,108,120];return c;}
    return spearShaft(s,t,x,y,30,{L:[58,56,84],M:[44,42,66],D:[32,30,50],K:[24,22,38]},105);});
  // ネザライト: a barbed dark point split by glowing lava cracks, on a charred shaft
  swordSprite('NETHERITE_SPEAR',(s,t,x,y)=>{const at=Math.abs(t),N=[60,54,58],NL=[102,94,98],EM=[255,110,40],EY=[255,190,80];
    const crack=(k)=>{const v=SW_S(s*1.1+t*1.7,k)+SW_S(s*1.9-t*1.3,k+1);return Math.abs(v-1)<0.09;};
    if(s>=30.4&&s<=44.6){let w=s<33.6?Math.max(1.3,3.8-(s-30.4)*0.1)*(s<31.4?0.5:1):2.3*(1-(s-33.6)/11)+0.2;if(s>=31.2&&s<33.6&&at>2.6&&s-31.2<(at-2.6)*1.3+0.8)w=0;
      if(at<=w){if(crack(106))return glow(SW_N(x,y,107)<0.5?EM:EY);let c=N;if(t<-w+0.8)c=NL;if(SW_N(x,y,108)<0.15)c=sh(c,0.78);return c;}}
    if(s>=0.4&&s<=30.4&&at<=1.15){if(s<3.4&&SW_N(x,y,109)<0.55)return glow(SW_N(x,y,110)<0.5?EM:EY);if(crack(111)&&s<12)return glow(EM);let c=[46,40,40];if(t<-0.4)c=[66,58,56];if(SW_N(x,y,112)<0.2)c=[30,26,26];return c;}
    return null;});

  // ======================= MACE: a flanged stone head with a rusted band, a glassy twisted haft, leather grip and a ring
  swordSprite('MACE',(s,t,x,y)=>{const at=Math.abs(t),G=[132,132,136],GL=[170,170,174],GD=[92,92,98],RU=[128,90,64];
    const ds=s-32.6,r=Math.hypot(ds,t),th=Math.atan2(t,ds)+0.2;const lobe=Math.pow(Math.max(0,Math.cos(th*4)),2.2),R=5.4+2.6*lobe+(SW_S(th*6,113)-0.5)*0.6;
    if(r<=R&&s>=24.6){if(at<0.9&&r<5.4)return (Math.abs(ds-0)<0.5||Math.abs(ds+2.6)<0.5||Math.abs(ds-2.6)<0.5)?[204,180,150]:RU;let c=G;if(r>R-1.1)c=GD;else if(lobe>0.5)c=(Math.sin(th*4)>0)?GL:sh(G,0.9);if(r<3.2&&!(at<0.9))c=sh(G,0.84);if(SW_N(x,y,114)<0.16)c=sh(c,0.8);return c;}
    if(s>=24.2&&s<26.2&&at<=1.7)return (((s*3+t*2)|0)%2)?[150,130,96]:[110,94,68];
    if(s>=10.4&&s<24.2&&at<=1.05){const v=(s*0.9+t*1.6)%2.4;let c=v<0.9?[150,224,222]:v<1.6?[108,190,192]:[188,242,240];if(t>0.6)c=sh(c,0.8);return c;}
    if(s>=9.4&&s<10.4&&at<=1.45)return [70,72,78];
    if(s>=3.4&&s<9.4&&at<=1.3){const w=((s*1.3+t)%2.3+2.3)%2.3<0.8;let c=w?[106,70,46]:[78,50,34];if(t>0.7)c=sh(c,0.8);return c;}
    if(s>=2.6&&s<3.4&&at<=1.45)return [70,72,78];
    if(r>=0&&Math.hypot(s-1.5,t)<=1.6)return t<0?[150,150,156]:[106,106,112];
    if(Math.abs(Math.hypot(s-1.2,t-3.2)-1.3)<0.45)return [120,80,52];
    return null;});

  // ======================= BOW: blocky wooden limbs with iron bands and tips, a leather grip, a twisted string (4 frames)
  const bowFrame=(name,p)=>swordSprite(name,(s,t,x,y)=>{const at=Math.abs(t),sg=25.4,k=0.026+0.014*p,TM=15.2;
    const sl=sg-k*t*t,dS=s-sl;
    const sTip=sg-k*TM*TM,pull=p*8.6,sStr=sTip-pull*(1-Math.min(at,TM)/TM);
    // arrow, nocked on the string
    if(p>0){const sn=sTip-pull,sa=s-sn;if(sa>=0&&sa<=23){if(sa>20.4){if(at<=(23-sa)*0.62)return t<0?[214,218,226]:[150,154,164];}
      else if(sa<3.4){if(at<=1.5&&at>=0.45)return ((sa*2)|0)%2?[240,240,236]:[206,70,58];if(at<0.45)return [150,110,66];}
      else if(at<=0.5)return t<0?[176,134,84]:[132,96,58];}}
    if(at<=TM&&Math.abs(s-sStr)<0.55&&!(Math.abs(dS)<1.7))return ((at*1.6)|0)%2?[86,80,70]:[124,116,100];
    if(at<=2.4&&Math.abs(dS)<=2.1){let c=[146,92,56];if(dS>1.2)c=[176,118,76];if(dS<-1.2)c=[110,66,38];if(Math.abs(at-2.3)<0.2)c=[94,58,34];return c;}
    if(at<=TM+1.2&&Math.abs(dS)<=1.85){
      if(at>TM-0.7){if(Math.abs(dS)<=1.85-(at-TM+0.7)*0.9)return dS<0?[110,114,122]:[170,174,182];return null;}
      if(Math.abs(at-6.4)<0.55||Math.abs(at-11.6)<0.55)return dS>0.4?[170,174,182]:[106,110,118];
      let c=woodPix(at*0.8,dS*3,x,y,114);if(dS>0.7)c=sh(c,1.12);if(dS<-0.7)c=sh(c,0.78);return c;}
    return null;});
  bowFrame('BOW',0);bowFrame('BOW_P0',0.34);bowFrame('BOW_P1',0.68);bowFrame('BOW_P2',1);

  // ======================= CROSSBOW: a carved stock, iron plate with a gear, trigger and stirrup; a curved prod (3 frames)
  const xbFrame=(name,pull,loaded)=>swordSprite(name,(s,t,x,y)=>{const at=Math.abs(t),W={L:[134,94,58],M:[110,76,46],D:[84,56,34],K:[62,42,26]},IRk=[70,72,80],IR=[110,114,122],IL=[160,164,172];
    const sp=35.4,k=0.024,TM=12.6,sl=sp-k*t*t,dS=s-sl,sTip=sp-k*TM*TM,sNut=21.4;
    const sStr=sTip-(sTip-sNut)*pull*(1-Math.min(at,TM)/TM);
    // bolt resting in the groove
    if(loaded&&s>=sNut&&s<=42.6&&Math.abs(t+1.6)<0.55){if(s>40.4)return [200,204,212];return [150,110,66];}
    if(loaded&&s>=40.4&&s<=42.6&&Math.abs(t+1.6)<=(42.6-s)*0.6+0.2)return [180,184,192];
    // prod
    if(at<=TM+0.8&&Math.abs(dS)<=1.15&&at>1.4){if(Math.abs(at-2.6)<0.7)return dS>0?IL:IR;if(at>TM-0.4)return ROPE[1];let c=woodPix(at,dS*3,x,y,115,W);if(dS>0.5)c=sh(c,1.12);if(dS<-0.5)c=sh(c,0.8);return c;}
    // string
    if(at<=TM&&at>1.2&&Math.abs(s-sStr)<0.55)return ((at*1.5)|0)%2?ROPE[0]:ROPE[1];
    // stirrup (iron loop at the front)
    if(s>=39.6&&s<=44.4&&at<=2.5&&!(s>40.4&&s<43.6&&at<1.6))return s>43.6?IL:IR;
    // stock
    const butt=s<11.4,wTop=butt?2.0+(11.4-s)*0.06:1.3,wBot=butt?1.3+Math.max(0,(9-s))*0.42+(s<9?0.6:0):1.3;
    if(s>=0.8&&s<=39.6&&t>=-wTop&&t<=wBot&&!(butt&&s>4&&s<9&&t>1.6&&t<wBot-1.1)){
      if(s>=14&&s<=22.4&&at<=1.4){const gd=Math.hypot(s-18.6,t+0.1);if(gd<1.6)return gd<0.6?IL:(((Math.atan2(t,s-18.6)*4/Math.PI)|0)%2?IR:IL);return t<-0.6?IR:IRk;}
      let c=woodPix(s*0.5,t*2.2,x,y,116,W);if(t<-wTop+0.8)c=sh(c,1.14);if(t>wBot-0.8)c=sh(c,0.78);if(s<1.6)c=sh(c,0.8);return c;}
    // trigger
    if(s>=15.4&&s<=17.6&&t>1.3&&t<=3.6&&!(s>15.9&&s<17.1&&t<3.0))return IR;
    return null;});
  xbFrame('CROSSBOW',0,false);xbFrame('CROSSBOW_P1',0.55,false);xbFrame('CROSSBOW_LOADED',1,true);

  // ======================= TRIDENT: teal shaft with a gold spiral, a heart gem in the collar, barnacled crossbar, three barbed prongs
  swordSprite('TRIDENT',(s,t,x,y)=>{const at=Math.abs(t),T1=[78,160,170],TL=[124,206,212],TD=[44,108,120],AU=[218,184,96],GEM=[160,226,255];
    const prong=(c0,s0,s1)=>{const d=Math.abs(t-c0);const w=s>s1-3?0.95*(s1-s)/3:0.95;if(d<=w&&s>=s0&&s<=s1){if(s>s1-2.2)return glow([170,244,255]);return t-c0<-0.3?TL:T1;}
      const bs=s1-5.2;if(s>=bs&&s<=bs+1.6&&Math.abs(t-c0)-0.9<(s-bs)*0.9&&Math.abs(t-c0)<2.0&&(c0===0?true:Math.sign(t-c0)===Math.sign(c0)))return TD;return null;};
    let c=prong(0,32.4,44.2)||prong(-5,32.4,39.6)||prong(5,32.4,39.6);if(c)return c;
    if(s>=30.2&&s<=32.6&&at<=6.0){if(SW_N(x,y,117)<0.18)return [120,132,104];return s>31.8?[160,156,150]:[118,116,110];}
    if(s>=25.4&&s<=30.2&&at<=2.5-(s<26.4?0.6:0)){if(Math.hypot(s-27.8,t+0.1)<1.25)return glow(Math.hypot(s-28.1,t+0.5)<0.6?[230,248,255]:GEM);let c=T1;if(t<-1.4)c=TL;if(t>1.4)c=TD;if(Math.abs(((s+t)%2)-1)<0.25)c=sh(c,0.86);return c;}
    if(s>=21.2&&s<25.4&&at<=1.3){const w=((s*1.4+t)%2.2+2.2)%2.2<0.8;return w?[52,72,84]:[30,44,54];}
    if(s>=4.4&&s<21.2&&at<=1.15){if(Math.abs(((s*0.5+t*1.2)%3.4+3.4)%3.4-1.7)<0.32)return AU;if(SW_N(x,y,118)<0.025)return glow([140,240,255]);let c=T1;if(t<-0.5)c=TL;if(t>0.6)c=TD;return c;}
    const ds=s-2.6,r=Math.hypot(ds,t);if(r<=2.2){const sp=Math.atan2(t,ds)+r*1.2;return Math.sin(sp*2)>0.2?[214,216,220]:[150,152,160];}
    const sp=Math.max(Math.abs(ds),at),ang=Math.atan2(t,ds);if(r<=3.6&&Math.abs(Math.sin(ang*2))<0.35*(3.6-r))return TD;
    return null;});

  // ======================= WIND CHARGE: a swirling ball of wind
  bigArt('WIND_CHARGE',S=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){const dx=x-15.5,dy=y-15.5,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    const band=Math.sin(a*2+r*0.55-dy*0.12),band2=Math.sin(a*3-r*0.4+1.3);
    if(r<=10.2){let c=cmix([46,96,158],[104,164,216],1-r/10.2);if(band>0.55)c=cmix(c,[206,232,250],0.75);if(band>0.86)c=[240,250,255];if(band2>0.8)c=cmix(c,[170,210,240],0.5);
      if(hash3(x,y,5,119)<0.03)c=[250,255,255];if(r>9.2)c=sh(c,0.85);S.set(x,y,c);continue;}
    if(r<=14.2&&band>0.5&&Math.sin(a*5+r)>-0.2){const f=1-(r-10.2)/4;S.set(x,y,cmix([150,196,232],[226,242,252],f));}
    else if(r<=15&&hash3(x,y,6,120)<0.04)S.set(x,y,[200,226,246]);}});

  // ======================= small items (16x16)
  sprite('ARROW',S=>{for(let i=3;i<=11;i++){S.set(i,15-i,[156,116,70]);S.set(i+1,15-i,[104,76,44]);}
    for(const[x,y]of[[12,2],[13,2],[13,3],[12,3],[11,2],[13,4],[14,1]])S.set(x,y,[188,192,200]);S.set(14,1,[236,238,244]);S.set(13,2,[220,222,228]);
    for(const[x,y,c]of[[1,13,0],[2,12,0],[1,14,1],[2,13,1],[3,12,1],[2,14,0],[3,13,0],[1,12,2],[3,14,2],[4,12,2]])S.set(x,y,c===0?[240,240,236]:c===1?[200,200,196]:[198,66,56]);});
  sprite('STRING',S=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-8),a=Math.atan2(y-8,x-7.5);
    if(Math.abs(d-4.4)<0.9||Math.abs(d-2.4)<0.7)S.set(x,y,Math.sin(a*6+d*2)>0?[232,228,214]:[188,182,166]);}
    for(let i=0;i<4;i++)S.set(11+i,12+((i/2)|0),[220,214,198]);});
  sprite('FLINT',S=>{const p=[];for(let y=3;y<=13;y++)for(let x=3;x<=12;x++){const dx=x-7.5,dy=y-8.5;if(Math.abs(dx)*1.15+Math.abs(dy)*0.9+hash3(x,y,2,121)*1.4<6.4)p.push([x,y]);}
    shadeFill(S,p,[66,66,72]);for(const[x,y]of[[6,5],[7,6],[5,8],[9,9],[8,11]])S.set(x,y,[118,118,128]);S.set(9,6,[40,40,44]);});
}

// ================================================================ textures: deep stone, cave biomes, highland flowers (original pixel art)
function buildTex3(){
  const dsPix=(x,y,r)=>{const band=(y+((hash3(x>>2,0,0,61)*3)|0))%4===0;const v=r();if(v>0.94)return[46,46,52];return tnz(band?[62,62,70]:[78,78,86],r,10);};
  P('DEEPSLATE',dsPix);P('DEEPSLATE_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return tnz((d|0)%3===0?[64,64,72]:[80,80,88],r,8);});
  P('COBBLED_DEEPSLATE',(x,y,r)=>{const cx=(x+((y>>2)%2)*2)>>2,cy=y>>2,edge=(x+((y>>2)%2)*2)%4===0||y%4===0;return edge?tnz([40,40,46],r,6):tnz(hash3(cx,cy,0,62)<0.5?[70,70,78]:[86,86,94],r,10);});
  const oreOn=(name,col,seed)=>{const rr=mulberry32(seed),sp=[];for(let i=0;i<5;i++)sp.push([1+((rr()*12)|0),1+((rr()*13)|0)]);
    P(name,(x,y,r)=>{for(const[sx,sy]of sp){const dx=x-sx,dy=y-sy;if(dx>=0&&dx<=2&&dy>=0&&dy<=1&&!(dx===2&&dy===1))return tnz(col,r,24);}return dsPix(x,y,r);});};
  oreOn('DS_COAL',[30,30,32],71);oreOn('DS_IRON',[210,170,140],72);oreOn('DS_GOLD',[250,212,58],73);oreOn('DS_DIAMOND',[96,226,222],74);oreOn('DS_COPPER',[204,112,64],75);
  P('TUFF',speck([108,110,100],[84,88,80],[134,136,124],0.16,0.12));
  P('CALCITE',(x,y,r)=>{const v=hash3(x>>1,y>>1,0,63);return tnz(v<0.15?[206,208,204]:v>0.9?[244,246,244]:[226,228,226],r,6);});
  P('DRIPSTONE',(x,y,r)=>{const s=Math.sin(x*1.7+hash3(x,0,0,64)*3)*0.5+0.5;return tnz(s>0.6?[150,112,88]:[128,94,74],r,10);});
  crossPlant('POINTED_DRIPSTONE',(x,y,r)=>{const w=(16-y)*0.28+0.4;if(y>=1&&Math.abs(x-7.5)<w)return tnz(Math.abs(x-7.5)<w*0.4?[150,114,90]:[122,90,70],r,10);});
  P('SCULK',(x,y,r)=>{const v=hash3(x,y,0,65);if(v>0.94)return[80,240,250,250];if(v>0.86)return[30,110,120];return tnz((x*3+y*5)%7===0?[14,40,48]:[8,26,34],r,6);});
  P('SCULK_CAT_TOP',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(d<2.2)return[110,250,250,250];if(d<3.5)return[40,90,100];return tnz([200,196,176],r,10);});
  P('SCULK_CAT_SIDE',(x,y,r)=>y<5?tnz([8,26,34],r,6):(x%5===2&&y>7&&y<12)?[90,230,240,250]:tnz([200,196,176],r,10));
  crossPlant('AZALEA',(x,y,r)=>{if(y>=10&&Math.abs(x-7.5)<0.8)return[100,74,44];const d=Math.hypot(x-7.5,(y-6)*1.2);if(d<6.5&&r()>0.1)return tnz([88,130,46],r,20);});
  crossPlant('AZALEA_F',(x,y,r)=>{if(y>=10&&Math.abs(x-7.5)<0.8)return[100,74,44];const d=Math.hypot(x-7.5,(y-6)*1.2);if(d<6.5&&r()>0.1)return hash3(x>>1,y>>1,0,66)<0.25?[226,120,190]:tnz([88,130,46],r,20);});
  crossPlant('CAVE_VINES',(x,y,r)=>{const cx=7.5+Math.sin(y*0.7)*2;if(Math.abs(x-cx)<0.8)return tnz([70,120,40],r,14);if((y===4||y===11)&&Math.abs(x-cx-1.6)<1.4)return[255,190,60,250];if(y%3===0&&Math.abs(x-cx+1.5)<1.2)return[90,150,50];});
  P('AMETHYST',(x,y,r)=>{const f=((x+y)>>2)%2;return tnz(f?[140,96,200]:[170,124,226],r,10);});
  P('AMETHYST_BUD',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(d<2.5)return[230,200,255,250];const f=((x+y)>>2)%2;return tnz(f?[120,80,180]:[150,104,206],r,10);});
  crossPlant('AMETHYST_CLUSTER',(x,y,r)=>{for(const[cx,w]of[[7.5,2.2],[4,1.3],[11,1.3]]){const top=cx===7.5?2:6;if(y>=top&&Math.abs(x-cx)<w*(1-(y-top)/40))return Math.abs(x-cx)<w*0.4?[240,214,255,250]:[176,124,232,250];}});
  P('MUD',(x,y,r)=>tnz(hash3(x>>1,y>>1,0,67)<0.25?[52,44,40]:[64,54,50],r,8));
  const flower=(name,petal,center,shape)=>crossPlant(name,(x,y,r)=>{if(y>=8&&Math.abs(x-7.5+Math.sin(y*0.5)*0.4)<0.7)return[68,124,40];if(y>=11&&(x===5||x===10)&&y<14)return[80,140,46];
    const d=Math.hypot(x-7.5,(y-5)*(shape||1));if(d<1.2)return center;if(d<3.4)return tnz(petal,r,16);});
  flower('ALLIUM',[178,110,226],[210,160,240],0.7);flower('OXEYE',[246,246,240],[240,200,60]);flower('TULIP_R',[220,50,40],[200,40,30],0.6);flower('TULIP_O',[240,140,40],[220,120,30],0.6);
  flower('TULIP_W',[236,236,236],[220,220,210],0.6);flower('TULIP_P',[240,170,200],[230,150,190],0.6);
  crossPlant('LILY_VALLEY',(x,y,r)=>{if(y>=7&&Math.abs(x-7.5)<0.7)return[68,124,40];if(x>=4&&x<=6&&y>=9)return[80,140,46];for(const[cx,cy]of[[9,4],[10,7],[8.5,10]])if(Math.hypot(x-cx,y-cy)<1.3)return[250,250,250];});
  // items
  sprite('AMETHYST_SHARD',S=>{for(let i=0;i<9;i++){const x=4+i*0.8,y=12-i;for(let k=-1;k<=1;k++)S.set(x+k,y,k===0?[230,200,255]:[150,100,220]);}});
  sprite('GLOW_BERRIES',S=>{for(const[cx,cy]of[[6,9],[10,8],[8,12]]){for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=4.5)S.set(cx+x,cy+y,x+y<0?[255,220,110]:[240,150,40]);}for(let y=2;y<7;y++)S.set(8,y,[70,120,40]);});
}

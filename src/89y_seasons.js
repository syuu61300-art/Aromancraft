// ================================================================ 統合MOD 9 (works everywhere): 天気と季節 (Weather and Seasons)
// Spring, summer, autumn and winter follow each other every few days. The leaves and grass change colour with them
// (fresh green with blossom, deep green, red and gold, bare and frosted). Each season has its own weather:
// spring showers, summer thunderstorms, autumn rain and morning fog, winter snow, which settles on the ground and
// freezes the water near you, then melts again in spring. Petals fall in spring and leaves in autumn; a rainbow
// may stand in the sky after rain. The season is shown under the map.
const SEASONS=[{name:'春',col:'#ffb3d0',icon:'leaf'},{name:'夏',col:'#ffd04a',icon:'sun'},{name:'秋',col:'#ff9040',icon:'leaf'},{name:'冬',col:'#cfefff',icon:'snow'}];
MODHOOK.tex.push(()=>{
  P('WP_PETAL',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-7.5)*1.6)/7.5;return d>1?CLEAR:[255,180,210,230];});
  P('WP_LEAF_O',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-7.5)*1.5)/7.5;return d>1?CLEAR:hash3(x,y,1,7101)<0.5?[230,120,40,240]:[200,70,30,240];});
  P('WP_LEAF_Y',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-7.5)*1.5)/7.5;return d>1?CLEAR:[240,196,60,240];});
  const rb=[[255,60,60],[255,150,40],[255,240,60],[80,230,90],[60,150,255],[150,80,230]];rb.forEach((c,i)=>P('WP_RB'+i,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d<1&&hash3(x,y,i,7121)<(1-d)*0.9?[c[0],c[1],c[2],255]:CLEAR;}));
});
ICO_PATHS.sun='<circle cx="8" cy="8" r="3.4" fill="currentColor" fill-opacity=".5"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/>';
wpDef({id:'season',cat:'other',always:true,name:'天気と季節',icon:'sun',
  desc:'春・夏・秋・冬が数日ごとにめぐる。木の葉と草の色が季節で変わり（花の咲く若葉・深い緑・紅葉・葉の落ちた霜の冬）、天気も季節らしくなる：春のにわか雨、夏の雷雨、秋の雨と朝霧、冬の雪。冬は雪が積もり近くの水が凍り、春に解ける。春は花びら、秋は落ち葉が舞い、雨上がりには虹が出ることも。どのワールドでも働く。',
  opts:[{k:'len',label:'季節の長さ',def:4,vals:[[2,'2日'],[4,'4日'],[8,'8日']]},
        {k:'look',label:'葉と草の色',def:'on',vals:[['on','変わる'],['off','変わらない']]},
        {k:'snow',label:'積雪と凍結',def:'on',vals:[['on','あり'],['off','なし']]}],
  onOff(){seaApply(-1);seaUnsnow();},
  tick(dt){seaTick(dt);},
});
const SEA_S={cur:-1,orig:null,tiles:null,added:[],t:0,rb:0,rbT:0,fogM:0,badge:null,lastRain:0};
function seaIndex(){const L=+wpOpt('season','len')||4;return((Math.floor(Math.max(0,dayTime)/L)%4)+4)%4;}
function seaDay(){const L=+wpOpt('season','len')||4;return Math.floor(Math.max(0,dayTime))%L+1;}
// ---- colours of leaves and grass
function seaTiles(){if(SEA_S.tiles)return SEA_S.tiles;const leaf=[],grass=[],plants=[];
  for(const k in B){const id=B[k],b=BLOCKS[id];if(!b||!b.tiles)continue;const ts=Array.isArray(b.tiles)?b.tiles:[b.tiles];
    if(/LEAVES$/.test(k)&&!/SPRUCE|CHERRY|PALE|AZALEA|WART|MANGROVE/.test(k))for(const t of ts)leaf.push(t);
    else if(k==='GRASS'||k==='GRASS_LUSH'){grass.push(ts[0]);if(ts[2]!==undefined)grass.push(ts[2]);}
    else if(k==='TALLGRASS'||k==='FERN'||k==='TALL_GRASS2'||k==='LARGE_FERN')for(const t of ts)plants.push(t);}
  SEA_S.tiles={leaf:[...new Set(leaf)],grass:[...new Set(grass)],plants:[...new Set(plants)]};return SEA_S.tiles;}
function seaTileXY(t){return[(t%TPR)*16,Math.floor(t/TPR)*16];}
function seaSave(){if(SEA_S.orig)return;SEA_S.orig=new Map();const T=seaTiles();for(const t of[...T.leaf,...T.grass,...T.plants]){const[tx,ty]=seaTileXY(t),a=new Uint8ClampedArray(16*16*4);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=((ty+y)*AT+tx+x)*4,j=(y*16+x)*4;for(let k=0;k<4;k++)a[j+k]=ATLAS[i+k];}SEA_S.orig.set(t,a);}}
function seaApply(si){if(typeof ATLAS==='undefined'||typeof uploadAtlas!=='function')return;seaSave();const T=seaTiles();
  const put=(t,fn)=>{const o=SEA_S.orig.get(t);if(!o)return;const[tx,ty]=seaTileXY(t);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const j=(y*16+x)*4,i=((ty+y)*AT+tx+x)*4;
    let c=[o[j],o[j+1],o[j+2],o[j+3]];if(si>=0&&c[3]>0)c=fn(c,x,y,t);ATLAS[i]=c[0];ATLAS[i+1]=c[1];ATLAS[i+2]=c[2];ATLAS[i+3]=c[3];}};
  const green=c=>c[1]>c[0]*1.05&&c[1]>c[2]*1.05;
  const mix=(c,d,k)=>[c[0]+(d[0]-c[0])*k,c[1]+(d[1]-c[1])*k,c[2]+(d[2]-c[2])*k,c[3]];
  for(const t of T.leaf)put(t,(c,x,y)=>{const h=hash3(x,y,t,7111);
    if(si===0)return h<0.07?[255,190,215,c[3]]:[c[0]*1.05,Math.min(255,c[1]*1.12),c[2]*0.9,c[3]];
    if(si===1)return[c[0]*0.82,c[1]*0.98,c[2]*0.78,c[3]];
    if(si===2){const k=hash3(x>>1,y>>1,t,7112),base=k<0.4?[214,84,34]:k<0.75?[232,150,40]:[196,52,40];return mix(c,base,0.75);}
    const v=(c[0]+c[1]+c[2])/3;return h<0.6?[0,0,0,0]:[v*0.7+40,v*0.62+30,v*0.5+20,c[3]];});
  for(const t of T.grass)put(t,(c)=>{if(!green(c))return c;
    if(si===0)return[c[0]*1.02,Math.min(255,c[1]*1.1),c[2]*0.92,c[3]];if(si===1)return[c[0]*0.86,c[1]*0.98,c[2]*0.8,c[3]];
    if(si===2)return mix(c,[176,150,72],0.55);return mix(c,[232,238,244],0.72);});
  for(const t of T.plants)put(t,(c)=>{if(si===2)return mix(c,[190,150,70],0.6);if(si===3)return mix(c,[170,160,140],0.6);if(si===1)return[c[0]*0.86,c[1]*0.98,c[2]*0.8,c[3]];return c;});
  uploadAtlas();}
// ---- snow that settles and water that freezes, melting again later
function seaSnowSet(){const w=worlds&&worlds[0]||world;if(!w)return null;return w.wpSnow||(w.wpSnow=new Set());}
function seaUnsnow(){const S=seaSnowSet();if(!S||!S.size)return;for(const k of S){const[x,y,z]=k.split(',').map(Number),id=world.getBlock(x,y,z);if(id===B.SNOW_LAYER)world.setBlock(x,y,z,0,true,true);else if(id===B.ICE)world.setBlock(x,y,z,B.WATER,true,true);}S.clear();}
{const _ser=serializeSave;serializeSave=function(){const s=_ser.apply(this,arguments);const W0=worlds[0]||world;if(W0&&W0.wpSnow&&W0.wpSnow.size)s.wpSnow=[...W0.wpSnow].slice(0,6000);return s;};}
{const _load=loadSaveInto;loadSaveInto=function(s){const r=_load.apply(this,arguments);try{const W0=worlds[0]||world;if(W0&&Array.isArray(s.wpSnow))W0.wpSnow=new Set(s.wpSnow.filter(k=>typeof k==='string'));}catch(e){}return r;};}
function seaTick(dt){if(curDim!==0||(world&&(world.wtype==='under'||world.parkour||world.pk||world.story))){seaBadge(null);if(world&&(world.parkour||world.pk||world.story)&&SEA_S.cur>=0){seaApply(-1);SEA_S.cur=-1;}return;}
  const si=seaIndex(),look=wpOpt('season','look')==='on';
  if(si!==SEA_S.cur||look!==SEA_S.look){if(SEA_S.cur>=0&&si!==SEA_S.cur&&look)wpTelop(SEASONS[si].name+'になった',SEASONS[si].col);SEA_S.cur=si;SEA_S.look=look;seaApply(look?si:-1);
    // winter: every land is snowy (the rain falls as snow)
    for(const b of SEA_S.added)SNOWY_B.delete(b);SEA_S.added=[];if(si===3)for(const k in BI){const b=BI[k];if(!SNOWY_B.has(b)&&b!==BI.DESERT&&b!==BI.BADLANDS&&b!==BI.SAVANNA){SNOWY_B.add(b);SEA_S.added.push(b);}}}
  seaBadge(si);
  // the weather of the season
  if(gameRules.doWeatherCycle&&weather.kind==='clear'&&weather.t>0){const lim=[260,420,300,240][si];if(weather.t>lim)weather.t=lim;}
  if(gameRules.doWeatherCycle&&weather.kind!=='clear'&&weather.t>0){if(si===1&&weather.kind==='rain'&&Math.random()<dt*0.01)weather.kind='thunder';if(si===3&&weather.kind==='thunder')weather.kind='rain';}
  // falling petals and leaves
  const p=player.pos,sky=skyState();
  if(si===0&&Math.random()<dt*5)wpMote({r:26,dy:5,hy:6,q:{tile:T.WP_PETAL,u:0,v:0,full:true,s:0.04,life:7,vy:-0.7,vx:0.4,wob:0.7,land:true}});
  if(si===2&&Math.random()<dt*7)wpMote({r:26,dy:5,hy:6,q:{tile:Math.random()<0.5?T.WP_LEAF_O:T.WP_LEAF_Y,u:0,v:0,full:true,s:0.05,life:7,vy:-0.9,vx:0.5,wob:0.9,land:true}});
  // autumn mornings are foggy
  const morning=((dayTime%1)+1)%1;SEA_S.fogM+=((si===2&&morning>0.95||si===2&&morning<0.12?1:0)-SEA_S.fogM)*Math.min(1,dt*0.3);
  // after the rain, a rainbow on the side away from the sun
  if(weather.rain>0.5)SEA_S.lastRain=1;if(SEA_S.lastRain&&weather.rain<0.1&&sky.day>0.6&&si!==3){SEA_S.lastRain=0;if(Math.random()<0.7)SEA_S.rbT=40;}
  if(SEA_S.rbT>0){SEA_S.rbT-=dt;if(Math.random()<dt*30){const ax=-sunDir[0],az=-sunDir[2],al=Math.hypot(ax,az)||1,ux=ax/al,uz=az/al,a=Math.random()*Math.PI,band=(Math.random()*6)|0,R=34+band*0.9;
    particles.push({x:p[0]+ux*44+(-uz)*Math.cos(a)*R,y:p[1]-4+Math.sin(a)*R,z:p[2]+uz*44+ux*Math.cos(a)*R,vx:0,vy:0,vz:0,life:3,tile:T['WP_RB'+band],u:0,v:0,full:true,glow:true,s:1.4,fn:()=>{}});}}
  // snow settles, water freezes (and melts again out of winter)
  if(wpOpt('season','snow')!=='on'){if(SEA_S.t>-1){SEA_S.t=-1;seaUnsnow();}return;}if(SEA_S.t<0)SEA_S.t=0;
  SEA_S.t-=dt;if(SEA_S.t>0)return;SEA_S.t=0.25;const S=seaSnowSet();if(!S)return;
  for(let k=0;k<3;k++){const x=Math.floor(p[0]+(Math.random()-0.5)*40),z=Math.floor(p[2]+(Math.random()-0.5)*40),c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;const y=c.hmap[((z&15)<<4)|(x&15)];if(y<2||y>=H-1)continue;
    const top=world.getBlock(x,y-1,z),here=world.getBlock(x,y,z),bio=world.biomeAt(x,z),natural=[BI.SNOWY,BI.ICESPIKES,BI.SNOWPEAK,BI.FROZENOCEAN,BI.SNOWTAIGA].includes(bio);
    if(si===3&&weather.rain>0.3&&S.size<6000){if(!here&&SOLID[top]&&LOPQ[top]&&top!==B.ICE&&top!==B.PACKED_ICE){world.setBlock(x,y,z,B.SNOW_LAYER,true,true);S.add(x+','+y+','+z);}
      else if(top===B.WATER&&!here&&world.getBlock(x,y-2,z)!==0){world.setBlock(x,y-1,z,B.ICE,true,true);S.add(x+','+(y-1)+','+z);}}
    else if(si===3&&weather.rain<0.1&&top===B.WATER&&!here&&Math.random()<0.3){world.setBlock(x,y-1,z,B.ICE,true,true);S.add(x+','+(y-1)+','+z);}
    else if(si!==3&&S.size&&!natural){let n=0;for(const key of S){if(++n>40)break;const[sx,sy,sz]=key.split(',').map(Number);if(Math.hypot(sx-p[0],sz-p[2])>60)continue;const id=world.getBlock(sx,sy,sz);
      if(id===B.SNOW_LAYER)world.setBlock(sx,sy,sz,0,true,true);else if(id===B.ICE)world.setBlock(sx,sy,sz,B.WATER,true,true);S.delete(key);break;}}}}
// the badge under the minimap
function seaBadge(si){let el=SEA_S.badge;if(si===null||!wpMOn('season')||state!=='play'){if(el)el.style.display='none';return;}
  if(!el){el=SEA_S.badge=document.createElement('div');el.id='wp-season';el.style.cssText='position:fixed;left:12px;top:148px;z-index:3;font-size:13px;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;display:flex;align-items:center;gap:4px';document.body.appendChild(el);}
  const S=SEASONS[si],txt=si+'|'+seaDay();if(el._v!==txt){el._v=txt;el.innerHTML=ico(S.icon,S.col)+`<span>${S.name} ${seaDay()}日目</span>`;}el.style.display='flex';}
// autumn morning fog joins in with the world's own fog
{const _wf=wpFog;wpFog=function(s,e,col,special,under){const r=_wf.apply(this,arguments);if(!special&&!under&&SEA_S.fogM>0.02&&wpMOn('season')){const k=SEA_S.fogM;r[0]*=1-0.8*k;r[1]*=1-0.55*k;r[2]=mixc(r[2],[0.78,0.8,0.82],0.5*k);r[3]*=1+k*2;}return r;};}
// switched off (the mod or the whole pack): put the leaves, the grass and the snow back as they were
XMOD_TICK.push(dt=>{if(SEA_S.cur!==-1&&!wpMOn('season')){SEA_S.cur=-1;seaApply(-1);for(const b of SEA_S.added)SNOWY_B.delete(b);SEA_S.added=[];SEA_S.fogM=0;seaBadge(null);}});

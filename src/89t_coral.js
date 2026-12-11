// ================================================================ 統合MOD 4: 珊瑚の群島 (Coral Archipelago)
// A warm, shallow, clear sea scattered with small islands: white beaches, palm trees, a few ring-shaped atolls
// around quiet lagoons. Under the water the floor is sand, with reefs of coral in five colours, glowing sea pickles
// and the odd old wreck. The water here is clear enough to see far.
// Creatures: shoals of tropical fish in many colours, and the sea turtle.
MODHOOK.tex.push(()=>{
  P('WP_BUBBLE',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:d>0.7?[230,250,255,200]:d<0.35&&x<8&&y<8?[255,255,255,220]:[200,240,255,60];});
  P('WP_SPARK',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[255,255,230,Math.round(200*Math.pow(1-d,2))];});
  const C=(r,g,b)=>[r,g,b];
  const fishCols=[[[250,140,40],[255,255,255]],[[60,120,250],[250,230,40]],[[250,80,140],[255,230,120]],[[60,210,190],[30,40,90]],[[250,220,40],[40,40,40]],[[150,90,240],[250,200,60]]];
  fishCols.forEach((fc,i)=>tiles('wp_fish'+i,{body:(x,y,r)=>tnz(((x>>1)+i)%3===0?C(...fc[1]):C(...fc[0]),r,8),face:faceOf(C(...fc[0]),C(10,10,10),{ey:3,ex:1,white:C(250,250,250)}),fin:(x,y,r)=>tnz(C(...fc[1]),r,8)}));
  tiles('wp_seaturtle',{shell:(x,y,r)=>{const v=((x>>2)+(y>>2))%2;return tnz(v?C(120,96,50):C(150,124,70),r,8);},skin:(x,y,r)=>tnz(hash3(x>>1,y>>1,4,6511)<0.3?C(80,110,70):C(110,140,90),r,8),face:faceOf(C(110,140,90),C(10,10,10),{ey:3,ex:1})});
  eggTex('wp_fish',[250,140,40],[255,255,255]);eggTex('wp_seaturtle',[150,124,70],[110,140,90]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_fish','ネッタイギョ',{hp:3,hw:0.25,hh:0.3,spd:1.6,kind:'passive',move:'swim',model:'wp_fish',egg:false,drops:[[I.COD,0,1]],voice:'none',wpOnly:1});
  mdef('wp_seaturtle','ウミガメ',{hp:24,hw:0.65,hh:0.5,spd:0.9,kind:'passive',move:'amph',model:'wp_seaturtle',egg:false,drops:[[I.SCUTE||I.LEATHER,0,1]],voice:'none',food:[I.SEAGRASS||I.WHEAT].filter(x=>x!==undefined),wpOnly:1});
});
MODHOOK.model.wp_fish=(buf,m,fl,L)=>{const t=MT['wp_fish'+((m.wpCol!==undefined?m.wpCol:m.uid)%6)],R=mobRoot(m,1),sw=Math.sin(m.t*9)*0.4;
  MB(buf,R,-1,1,-3,1,4.5,2,F6(t.body,t.face),fl,L);MB(buf,R,-0.3,4.5,-2,0.3,6,1,t.fin,fl,L);MB(buf,R,-0.3,-0.5,-1,0.3,1,1,t.fin,fl,L);
  MB(buf,mChain(R,mT(0,2.75,2),mRY(sw)),-0.3,-2,0,0.3,2,3,t.fin,fl,L);};
MODHOOK.model.wp_seaturtle=(buf,m,fl,L)=>{const t=MT.wp_seaturtle,R=mobRoot(m,1),pd=Math.sin(m.t*(m.inWater?3:6))*(m.inWater?0.7:0.3*m.walkAmp);
  MB(buf,R,-7,2,-8,7,6,8,t.shell,fl,L);MB(buf,R,-5,6,-6,5,8,6,t.shell,fl,L);MB(buf,R,-6.5,1,-7.5,6.5,2,7.5,t.skin,fl,L);
  for(const[sx,sz,k]of[[-1,-1,1],[1,-1,-1]])MB(buf,mChain(R,mT(sx*7,3,sz*5),mRY(sx*0.3),mRZ(sx*(0.1+pd*k))),sx>0?0:-8,-0.6,-2,sx>0?8:0,0.6,3,t.skin,fl,L);
  for(const[sx,sz,k]of[[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*5,3,sz*7),mRZ(sx*pd*k*0.6)),sx>0?0:-4,-0.5,-1,sx>0?4:0,0.5,2.5,t.skin,fl,L);
  const H=headM(R,m,0,4,-8);MB(buf,H,-2.5,-1.5,-5,2.5,2.5,0,F6(t.skin,t.face),fl,L);};

function crCol(w,wx,wz){const n=WPG.N(w,41);let best=-9,isl=null;const many=wpWO(w,'isles');
  WPG.cells({cx:Math.floor(wx/16),cz:Math.floor(wz/16)},44,40,(gx,gz)=>{const I=crIsle(w,gx,gz,many);if(!I)return;const d=Math.hypot(wx+0.5-I.x,wz+0.5-I.z)/(I.R*(0.85+0.3*n.noise2(wx/13+I.k*30,wz/13)));
    let v=I.ring?1-Math.abs(d-0.72)/0.28:1-d;if(v>best){best=v;isl=I;}});
  const fl=Math.round(SEA-7+3*WPG.fbm(n,wx,wz,3,1/60)-Math.max(0,-best)*2);
  if(best<=0)return{land:false,top:Math.max(4,Math.min(SEA-2,fl+Math.round(Math.max(0,best+0.35)*14))),I:isl,v:best};
  const top=Math.round(SEA+best*(isl.ring?3:isl.H)+n.noise2(wx/7,wz/7)*0.8);return{land:top>SEA,top:Math.max(top,SEA-1),I:isl,v:best};}
function crIsle(w,gx,gz,many){const K=gx*100003+gz,C=w._crI||(w._crI=new Map());if(C.has(K))return C.get(K);const s=(w.seed|0)+6501,r=k=>hash2(gx*17+k*23,gz*5-k*11,s);
  const p=many==='few'?0.35:many==='many'?0.85:0.6;let I=null;
  if(gx===0&&gz===0)I={x:22,z:22,R:13,H:7,ring:false,k:0.3};else if(r(1)<p){const ring=r(2)<0.22;I={x:gx*44+22+(r(3)-0.5)*18,z:gz*44+22+(r(4)-0.5)*18,R:ring?13+r(5)*8:5+r(5)*11,H:3+r(6)*8,ring,k:r(7)};}
  C.set(K,I);return I;}
function crPalm(c,wx,y,wz,k){const h=5+((k*4)|0),lx=Math.cos(k*20)*0.6,lz=Math.sin(k*20)*0.6;let x=wx,z=wz;
  for(let i=0;i<h;i++){x=wx+Math.round(lx*i*i/h);z=wz+Math.round(lz*i*i/h);WPG.set(c,x,y+i,z,B.JUNGLE_LOG);}
  const ty=y+h;WPG.set(c,x,ty,z,B.JUNGLE_LEAVES,true);
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<=3;i++)WPG.set(c,x+dx*i,ty-(i===3?1:0),z+dz*i,B.JUNGLE_LEAVES,true);
  if(k>0.5)WPG.set(c,x+1,ty-1,z,B.COCOA||B.JUNGLE_LEAVES,true);}
wpDef({id:'coral',cat:'nature',name:'珊瑚の群島',icon:'drop',
  desc:'あたたかく浅い、澄んだ海に小島が点々と浮かぶ。白い砂浜とヤシの木、輪になった環礁の内側には静かなラグーン。海の底には5色のサンゴ礁と光るシーピクルス、ときどき古い沈没船。色とりどりの熱帯魚の群れとウミガメが泳ぐ。',
  opts:[{k:'isles',label:'島の数',gen:1,def:'mid',vals:[['few','少ない'],['mid','ふつう'],['many','多い']]},
        {k:'clear',label:'海の透明度',def:'clear',vals:[['mid','ふつう'],['clear','澄んでいる'],['crystal','とても澄んでいる']]},
        {k:'fish',label:'魚の群れ',def:'mid',vals:[['few','少ない'],['mid','ふつう'],['many','多い']]}],
  biome:(w,x,z)=>crCol(w,x,z).land?BI.BEACH:BI.WARMOCEAN,
  spawn(w){const I=crIsle(w,0,0);for(let r=0;r<I.R;r++){const x=Math.round(I.x)+r,z=Math.round(I.z),q=crCol(w,x,z);if(q.land)return[x+0.5,q.top+1,z+0.5];}return[I.x,SEA+3,I.z];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,42),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,q=crCol(w,wx,wz);BL[bidx(x,0,z)]=B.BEDROCK;
      for(let y=1;y<=Math.max(q.top,SEA);y++){let id;
        if(y>q.top)id=B.WATER;else if(y>q.top-4){const inner=q.land&&q.top>SEA+1&&q.v>0.35;id=y===q.top&&inner?B.GRASS:inner&&y>q.top-3?B.DIRT:(n.noise2(wx/19,wz/19)>0.55&&!q.land?B.GRAVEL:B.SAND);}
        else if(y>q.top-7)id=B.SANDSTONE;else id=w.ore(wx,y,wz);BL[bidx(x,y,z)]=id;}
      if(!q.land){const depth=SEA-q.top,cr=n.noise2(wx/12,wz/12),f=hash2(wx,wz,s+1);
        if(depth>=3&&cr>0.15&&f<0.55){const k=(hash2(wx>>1,wz>>1,s+2)*5)|0,hh=1+((hash2(wx,wz,s+3)*Math.min(4,depth-1))|0);for(let i=1;i<=hh;i++)BL[bidx(x,q.top+i,z)]=B.CORAL_TUBE+((k+(i>2?1:0))%5);}
        else if(depth>=2&&f<0.012)BL[bidx(x,q.top+1,z)]=B.SEA_PICKLE;}
      else if(q.top+1<H){const f=hash2(wx,wz,s+4);if(q.v>0.35&&f<0.22)BL[bidx(x,q.top+1,z)]=f<0.03?B.FLOWER_PINK:B.TALLGRASS;}}
    // palms
    WPG.cells(c,44,8,(gx,gz)=>{const I=crIsle(w,gx,gz,wpWO(w,'isles'));if(!I)return;for(let tz=Math.floor(I.z-I.R);tz<=I.z+I.R;tz++)for(let tx=Math.floor(I.x-I.R);tx<=I.x+I.R;tx++){
      if(hash2(tx,tz,s+5)>0.03||!WPG.inChunk(c,tx,tz,4))continue;const q=crCol(w,tx,tz);if(!q.land||q.top<SEA+1||(gx===0&&gz===0&&Math.hypot(tx-I.x,tz-I.z)<3))continue;crPalm(c,tx,q.top+1,tz,hash2(tx,tz,s+6));}});
    // a wreck on the sea floor now and then
    WPG.cells(c,90,10,(gx,gz)=>{const r=k=>hash2(gx*3+k,gz*7+k,s+9);if(r(1)>0.5)return;const x0=gx*90+20+((r(2)*50)|0),z0=gz*90+20+((r(3)*50)|0),q=crCol(w,x0,z0);if(q.land||SEA-q.top<5)return;
      const along=r(4)<0.5,len=9,y0=q.top+1,PL=[B.OAK_P_SLAB,B.SPRUCE_PLANKS,B.SPRUCE_PLANKS,B.DARK_OAK_PLANKS];
      for(let i=0;i<len;i++)for(let j=-2;j<=2;j++)for(let yy=0;yy<3;yy++){const side=Math.abs(j)===2,bottom=yy===0;if(!side&&!bottom)continue;if(hash3(i,j,yy,s+10)<0.25)continue;
        const x=along?x0+i:x0+j,z=along?z0+j:z0+i;WPG.set(c,x,y0+yy-(i>len-3?1:0),z,PL[(hash3(i,j,yy,s+11)*4)|0]);}
      WPG.set(c,along?x0+3:x0,y0+1,along?z0:z0+3,B.SPRUCE_LOG);WPG.set(c,along?x0+3:x0,y0+2,along?z0:z0+3,B.SPRUCE_LOG);});
    c.spawns=[];},
  sky(b){b.zen=mixc(b.zen,[0.18,0.55,0.95],0.25*b.day);b.hor=mixc(b.hor,[0.7,0.93,0.98],0.35*b.day);b.dayLight=Math.min(1.1,b.dayLight*1.05);},
  fog(s,e,col){return[s*1.2,e,mixc(col,[0.78,0.94,0.98],0.3),0.7];},
  fogUnder(s,e,col){const c=wpOpt('coral','clear'),k=c==='crystal'?3.4:c==='clear'?2.4:1.4;return[1,Math.min(56,e*k),[0.1,0.42,0.55],0.4];},
  light(amb,lc){amb[1]*=1.06;amb[2]*=1.08;},
  tick(dt){const p=player.pos;
    if(player.headWater){if(Math.random()<dt*10)wpMote({r:14,dy:-4,hy:6,q:{tile:T.WP_BUBBLE,u:0,v:0,full:true,s:0.05+Math.random()*0.05,life:3,vy:1.2,wob:0.2,
      fn:(q,d)=>{wpDrift(q,d);if(world.getBlock(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z))!==B.WATER)q.life=0;}}});
      if(Math.random()<dt*14)wpMote({r:20,dy:-6,hy:8,q:{tile:T.WP_SPARK,u:0,v:0,full:true,glow:true,s:0.05,life:1.2,wob:0.6}});}
    CRT.t-=dt;if(CRT.t<=0){CRT.t=2.5+Math.random()*3;const near=world.biomeAt(Math.floor(p[0]),Math.floor(p[2]))===BI.BEACH;
      if(!player.headWater)wpSnd(null,[{n:1,buf:'pink',type:'lowpass',f:500,f2:1400,dur:2.4,g:near?0.09:0.04,a:0.9}],0.2);
      if(!player.headWater&&Math.random()<0.25&&skyState().day>0.5)wpSnd([p[0]+(Math.random()-0.5)*30,p[1]+12,p[2]+(Math.random()-0.5)*30],[{type:'triangle',f:1500,f2:1100,dur:0.18,g:0.04},{type:'triangle',f:1600,f2:1150,dur:0.2,g:0.04,at:0.25}],0.3);}},
  mobs(dt,sky){CRT.s-=dt;if(CRT.s>0)return;CRT.s=5;if(!gameRules.doMobSpawning)return;const fm=wpOpt('coral','fish'),cap=fm==='many'?28:fm==='few'?8:16;
    if(wpCount(m=>m.type==='wp_fish',40)<cap){for(let k=0;k<6;k++){const a=Math.random()*6.283,r=8+Math.random()*20,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r),c=world.getChunk(x>>4,z>>4);if(!c||!c.meshed)continue;
      let y=SEA-1;while(y>3&&world.getBlock(x,y-1,z)===B.WATER)y--;if(SEA-y<3||world.getBlock(x,SEA-1,z)!==B.WATER)continue;const yy=y+1+Math.random()*(SEA-y-2),n=4+((Math.random()*5)|0),col=(Math.random()*6)|0;
      for(let i=0;i<n;i++){const m=addMob('wp_fish',x+0.5+(Math.random()-0.5)*2,yy,z+0.5+(Math.random()-0.5)*2);if(m)m.wpCol=col;}break;}}
    if(wpCount(m=>m.type==='wp_seaturtle',60)<2&&Math.random()<0.4){const a=Math.random()*6.283,r=16+Math.random()*20,x=Math.floor(player.pos[0]+Math.cos(a)*r),z=Math.floor(player.pos[2]+Math.sin(a)*r);
      if(world.getBlock(x,SEA-1,z)===B.WATER&&world.getBlock(x,SEA-3,z)===B.WATER)addMob('wp_seaturtle',x+0.5,SEA-2,z+0.5);}},
});
const CRT={t:2,s:2};

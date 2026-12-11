// ================================================================ 統合MOD 1: 浮遊島の空 (Sky Islands)
// Islands hang in the sky above a sea of clouds. Each island is a dome of grass on top of a long, rocky underside
// that tapers to a point, with roots and vines hanging off it. Streams run to the edge and fall away as waterfalls.
// Small rocks drift between the islands, old pillars stand on a few of them. Far below the clouds lies a dark sea.
// Creatures: the sky whale, which swims slowly through the air, and the cloud lamb, which grazes on the islands.
MODHOOK.tex.push(()=>{
  P('WP_CLOUD_T',(x,y,r)=>{const v=hash3(x>>1,y>>1,5,6101);const c=v<0.25?[236,242,250]:v>0.8?[255,255,255]:[246,249,253];return[...tnz(c,r,6),226];});
  P('WP_WISP',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-7.5)*2.2)/7.5;return d<1&&hash3(x,y,7,5435)<(1-d)*0.8?[255,255,255,255]:CLEAR;});
  P('WP_MIST',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d<1&&hash3(x,y,7,5070)<(1-d)*0.87?[230,240,255,255]:CLEAR;});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_whale',{back:(x,y,r)=>{const v=hash3(x>>1,y,3,6111);return tnz(v<0.12?C(70,96,140):v>0.9?C(120,150,190):C(92,122,170),r,8);},
    belly:(x,y,r)=>tnz((y%3===0)?C(206,214,226):C(232,236,242),r,6),face:faceOf(C(92,122,170),C(20,24,40),{ey:4,ex:1,white:C(240,244,250)}),
    fin:(x,y,r)=>tnz(C(80,108,156),r,8),spot:(x,y,r)=>tnz(hash3(x>>1,y>>1,2,6112)<0.3?C(200,220,250):C(92,122,170),r,8)});
  tiles('wp_cloudsheep',{wool:(x,y,r)=>{const v=hash3(x>>1,y>>1,1,6121);return tnz(v<0.3?C(236,240,248):C(252,253,255),r,8);},
    face:faceOf(C(150,170,200),C(30,34,60),{ey:3,ex:1,white:C(240,244,255)}),skin:(x,y,r)=>tnz(C(150,170,200),r,8)});
  eggTex('wp_whale',[92,122,170],[232,236,242]);eggTex('wp_cloudsheep',[250,252,255],[150,170,200]);
});
MODHOOK.items.push(()=>{
  mk('WP_CLOUD','雲',{tiles:T.WP_CLOUD_T,solid:false,opaque:false,trans:true,sound:'wool',hard:0.2,drop:null,cat:'nature'});
});
MODHOOK.mobs.push(()=>{
  mdef('wp_whale','空クジラ',{hp:80,hw:2.6,hh:3.6,spd:2.2,kind:'passive',move:'none',model:'wp_whale',egg:false,drops:[[I.PRISMARINE_SHARD||I.FEATHER,1,3]],voice:'none',wpOnly:1});
  mdef('wp_cloudsheep','雲ヒツジ',{hp:8,hw:0.45,hh:1.1,spd:1.0,kind:'passive',move:'walk',model:'wp_cloudsheep',egg:false,drops:[[I.STRING,1,3],[I.FEATHER,0,1]],voice:'bleat',food:[I.WHEAT],wpOnly:1});
});
MODHOOK.model.wp_whale=(buf,m,fl,L)=>{const t=MT.wp_whale,R=mobRoot(m,2.2),sw=Math.sin(m.t*0.9)*0.12;
  // a long body in three parts that bend as it swims
  const B0=mChain(R,mT(0,14,0),mRX(Math.sin(m.t*0.45)*0.05));
  MB(buf,B0,-15,-13,-22,15,13,6,[t.back,t.back,t.back,t.belly,t.back,t.face],fl,L);
  MB(buf,B0,-14.5,-13.5,-21.5,14.5,-10,5.5,t.belly,fl,L);
  for(const s of[-1,1]){MB(buf,mChain(B0,mT(s*15,-6,-10),mRZ(s*(0.55+Math.sin(m.t*1.1)*0.25)),mRX(0.2)),s>0?0:-20,-1.2,-5,s>0?20:0,1.2,6,t.fin,fl,L);}
  for(const z of[-16,-8,0])MB(buf,B0,-6,13,z,6,14.6,z+4,t.spot,fl,L);
  const B1=mChain(B0,mT(0,0,6),mRY(sw),mRX(-sw*0.6));MB(buf,B1,-12,-10,0,12,10,20,[t.back,t.back,t.back,t.belly,t.back,t.back],fl,L);
  const B2=mChain(B1,mT(0,0,20),mRY(sw*1.4),mRX(-sw));MB(buf,B2,-7,-6,0,7,6,16,t.back,fl,L);
  const Fl=mChain(B2,mT(0,0,16),mRX(Math.sin(m.t*0.9+1)*0.35));MB(buf,Fl,-20,-1.2,0,20,1.2,10,t.fin,fl,L);MB(buf,Fl,-24,-1,6,24,1,12,t.fin,fl,L);};
MODHOOK.model.wp_cloudsheep=(buf,m,fl,L)=>{const t=MT.wp_cloudsheep,R=mobRoot(m,1),la=legSwing(m,0.7),bob=Math.sin(m.t*2)*0.6;
  MB(buf,R,-5,9+bob,-7,5,17+bob,7,t.wool,fl,L);MB(buf,R,-6,11+bob,-5,6,16+bob,5,t.wool,fl,L);MB(buf,R,-4,15+bob,-6,4,18.5+bob,5,t.wool,fl,L);
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*3,10,sz*4.5),mRX(la*sg)),-1.2,-10,-1.2,1.2,0,1.2,t.skin,fl,L);
  const H=headM(R,m,0,16+bob,-7);MB(buf,H,-3,-3,-6,3,3,0,F6(t.skin,t.face),fl,L);MB(buf,H,-4,1.5,-5,4,4,-1,t.wool,fl,L);
  for(const s of[-1,1])MB(buf,mChain(H,mT(s*3,1,-3),mRZ(s*0.9)),-0.6,0,-1,0.6,3,1,t.skin,fl,L);};

const SKY={cell:56};
function skyIsle(w,gx,gz){const K=gx*100003+gz,C=w._skyI||(w._skyI=new Map());if(C.has(K))return C.get(K);
  const s=(w.seed|0)+5101,r=k=>hash2(gx*7+k*31,gz*13-k*17,s);
  const many=wpWO(w,'isles'),p=many==='few'?0.5:many==='many'?0.97:0.78;
  let I=null;
  if(gx===0&&gz===0)I={x:28,z:28,R:17,Y:74,spawn:1};
  else if(r(1)<p)I={x:gx*SKY.cell+28+(r(2)-0.5)*24,z:gz*SKY.cell+28+(r(3)-0.5)*24,R:9+r(4)*(many==='many'?17:15),Y:Math.round(58+r(5)*42)};
  if(I){I.depth=Math.min(I.R*(0.95+r(6)*0.7),I.Y-44);I.k=r(7);I.fall=I.R>12&&r(8)<0.65;I.ruin=!I.spawn&&r(9)<0.24;I.flora=r(10);I.cherry=r(11)<0.22;I.fa=r(12)*6.283;}
  C.set(K,I);return I;}
function skyCol(w,I,wx,wz){const dx=wx+0.5-I.x,dz=wz+0.5-I.z,dist=Math.hypot(dx,dz);if(dist>I.R*1.25+1)return null;
  const n=WPG.N(w,1),a=Math.atan2(dz,dx);
  const rf=0.84+0.24*n.noise2(Math.cos(a)*1.4+I.k*40,Math.sin(a)*1.4+I.k*17)+0.07*n.noise2(wx/9,wz/9);
  const d=dist/(I.R*rf);if(d>=1)return null;
  const top=Math.round(I.Y+(1-d*d)*3.4+n.noise2(wx/14+I.k*9,wz/14)*2.2);
  const bot=Math.round(I.Y-1-Math.pow(1-d,0.6)*I.depth-Math.abs(n.noise2(wx/6,wz/6))*3);
  return{top,bot:Math.min(bot,top-2),d};}
function skyCherry(c,wx,y,wz,h){for(let i=0;i<h;i++)WPG.set(c,wx,y+i,wz,B.CHERRY_LOG);
  const cy=y+h;for(let dy=-2;dy<=2;dy++)for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){const q=dx*dx+dz*dz+dy*dy*1.8;if(q>11||(q>8&&hash3(wx+dx,cy+dy,wz+dz,77)<0.5))continue;WPG.set(c,wx+dx,cy+dy,wz+dz,B.CHERRY_LEAVES,true);}
  for(let k=0;k<6;k++){const dx=((hash2(wx,k,5)*7)|0)-3,dz=((hash2(wz,k,6)*7)|0)-3;WPG.set(c,wx+dx,cy-3,wz+dz,B.CHERRY_LEAVES,true);}}
wpDef({id:'sky',cat:'nature',name:'浮遊島の空',icon:'fly',
  desc:'雲の上に島が浮かぶ世界。島からは滝が流れ落ち、島の間を小さな岩が漂う。下は一面の雲海で、落ちると雲の下の暗い海へ。空クジラがゆっくり空を泳ぎ、雲ヒツジが島で草を食べている。',
  opts:[{k:'isles',label:'島の多さ',gen:1,def:'mid',vals:[['few','少ない'],['mid','ふつう'],['many','多い']]},
        {k:'wind',label:'風と雲のすじ',def:'mid',vals:[['off','なし'],['mid','ふつう'],['high','強い']]}],
  biome:()=>BI.MEADOW,
  spawn(w){const I=skyIsle(w,0,0),col=skyCol(w,I,Math.floor(I.x),Math.floor(I.z));return[Math.floor(I.x)+0.5,(col?col.top:I.Y)+1,Math.floor(I.z)+0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,nC=WPG.N(w,2),fx=[];
    // the dark sea below and the sea of clouds above it
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z;BL[bidx(x,0,z)]=B.BEDROCK;
      const fl=3+Math.round(2*nC.noise2(wx/40,wz/40));for(let y=1;y<=fl;y++)BL[bidx(x,y,z)]=y<fl?B.STONE:(hash2(wx,wz,31)<0.5?B.SAND:B.GRAVEL);
      for(let y=fl+1;y<=14;y++)BL[bidx(x,y,z)]=B.WATER;
      const cb=27+Math.round(nC.noise2(wx/31+50,wz/31)*2),ct=31+Math.round(3*nC.noise2(wx/23,wz/23)+2.2*nC.noise2(wx/7.5,wz/7.5));
      for(let y=cb;y<=ct;y++)BL[bidx(x,y,z)]=B.WP_CLOUD;}
    // islands
    const isles=[];WPG.cells(c,SKY.cell,44,(gx,gz)=>{const I=skyIsle(w,gx,gz);if(I&&I.x+I.R*1.3>bx-8&&I.x-I.R*1.3<bx+24&&I.z+I.R*1.3>bz-8&&I.z-I.R*1.3<bz+24)isles.push(I);});
    for(const I of isles)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,col=skyCol(w,I,wx,wz);if(!col)continue;
      for(let y=col.bot;y<=col.top;y++){let id;const fromTop=col.top-y;
        if(fromTop===0)id=I.cherry&&hash2(wx,wz,41)<0.25?B.MOSS:B.GRASS;else if(fromTop<3+((hash2(wx,wz,42)*2)|0))id=B.DIRT;
        else if(y<=col.bot+1)id=hash3(wx,y,wz,43)<0.45?B.TUFF:hash3(wx,y,wz,44)<0.5?B.CALCITE:B.STONE;else id=w.ore(wx,y,wz);
        BL[bidx(x,y,z)]=id;}
      // roots and vines hang from the underside
      const hr=hash2(wx,wz,45);if(hr<0.12)BL[bidx(x,col.bot-1,z)]=B.HANGING_ROOTS;
      else if(hr<0.19){const n=1+((hash2(wx,wz,46)*5)|0);for(let k=1;k<=n;k++)if(col.bot-k>36)BL[bidx(x,col.bot-k,z)]=B.CAVE_VINES;}
      // grass and flowers
      const fr=hash2(wx,wz,47);const y=col.top+1;if(y<H-1&&!BL[bidx(x,y,z)]){
        if(fr<0.28)BL[bidx(x,y,z)]=B.TALLGRASS;else if(fr<0.3)BL[bidx(x,y,z)]=[B.FLOWER_Y,B.ALLIUM,B.OXEYE,B.AZURE_BLUET,B.TULIP_P,B.FLOWER_B][(hash2(wx,wz,48)*6)|0];}}
    // trees, streams and waterfalls, old pillars (these reach over chunk edges, so they are worked out for every island near)
    for(const I of isles){const s=(w.seed|0)+(I.k*1e6|0);
      for(let tz=Math.floor(I.z-I.R);tz<=I.z+I.R;tz++)for(let tx=Math.floor(I.x-I.R);tx<=I.x+I.R;tx++){
        if(hash2(tx,tz,s+7)>0.016+I.flora*0.02||!WPG.inChunk(c,tx,tz,4))continue;const col=skyCol(w,I,tx,tz);if(!col||col.d>0.78||(I.spawn&&col.d<0.22))continue;
        if(I.cherry)skyCherry(c,tx,col.top+1,tz,4+((hash2(tx,tz,s+8)*2)|0));else WPG.tree(w,c,hash2(tx,tz,s+9)<0.35?1:0,tx,col.top+1,tz);}
      if(I.fall){const ca=Math.cos(I.fa),sa=Math.sin(I.fa);let rim=0;
        for(let r=0;r<I.R*1.4;r+=0.5){if(!skyCol(w,I,Math.floor(I.x+ca*r),Math.floor(I.z+sa*r)))break;rim=r;}
        for(let r=I.R*0.35;r<=rim;r+=0.5){const sx=Math.floor(I.x+ca*r),sz=Math.floor(I.z+sa*r),col=skyCol(w,I,sx,sz);if(!col)continue;
          WPG.set(c,sx,col.top,sz,B.WATER);WPG.set(c,sx,col.top+1,sz,0);WPG.set(c,sx,col.top+2,sz,0);}
        const fx0=Math.floor(I.x+ca*(rim+1)),fz0=Math.floor(I.z+sa*(rim+1)),lc=skyCol(w,I,Math.floor(I.x+ca*rim),Math.floor(I.z+sa*rim));
        if(lc){const len=Math.min(lc.top-36,18+Math.floor(I.k*24));for(let y=lc.top;y>lc.top-len;y--)if(WPG.get(c,fx0,y,fz0)===0)WPG.set(c,fx0,y,fz0,B.WATER);
          if(WPG.inChunk(c,fx0,fz0))fx.push([fx0+0.5,lc.top-len,fz0+0.5,lc.top]);}}
      if(I.ruin){const col0=skyCol(w,I,Math.floor(I.x),Math.floor(I.z));if(col0){
        for(let k=0;k<6;k++){const a=k/6*6.283+I.k,px=Math.floor(I.x+Math.cos(a)*I.R*0.42),pz=Math.floor(I.z+Math.sin(a)*I.R*0.42),col=skyCol(w,I,px,pz);if(!col)continue;
          const h=2+((hash2(px,pz,s+11)*4)|0);for(let y=1;y<=h;y++)WPG.set(c,px,col.top+y,pz,hash3(px,y,pz,s+12)<0.4?B.MOSSY_STONEBRICK:hash3(px,y,pz,s+13)<0.3?B.CRACKED_STONEBRICK:B.STONEBRICK);
          if(k%2===0&&h>=4)WPG.set(c,px,col.top+h+1,pz,B.LANTERN);}
        WPG.set(c,Math.floor(I.x),col0.top+1,Math.floor(I.z),B.CHISELED_STONEBRICK);WPG.set(c,Math.floor(I.x),col0.top+2,Math.floor(I.z),B.AMETHYST_CLUSTER);}}}
    // small rocks that float between the islands
    WPG.cells(c,28,6,(gx,gz)=>{const s=(w.seed|0)+919;if(hash2(gx,gz,s)>0.55)return;const ox=gx*28+hash2(gx,gz,s+1)*28,oz=gz*28+hash2(gx,gz,s+2)*28,oy=48+hash2(gx,gz,s+3)*60,r=1.2+hash2(gx,gz,s+4)*2.2;
      for(let y=Math.floor(oy-r);y<=oy+r;y++)for(let z=Math.floor(oz-r);z<=oz+r;z++)for(let x=Math.floor(ox-r);x<=ox+r;x++){const q=Math.hypot(x+0.5-ox,(y+0.5-oy)*1.5,z+0.5-oz);if(q>r)continue;
        WPG.set(c,x,y,z,y+1>oy+r*0.45&&q>r-1.2?B.MOSS:hash3(x,y,z,s+5)<0.2?B.TUFF:B.STONE,true);}});
    c.wpFx=fx;c.spawns=[];},
  sky(b){b.zen=[b.zen[0]*0.92,b.zen[1]*1.0,Math.min(1,b.zen[2]*1.08)];b.hor=mixc(b.hor,[0.86,0.92,1.0],0.35*b.day);b.dayLight=Math.min(1.08,b.dayLight*1.06);},
  fog(s,e,col){return[s*1.25,e,mixc(col,[0.9,0.94,1.0],0.3),0.6];},
  light(amb,lc){amb[0]*=1.08;amb[1]*=1.1;amb[2]*=1.14;},
  tick(dt){const p=player.pos,wind=wpOpt('sky','wind');
    // wisps of cloud blown past
    if(wind!=='off'&&p[1]>44&&Math.random()<dt*(wind==='high'?9:4)){const a=Math.sin(gameTime*0.02)*0.6,v=wind==='high'?9:5;
      wpMote({r:40,dy:-8,hy:22,q:{tile:T.WP_WISP,u:0,v:0,full:true,s:0.6+Math.random()*1.2,sy:0.25,life:5,vx:Math.cos(a)*v,vz:Math.sin(a)*v,wob:0.1}});}
    // mist and sound at the foot of the waterfalls
    SKYT.t-=dt;if(SKYT.t<=0){SKYT.t=0.15;const pcx=Math.floor(p[0])>>4,pcz=Math.floor(p[2])>>4;
      for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const c=world.getChunk(pcx+dx,pcz+dz);if(!c||!c.wpFx)continue;
        for(const f of c.wpFx){const d=Math.hypot(f[0]-p[0],f[2]-p[2]);if(d>48)continue;
          for(let i=0;i<2;i++)particles.push({x:f[0]+(Math.random()-0.5)*2,y:f[1]+Math.random()*2,z:f[2]+(Math.random()-0.5)*2,vx:(Math.random()-0.5)*1.2,vy:-0.4-Math.random(),vz:(Math.random()-0.5)*1.2,life:1.6,tile:T.WP_MIST,u:0,v:0,full:true,s:0.5+Math.random()*0.5,fn:wpDrift,t:0,wob:0.3});
          if(d<30&&Math.random()<0.25)wpSnd([f[0],(f[1]+f[3])/2,f[2]],[{n:1,buf:'pink',type:'bandpass',f:700+Math.random()*500,q:0.6,dur:0.6,g:0.05*(1-d/30),a:0.15}],0.4);}}}
    // gusts of wind high up
    SKYT.g-=dt;if(SKYT.g<=0){SKYT.g=5+Math.random()*9;if(wind!=='off'&&p[1]>50)wpSnd(null,[{n:1,buf:'brown',type:'lowpass',f:300,f2:900,dur:2.6,g:wind==='high'?0.16:0.09,a:0.9}],0.2);}
    // the whales swim on their own slow paths through the air
    for(const m of mobs){if(m.type!=='wp_whale'||m.deathT>0)continue;if(m.wpH===undefined){m.wpH=m.pos[1];m.wpTurn=0;}
      m.wpTurn=Math.sin(m.t*0.07+m.uid)*0.12;m.yaw+=m.wpTurn*dt;const v=m.hurtT>0?5:2.2;
      const nx=m.pos[0]+Math.sin(m.yaw)*v*dt,nz=m.pos[2]-Math.cos(m.yaw)*v*dt,ny=m.wpH+Math.sin(m.t*0.3)*2;
      let blocked=false;for(const yy of[0,3,5])if(SOLID[world.getBlock(Math.floor(nx+Math.sin(m.yaw)*5),Math.floor(ny+yy),Math.floor(nz-Math.cos(m.yaw)*5))])blocked=true;
      if(blocked){m.yaw+=dt*1.2;m.wpH+=dt*2;}else{m.pos[0]=nx;m.pos[2]=nz;}m.pos[1]+=(ny-m.pos[1])*Math.min(1,dt);m.walk+=dt;
      if(Math.random()<dt*0.04)wpSnd(m.pos,[{type:'sine',f:180,f2:120,dur:2.2,g:0.12,a:0.5,vib:3,vibd:12},{type:'sine',f:240,f2:170,dur:1.8,g:0.06,a:0.4,at:0.3}],0.8);}},
  mobs(dt,sky){SKYT.s-=dt;if(SKYT.s>0)return;SKYT.s=6;if(!gameRules.doMobSpawning)return;const p=player.pos;
    if(wpCount(m=>m.type==='wp_whale',160)<2&&Math.random()<0.5){const a=Math.random()*6.283,r=60+Math.random()*30,x=p[0]+Math.cos(a)*r,z=p[2]+Math.sin(a)*r,y=clamp(p[1]+12+Math.random()*24,58,108);
      if(!world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z))){const m=addMob('wp_whale',x,y,z);if(m)m.yaw=Math.atan2(-Math.cos(a),-Math.sin(a))+Math.PI/2*(Math.random()-0.5);}}
    if(wpCount(m=>m.type==='wp_cloudsheep',60)<5){const q=wpGroundNear(14,40,(x,y,z)=>world.getBlock(x,y-1,z)===B.GRASS);if(q){const n=1+((Math.random()*3)|0);for(let i=0;i<n;i++)addMob('wp_cloudsheep',q[0]+(Math.random()-0.5)*2,q[1],q[2]+(Math.random()-0.5)*2,{baby:Math.random()<0.2});}}},
});
const SKYT={t:0,g:3,s:2};

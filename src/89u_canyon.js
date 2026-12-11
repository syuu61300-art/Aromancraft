// ================================================================ 統合MOD 5: 大峡谷 (The Great Canyon)
// A high, dry tableland of red sand cut by deep winding canyons. The canyon walls step down in terraces and show
// bands of coloured rock; a thin river runs along the bottom, and here and there it widens into a green oasis
// with palms. Rock pillars stand alone on the plain and in the canyons; a natural arch spans a canyon now and then.
// Sandstorms blow across the top. Creatures: the scorpion (stings) and the vulture (circles overhead).
MODHOOK.tex.push(()=>{
  P('WP_SAND_P',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[214,150,90,Math.round(220*(1-d))];});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_scorp',{body:(x,y,r)=>tnz(((x+y)>>1)%3===0?C(120,70,36):C(160,100,50),r,8),face:faceOf(C(150,92,46),C(10,8,6),{ey:2,ex:2}),sting:(x,y,r)=>tnz(C(60,30,20),r,8)});
  tiles('wp_vulture',{body:(x,y,r)=>tnz(hash3(x,y>>1,1,6611)<0.3?C(40,32,30):C(62,50,44),r,8),neck:(x,y,r)=>tnz(C(200,130,120),r,8),face:faceOf(C(200,130,120),C(10,10,10),{ey:3,ex:1}),ruff:(x,y,r)=>tnz(C(226,220,206),r,6),beak:(x,y,r)=>C(220,200,150)});
  eggTex('wp_scorp',[160,100,50],[60,30,20]);eggTex('wp_vulture',[62,50,44],[200,130,120]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_scorp','サソリ',{hp:12,hw:0.45,hh:0.4,spd:1.5,kind:'hostile',dmg:3,move:'walk',fx:['poison',0,5],model:'wp_scorp',egg:false,drops:[[I.SPIDER_EYE,0,1],[I.STRING,0,1]],voice:'hiss',wpOnly:1});
  mdef('wp_vulture','ハゲワシ',{hp:10,hw:0.45,hh:0.8,spd:2.6,kind:'passive',move:'none',model:'wp_vulture',egg:false,drops:[[I.FEATHER,1,3]],voice:'none',wpOnly:1});
});
MODHOOK.model.wp_scorp=(buf,m,fl,L)=>{const t=MT.wp_scorp,R=mobRoot(m,1),la=Math.sin(m.walk*2.4)*0.5*m.walkAmp,atk=m.ai&&m.ai.atk<0.4?1:0;
  MB(buf,R,-3.5,2,-5,3.5,5,4,F6(t.body,t.face),fl,L);
  for(const s of[-1,1])for(let i=0;i<4;i++)MB(buf,mChain(R,mT(s*3.5,3,-3+i*2),mRZ(s*(0.5+(i%2?la:-la)))),s>0?0:-4,-0.4,-0.4,s>0?4:0,0.4,0.4,t.sting,fl,L);
  for(const s of[-1,1]){const A=mChain(R,mT(s*2.5,3.5,-5),mRY(s*0.5));MB(buf,A,-0.8,-0.8,-4,0.8,0.8,0,t.body,fl,L);MB(buf,mChain(A,mT(0,0,-4),mRY(-s*0.9)),-1.4,-1,-3,1.4,1.2,0,t.body,fl,L);}
  let Tl=mChain(R,mT(0,4,4));for(let i=0;i<5;i++){Tl=mChain(Tl,mRX(-0.5-atk*0.25+Math.sin(m.t*2+i)*0.05));MB(buf,Tl,-1.1+i*0.1,-1,0,1.1-i*0.1,1,2.6,i===4?t.sting:t.body,fl,L);Tl=mChain(Tl,mT(0,0,2.6));}
  MB(buf,Tl,-0.5,-0.5,0,0.5,0.5,1.8,t.sting,fl,L);};
MODHOOK.model.wp_vulture=(buf,m,fl,L)=>{const t=MT.wp_vulture,R=mobRoot(m,1.4),fl2=Math.sin(m.t*2)*0.15;
  MB(buf,R,-3,1,-4,3,6,4,t.body,fl,L);MB(buf,R,-2.6,5.5,-4.5,2.6,7,-2,t.ruff,fl,L);
  const H=mChain(R,mT(0,6,-4),mRX(0.4));MB(buf,H,-0.8,0,-3,0.8,1.6,0,t.neck,fl,L);MB(buf,mChain(H,mT(0,0.6,-3)),-1.3,-0.4,-2.6,1.3,1.8,0,F6(t.neck,t.face),fl,L);MB(buf,mChain(H,mT(0,0.6,-5.6)),-0.4,-0.2,-1.4,0.4,1,0,t.beak,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3,5,0),mRZ(s*(0.05+fl2))),s>0?0:-16,-0.4,-3,s>0?16:0,0.4,3.5,t.body,fl,L);
  MB(buf,R,-2,3,4,2,4,9,t.body,fl,L);};

const CY_BANDS=[B.TERRA_RED,B.TERRA_ORANGE,B.TERRACOTTA,B.TERRA_YELLOW,B.TERRA_ORANGE,B.TERRA_WHITE,B.TERRA_BROWN,B.TERRA_ORANGE,B.RED_SANDSTONE,B.TERRA_RED,B.TERRA_YELLOW];
function cyBand(w,y,wx,wz){const n=WPG.N(w,51),off=Math.round(n.noise2(wx/80,wz/80)*2);return CY_BANDS[(((y+off)%CY_BANDS.length)+CY_BANDS.length)%CY_BANDS.length];}
function cyCol(w,wx,wz){const n=WPG.N(w,52),deep=wpWO(w,'depth')==='deep';
  const plat=SEA+(deep?40:30)+Math.round(WPG.fbm(n,wx,wz,3,1/140)*6);
  const ch=Math.abs(n.noise2(wx/150+3,wz/150-7)+0.25*n.noise2(wx/40,wz/40)),ch2=Math.abs(n.noise2(wx/90-11,wz/90+5));
  const c=Math.min(ch,ch2*1.3+0.04),wid=0.11;   // distance to the nearest canyon
  if(c>=wid)return{top:plat,floor:false,c};
  const f=c/wid,steps=5,lv=Math.floor(Math.pow(f,0.8)*steps)/steps;   // terraces down the walls
  const floorY=SEA+1;const top=Math.round(floorY+(plat-floorY)*lv+(f<0.18?0:Math.round(n.noise2(wx/9,wz/9))));
  return{top,floor:f<0.18,river:c<0.012,oasis:c<0.03&&n.noise2(wx/60+40,wz/60)>0.45,c};}
wpDef({id:'canyon',cat:'nature',name:'大峡谷',icon:'rock',
  desc:'赤い砂の高原を、深く曲がりくねった峡谷が切り裂く。段々になった谷の壁には色とりどりの地層の縞。谷底には細い川が流れ、ところどころヤシの茂るオアシスに。平原や谷には岩の柱が立ち、天然のアーチが谷にかかる。上では砂嵐が吹く。サソリとハゲワシがいる。',
  opts:[{k:'depth',label:'谷の深さ',gen:1,def:'mid',vals:[['mid','深い'],['deep','とても深い']]},
        {k:'storm',label:'砂嵐',def:'some',vals:[['off','なし'],['some','ときどき'],['often','よく']]},
        {k:'scorp',label:'サソリ',def:'on',vals:[['on','出る'],['off','出ない']]}],
  biome:(w,x,z)=>cyCol(w,x,z).floor?BI.SAVANNA:BI.BADLANDS,
  spawn(w){for(let r=0;r<300;r+=3)for(let k=0;k<12;k++){const a=k/12*6.283,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r),q=cyCol(w,x,z);if(q.c>0.16)return[x+0.5,q.top+1,z+0.5];}return[0.5,SEA+40,0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,53),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,q=cyCol(w,wx,wz);BL[bidx(x,0,z)]=B.BEDROCK;
      for(let y=1;y<=q.top;y++){let id;
        if(y<SEA-6)id=w.ore(wx,y,wz);else if(y===q.top)id=q.floor?(q.oasis?B.GRASS:B.RED_SAND):q.c>=0.11?(n.noise2(wx/23,wz/23)>0.5?B.COARSE_DIRT:B.RED_SAND):B.RED_SAND;
        else if(y>q.top-3&&q.c>=0.11)id=B.RED_SANDSTONE;else id=cyBand(w,y,wx,wz);BL[bidx(x,y,z)]=id;}
      if(q.river||(q.oasis&&q.c<0.045)){BL[bidx(x,q.top,z)]=B.WATER;if(q.top-1>0)BL[bidx(x,q.top-1,z)]=B.SAND;}
      const f=hash2(wx,wz,s+1),y=q.top+1;if(y>=H)continue;
      if(q.oasis&&!q.river){if(f<0.2)BL[bidx(x,y,z)]=B.TALLGRASS;else if(f<0.24&&q.c<0.05)for(let i=0;i<3;i++)BL[bidx(x,y+i,z)]=B.SUGARCANE;}
      else if(f<0.012&&!q.river){const h=2+((hash2(wx,wz,s+2)*2)|0);for(let i=0;i<h;i++)BL[bidx(x,y+i,z)]=B.CACTUS;}
      else if(f<0.04)BL[bidx(x,y,z)]=B.DEAD_BUSH;}
    // rock pillars
    WPG.cells(c,26,4,(gx,gz)=>{const r=k=>hash2(gx*7+k,gz*3-k,s+5);if(r(1)>0.3)return;const px=gx*26+((r(2)*22)|0),pz=gz*26+((r(3)*22)|0),q=cyCol(w,px,pz),rad=1+r(4)*2.2,h=8+((r(5)*24)|0);
      for(let y=q.top+1;y<=q.top+h;y++){const rr=rad*(y>q.top+h-3?0.7:1)+(y<q.top+3?0.8:0);for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(dx*dx+dz*dz<=rr*rr)WPG.set(c,px+dx,y,pz+dz,y===q.top+h?B.RED_SAND:cyBand(w,y,px,pz));}});
    // natural arches over the canyon
    WPG.cells(c,70,40,(gx,gz)=>{const r=k=>hash2(gx*13+k,gz*17-k,s+8);if(r(1)>0.35)return;const ax=gx*70+((r(2)*60)|0),az=gz*70+((r(3)*60)|0),q=cyCol(w,ax,az);if(!q.floor)return;
      const ang=r(4)*3.14,ca=Math.cos(ang),sa=Math.sin(ang),span=22,top=SEA+26+((r(5)*8)|0);
      for(let i=-span;i<=span;i++){const t=i/span,y=Math.round(top-(1-Math.sqrt(1-t*t))*14),px=Math.round(ax+ca*i),pz=Math.round(az+sa*i);
        for(let k=-1;k<=1;k++)for(let yy=0;yy<3;yy++){const qx=px+Math.round(-sa*k),qz=pz+Math.round(ca*k);if(cyCol(w,qx,qz).top>=y+yy)continue;WPG.set(c,qx,y+yy,qz,yy===2?B.RED_SAND:cyBand(w,y+yy,qx,qz));}}});
    // palms at the oases
    for(let z=-3;z<19;z++)for(let x=-3;x<19;x++){const wx=bx+x,wz=bz+z;if(hash2(wx,wz,s+9)>0.03)continue;const q=cyCol(w,wx,wz);if(!q.oasis||q.river||q.c<0.02)continue;crPalm(c,wx,q.top+1,wz,hash2(wx,wz,s+10));}
    c.spawns=[];},
  sky(b){b.hor=mixc(b.hor,[0.98,0.8,0.6],0.3*b.day);b.zen=mixc(b.zen,[0.3,0.5,0.85],0.2*b.day);b.dayLight=Math.min(1.1,b.dayLight*1.05);b.sunset=Math.min(1,b.sunset*1.4);},
  fog(s,e,col){const st=CYT.st;return[s*(1-0.85*st),e*(1-0.62*st),mixc(col,[0.86,0.62,0.4],0.25+0.6*st),1+st*4];},
  light(amb,lc){amb[0]*=1.1;amb[1]*=1.0;amb[2]*=0.86;lc[0]*=1.05;lc[2]*=0.92;},
  tick(dt){const p=player.pos,o=wpOpt('canyon','storm'),top=p[1]>SEA+18&&world.skyAt(Math.floor(p[0]),Math.floor(p[1]+1.6),Math.floor(p[2]))>0.5;
    // sandstorms come and go
    CYT.t-=dt;if(CYT.t<=0){CYT.on=!CYT.on&&o!=='off'&&Math.random()<(o==='often'?0.7:0.4);CYT.t=CYT.on?40+Math.random()*60:90+Math.random()*120;}
    const want=CYT.on&&top?1:0;CYT.st+=clamp(want-CYT.st,-dt*0.15,dt*0.15);
    if(CYT.st>0.05&&Math.random()<dt*60*CYT.st){const a=gameTime*0.03;wpMote({r:22,dy:-2,hy:6,q:{tile:T.WP_SAND_P,u:0,v:0,full:true,s:0.05+Math.random()*0.06,life:1.6,vx:Math.cos(a)*11,vz:Math.sin(a)*11,vy:0.3,wob:0.4}});}
    CYT.g-=dt;if(CYT.g<=0){CYT.g=CYT.st>0.3?1.5+Math.random()*2:7+Math.random()*9;if(top)wpSnd(null,[{n:1,buf:'pink',type:'bandpass',f:900,f2:1800,q:0.6,dur:2.5,g:0.03+0.14*CYT.st,a:0.8}],0.1);}
    // vultures circle far above
    for(const m of mobs){if(m.type!=='wp_vulture'||m.deathT>0)continue;if(!m.wpC){m.wpC=[m.pos[0],m.pos[1],m.pos[2]];m.wpA=Math.random()*6.28;}m.wpA+=dt*0.35;
      const r=14,nx=m.wpC[0]+Math.cos(m.wpA)*r,nz=m.wpC[2]+Math.sin(m.wpA)*r;m.yaw=Math.atan2(nx-m.pos[0],-(nz-m.pos[2]));m.pos[0]=nx;m.pos[2]=nz;m.pos[1]=m.wpC[1]+Math.sin(m.wpA*0.5)*2;m.bRoll=-0.35;}},
  mobs(dt,sky){CYT.s-=dt;if(CYT.s>0)return;CYT.s=7;if(!gameRules.doMobSpawning)return;
    if(wpCount(m=>m.type==='wp_vulture',90)<3){const a=Math.random()*6.283,x=player.pos[0]+Math.cos(a)*30,z=player.pos[2]+Math.sin(a)*30;const c=world.getChunk(Math.floor(x)>>4,Math.floor(z)>>4);if(c){const y=Math.max(c.hmap[((Math.floor(z)&15)<<4)|(Math.floor(x)&15)],SEA+30)+18;addMob('wp_vulture',x,y,z);}}
    if(wpOpt('canyon','scorp')==='on'&&difficulty>0&&wpCount(m=>m.type==='wp_scorp',50)<(sky.day<0.4?4:2)){const q=wpGroundNear(18,36,(x,y,z)=>[B.RED_SAND,B.SAND,B.COARSE_DIRT].includes(world.getBlock(x,y-1,z)));if(q)addMob('wp_scorp',q[0],q[1],q[2]);}},
});
const CYT={t:30,on:false,st:0,g:3,s:2};

// ================================================================ 統合MOD 3: 氷河とオーロラ (Glaciers and Aurora)
// A frozen sea broken by open leads of dark water, icebergs drifting in it, and glaciers rising from it in
// stepped ice cliffs, cut by deep crevasses and hollowed into blue ice caves. Ice spikes stand on the glaciers.
// Snow falls often and turns into blizzards; on clear nights curtains of aurora wave across the sky.
// Creatures: the polar bear (leave it alone) and the snow hare (quick to run).
MODHOOK.tex.push(()=>{
  // particles are drawn without blending, so the soft curtain is made of scattered pixels (dithered): thick at the
  // bottom edge, thinning out upwards and to the sides, in vertical rays
  const band=(c)=>(x,y,r)=>{const fx=Math.abs(x-7.5)/8,ray=0.55+0.45*Math.sin(x*1.9+hash3(x,0,0,6302)*3),a=Math.pow(1-fx,1.2)*Math.pow(y/15,0.9)*ray;
    return hash3(x,y,1,6301)<a*1.15?[Math.min(255,c[0]+(15-y)*4),Math.min(255,c[1]+(15-y)*2),c[2],255]:CLEAR;};
  P('WP_AUR_G',band([90,255,160]));P('WP_AUR_T',band([80,220,255]));P('WP_AUR_P',band([200,110,255]));
  P('WP_SNOWF',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[250,252,255,Math.round(240*(1-d*d))];});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_pbear',{body:(x,y,r)=>{const v=hash3(x>>1,y,1,6311);return tnz(v<0.2?C(220,220,210):v>0.85?C(250,250,246):C(238,238,230),r,6);},face:faceOf(C(236,236,228),C(16,16,16),{ey:3,ex:1}),snout:(x,y,r)=>tnz(C(214,212,200),r,6),nose:(x,y,r)=>C(24,24,24)});
  tiles('wp_hare',{body:(x,y,r)=>tnz(hash3(x>>1,y>>1,2,6321)<0.2?C(230,232,236):C(250,250,252),r,6),face:faceOf(C(248,248,250),C(20,20,24),{ey:3,ex:1}),ear:(x,y,r)=>y<4?C(40,40,44):C(246,246,250)});
  eggTex('wp_pbear',[238,238,230],[180,180,170]);eggTex('wp_hare',[250,250,252],[40,40,44]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_pbear','シロクマ',{hp:36,hw:0.7,hh:1.4,spd:1.3,kind:'neutral',dmg:6,move:'walk',model:'wp_pbear',egg:false,drops:[[I.COD,0,2],[I.LEATHER,1,2]],voice:'moo',food:[I.COD,I.SALMON].filter(x=>x!==undefined),wpOnly:1});
  mdef('wp_hare','ユキウサギ',{hp:5,hw:0.25,hh:0.5,spd:2.4,kind:'passive',move:'hop',model:'wp_hare',egg:false,drops:[[I.RABBIT||I.LEATHER,0,1]],voice:'squeak',food:[I.CARROT].filter(x=>x!==undefined),wpOnly:1});
});
MODHOOK.model.wp_pbear=(buf,m,fl,L)=>{const t=MT.wp_pbear,P={bw:14,bh:13,bl:24,ll:10,lw:5,hw:8,hh:7,hd:8,hy:20,hz:-12};const{R,H}=anQuad(buf,m,fl,L,P,t);
  MB(buf,H,-2.5,-3.5,-11,2.5,0.5,-8,t.snout,fl,L);MB(buf,H,-1,-1,-11.4,1,0.5,-11,t.nose,fl,L);MB(buf,H,-4.5,3.5,-3,-2.5,5.5,-1.5,t.body,fl,L);MB(buf,H,2.5,3.5,-3,4.5,5.5,-1.5,t.body,fl,L);
  MB(buf,R,-7,19,-9,7,24,6,t.body,fl,L);};
MODHOOK.model.wp_hare=(buf,m,fl,L)=>{const t=MT.wp_hare,R=mobRoot(m,1),hop=m.onGround?0:0.6;
  const Bd=mChain(R,mT(0,3,0),mRX(-hop*0.4));MB(buf,Bd,-2.5,0,-4,2.5,5,4,t.body,fl,L);
  for(const s of[-1,1]){MB(buf,mChain(R,mT(s*2,3,2.5),mRX(0.4-hop)),-1,-3,-2,1,0,3,t.body,fl,L);MB(buf,mChain(R,mT(s*1.5,3,-3),mRX(hop*0.6)),-0.7,-3,-0.7,0.7,0,0.7,t.body,fl,L);}
  const H=headM(Bd,m,0,5,-3.5);MB(buf,H,-2,-1,-3.5,2,3,0.5,F6(t.body,t.face),fl,L);
  for(const s of[-1,1])MB(buf,mChain(H,mT(s*1.1,3,-0.5),mRX(0.25+Math.sin(m.t*3+s)*0.1)),-0.7,0,-0.4,0.7,6,0.4,t.ear,fl,L);
  MB(buf,Bd,-1,2,4,1,4,5.5,t.body,fl,L);};

function glCol(w,wx,wz){const n=WPG.N(w,31),hi=wpWO(w,'height')==='high'?34:22;
  const base=WPG.fbm(n,wx,wz,4,1/170)+0.2*Math.max(0,1-Math.hypot(wx,wz)/90),m=smooth(0.02,0.3,base);
  if(m<=0){const depth=Math.round(6+12*smooth(0,-0.4,base)+2*n.noise2(wx/11,wz/11));return{land:false,top:SEA,floor:SEA-depth};}
  const raw=m*hi+n.noise2(wx/37,wz/37)*3,top=SEA+1+Math.floor(raw/4)*4+Math.round(smooth(0.4,1,(raw%4)/4)*3);
  return{land:true,top,floor:SEA-8,crev:Math.abs(n.noise2(wx/46+9,wz/46-4))<0.028&&m>0.3};}
function glBerg(w,gx,gz){const s=(w.seed|0)+6401,r=k=>hash2(gx*13+k*41,gz*29-k*7,s);if(r(1)>0.55)return null;
  const x=gx*36+18+(r(2)-0.5)*16,z=gz*36+18+(r(3)-0.5)*16;if(glCol(w,Math.floor(x),Math.floor(z)).land)return null;return{x,z,R:3+r(4)*5,h:4+r(5)*12,k:r(6)};}
wpDef({id:'glacier',cat:'nature',name:'氷河とオーロラ',icon:'snow',
  desc:'凍った海と、その上にそびえる段々の氷河。割れ目の水路には氷山が浮かび、氷河には深いクレバスと青い氷の洞窟がある。雪がよく降り、ときどき吹雪に。晴れた夜には空いっぱいにオーロラがゆらめく。シロクマとユキウサギが住む。',
  opts:[{k:'height',label:'氷河の高さ',gen:1,def:'mid',vals:[['mid','ふつう'],['high','高い']]},
        {k:'storm',label:'吹雪',def:'some',vals:[['off','なし'],['some','ときどき'],['often','よく']]},
        {k:'aurora',label:'オーロラ',def:'mid',vals:[['off','なし'],['mid','ふつう'],['high','強い']]}],
  biome:(w,x,z)=>glCol(w,x,z).land?BI.SNOWY:BI.FROZENOCEAN,
  spawn(w){for(let r=0;r<200;r+=2)for(let k=0;k<12;k++){const a=k/12*6.283,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r),q=glCol(w,x,z);if(q.land&&!q.crev&&q.top<SEA+20)return[x+0.5,q.top+2,z+0.5];}return[0.5,SEA+2,0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,32),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,q=glCol(w,wx,wz);BL[bidx(x,0,z)]=B.BEDROCK;
      if(!q.land){for(let y=1;y<=q.floor;y++)BL[bidx(x,y,z)]=y===q.floor?(hash2(wx,wz,s+1)<0.5?B.GRAVEL:B.CLAY):w.ore(wx,y,wz);
        for(let y=q.floor+1;y<=SEA;y++)BL[bidx(x,y,z)]=B.WATER;
        const ic=n.noise2(wx/26,wz/26)+0.35*n.noise2(wx/7,wz/7);if(ic>-0.12)BL[bidx(x,SEA,z)]=ic>0.45?B.PACKED_ICE:B.ICE;
        if(ic>0.5&&hash2(wx,wz,s+2)<0.5)BL[bidx(x,SEA+1,z)]=B.SNOW_LAYER;continue;}
      for(let y=1;y<=q.top;y++){let id;
        if(y<SEA-9)id=w.ore(wx,y,wz);else if(y>=q.top-1)id=B.SNOW;
        else{const v=n.noise3(wx/9,y/6,wz/9);id=v>0.42?B.BLUE_ICE:v<-0.5?B.ICE:B.PACKED_ICE;}
        BL[bidx(x,y,z)]=id;}
      if(hash2(wx,wz,s+3)<0.55&&q.top+1<H)BL[bidx(x,q.top+1,z)]=B.SNOW_LAYER;
      if(q.crev){for(let y=q.top+1;y>SEA-4;y--)BL[bidx(x,y,z)]=y<=SEA-3?B.WATER:0;}
      else for(let y=SEA+3;y<q.top-3;y++)if(n.noise3(wx/14+40,y/8,wz/14)>0.58)BL[bidx(x,y,z)]=0;   // blue ice caves
      if(hash2(wx,wz,s+4)<0.006&&!q.crev)BL[bidx(x,q.top+1,z)]=B.POWDER_SNOW;}
    // icebergs in the open water
    WPG.cells(c,36,10,(gx,gz)=>{const G=glBerg(w,gx,gz);if(!G)return;const r=Math.ceil(G.R+1);
      for(let z=Math.floor(G.z-r);z<=G.z+r;z++)for(let x=Math.floor(G.x-r);x<=G.x+r;x++){if(!WPG.inChunk(c,x,z))continue;const d=Math.hypot(x+0.5-G.x,z+0.5-G.z)/G.R+0.15*n.noise2(x/3,z/3);if(d>1)continue;
        const top=Math.round(SEA+G.h*Math.pow(1-d,1.4)),bot=Math.round(SEA-G.h*1.3*(1-d*d)-1);
        for(let y=bot;y<=top;y++)WPG.set(c,x,y,z,y===top&&top>SEA+1?B.SNOW:n.noise3(x/4,y/4,z/4)>0.45?B.BLUE_ICE:B.PACKED_ICE);}});
    // ice spikes on the glaciers
    WPG.cells(c,18,2,(gx,gz)=>{const r=k=>hash2(gx*5+k,gz*9-k,s+7);if(r(1)>0.16)return;const x=gx*18+((r(2)*16)|0),z=gz*18+((r(3)*16)|0),q=glCol(w,x,z);if(!q.land||q.crev)return;
      const h=8+((r(4)*16)|0),rad=r(5)<0.4?1:0;for(let y=1;y<=h;y++){const rr=y<h*0.4?rad:0;for(let dz=-rr;dz<=rr;dz++)for(let dx=-rr;dx<=rr;dx++)if(dx*dx+dz*dz<=rr*rr+0.5)WPG.set(c,x+dx,q.top+y,z+dz,B.PACKED_ICE);}});
    c.spawns=[];},
  sky(b){const st=weather.rain;b.zen=mixc(b.zen,[0.36,0.55,0.86],0.3*b.day);b.hor=mixc(b.hor,[0.82,0.9,0.98],0.4*b.day);
    if(b.day<0.4&&wpOpt('glacier','aurora')!=='off'){const k=(0.4-b.day)/0.4*(1-st);b.zen=mixc(b.zen,[0.03,0.12,0.12],0.5*k);b.hor=mixc(b.hor,[0.05,0.14,0.16],0.4*k);}
    b.dayLight=Math.max(b.dayLight,0.2);},
  fog(s,e,col){const st=weather.rain*(wpOpt('glacier','storm')==='off'?0.3:1);return[s*(1-0.85*st),e*(1-0.6*st),mixc(col,[0.86,0.9,0.96],0.3+0.5*st),1+st*3];},
  light(amb,lc){amb[2]*=1.12;amb[0]*=0.96;},
  tick(dt){const p=player.pos,sky=skyState(),storm=wpOpt('glacier','storm');
    // the weather here leans to snow, and with blizzards
    if(storm==='often'&&weather.kind==='clear'&&weather.t>240)weather.t=240;if(storm==='off'&&weather.kind!=='clear'&&weather.t>60)weather.t=60;
    if(weather.rain>0.55&&storm!=='off'&&Math.random()<dt*40*weather.rain){const a=gameTime*0.05;
      wpMote({r:22,dy:-3,hy:8,q:{tile:T.WP_SNOWF,u:0,v:0,full:true,s:0.04+Math.random()*0.04,life:2,vx:Math.cos(a)*9,vz:Math.sin(a)*9,vy:-2,wob:0.5}});}
    GLT.w-=dt;if(GLT.w<=0){GLT.w=weather.rain>0.5?2+Math.random()*3:9+Math.random()*12;wpSnd(null,[{n:1,buf:'pink',type:'bandpass',f:500,f2:1300,q:0.8,dur:3.2,g:0.04+0.12*weather.rain,a:1.2}],0.1);}
    // aurora: tall glowing curtains far above, waving slowly
    const au=wpOpt('glacier','aurora');if(au!=='off'&&sky.day<0.3&&weather.rain<0.4){const k=(0.3-sky.day)/0.3,N=au==='high'?220:140;
      GLT.a-=dt;while(GLT.a<=0&&GLT.n<N){GLT.a+=0.012;GLT.n++;const band=Math.floor(Math.random()*3),u=(Math.random()*2-1),ang=GLT.dir+band*0.5;
        // each band is a long, gently curving ribbon across the sky; its pieces are tall soft strips that overlap
        const ca=Math.cos(ang),sa=Math.sin(ang),R=26+band*9,bend=Math.sin(u*2.2+band)*8;
        const cx=p[0]+ca*(R+bend)-sa*u*48,cz=p[2]+sa*(R+bend)+ca*u*48;
        particles.push({x:cx,y:p[1]+30+band*7+Math.sin(u*3+band)*3,z:cz,vx:0,vy:0,vz:0,life:6+Math.random()*5,tile:[T.WP_AUR_G,T.WP_AUR_T,T.WP_AUR_P][band===2&&Math.random()<0.7?2:Math.random()<0.65?0:1],u:0,v:0,full:true,glow:true,s:(3.2+Math.random()*2.2)*(0.4+0.6*k),sy:2.6+Math.random(),t:Math.random()*6,
          fn:(q,dt2)=>{q.t+=dt2;q.x+=Math.sin(q.t*0.35+q.z*0.04)*0.9*dt2;q.z+=Math.cos(q.t*0.27+q.x*0.04)*0.9*dt2;if(q.life<0.2&&!q.d){q.d=1;GLT.n=Math.max(0,GLT.n-1);}}});}
      GLT.dir+=dt*0.004;}},
  mobs(dt,sky){GLT.s-=dt;if(GLT.s>0)return;GLT.s=8;if(!gameRules.doMobSpawning)return;
    if(wpCount(m=>m.type==='wp_pbear',70)<2&&Math.random()<0.5){const q=wpGroundNear(20,40,(x,y,z)=>[B.SNOW,B.SNOW_LAYER,B.PACKED_ICE,B.ICE].includes(world.getBlock(x,y-1,z))||world.getBlock(x,y,z)===B.SNOW_LAYER);if(q){addMob('wp_pbear',q[0],q[1],q[2]);if(Math.random()<0.5)addMob('wp_pbear',q[0]+1,q[1],q[2],{baby:true});}}
    if(wpCount(m=>m.type==='wp_hare',50)<4){const q=wpGroundNear(10,30);if(q)addMob('wp_hare',q[0],q[1],q[2]);}},
});
const GLT={w:4,a:0,n:0,s:3,dir:Math.random()*6.28};
// the hare runs from you
XMOD_TICK.push(dt=>{if(!world||state!=='play'||!world.wtype)return;for(const m of mobs){if(m.type!=='wp_hare'||m.deathT>0||m.tame)continue;if(Math.hypot(m.pos[0]-player.pos[0],m.pos[2]-player.pos[2])<7&&!player.sneak)m.ai.flee=Math.max(m.ai.flee,2);}});

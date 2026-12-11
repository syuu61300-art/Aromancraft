// ================================================================ 統合MOD 2: 大樹海 (The Great Forest)
// A low, mossy land under giant trees 40–60 blocks tall. Each giant stands on flaring roots; its branches spread
// into wide layers of leaves, and plank walkways with rails run from tree to tree high above the ground.
// The floor is dim and green: moss, ferns, mushrooms, still pools, mist. Fireflies come out at dusk.
// Creatures: the forest owl (flies at night and perches on branches) and the moss turtle (slow, on the floor).
MODHOOK.tex.push(()=>{
  P('WP_FIREFLY',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[220,255,120,Math.round(255*Math.pow(1-d,1.6))];});
  P('WP_SPORE',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[200,230,190,Math.round(120*(1-d))];});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_owl',{body:(x,y,r)=>{const v=hash3(x,y>>1,1,6201);return tnz(v<0.3?C(120,92,62):v>0.85?C(196,170,130):C(150,118,80),r,8);},
    belly:(x,y,r)=>tnz((x+y)%3===0?C(170,140,100):C(226,210,180),r,6),face:faceOf(C(200,180,150),C(20,16,10),{ey:3,ex:1,white:C(250,200,60)}),beak:(x,y,r)=>C(70,60,50)});
  tiles('wp_turtle',{shell:(x,y,r)=>{const v=hash3(x>>1,y>>1,2,6211);return tnz(v<0.35?C(80,120,50):v<0.7?C(96,140,60):C(130,110,70),r,8);},
    skin:(x,y,r)=>tnz(C(120,130,90),r,8),face:faceOf(C(120,130,90),C(14,14,10),{ey:3,ex:1}),moss:(x,y,r)=>tnz(hash3(x,y,3,6212)<0.5?C(90,150,60):C(70,120,44),r,10)});
  eggTex('wp_owl',[150,118,80],[226,210,180]);eggTex('wp_turtle',[96,140,60],[120,130,90]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_owl','モリフクロウ',{hp:8,hw:0.3,hh:0.7,spd:2.2,kind:'passive',move:'fly',model:'wp_owl',egg:false,drops:[[I.FEATHER,1,2]],voice:'none',food:[I.WHEAT_SEEDS||I.SEEDS].filter(x=>x!==undefined),wpOnly:1});
  mdef('wp_turtle','コケガメ',{hp:16,hw:0.5,hh:0.6,spd:0.45,kind:'passive',move:'walk',model:'wp_turtle',egg:false,drops:[[B.MOSS,1,2]],voice:'none',food:[I.APPLE],wpOnly:1});
});
MODHOOK.model.wp_owl=(buf,m,fl,L)=>{const t=MT.wp_owl,R=mobRoot(m,1),fly=!m.onGround,flap=fly?Math.sin(m.t*13)*1.1:0.05;
  MB(buf,R,-3,1.5,-2.5,3,9,2.5,[t.body,t.body,t.body,t.body,t.body,t.belly],fl,L);
  const H=headM(R,m,0,9,0);MB(buf,H,-3.2,0,-3,3.2,5,2.5,F6(t.body,t.face),fl,L);MB(buf,H,-0.6,1.2,-3.8,0.6,2.6,-3,t.beak,fl,L);
  for(const s of[-1,1])MB(buf,H,s*2.2-0.5,5,-1,s*2.2+0.5,6.5,0.5,t.body,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*3,8,0),mRZ(s*(fly?0.4+flap:0.08))),s>0?0:-7,-6.5,-2,s>0?1:0,0,2,t.body,fl,L);
  for(const s of[-1,1])MB(buf,mChain(R,mT(s*1.2,0,0)),-0.5,0,-0.8,0.5,1.5,0.8,t.beak,fl,L);};
MODHOOK.model.wp_turtle=(buf,m,fl,L)=>{const t=MT.wp_turtle,R=mobRoot(m,1),la=legSwing(m,0.5);
  MB(buf,R,-6,3,-7,6,9,7,t.shell,fl,L);MB(buf,R,-4.5,9,-5,4.5,11,5,t.shell,fl,L);MB(buf,R,-3,11,-3,3,12,3,t.moss,fl,L);
  for(let i=0;i<3;i++){const x=((hash2(m.uid,i,1)*8)|0)-4,z=((hash2(m.uid,i,2)*8)|0)-4;MB(buf,R,x-0.5,11,z-0.5,x+0.5,13.5,z+0.5,t.moss,fl,L);}
  for(const[sx,sz,sg]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]])MB(buf,mChain(R,mT(sx*5,3,sz*5),mRX(la*sg)),-1.5,-3,-1.5,1.5,0.5,1.5,t.skin,fl,L);
  const H=headM(R,m,0,5,-7);MB(buf,H,-2,-1.5,-4,2,2,0,F6(t.skin,t.face),fl,L);MB(buf,R,-1,4,7,1,5,9,t.skin,fl,L);};

function fgGround(w,wx,wz){const n=WPG.N(w,21);return Math.round(SEA+7+WPG.fbm(n,wx,wz,4,1/90)*9+n.noise2(wx/23,wz/23)*2);}
function fgTree(w,gx,gz){const K=gx*100003+gz,C=w._fgT||(w._fgT=new Map());if(C.has(K))return C.get(K);
  const s=(w.seed|0)+6301,r=k=>hash2(gx*11+k*37,gz*7-k*19,s),big=wpWO(w,'size')==='huge';
  let T=null;if(r(1)<0.78&&!(Math.abs(gx*22+11)<14&&Math.abs(gz*22+11)<14)){
    const x=gx*22+11+Math.round((r(2)-0.5)*10),z=gz*22+11+Math.round((r(3)-0.5)*10);
    T={x,z,rad:2.4+r(4)*(big?2.0:1.3),h:Math.round(36+r(5)*(big?30:20)),k:r(6),wood:r(7)<0.6?0:1};T.g=fgGround(w,x,z);T.top=Math.min(H-12,T.g+T.h);}
  C.set(K,T);return T;}
const FG_WOOD=[[B.DARK_OAK_LOG,B.DARK_OAK_LEAVES],[B.SPRUCE_LOG,B.JUNGLE_LEAVES]];
wpDef({id:'forest',cat:'nature',name:'大樹海',icon:'leaf',
  desc:'高さ40〜60マスの巨木が立ち並ぶ深い森。根元は大きく張り出し、枝の上には木と木をつなぐ板の道がある。地面はコケとシダに覆われ、薄暗く霧が出る。夕方からはホタルが舞い、夜はモリフクロウが飛ぶ。コケガメが地面をのんびり歩いている。',
  opts:[{k:'size',label:'巨木の大きさ',gen:1,def:'big',vals:[['big','大きい'],['huge','とても大きい']]},
        {k:'fly',label:'ホタル',def:'mid',vals:[['off','なし'],['mid','ふつう'],['many','多い']]},
        {k:'mist',label:'霧',def:'mid',vals:[['low','薄い'],['mid','ふつう'],['high','濃い']]}],
  biome:()=>BI.FOREST,
  spawn(w){for(let r=0;r<40;r++)for(let k=0;k<8;k++){const a=k/8*6.283,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r);const g=fgGround(w,x,z);if(g>SEA+1)return[x+0.5,g+1,z+0.5];}return[0.5,SEA+10,0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,22),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,g=fgGround(w,wx,wz);BL[bidx(x,0,z)]=B.BEDROCK;
      const pat=n.noise2(wx/17,wz/17);
      for(let y=1;y<=Math.max(g,SEA);y++){let id;
        if(y>g)id=B.WATER;else if(y===g)id=g<=SEA?(pat>0?B.MUD:B.CLAY):pat>0.35?B.PODZOL:pat>0.05?B.MOSS:pat>-0.3?B.GRASS:B.ROOTED_DIRT;
        else if(y>g-4)id=pat>0.35?B.DIRT:B.ROOTED_DIRT;else id=w.ore(wx,y,wz);BL[bidx(x,y,z)]=id;}
      if(g>SEA){const f=hash2(wx,wz,s+1),y=g+1;
        if(f<0.16)BL[bidx(x,y,z)]=B.FERN;else if(f<0.2){BL[bidx(x,y,z)]=B.FERN;}else if(f<0.34)BL[bidx(x,y,z)]=B.MOSS_CARPET;else if(f<0.37)BL[bidx(x,y,z)]=hash2(wx,wz,s+2)<0.5?B.MUSH_B:B.MUSH_R;
        else if(f<0.38)BL[bidx(x,y,z)]=B.LILY_VALLEY;}}
    // the giants: roots, trunk, branches, layers of leaves; and the walkways between them
    WPG.cells(c,22,30,(gx,gz)=>{const T=fgTree(w,gx,gz);if(!T)return;if(Math.abs(T.x-bx-8)>30||Math.abs(T.z-bz-8)>30)return;const[LOG,LEAF]=FG_WOOD[T.wood],R=T.rad;
      for(let y=T.g-3;y<T.top;y++){const rr=R*(1-0.35*(y-T.g)/T.h)+(y<T.g+3?(T.g+3-y)*0.5:0);
        for(let dz=-Math.ceil(rr);dz<=rr;dz++)for(let dx=-Math.ceil(rr);dx<=rr;dx++)if(dx*dx+dz*dz<=rr*rr)WPG.set(c,T.x+dx,y,T.z+dz,LOG);}
      for(let k=0;k<5;k++){const a=k/5*6.283+T.k*3,ca=Math.cos(a),sa=Math.sin(a),len=4+((hash2(T.x,k,9)*4)|0);
        for(let i=0;i<=len;i++){const rx=Math.round(T.x+ca*(R+i)),rz=Math.round(T.z+sa*(R+i)),hh=Math.round((1-i/len)*5);for(let y=T.g-2;y<=T.g+hh;y++)WPG.set(c,rx,y,rz,LOG);}}
      const layers=3+((T.k*2)|0);
      for(let L=0;L<layers;L++){const ly=Math.round(T.g+T.h*(0.55+0.45*L/(layers-1))),lr=(L===layers-1?6:11-L*1.5)*(R/3);
        for(let k=0;k<4;k++){const a=k/4*6.283+L*0.8+T.k*5,ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<lr*0.8;i++)WPG.set(c,Math.round(T.x+ca*(R+i)),ly-1+Math.round(i*0.15),Math.round(T.z+sa*(R+i)),LOG);}
        for(let dy=-1;dy<=1;dy++){const rr=lr*(dy===0?1:0.75);for(let dz=-Math.ceil(rr);dz<=rr;dz++)for(let dx=-Math.ceil(rr);dx<=rr;dx++){const q=dx*dx+dz*dz;if(q>rr*rr)continue;
          const wx=T.x+dx,wz=T.z+dz;if(q>(rr-1.5)*(rr-1.5)&&hash3(wx,ly+dy,wz,s+3)<0.45)continue;WPG.set(c,wx,ly+dy,wz,LEAF,true);
          if(dy===-1&&hash2(wx,wz,s+4+L)<0.05){const vl=2+((hash2(wx,wz,s+5)*6)|0);for(let v=1;v<=vl;v++)WPG.set(c,wx,ly-1-v,wz,B.CAVE_VINES,true);}}}}
      // walkway to the east and the south neighbour, a third of the way up
      for(const[nx,nz]of[[gx+1,gz],[gx,gz+1]]){const U=fgTree(w,nx,nz);if(!U||hash2(gx*3+nx,gz*5+nz,s+6)>0.7)continue;
        const wy=Math.round(Math.min(T.g,U.g)+Math.min(T.h,U.h)*0.38),dx=U.x-T.x,dz=U.z-T.z,len=Math.hypot(dx,dz),steps=Math.ceil(len*2);
        for(let i=0;i<=steps;i++){const f=i/steps,px=T.x+dx*f,pz=T.z+dz*f,sag=Math.round(Math.sin(f*Math.PI)*-1.5),ix=Math.round(px),iz=Math.round(pz);
          if(Math.hypot(px-T.x,pz-T.z)<T.rad+0.5||Math.hypot(px-U.x,pz-U.z)<U.rad+0.5)continue;
          WPG.set(c,ix,wy+sag,iz,B.SPRUCE_P_SLAB,true);const ox=Math.round(-dz/len),oz=Math.round(dx/len);
          if(i%2===0){WPG.set(c,ix+ox,wy+sag+1,iz+oz,B.SPRUCE_FENCE,true);WPG.set(c,ix-ox,wy+sag+1,iz-oz,B.SPRUCE_FENCE,true);}
          if(i%14===7)WPG.set(c,ix+ox,wy+sag+2,iz+oz,B.LANTERN,true);}
        // a ladder up the trunk to the walkway
        const ux=dx/len,uz=dz/len,lx=T.x+Math.round(ux*(T.rad+1)),lz=T.z+Math.round(uz*(T.rad+1)),V=BLOCKS[B.LADDER].vars||[B.LADDER,B.LADDER,B.LADDER,B.LADDER],lad=Math.abs(ux)>Math.abs(uz)?(ux>0?V[1]:V[0]):(uz>0?V[3]:V[2]);
        for(let y=fgGround(w,lx,lz)+1;y<=wy;y++)WPG.set(c,lx,y,lz,lad,true);}});
    c.spawns=[];},
  sky(b){b.dayLight*=0.93;b.hor=mixc(b.hor,[0.62,0.74,0.62],0.25*b.day);},
  fog(s,e,col){const m=wpOpt('forest','mist'),k=m==='high'?0.45:m==='low'?0.85:0.62,u=player.pos[1]<SEA+30?1:0.6;
    return[s*k*u*0.7,e*(0.75+0.25*k),mixc(col,[0.42,0.52,0.4],0.35),1.8];},
  light(amb,lc){amb[0]*=0.85;amb[1]*=0.95;amb[2]*=0.82;},
  tick(dt){const p=player.pos,sky=skyState(),dusk=1-sky.day,f=wpOpt('forest','fly');
    if(f!=='off'&&dusk>0.25&&Math.random()<dt*(f==='many'?26:12)*dusk)
      wpMote({r:30,dy:-1,hy:6,q:{tile:T.WP_FIREFLY,u:0,v:0,full:true,glow:true,s:0.05+Math.random()*0.03,life:4+Math.random()*3,vx:(Math.random()-0.5)*0.6,vz:(Math.random()-0.5)*0.6,vy:(Math.random()-0.5)*0.3,wob:0.6}});
    if(Math.random()<dt*3)wpMote({r:20,dy:-2,hy:8,q:{tile:T.WP_SPORE,u:0,v:0,full:true,s:0.04,life:6,vy:-0.15,wob:0.3}});
    FGT.t-=dt;if(FGT.t<=0){FGT.t=4+Math.random()*8;const a=Math.random()*6.283,q=[p[0]+Math.cos(a)*14,p[1]+10,p[2]+Math.sin(a)*14];
      if(sky.day>0.5){sfx.bird&&sfx.bird(q,Math.random());}else if(Math.random()<0.5){sfx.owl&&sfx.owl(q);}
      else wpSnd(q,[{type:'sawtooth',f:90,f2:70,dur:0.9,g:0.04,bp:400,q:3,a:0.3}],0.6);}},
  mobs(dt,sky){FGT.s-=dt;if(FGT.s>0)return;FGT.s=7;if(!gameRules.doMobSpawning)return;
    if(sky.day<0.5&&wpCount(m=>m.type==='wp_owl',60)<3){const q=wpGroundNear(10,30);if(q)addMob('wp_owl',q[0],q[1]+8,q[2]);}
    if(wpCount(m=>m.type==='wp_turtle',60)<3){const q=wpGroundNear(12,36,(x,y,z)=>[B.MOSS,B.PODZOL,B.GRASS,B.ROOTED_DIRT].includes(world.getBlock(x,y-1,z)));if(q)addMob('wp_turtle',q[0],q[1],q[2],{baby:Math.random()<0.25});}},
});
const FGT={t:3,s:2};

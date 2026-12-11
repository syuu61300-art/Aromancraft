// ================================================================ 統合MOD 8 (horror): 赤い月 (The Red Moon)
// A dead land of grey hills under falling ash: bare white trees, black rock ridges, piles of bones, dry riverbeds,
// burnt-out ruins, stone circles. By day the sky is a dim orange haze. At night a huge red moon rises, and with it
// come the hordes.
// Horror mobs:
//   灰の亡者 (Ash Ghouls) — come in waves from the dark every night, more each night, fast and relentless.
//     At dawn they crumble back into ash.
//   月喰い (the Moon Eater) — every third night, a giant walks with the horde. Slow, but its blows are terrible.
MODHOOK.tex.push(()=>{
  P('WP_ASH',(x,y,r)=>{const d=Math.hypot(x-7.5,(y-7.5)*1.4)/7.5;return d>1?CLEAR:hash3(x,y,1,7001)<0.5?[60,58,56,220]:[150,146,140,200];});
  P('WP_EMBER',(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5)/7.5;return d>1?CLEAR:[255,90,40,Math.round(255*(1-d))];});
  const C=(r,g,b)=>[r,g,b];
  tiles('wp_ghoul',{skin:(x,y,r)=>{const v=hash3(x,y,2,7011);return tnz(v<0.2?C(70,68,66):v>0.85?C(150,146,140):C(112,108,104),r,8);},
    face:(x,y,r)=>{const eye=y===3&&(x===2||x===5),m=y>=5&&y<=6&&x>=2&&x<=5;return eye?C(255,40,20):m?C(20,10,10):tnz(C(104,100,96),r,6);},rib:(x,y,r)=>tnz(y%2?C(60,58,56):C(130,126,120),r,6)});
  tiles('wp_eater',{skin:(x,y,r)=>tnz(hash3(x>>1,y>>1,3,7021)<0.3?C(46,40,40):C(70,60,58),r,8),
    face:(x,y,r)=>{const eye=(y===2||y===3)&&(x===1||x===2||x===5||x===6),m=y>=5&&x>=1&&x<=6;return eye?C(255,30,10):m?(x%2?C(230,220,200):C(30,8,8)):tnz(C(70,60,58),r,6);},
    crack:(x,y,r)=>hash3(x,y,4,7022)<0.12?C(255,80,30):tnz(C(56,48,46),r,8)});
  eggTex('wp_ghoul',[112,108,104],[255,40,20]);eggTex('wp_eater',[70,60,58],[255,80,30]);
});
MODHOOK.mobs.push(()=>{
  mdef('wp_ghoul','灰の亡者',{hp:22,hw:0.3,hh:1.9,spd:1.35,kind:'hostile',dmg:4,move:'walk',sight:34,model:'wp_ghoul',egg:false,drops:[[I.BONE,0,2],[I.GUNPOWDER||I.COAL,0,1]],voice:'rattle',horror:1,wpOnly:1});
  mdef('wp_eater','月喰い',{hp:140,hw:0.9,hh:4.2,spd:0.85,kind:'hostile',dmg:11,move:'walk',sight:40,model:'wp_eater',egg:false,drops:[[I.BONE,4,8],[I.DIAMOND,1,2],[I.IRON_INGOT,2,5]],voice:'growl',horror:1,wpOnly:1});
});
MODHOOK.model.wp_ghoul=(buf,m,fl,L)=>{const t=MT.wp_ghoul,R=mobRoot(m,1),la=legSwing(m,0.9),lunge=m.ai&&m.ai.atk<0.3?1:0;
  const Bd=mChain(R,mT(0,12,0),mRX(0.35+lunge*0.3));MB(buf,Bd,-3.5,0,-1.8,3.5,11,1.8,[t.rib,t.rib,t.skin,t.skin,t.skin,t.rib],fl,L);
  for(const s of[-1,1]){MB(buf,mChain(R,mT(s*1.8,12,0),mRX(la*s)),-1.2,-12,-1.2,1.2,0,1.2,t.skin,fl,L);
    MB(buf,mChain(Bd,mT(s*4.6,10,0),mRX(-1.3-lunge*0.4+la*s*0.3),mRZ(s*0.1)),-1,-13,-1,1,0,1,t.skin,fl,L);}
  const H=headM(Bd,m,0,11,-0.5,0.2);MB(buf,H,-3.2,0,-3.4,3.2,6.6,3.2,F6(t.skin,t.face),fl,L);};
MODHOOK.model.wp_eater=(buf,m,fl,L)=>{const t=MT.wp_eater,R=mobRoot(m,2.2),la=legSwing(m,0.5),sl=m.wpSlam>0?1:0;
  const Bd=mChain(R,mT(0,13,0),mRX(0.25+sl*0.4));MB(buf,Bd,-6,0,-3.5,6,14,3.5,[t.crack,t.crack,t.skin,t.skin,t.crack,t.skin],fl,L);MB(buf,Bd,-7,9,-4,7,14,4,t.skin,fl,L);
  for(const s of[-1,1]){MB(buf,mChain(R,mT(s*3,13,0),mRX(la*s)),-2,-13,-2,2,0,2,t.skin,fl,L);
    MB(buf,mChain(Bd,mT(s*8,13,0),mRX(sl?-2.4:-0.4+la*s*0.4),mRZ(s*0.15)),-2,-17,-2,2,0,2,t.crack,fl,L);}
  const H=headM(Bd,m,0,14,-1,0.3);MB(buf,H,-4,0,-4,4,7,3.5,F6(t.skin,t.face),fl,L);for(const s of[-1,1])MB(buf,mChain(H,mT(s*3.5,6,0),mRZ(s*-0.5)),-0.6,0,-0.6,0.6,5,0.6,t.skin,fl,L);};

function rmGround(w,wx,wz){const n=WPG.N(w,81);return Math.round(SEA+6+WPG.fbm(n,wx,wz,4,1/110)*15+Math.abs(n.noise2(wx/31,wz/31))*4);}
wpDef({id:'redmoon',cat:'horror',name:'赤い月',icon:'fire',
  desc:'灰の降る枯れた丘。白く枯れた木、黒い岩の尾根、骨の山、干上がった川、焼け落ちた廃墟、石の環。昼はくすんだ橙色の空。夜になると巨大な赤い月が昇り、群れがやってくる。[[fire|#ff6040]] 灰の亡者：毎晩、闇から波のように押し寄せ、夜ごとに数が増える。夜明けに灰へ還る。3晩に一度は巨人「月喰い」も現れる。',
  opts:[{k:'horde',label:'群れの多さ',def:'mid',vals:[['low','少ない'],['mid','ふつう'],['high','多い']]},
        {k:'ash',label:'灰',def:'mid',vals:[['low','少し'],['mid','ふつう'],['high','たくさん']]},
        {k:'eater',label:'月喰い',def:'on',vals:[['on','出る'],['off','出ない']]}],
  noVanilla:true,biome:()=>BI.SAVANNA,
  spawn(w){for(let r=0;r<80;r+=2)for(let k=0;k<8;k++){const a=k/8*6.283,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r),g=rmGround(w,x,z);if(g>SEA+2)return[x+0.5,g+1,z+0.5];}return[0.5,SEA+10,0.5];},
  gen(w,c){const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,n=WPG.N(w,82),s=w.seed|0;
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=bx+x,wz=bz+z,g=rmGround(w,wx,wz),pat=n.noise2(wx/18,wz/18),ridge=1-Math.abs(n.noise2(wx/60+20,wz/60));BL[bidx(x,0,z)]=B.BEDROCK;
      const river=Math.abs(n.noise2(wx/130-9,wz/130+3))<0.025;const gg=river?g-2:g;
      for(let y=1;y<=gg;y++){let id;if(y===gg)id=river?B.PACKED_MUD:ridge>0.93?B.BASALT:pat>0.4?B.POWDER_LIGHT_GRAY:pat>0?B.COARSE_DIRT:pat>-0.4?B.GRAVEL:B.PODZOL;
        else if(y>gg-3)id=ridge>0.93?B.BASALT:B.DIRT;else id=w.ore(wx,y,wz);BL[bidx(x,y,z)]=id;}
      if(ridge>0.96){const hh=1+((hash2(wx,wz,s+1)*4)|0);for(let i=1;i<=hh;i++)BL[bidx(x,gg+i,z)]=B.BASALT;}
      const f=hash2(wx,wz,s+2);if(gg+1<H&&!river&&ridge<=0.96){if(f<0.05)BL[bidx(x,gg+1,z)]=B.DEAD_BUSH;else if(f<0.058)BL[bidx(x,gg+1,z)]=B.CRIMSON_ROOTS;else if(f<0.061)BL[bidx(x,gg+1,z)]=B.WITHER_ROSE;}}
    // white dead trees
    WPG.cells(c,11,4,(gx,gz)=>{const r=k=>hash2(gx*5+k,gz*9+k,s+3);if(r(1)>0.5)return;const tx=gx*11+((r(2)*10)|0),tz=gz*11+((r(3)*10)|0),g=rmGround(w,tx,tz),h=4+((r(4)*7)|0),L=r(5)<0.5?B.PALE_OAK_LOG:B.STRIP_DARK_OAK_LOG;
      for(let y=1;y<=h;y++)WPG.set(c,tx,g+y,tz,L);for(let k=0;k<2+((r(6)*3)|0);k++){const a=r(7+k)*6.283,by=g+2+((r(10+k)*(h-2))|0);for(let i=1;i<=2+((r(13+k)*3)|0);i++)WPG.set(c,tx+Math.round(Math.cos(a)*i),by+Math.round(i*0.7),tz+Math.round(Math.sin(a)*i),L,true);}});
    // bone piles, stone circles, burnt ruins
    WPG.cells(c,40,10,(gx,gz)=>{const r=k=>hash2(gx*13+k,gz*7-k,s+20);const kind=r(1),x0=gx*40+((r(2)*30)|0),z0=gz*40+((r(3)*30)|0);
      if(kind<0.25){for(let i=0;i<14;i++){const x=x0+((r(10+i)*6)|0)-3,z=z0+((r(30+i)*6)|0)-3,g=rmGround(w,x,z);WPG.set(c,x,g+1+((r(50+i)*2)|0),z,B.BONE_BLOCK);WPG.set(c,x,g+1,z,B.BONE_BLOCK);}}
      else if(kind<0.4){const g0=rmGround(w,x0,z0);for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.round(x0+Math.cos(a)*6),z=Math.round(z0+Math.sin(a)*6),g=rmGround(w,x,z),hh=2+((r(60+i)*3)|0);for(let y=1;y<=hh;y++)WPG.set(c,x,g+y,z,B.P_BLACKSTONE||B.BLACKSTONE);}
        WPG.set(c,x0,g0+1,z0,B.SOUL_CAMPFIRE);}
      else if(kind<0.6){const g0=rmGround(w,x0,z0);for(let dz=-3;dz<=3;dz++)for(let dx=-4;dx<=4;dx++){const edge=Math.abs(dx)===4||Math.abs(dz)===3;if(!edge)continue;const hh=((r(70+dx*7+dz)*4)|0);
        for(let y=0;y<hh;y++)WPG.set(c,x0+dx,g0+1+y,z0+dz,hash3(dx,y,dz,s+21)<0.4?B.CRACKED_PB_BRICKS:B.BLACKSTONE);}
        for(let i=0;i<3;i++)WPG.set(c,x0-2+i*2,g0+1,z0,B.STRIP_DARK_OAK_LOG);}});
    c.spawns=[];},
  sky(b){const night=1-b.day;b.zen=mixc(mixc(b.zen,[0.5,0.36,0.3],0.55*b.day),[0.16,0.01,0.01],0.85*night);b.hor=mixc(mixc(b.hor,[0.66,0.44,0.32],0.6*b.day),[0.32,0.04,0.02],0.9*night);
    b.dayLight=Math.max(0.16,b.dayLight*0.75);b.tint=mixc(b.tint,[1.0,0.55,0.5],0.6*night);WPMOON.col=[1.4,0.16,0.07];WPMOON.size=2.4;},
  fog(s,e,col){return[s*0.5,e*0.85,col,2.2];},
  light(amb,lc){const n=1-skyState().day;amb[0]=Math.max(amb[0],0.09*n);amb[1]*=0.6;amb[2]*=0.55;lc[0]*=1.3;lc[1]*=0.5;lc[2]*=0.45;},
  vignette:()=>0.25+0.35*(1-skyState().day),
  tick(dt){const p=player.pos,sky=skyState(),a=wpOpt('redmoon','ash'),k=a==='high'?40:a==='low'?6:16;
    if(Math.random()<dt*k)wpMote({r:26,dy:4,hy:8,q:{tile:T.WP_ASH,u:0,v:0,full:true,s:0.04+Math.random()*0.04,life:6,vy:-0.9,vx:0.3,wob:0.5,land:true}});
    if(sky.day<0.3&&Math.random()<dt*4)wpMote({r:22,dy:-2,hy:6,q:{tile:T.WP_EMBER,u:0,v:0,full:true,glow:true,s:0.03,life:3,vy:0.6,wob:0.4}});
    // dusk: the moon rises
    const night=sky.day<0.25,nIdx=Math.floor(dayTime+0.5);
    if(night&&!RMT.night){RMT.night=true;RMT.wave=6;RMT.n=nIdx;RMT.eater=wpOpt('redmoon','eater')==='on'&&(nIdx%3===2);
      wpTelop(RMT.eater?'赤い月が昇る……月喰いが目を覚ました':'赤い月が昇る……','#ff4a3a');wpFlash('140,0,0',0.6);
      wpSnd(null,[{type:'sawtooth',f:55,f2:52,dur:5,g:0.2,bp:200,q:3,a:1.5},{type:'sawtooth',f:82,f2:78,dur:5,g:0.12,bp:260,q:3,a:1.6}],0.6);}
    if(!night&&RMT.night){RMT.night=false;// dawn: the horde turns to ash
      for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(m.type==='wp_ghoul'||m.type==='wp_eater'){puff(m.pos[0],m.pos[1]+1,m.pos[2],16,0.1);for(let j=0;j<10;j++)particles.push({x:m.pos[0],y:m.pos[1]+Math.random()*m.hh,z:m.pos[2],vx:(Math.random()-0.5)*2,vy:Math.random()*2,vz:(Math.random()-0.5)*2,life:2,tile:T.WP_ASH,u:0,v:0,full:true,s:0.08,smoke:true});mobs.splice(i,1);}}
      if(RMT.n>=0)wpTelop('夜が明けた','#ffd7a0');}
    RMT.howl-=dt;if(RMT.howl<=0){RMT.howl=night?10+Math.random()*14:30+Math.random()*30;const a2=Math.random()*6.283;
      wpSnd([p[0]+Math.cos(a2)*30,p[1]+4,p[2]+Math.sin(a2)*30],night?[{type:'sawtooth',f:180,f2:120,dur:2.2,g:0.1,bp:500,q:4,vib:5,vibd:15,a:0.6}]:[{n:1,buf:'brown',type:'lowpass',f:200,dur:3,g:0.08,a:1}],0.8);}
    for(const m of mobs){if(m.deathT>0)continue;if(m.type==='wp_ghoul'&&Math.random()<dt*2)particles.push({x:m.pos[0],y:m.pos[1]+1.6,z:m.pos[2],vx:0,vy:0.4,vz:0,life:1.4,tile:T.WP_ASH,u:0,v:0,full:true,s:0.05,smoke:true});
      if(m.type==='wp_eater'){m.wpSlam=Math.max(0,(m.wpSlam||0)-dt);const d=Math.hypot(player.pos[0]-m.pos[0],player.pos[2]-m.pos[2]);m.wpCD=Math.max(0,(m.wpCD||0)-dt);
        if(d<4.5&&m.wpCD<=0&&!player.dead){m.wpCD=3;m.wpSlam=0.5;setTimeout(()=>{if(m.deathT>0)return;puff(m.pos[0],m.pos[1],m.pos[2],20,0.2);wpSnd(m.pos,[{type:'sine',f:70,f2:30,dur:0.8,g:0.4},{n:1,buf:'brown',type:'lowpass',f:400,dur:0.6,g:0.4}],0.4);
          const dd=Math.hypot(player.pos[0]-m.pos[0],player.pos[2]-m.pos[2]);if(dd<5&&mode==='survival'){hurt(difficulty>=3?14:9,'mob');player.vel[1]=7;player.vel[0]+=(player.pos[0]-m.pos[0])/(dd||1)*8;player.vel[2]+=(player.pos[2]-m.pos[2])/(dd||1)*8;wpFlash('120,0,0',0.8);}},450);}}}},
  mobs(dt,sky){if(!gameRules.doMobSpawning||difficulty===0||!RMT.night)return;RMT.wave-=dt;if(RMT.wave>0)return;
    const h=wpOpt('redmoon','horde'),mul=h==='high'?1.6:h==='low'?0.6:1,nights=Math.max(0,RMT.n);RMT.wave=(30-Math.min(14,nights*2))/mul;
    const cap=Math.round((6+nights*2)*mul);if(wpCount(m=>m.type==='wp_ghoul',70)>=cap)return;
    const a=Math.random()*6.283,n=Math.round((3+Math.min(5,nights))*mul);
    for(let i=0;i<n;i++){const q=wpGroundNear(24,32,(x,y,z)=>Math.abs(Math.atan2(z-player.pos[2],x-player.pos[0])-a)<1.2||true);if(q){const m=addMob('wp_ghoul',q[0],q[1],q[2]);if(m){m.anger=60;m.target='player';}}}
    if(RMT.eater&&wpCount(m=>m.type==='wp_eater')===0){const q=wpGroundNear(26,34);if(q){const m=addMob('wp_eater',q[0],q[1],q[2]);if(m){m.persist=true;m.anger=600;}RMT.eater=false;wpSnd(q,[{type:'sawtooth',f:60,f2:40,dur:3,g:0.3,bp:250,q:3,a:0.5}],0.8);}}},
});
const RMT={night:false,wave:5,n:-1,eater:false,howl:5};
// a big line of text in the middle of the screen, for a few seconds
function wpTelop(txt,col){let el=document.getElementById('wp-telop');if(!el){el=document.createElement('div');el.id='wp-telop';
    el.style.cssText='position:fixed;left:0;right:0;top:30%;text-align:center;font-size:30px;letter-spacing:4px;pointer-events:none;z-index:6;text-shadow:0 0 18px rgba(0,0,0,.9);opacity:0;transition:opacity .8s';document.body.appendChild(el);}
  el.textContent=txt;el.style.color=col||'#fff';el.style.opacity='1';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.opacity='0';},3200);}

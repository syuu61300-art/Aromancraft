// ================================================================ ストーリーMOD: shared pieces for the stories (people, steps, picking things up)

// ---------------------------------------------------------------- the sky of a chapter
{const _sky=skyState;skyState=function(){const b=_sky.apply(this,arguments);if(world&&world.story&&curDim===0){const C=stChOf(world.story);if(C&&C.sky)C.sky(b);}return b;};}

// ---------------------------------------------------------------- the people of the new stories
[['pico','ピコ',{skin:[236,240,246],hair:[90,200,230],eye:[60,230,255],shirt:[226,232,240],shirt2:[90,200,230],pants:[170,178,192],shoe:[110,118,132],style:'robot'}],
 ['mizuru','長老ミズル',{skin:[120,200,182],hair:[70,150,170],eye:[30,24,60],shirt:[110,90,170],shirt2:[200,180,250],pants:[70,60,110],shoe:[50,44,80],style:'coat',long:true}],
 ['bolt','整備ロボのボルト',{skin:[220,150,60],hair:[120,80,40],eye:[255,240,120],shirt:[214,132,40],shirt2:[60,60,70],pants:[110,90,70],shoe:[60,50,40],style:'robot'}],
 ['mother','マザー',{skin:[200,210,226],hair:[150,160,180],eye:[255,120,220],shirt:[180,190,210],shirt2:[255,140,230],pants:[140,150,170],shoe:[100,110,130],style:'robot'}],
 ['kanata','カナタ艦長',{skin:[230,192,160],hair:[40,40,50],eye:[60,90,150],shirt:[30,44,90],shirt2:[230,210,120],pants:[30,36,70],shoe:[20,20,30],style:'coat'}],
 ['crys','結晶の守り手',{skin:[184,140,255],hair:[230,200,255],eye:[255,255,255],shirt:[150,110,230],shirt2:[240,220,255],pants:[120,90,200],shoe:[90,60,160],style:'robot'}],
 ['sentry','警備ロボ',{skin:[130,136,150],hair:[90,96,110],eye:[255,60,60],shirt:[110,116,130],shirt2:[255,70,70],pants:[90,96,110],shoe:[60,64,74],style:'robot'}],
 ['voidq','虚無の母',{skin:[40,20,60],hair:[110,40,160],eye:[255,80,255],shirt:[30,14,46],shirt2:[160,60,220],pants:[24,10,36],shoe:[60,20,90],style:'walker'}],
 ['voidling','虚無の子',{skin:[50,30,70],hair:[90,40,130],eye:[255,120,255],shirt:[40,24,60],shirt2:[120,50,170],pants:[30,18,44],shoe:[20,12,30],style:'walker'}],
 ['hinata','巫女ひなた',{skin:[246,214,192],hair:[30,26,34],eye:[120,60,50],shirt:[250,250,250],shirt2:[210,40,50],pants:[206,36,48],shoe:[240,240,240],style:'sailor',long:true}],
 ['kohaku','狐の子こはく',{skin:[244,210,180],hair:[236,140,50],eye:[230,180,40],shirt:[236,140,50],shirt2:[255,240,220],pants:[120,70,40],shoe:[80,50,30],style:'tee'}],
 ['okina','たけの翁',{skin:[214,184,150],hair:[226,226,220],eye:[60,50,40],shirt:[110,150,80],shirt2:[200,220,160],pants:[80,110,60],shoe:[70,60,40],style:'coat'}],
 ['tanuki','化け狸',{skin:[150,110,70],hair:[80,56,36],eye:[30,20,10],shirt:[130,94,60],shirt2:[230,210,170],pants:[100,72,46],shoe:[60,44,30],style:'worker',hat:[200,170,90]}],
 ['oni','青鬼',{skin:[90,140,210],hair:[40,40,50],eye:[255,220,80],shirt:[90,140,210],shirt2:[240,200,60],pants:[230,180,40],shoe:[60,60,70],style:'worker'}],
 ['gou','赤鬼のゴウ',{skin:[214,70,60],hair:[40,30,30],eye:[255,230,90],shirt:[214,70,60],shirt2:[250,210,60],pants:[240,190,50],shoe:[70,50,40],style:'worker',hat:[230,230,220]}],
 ['kuroba','天狗くろば',{skin:[220,60,50],hair:[30,30,36],eye:[255,230,120],shirt:[34,34,44],shirt2:[230,230,230],pants:[50,50,60],shoe:[180,140,60],style:'coat'}],
 ['tsukuyo','月の姫つくよ',{skin:[250,236,230],hair:[226,230,250],eye:[160,120,220],shirt:[236,226,250],shirt2:[200,170,240],pants:[220,206,246],shoe:[250,250,255],style:'coat',long:true}],
 ['yami','闇狐',{skin:[50,40,60],hair:[20,16,26],eye:[255,60,90],shirt:[40,30,50],shirt2:[160,40,80],pants:[30,24,40],shoe:[20,16,24],style:'walker',long:true}],
].forEach(([k,name,o])=>{SKIN_ST[k]=SKINS.push(Object.assign({name},o))-1;});
MODHOOK.mobs.push(()=>{
  const npc=(k,o)=>mdef('st_'+k,SKINS[SKIN_ST[k]].name,Object.assign({hp:999,hw:0.3,hh:1.85,model:'biped',skin:SKIN_ST[k],move:'none',kind:'passive',spd:0,egg:false,drops:[]},o||{}));
  npc('pico',{bp:{sc:0.72},hh:1.35});npc('mizuru');npc('bolt',{bp:{sc:1.1}});npc('mother',{bp:{sc:1.6,bw:10,bd:6},hh:2.9,hw:0.6});npc('kanata');
  npc('hinata');npc('kohaku',{bp:{sc:0.8},hh:1.5});npc('okina');npc('gou',{bp:{sc:1.35,bw:11,bd:6,lw:5},hh:2.5,hw:0.6});npc('kuroba');npc('tsukuyo');
  const foe=(k,o)=>mdef('st_'+k,SKINS[SKIN_ST[k]].name,Object.assign({model:'biped',skin:SKIN_ST[k],kind:'hostile',egg:false,drops:[]},o));
  foe('crys',{hp:60,hw:0.6,hh:3.0,bp:{sc:1.6,bw:10,bd:6,legL:14,armL:16},dmg:2.5,spd:0.8,sight:30,voice:'clank'});
  foe('sentry',{hp:14,hw:0.35,hh:1.9,dmg:2,spd:1.0,sight:24,voice:'clank'});
  foe('voidq',{hp:110,hw:0.8,hh:3.4,bp:{sc:1.8,bw:10,bd:6,armL:16},dmg:4,spd:0.9,sight:50,voice:'warble'});
  foe('voidling',{hp:8,hw:0.3,hh:1.3,bp:{sc:0.7},dmg:1.5,spd:1.25,sight:30,voice:'warble'});
  foe('tanuki',{hp:60,hw:0.7,hh:2.6,bp:{sc:1.45,bw:13,bd:8,lw:5},dmg:2.5,spd:0.85,sight:30,voice:'growl'});
  foe('oni',{hp:16,hw:0.4,hh:2.2,bp:{sc:1.15,bw:9,lw:5},dmg:2,spd:1.0,sight:24,voice:'growl'});
  mdef('st_gouboss','赤鬼のゴウ',{model:'biped',skin:SKIN_ST.gou,kind:'hostile',egg:false,drops:[],hp:90,hw:0.7,hh:2.7,bp:{sc:1.45,bw:11,bd:6,lw:5},dmg:3,spd:0.95,sight:40,voice:'growl'});
  foe('yami',{hp:120,hw:0.6,hh:2.6,bp:{sc:1.4},dmg:4,spd:1.05,sight:50,voice:'warble'});
});

// ---------------------------------------------------------------- steps that come up again and again
function stgReach(text,at,r,diary,o){return Object.assign({t:text,at:()=>at,check:()=>stNear(at,r||5),diary},o||{});}
function stgTalk(type,flag,text,diary,o){return Object.assign({t:text,at:()=>{const m=stNpcBy(type);return m?m.pos:null;},check:S=>!!S.flags[flag],diary},o||{});}
function stgBoss(type,pos,text,diary,o){o=o||{};return Object.assign({t:text,start(S){const m=addMob(type,pos[0],pos[1],pos[2],{persist:true});if(m){m.persist=true;ST.boss=m;S.boss=m;}if(o.telop)stTelop(o.telop[0],o.telop[1]);if(o.begin)o.begin(S);},
  check:S=>!S.boss||S.boss.deathT>0||S.boss.hp<=0||!mobs.includes(S.boss),done(S){ST.boss=null;stTelop(MOB[type].name,'たおした！');if(o.after)o.after(S);},diary},o.cp?{cp:o.cp}:{},o.at?{at:o.at}:{});}
// a few foes at once: the step is done when none of them is left
function stgFoes(type,spots,text,diary,o){o=o||{};return Object.assign({t:text,start(S){S.foes=spots.map(p=>{const m=addMob(type,p[0],p[1],p[2],{persist:true});if(m)m.persist=true;return m;}).filter(Boolean);},
  check:S=>!(S.foes||[]).some(m=>mobs.includes(m)&&m.deathT<=0&&m.hp>0),diary},o);}
function stgCount(key,n,text,diary,o){return Object.assign({t:text,check:S=>(S.flags[key]|0)>=n,diary},o||{});}
// right-click to pick something up from a list of spots (inside C.use); what was picked stays picked
function stPick(S,key,spots,x,y,z,label,n,tile){const i=spots.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z);if(i<0)return false;const got=S.flags[key+'_got']||(S.flags[key+'_got']=[]);if(got.includes(i))return false;
  got.push(i);S.flags[key]=got.length;athSet(x,y,z,0);stFlash(label+' '+got.length+' / '+n);stBurst(x+0.5,y+0.5,z+0.5,tile);try{sfx.pop&&sfx.pop([x+0.5,y+0.5,z+0.5]);}catch(e){}return true;}
function stPicked(S,key,i){return!!(S&&S.flags&&S.flags[key+'_got']&&S.flags[key+'_got'].includes(i));}
function stBurst(x,y,z,tile,n){if(typeof wq!=='function')return;for(let i=0;i<(n||24);i++)wq({x,y,z,vx:(Math.random()-0.5)*3,vy:1+Math.random()*2.5,vz:(Math.random()-0.5)*3,g:-0.4,tile:tile!==undefined?tile:T.ATH_GOAL_T,s:0.05,life:1.3,glow:true});}
// a sparkle over the things you can pick up, so they can be found
function stSparkle(S,key,spots,dt,tile){if(typeof wq!=='function'||Math.random()>dt*10)return;const got=(S.flags[key+'_got'])||[];const i=(Math.random()*spots.length)|0;if(got.includes(i))return;const p=spots[i];
  wq({x:p[0]+Math.random(),y:p[1]+0.6+Math.random()*0.8,z:p[2]+Math.random(),vx:0,vy:0.6,vz:0,g:0,tile:tile!==undefined?tile:T.ATH_GOAL_T,s:0.04,life:1.0,glow:true});}
// someone who walks along with you
function stFollow(type,dt,on){const m=stNpcBy(type);if(!m)return;if(!on){m.stNpc.walking=false;return;}m.stNpc.walking=true;const p=player;
  if(Math.hypot(m.pos[0]-p.pos[0],m.pos[2]-p.pos[2])>14||Math.abs(m.pos[1]-p.pos[1])>6){m.pos=[p.pos[0]-1.2,p.pos[1],p.pos[2]-1.2];}stWalk(m,p.pos[0],p.pos[2],4.8,dt,2.2);}
// weak gravity: what is left of it (0..1)
function stLowG(dt,f){const p=player;if(!p.onGround&&!p.inWater&&!p.flying){p.vel[1]+=28*(1-f)*dt;if(p.vel[1]<-9)p.vel[1]=-9;}p.fall=0;}
// an order to follow: right-click things in turn; a wrong one starts it over
function stSeq(S,key,want,i,okMsg){const got=S[key]||(S[key]=[]);if(want[got.length]===i){got.push(i);try{sfx.click&&sfx.click();}catch(e){}if(got.length>=want.length){S.flags[key]=true;stFlash(okMsg||'正解！');return true;}stFlash(got.length+' / '+want.length);return true;}
  S[key]=[];stFlash('ちがう……最初から');try{sfx.deny&&sfx.deny();}catch(e){}return false;}
// a moving person on a path at a speed (a race): returns true at the end
function stRun(m,path,S,key,spd,dt){const st=S[key]||(S[key]={i:0});if(st.i>=path.length)return true;const t=path[st.i];m.stNpc.walking=true;
  const dx=t[0]-m.pos[0],dy=t[1]-m.pos[1],dz=t[2]-m.pos[2],D=Math.hypot(dx,dy,dz);if(D<0.4){st.i++;return st.i>=path.length;}const s=Math.min(D,spd*dt);
  m.pos[0]+=dx/D*s;m.pos[1]+=dy/D*s;m.pos[2]+=dz/D*s;stFace(m,t[0],t[2],dt);m.walkAmp=1;m.walk=(m.walk||0)+spd*dt*1.6;return false;}

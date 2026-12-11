// ================================================================ combat feedback shared by everything: critical hits and head shots
MODHOOK.tex.push(()=>{sprite('CRIT_P',S=>{for(const[x,y]of[[7,3],[8,3],[7,4],[8,4],[3,7],[4,7],[11,8],[12,8],[7,11],[8,11],[7,12],[8,12],[6,6],[9,6],[6,9],[9,9],[7,7],[8,7],[7,8],[8,8]])S.set(x,y,[255,236,120]);});});
function critFx(m){const p=[m.pos[0],m.pos[1]+(m.hh||1.8)*0.6,m.pos[2]];
  for(let i=0;i<14;i++){if(particles.length>900)particles.shift();particles.push({x:p[0]+(Math.random()-0.5)*0.6,y:p[1]+(Math.random()-0.5)*0.6,z:p[2]+(Math.random()-0.5)*0.6,vx:(Math.random()-0.5)*4,vy:Math.random()*3,vz:(Math.random()-0.5)*4,life:0.5+Math.random()*0.3,tile:T.CRIT_P||T.SMOKE,u:0,v:0,s:0.07,smoke:false,full:true});}
  combatPop(m,'クリティカル！','#ffd23a');sfx.hit&&sfx.hit(B.GLASS,p);}
function combatPop(m,text,col){if(typeof POPS!=='undefined')POPS.push({x:m.pos[0],y:m.pos[1]+(m.hh||1.8)+0.8,z:m.pos[2],t:0,text,col});}
function headHit(m,p){return m.hh>=1.1&&p[1]>m.pos[1]+m.hh*0.78;}

// ================================================================ 1v1モード — a two-player duel in a round arena of its own
// The arena: a round island (radius 34) with a plaza, trees, broken walls and a pond, ringed by a low wall you can see,
// then fenced in on every side by barrier blocks up to a barrier ceiling at height 100. Outside lies only sea.
// A match: both players hang in the sky over opposite sides while 3-2-1 counts down, then drop (no fall damage);
// health bars appear once you land. Weapons and gear are dealt at random: a sword, an axe, blocks, healing and extras.
const AR={G:40,R:34,WALL:35.6,BAR:37.8,TOP:100,SEA:13*16};   // SEA: as far as the longest view distance (12 chunks) reaches
World.prototype.genArena=function(c){
  // the look of everything standing in the arena comes from the models in 89k_arena.js; here go the ground (arena blocks
  // nobody can break) and, under every model, invisible arena blocks shaped like it so that it is solid
  const BL=c.blocks,bx=c.cx*16,bz=c.cz*16,G=AR.G;
  const set=(x,y,z,id)=>{if(y>=0&&y<H)BL[bidx(x,y,z)]=id;};
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const wx=bx+x,wz=bz+z,r=Math.hypot(wx+0.5,wz+0.5);
    if(r>AR.SEA)continue;                                          // past the farthest view distance there is nothing at all
    set(x,0,z,B.BEDROCK);
    if(r>AR.BAR+0.2){arenaCastle(c,x,z,wx,wz,r,set);continue;}   // beyond the fence: a castle all around, then the sea
    const top=G-1;
    for(let y=1;y<top;y++)set(x,y,z,y<top-3?B.STONE:B.DIRT);
    set(x,top,z,hash3(wx,0,wz,1407)<0.5?B.AR_TURF:B.AR_TURF2);
    if(r>AR.R){ // the enclosure wall (a model), then the invisible fence, the moat and the ceiling
      if(r<=AR.WALL){set(x,top,z,B.AR_STONE);set(x,G,z,B.AR_SOLID);set(x,G+1,z,B.AR_SOLID);set(x,G+2,z,B.AR_HALF);}
      else{for(let y=G;y<=AR.TOP;y++)set(x,y,z,B.BARRIER);const gb=Math.abs(wx+0.5)>Math.abs(wz+0.5)&&Math.abs(wz+0.5)<2.2;
        set(x,G-3,z,B.STONEBRICK);set(x,G-2,z,B.WATER);set(x,G-1,z,gb?B.SPRUCE_PLANKS:B.WATER);}
      set(x,AR.TOP,z,B.BARRIER);continue;}
    set(x,AR.TOP,z,B.BARRIER);
    // the central plaza: flagstones, the two-step dais, four columns on 3x3 plinths
    const px=wx<0?-wx-1:wx,pz=wz<0?-wz-1:wz;
    if(px>=4&&px<=6&&pz>=4&&pz<=6){set(x,top,z,B.AR_PAVE);if(px===5&&pz===5){for(let y=G;y<=G+5;y++)set(x,y,z,B.AR_SOLID);}else set(x,G,z,B.AR_HALF);continue;}
    if(r<7.6){set(x,top,z,B.AR_PAVE);
      if(r<3.4)set(x,G,z,B.AR_SOLID);else if(r<4.4)set(x,G,z,B.AR_HALF);
      continue;}
    if(r<8.7){set(x,top,z,B.AR_EARTH);continue;}   // the path round the plaza
    arenaObstacles(x,z,wx,wz,top,set,BL);
  }
  c.spawns=[];
};
// ---- what stands in the arena, folded into one quarter (q), so that every piece appears four times, mirrored
function arenaObstacles(x,z,wx,wz,top,set,BL){
  const G=AR.G,qx=wx<0?-wx-1:wx,qz=wz<0?-wz-1:wz,S=B.AR_SOLID,SW=B.AR_SOLID_W,HF=B.AR_HALF,HW=B.AR_HALF_W;
  const col=(y0,y1,id)=>{for(let y=y0;y<=y1;y++)set(x,y,z,id);};
  // paths from each start point over the bridge to the plaza
  if(qz===0&&((qx>=9&&qx<=10)||(qx>=15&&qx<=25)))set(x,top,z,B.AR_EARTH);
  // low cover walls (2 high) ending in fallen stones (half high)
  if((qz===3&&qx>=10&&qx<=13)||(qx===3&&qz>=10&&qz<=13)){if(qx===13||qz===13)set(x,G,z,HF);else col(G,G+1,S);return;}
  // ponds with a stone rim; a timber bridge (deck and railings) across on the path
  {const pr=Math.hypot(qx-12,qz+0.5);
    if(pr<3.3){set(x,top-2,z,B.AR_SAND);set(x,top-1,z,B.WATER);if(qz<=1){set(x,top,z,SW);if(qz===1)set(x,G,z,SW);}else set(x,top,z,B.WATER);return;}
    if(pr<4.3){set(x,top,z,B.AR_STONE);return;}}
  // the watchtowers: posts, a deck 4 up with a breastwork, a roof; stone stairs up from the middle side
  if(qx<=1&&qz>=19&&qz<=22){const corner=qx===1&&(qz===19||qz===22);
    if(corner){col(G,G+6,SW);set(x,G+7,z,HW);return;}
    set(x,G+3,z,SW);if(qz===22||qx===1)set(x,G+4,z,SW);set(x,G+7,z,HW);return;}
  if(qx===0&&qz>=15&&qz<=18){col(G,G+qz-15,S);return;}
  if(qx===1&&qz>=15&&qz<=18){const h=qz-15;if(h>0)col(G,G+h-1,S);set(x,G+h,z,HF);return;}
  // a tree in each quarter (only the trunk is solid)
  if(qx===18&&qz===12){col(G,G+4,SW);return;}
  if(Math.abs(qx-18)+Math.abs(qz-12)===1)set(x,top,z,B.AR_EARTH);
  // barrels, hay and crates
  if(qx>=20&&qx<=21&&qz>=5&&qz<=6){if(qx===20&&qz===5){col(G,G+1,SW);set(x,G+2,z,HW);}else if(qx===21&&qz===6)set(x,G,z,HW);else set(x,G,z,SW);return;}
  if(qx>=8&&qx<=9&&qz>=24&&qz<=25){if(qx===8&&qz===24)col(G,G+1,SW);else if(qx===9&&qz===25)set(x,G,z,HW);else set(x,G,z,SW);return;}
  // ruined columns, each on a cross of fallen blocks
  for(const[px,pz]of[[16,26],[27,12]]){const dx=qx-px,dz=qz-pz;if(!dx&&!dz){col(G,G+3,S);return;}if(Math.abs(dx)+Math.abs(dz)===1){set(x,G,z,HF);return;}}
  // the ruined gateway behind each start point: piers, a lintel 4 up, broken outer piers
  if(qx===27&&qz<=3){if(qz===2)col(G,G+4,S);else if(qz===3){col(G,G+1,S);set(x,G+2,z,HF);}else set(x,G+4,z,S);return;}
  // shrubs
  if((qz===16&&(qx===23||qx===24))||(qz===17&&(qx===11||qx===12))){set(x,G,z,B.AR_BUSH);return;}
}
// ---- the castle around the arena is a detailed mesh of its own (89j_castle.js). Here: only the ground it stands on,
// a rocky shore round its feet, and beyond that open sea out to the edge of the view.
function arenaCastle(c,x,z,wx,wz,r,set){
  const G=AR.G,ax=wx+0.5,az=wz+0.5;
  let tw=99;for(const t of CAS_TOW){const d=Math.hypot(ax-t.x,az-t.z);if(d<tw)tw=d;}
  const gate=Math.abs(ax)>Math.abs(az)&&Math.abs(az)<3.2&&r<58.3;   // the drawbridge pier
  for(let y=1;y<G-12;y++)set(x,y,z,B.STONE);
  if(r<=48.6||tw<=6.0){for(let y=G-12;y<G-1;y++)set(x,y,z,y<G-4?B.STONE:B.DIRT);set(x,G-1,z,B.STONEBRICK);return;}
  // the sea bed falls away from the walls; rocks pile up round the foot of the walls and towers
  const floor=r<56?G-9:r<72?G-11:G-15;for(let y=G-12;y<floor;y++)set(x,y,z,B.STONE);for(let y=floor;y<floor+2;y++)set(x,y,z,hash3(wx,y,wz,1426)<0.25?B.GRAVEL:B.SAND);
  const beyond=Math.min(r-48.6,tw-6.0),rock=G-3-Math.floor(beyond*1.35+hash3(wx,0,wz,1427)*2.2);
  for(let y=floor+2;y<=G-2;y++){if(y<=rock&&!gate){const h=hash3(wx,y,wz,1428);set(x,y,z,h<0.3?B.MOSSY_STONEBRICK:h<0.55?B.COBBLE:h<0.62&&B.MOSSY_COBBLE!==undefined?B.MOSSY_COBBLE:B.STONE);}else set(x,y,z,B.WATER);}
}
{const _gen=World.prototype.generate;World.prototype.generate=function(c){
  if(!this.arena)return _gen.call(this,c);
  this.genArena(c);const ed=this.edits.get(ckey(c.cx,c.cz));if(ed)for(const[i,id]of ed)c.blocks[i]=id;this.finalize(c);};}

// ---------------------------------------------------------------- network: a 'duel' channel on both kinds of rooms
(function(){
  if(typeof Online!=='undefined'){
    const hr=Online._hostRecv,gr=Online._guestRecv;
    Online._hostRecv=function(c,m){if(m&&m.t==='dl'){if(!this.players[c.peer])return;this._bcast(m,c.peer);duelRecv(m);return;}return hr.call(this,c,m);};
    Online._guestRecv=function(m){if(m&&m.t==='dl'){duelRecv(m);return;}return gr.call(this,m);};
    Online.duel=function(m){const msg=Object.assign({t:'dl'},m);if(this.isHost)this._bcast(msg);else this._toHost(msg);};
  }
  if(typeof RoomNet!=='undefined'){
    const op=RoomNet._open;
    RoomNet._open=async function(code,name){const r=await op.call(this,code,name);try{this.room.on('duel',m=>{if(m.sameTab)return;duelRecv(m.data||{});});}catch(e){}return r;};
    RoomNet.duel=function(m){if(this.room)this.room.emit('duel',m).catch(()=>{});};
  }
})();
function duelSend(m){if(typeof MP!=='undefined'&&MP.active){const n=mpNet();if(n&&n.duel)n.duel(Object.assign({n:myName(),f:myNetId()},m));}}
// the id the others know me by (the shared room's peer id; with PeerJS the host is 'host' and a guest its own peer id)
function myNetId(){if(typeof MP==='undefined'||!MP.active)return'me';if(MP.kind==='room')return(typeof RoomNet!=='undefined'&&RoomNet.myPeer)||'me';
  return MP.isHost?'host':((typeof Online!=='undefined'&&Online.myId)||'me');}

// ================================================================ the match — the host keeps one state, everyone follows it
// Two modes on the same arenas:
//  1v1 (duel): two players, best of three (first to two round wins); anyone else in the room watches.
//  タイマン個人戦 (ffa): any number of players, every one for themselves; the first to reach the kill target (15 unless
//   the one who made the room set another) wins the match. With 復活 on (the usual) whoever goes down comes back after a
//   few seconds somewhere round the ring away from the others, with new gear, and someone who comes in during a match
//   joins it the same way. With 復活 off it goes in rounds: the last one standing ends the round, whoever went down (or
//   came in) watches until the next one, and the kills add up across rounds. The map changes every 2 or 3 matches
//   (rounds). Start points are spread evenly round a circle, so nobody lands on anybody.
//  Watching (after going down, or coming in): fly freely through everything without touching anything, inside the
//   arena only — or follow one of the players from behind (89zr_ffa.js).
// The host decides everything and sends the whole state with its position many times a second (ms: phase, round, map,
// who is in the round, who is still up, scores, time left). Everyone else only follows it — so a message that gets lost
// on the way changes nothing for long, and the map, the round and the scores can't drift apart between players.
// Hits are judged by whoever swings or shoots ('hit' to the one hit); going down is told ('dead') and also kept in each
// player's own state (dd), so the host learns it either way.
const DUEL={on:false,host:false,mode:'duel',phase:'off',t:0,round:0,rkey:'',mi:0,me:0,opp:0,oppHp:20,oppName:'',spawn:null,yaw:0,ui:null,rules:null,
  ms:null,dead:false,deadBy:'',spec:false,lastHitBy:'',lastHitT:0,banner:'',played:false,lastProjHit:null,endShown:-1,
  lf:0,rsT:0,smode:null,fol:'',joinWait:false};
const DM={ph:0,r:0,r0:0,tl:0,ro:[],al:[],w:'',sc:{},waitT:0,ft:0,downs:new Set(),mi:1,kt:15,rs:1,mapLeft:0};   // the host's own copy
const DM_COUNT=3,DM_ROUND_MAX=180,DUEL_WIN=2,DUEL_MAX=3,DM_PH=['wait','count','fight','inter','end'];
// 個人戦: the rules the room's maker chose (settings), how long a match with 復活 may run, the pause before coming back,
// the pause after a match before the next
const FFA_KILLS=[5,10,15,20,30],FFA_TIME=15*60,FFA_RESPAWN_T=5,FFA_JOIN_T=3,FFA_NEXT=12;
function ffaKT(){const k=settings.ffaKills|0;return FFA_KILLS.includes(k)?k:15;}
function ffaRS(){return settings.ffaRespawn!==false;}
function ffaRespawnOn(){return DUEL.mode==='ffa'&&!!(DUEL.ms&&DUEL.ms.rs);}
function duelSetup(host,dmode){
  DUEL.on=true;DUEL.host=host;if(dmode)DUEL.mode=dmode;DUEL.phase='wait';DUEL.round=0;DUEL.rkey='';DUEL.mi=0;DUEL.me=0;DUEL.opp=0;DUEL.oppHp=20;DUEL.oppName='';
  Object.assign(DUEL,{ms:null,dead:false,deadBy:'',spec:false,lastHitBy:'',banner:'',endShown:-1,lastProjHit:null,lf:0,rsT:0,smode:null,fol:'',joinWait:false});
  Object.assign(DM,{ph:0,r:0,r0:0,tl:0,ro:[],al:[],w:'',sc:{},waitT:0,ft:0,downs:new Set(),mi:1,pair:'',kt:ffaKT(),rs:ffaRS()?1:0,mapLeft:0});
  if(!DUEL.rules)DUEL.rules=Object.assign({},gameRules);
  Object.assign(gameRules,{doMobSpawning:false,doDaylightCycle:false,doWeatherCycle:false,fallDamage:false,keepInventory:true,mobGriefing:false});
  mode='survival';dayTime=0.25;if(typeof weather!=='undefined'){weather.kind='clear';weather.rain=0;}
  const s=dmSpawn(host?0:1,2,0);DUEL.spawn=s.pos;DUEL.yaw=s.yaw;
  resetPlayer();player.pos=DUEL.spawn.slice();player.yaw=DUEL.yaw;player.pitch=-0.35;spawnPoint=player.pos.slice();
  const s0=dmSpawn(host?0:1,2,0);DUEL.spawn=s0.pos;
}
function duelExit(){
  if(!DUEL.on)return;DUEL.on=false;DUEL.phase='off';
  if(DUEL.rules){Object.assign(gameRules,DUEL.rules);DUEL.rules=null;}
  Object.assign(DUEL,{round:0,rkey:'',me:0,opp:0,oppHp:20,oppName:'',banner:'',ms:null,dead:false,spec:false,endShown:-1,smode:null,fol:'',joinWait:false});
  player.flying=false;specMode=false;document.body.classList.remove('spectator');document.body.classList.remove('duel-hidehp','duel-on','duel-spec');
  if(DUEL.ui){DUEL.ui.root.style.display='none';DUEL.ui.res.style.display='none';DUEL.ui.vs.style.display='none';DUEL.ui.msg.style.display='none';DUEL.ui.count.textContent='';DUEL.ui.board.style.display='none';}
  if(state==='overlay'&&OVL.id==='duel-none'){state='title';OVL.id=null;}
  if(typeof freeCastleMesh==='function')freeCastleMesh();
  // nothing of the arena stays behind: the title shows a normal world again, and the match gear is gone
  if(world&&world.arena){try{const w=typeof worldsList==='function'&&worldsList().find(v=>!v.friend);newWorld(w?w.seed|0:seedFromString(''));
      titleCam.x=spawnPoint[0];titleCam.z=spawnPoint[2];titleCam.y=Math.max(spawnPoint[1]+18,SEA+30);}catch(e){console.warn(e);}}
  resetPlayer();particles.length=0;items.length=0;
}
// where the i-th of n players starts: evenly round a circle (a 1v1 on the two sides, as always), high in the sky
function dmSpawn(i,n,r){n=Math.max(2,n|0);const a=Math.PI+2*Math.PI*i/n+(n>2?((r|0)%9)*0.37:0),R=n>2?22:22.5,x=Math.cos(a)*R,z=Math.sin(a)*R;
  return{pos:[Math.round(x*100)/100,AR.G+44,Math.round(z*100)/100+0.5],yaw:Math.atan2(-x,z)};}
// ---- watching: flying, unseen by the others, nothing to hit or be hit by, nothing in your hands
// how: 'join' (an overview from above the edge, looking at the middle), 'died' (rise from where you fell), anything else: stay
function dmSpecOn(how){const was=DUEL.spec;DUEL.spec=true;player.flying=true;specMode=true;player.invuln=9999;player.hp=20;player.fx={};if(typeof renderEffects==='function')renderEffects();
  inv.fill(null);ARMOR.fill(null);invChanged();if(typeof renderHotbar==='function')renderHotbar();stopActions();
  if(how==='join'||(how===undefined&&!was)){const a=Math.random()*Math.PI*2,x=Math.cos(a)*27,z=Math.sin(a)*27;player.pos=[x,AR.G+16,z+0.5];player.yaw=Math.atan2(-x,z);player.pitch=-0.42;player.vel=[0,0,0];}
  else if(how==='died'){player.pos=[clamp(player.pos[0],-27,27),Math.max(player.pos[1]+4,AR.G+6),clamp(player.pos[2],-27,27)];player.vel=[0,0,0];}
  document.body.classList.add('duel-spec');renderStats();}
function dmSpecOff(){DUEL.spec=false;specMode=false;DUEL.smode=null;DUEL.fol='';player.flying=false;player.invuln=0;document.body.classList.remove('duel-spec');}
// ---- the arena goes back to how it was made (between rounds)
function duelReset(){
  world.edits.clear();world.tiles.clear();for(const c of world.chunks.values()){freeMesh(c.solid);freeMesh(c.water);}world.chunks.clear();
  items.length=0;projs.length=0;if(typeof mprojs!=='undefined')mprojs.length=0;mobs.length=0;particles.length=0;if(typeof MP!=='undefined')MP.pending=[];
  if(DUEL.ui)DUEL.ui.res.style.display='none';
}
function duelNewMatch(){DUEL.me=0;DUEL.opp=0;}
// ================================================================ the host
function dmPresent(){const ids=[myNetId()];if(typeof MP!=='undefined'&&MP.active)for(const r of MP.remotes.values())if(r.ready&&(r.d|0)===0&&performance.now()-r.last<5000)ids.push(r.id);return ids;}
function dmName(id){if(id===myNetId())return myName();const r=typeof MP!=='undefined'&&MP.remotes.get(id);if(r&&r.name)return r.name;const e=DM.sc[id];return e&&e[2]||'プレイヤー';}
// a score: [round wins, kills, name, times down]
function dmScore(id){if(!DM.sc[id])DM.sc[id]=[0,0,dmName(id),0];else DM.sc[id][2]=dmName(id);return DM.sc[id];}
function dmIsDown(id){if(!(DUEL.mode==='ffa'&&DM.rs)&&DM.downs.has(id))return true;if(id===myNetId())return DUEL.dead&&DUEL.rkey===DM.mi+':'+DM.r;
  const r=MP.remotes.get(id);return!!(r&&r.dd&&r.rd===DM.r);}
// someone went down (told by message or seen in their state; each going-down counts once: with 復活 by its life number)
function dmNoteDown(id,by,lf){if(DM.ph!==2||!DM.ro.includes(id))return;const ffa=DUEL.mode==='ffa',key=ffa&&DM.rs?id+':'+(lf|0):id;
  if(DM.downs.has(key))return;DM.downs.add(key);if(ffa)dmScore(id)[3]++;
  if(by&&by!==id&&DM.ro.includes(by)){const e=dmScore(by);e[1]++;if(ffa&&e[1]>=DM.kt)dmFfaWin(by);}}
function dmFfaWin(w){const D=DM;D.w=w||'';D.ph=4;D.tl=FFA_NEXT;DUEL.played=true;}
function dmMostKills(){let best='',bk=-1,tie=false;for(const id of DM.ro){const k=(DM.sc[id]||[0,0])[1];if(k>bk){bk=k;best=id;tie=false;}else if(k===bk)tie=true;}return tie?'':best;}
// the next 個人戦 match: scores from zero
function dmFfaNext(ids){const D=DM;Object.assign(D,{sc:{},r0:0,w:'',downs:new Set(),ro:[],al:[]});D.mi++;DUEL.played=false;if(ids.length>=2)dmStartRound();else{D.ph=0;D.waitT=0;}}
// the 個人戦 map changes every 2 or 3 matches (rounds without 復活), unless the room's maker turned that off
function dmMapTurn(){const D=DM;if(DUEL.mode!=='ffa'||settings.ffaMapRot===false||!world||!world.arena||typeof AR_MAPS==='undefined'||AR_MAPS.length<2)return;
  if(D.mapLeft<=0){if(D.r>0){const cur=world.arenaMap|0;let k;do{k=Math.floor(Math.random()*AR_MAPS.length);}while(k===cur);world.arenaMap=k;}D.mapLeft=2+(Math.random()<0.5?1:0);}
  D.mapLeft--;}
function dmStartRound(){
  const D=DM;let ro=dmPresent();if(DUEL.mode==='duel')ro=ro.slice(0,2);
  else for(let i=ro.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ro[i],ro[j]]=[ro[j],ro[i]];}   // a different place round the circle each round
  // a 1v1 with a different opponent is a new best of three
  if(DUEL.mode==='duel'){const pair=ro.slice().sort().join('|');if(D.pair&&D.pair!==pair){D.sc={};D.r0=0;D.mi++;}D.pair=pair;}
  dmMapTurn();
  D.r++;if(!D.r0)D.r0=D.r;D.ph=1;D.tl=DM_COUNT;D.ro=ro;D.al=ro.slice();D.w='';D.downs=new Set();D.waitT=0;D.ft=0;for(const id of ro)dmScore(id);}
function dmEndRound(w){const D=DM;D.w=w||'';if(w)dmScore(w)[0]++;D.ph=3;D.tl=DUEL.mode==='duel'?3.5:5;}
function dmMatchOver(){if(DUEL.mode!=='duel')return false;for(const id of DM.ro){const e=DM.sc[id];if(e&&e[0]>=DUEL_WIN)return true;}return DM.r-DM.r0+1>=DUEL_MAX;}
function dmBestHp(ids){let best='',bh=-1,tie=false;for(const id of ids){const h=id===myNetId()?player.hp:((MP.remotes.get(id)||{}).hp|0);if(h>bh){bh=h;best=id;tie=false;}else if(h===bh)tie=true;}return tie?'':best;}
function dmHostTick(dt){
  const D=DM,ids=dmPresent(),ffa=DUEL.mode==='ffa';
  if(ffa){D.kt=ffaKT();D.rs=ffaRS()?1:0;}
  if(D.ph===0){D.ro=DUEL.mode==='duel'?ids.slice(0,2):ids;D.al=D.ro.slice();const n=D.ro.length;if(n>=2){D.waitT+=dt;if(D.waitT>2)dmStartRound();}else D.waitT=0;}
  else if(D.ph===1){D.tl-=dt;if(D.tl<=0){D.ph=2;D.tl=ffa&&D.rs?FFA_TIME:DM_ROUND_MAX;D.ft=0;}}
  else if(D.ph===2){D.tl-=dt;D.ft+=dt;
    if(ffa){// going down seen in the players' own states, in case the message got lost
      for(const id of D.ro){if(id===myNetId())continue;const r=MP.remotes.get(id);if(r&&r.dd&&r.rd===D.r)dmNoteDown(id,r.kb||'',r.lf|0);}
      if(D.ph!==2)return;}
    if(ffa&&D.rs){for(const id of ids)if(!D.ro.includes(id)){D.ro.push(id);dmScore(id);}   // whoever comes in joins the match
      D.al=D.ro.filter(id=>ids.includes(id)&&!dmIsDown(id));
      if(D.tl<=0)dmFfaWin(dmMostKills());}
    else{D.al=D.ro.filter(id=>ids.includes(id)&&!dmIsDown(id));
      if(D.al.length<=1&&D.ft>0.3)dmEndRound(D.al[0]||'');else if(D.tl<=0)dmEndRound(dmBestHp(D.al));}}
  else if(D.ph===3){D.tl-=dt;if(D.tl<=0){if(dmMatchOver()){D.ph=4;D.tl=0;DUEL.played=true;}else if((DUEL.mode==='duel'?Math.min(2,ids.length):ids.length)>=2)dmStartRound();else{D.ph=0;D.waitT=0;D.ro=[];D.al=[];}}}
  // 4: a 1v1 is decided, the host's もう一度 starts the next one; a 個人戦 match is decided, the next starts by itself
  else if(D.ph===4&&ffa){D.tl-=dt;if(D.tl<=0)dmFfaNext(ids);}
}
function dmMS(){const D=DM;return{m:DUEL.mode==='ffa'?'f':'d',ph:D.ph,r:D.r,r0:D.r0,tl:Math.max(0,Math.round(D.tl*10)),am:(world&&world.arenaMap)|0,ro:D.ro,al:D.al,w:D.w,mi:D.mi,
  kt:D.kt|0,rs:D.rs?1:0,mr:settings.ffaMapRot===false?0:1,sc:Object.keys(D.sc).map(id=>[id,D.sc[id][0],D.sc[id][1],D.sc[id][2]||'',D.sc[id][3]|0])};}
function dmNextNow(){if(DUEL.host&&DUEL.mode==='ffa'&&DM.ph===4)DM.tl=0;}
function dmRematch(){if(!DUEL.host)return;duelNewMatch();Object.assign(DM,{sc:{},r0:0,ph:0,waitT:9,ro:[],al:[],w:'',pair:''});DM.mi++;dmStartRound();}
// the host's state for everyone (with its position), and each player's own part (health, round, down, watching)
function mpStateExtra(){if(!DUEL.on)return null;const o={hp:Math.max(0,Math.ceil(player.hp)),rd:DUEL.round,dd:DUEL.dead?1:0,sp:DUEL.spec?1:(DUEL.phase==='fight'?0:2),lf:DUEL.lf|0};
  if(DUEL.dead&&DUEL.deadBy)o.kb=DUEL.deadBy;if(DUEL.host)o.ms=dmMS();return o;}
// ================================================================ everyone: follow the host
function dmHostMS(){if(DUEL.host)return dmMS();let best=null;if(typeof MP!=='undefined')for(const r of MP.remotes.values())if(r.ms&&(!best||r.ms.mi>best.mi||(r.ms.mi===best.mi&&r.ms.r>=best.r)))best=r.ms;return best;}
function dmApply(ms){
  DUEL.ms=ms;DUEL.mode=ms.m==='f'?'ffa':'duel';
  // the map: everyone stands in the host's
  if(world&&world.arena&&typeof AR_MAPS!=='undefined'&&AR_MAPS[ms.am]&&(world.arenaMap|0)!==ms.am){world.arenaMap=ms.am;duelReset();}
  const me=myNetId(),inRo=ms.ro.includes(me),alive=ms.al.includes(me);
  // a new 1v1 (もう一度): the result goes
  if(ms.mi!==DUEL.mi){DUEL.mi=ms.mi;DUEL.endShown=-1;if(DUEL.ui)DUEL.ui.res.style.display='none';if(state==='overlay'&&OVL.id==='duel-none'){state='play';OVL.id=null;requestLock();}}
  // a new round: the arena is set back, the ones in it go up to their start points with new gear, the rest watch
  const key=ms.mi+':'+ms.r;
  if((ms.ph===1||ms.ph===2)&&key!==DUEL.rkey){DUEL.rkey=key;DUEL.round=ms.r;DUEL.dead=false;DUEL.deadBy='';DUEL.lastHitBy='';duelReset();
    if(inRo&&ms.ph===2&&ms.m==='f'&&ms.rs){dmSpecOn('join');DUEL.phase='spec';DUEL.joinWait=true;DUEL.rsT=FFA_JOIN_T;DUEL.smode=null;}
    else if(inRo){DUEL.joinWait=false;const s=dmSpawn(ms.ro.indexOf(me),ms.ro.length,ms.r);DUEL.spawn=s.pos;DUEL.yaw=s.yaw;dmSpecOff();resetPlayer();player.pos=s.pos.slice();player.yaw=s.yaw;player.pitch=-0.35;
      duelLoadout();DUEL.phase=ms.ph===1?'count':'fall';sfx.click&&sfx.click();if(state==='overlay'&&OVL.id==='duel-none'){state='play';OVL.id=null;requestLock();}}
    else{dmSpecOn();DUEL.phase='spec';}}
  if(ms.ph===0){const entering=DUEL.phase!=='wait';if(entering){DUEL.phase='wait';DUEL.dead=false;}
    const i=ms.ro.indexOf(me);
    if(i<0&&ms.ro.length){if(!DUEL.spec)dmSpecOn('join');}   // a third one in a 1v1 room watches
    else{const n=Math.max(2,ms.ro.length),s=i<0?dmSpawn(DUEL.host?0:1,2,0):dmSpawn(i,n,0),moved=!DUEL.spawn||DUEL.spawn[0]!==s.pos[0]||DUEL.spawn[2]!==s.pos[2];
      if(entering||DUEL.spec||moved){if(DUEL.spec)dmSpecOff();DUEL.spawn=s.pos;DUEL.yaw=s.yaw;if(entering||!player.pos||Math.abs(player.pos[1]-s.pos[1])>3||moved){resetPlayer();player.pos=s.pos.slice();player.yaw=s.yaw;player.pitch=-0.35;}}}}
  else if(ms.ph===1){DUEL.t=ms.tl/10;}
  else if(ms.ph===2){if(DUEL.phase==='count')DUEL.phase='fall';
    if(inRo&&!alive&&!DUEL.spec&&!(ms.m==='f'&&ms.rs)){DUEL.dead=true;dmSpecOn('died');DUEL.phase='spec';}}
  else if(ms.ph===3){if(DUEL.phase!=='inter'){const was=DUEL.phase;DUEL.phase='inter';player.invuln=9999;
      const wn=ms.w?(ms.w===me?'あなた':dmNameMS(ms,ms.w)):'';DUEL.banner=ms.w?(ms.w===me?'あなたの勝ち！':wn+' の勝ち'):'引き分け';
      if(ms.w===me){sfx.levelUp&&sfx.levelUp();}else if(was==='fight'||was==='fall')sfx.hurt&&sfx.hurt();
      if(DUEL.mode==='duel'){const s=dmScoresMS(ms);DUEL.me=s.me;DUEL.opp=s.opp;DUEL.banner=`第${ms.r-ms.r0+1}試合：${ms.w===me?'勝ち！':ms.w?'負け…':'引き分け'}（${DUEL.me} − ${DUEL.opp}）`;}}}
  else if(ms.ph===4){if(DUEL.endShown!==ms.mi){DUEL.endShown=ms.mi;DUEL.phase='end';player.invuln=9999;if(ms.m==='f')dmShowEndFfa(ms);else dmShowEnd(ms);}}
  if(DUEL.mode==='duel'){const s=dmScoresMS(ms);DUEL.me=s.me;DUEL.opp=s.opp;DUEL.oppName=s.oppName||DUEL.oppName;}
}
function dmNameMS(ms,id){if(id===myNetId())return myName();const r=MP.remotes.get(id);if(r&&r.name)return r.name;const e=ms.sc.find(v=>v[0]===id);return e&&e[3]||'プレイヤー';}
function dmScoresMS(ms){const me=myNetId(),inRo=ms.ro.includes(me);let a=null,b=null;
  if(inRo){a=me;b=ms.ro.find(id=>id!==me);}else{a=ms.ro[0];b=ms.ro[1];}
  const w=id=>{const e=ms.sc.find(v=>v[0]===id);return e?e[1]:0;};return{me:w(a),opp:w(b),oppName:b?dmNameMS(ms,b):'',aName:a?dmNameMS(ms,a):'',watch:!inRo};}
// the 1v1 is decided
function dmShowEnd(ms){
  const s=dmScoresMS(ms),u=duelUI();u.res.style.display='block';const esc=t=>String(t).replace(/</g,'&lt;');
  const head=s.watch?`<h2 style="color:#ffd23a">${esc(s.me>s.opp?s.aName:s.oppName)} の勝利</h2>`:`<h2 style="color:${s.me>s.opp?'#ffd23a':'#9ab'}">${s.me>s.opp?'勝利！':'敗北…'}</h2>`;
  u.res.innerHTML=`<div style="font-size:13px;color:#9ab">3本勝負</div>${head}<div class="sc">${esc(s.watch?s.aName:myName())} <b>${s.me}</b> − <b>${s.opp}</b> ${esc(s.oppName||'相手')}</div>`+
    (DUEL.host?'<button id="duel-again">もう一度（3本勝負）</button>':'<div style="color:#9ab;font-size:13px;margin-bottom:8px">ホストが「もう一度」を押すと次の勝負が始まります</div>')+'<button id="duel-quit">やめる</button>';
  if(DUEL.host)u.res.querySelector('#duel-again').onclick=()=>{u.res.style.display='none';dmRematch();};
  u.res.querySelector('#duel-quit').onclick=()=>{u.res.style.display='none';if(state==='overlay'){state='play';OVL.id=null;}quitToTitle();};
  if(!s.watch&&s.me>s.opp)sfx.levelUp&&sfx.levelUp();
  if(state==='play'){stopActions();state='overlay';OVL.id='duel-none';OVL.onClose=null;}
  if(isLocked())document.exitPointerLock();
}
// a 個人戦 match is decided: the ranking, and the next match starts by itself
function dmShowEndFfa(ms){
  const u=duelUI(),me=myNetId();u.res.style.display='block';
  const rows=ms.sc.filter(e=>ms.ro.includes(e[0])||e[2]>0).sort((a,b)=>b[2]-a[2]||(a[4]|0)-(b[4]|0)).slice(0,8);
  const wn=ms.w?(ms.w===me?'':dmNameMS(ms,ms.w)):'';
  const head=ms.w?(ms.w===me?'<h2 style="color:#ffd23a">あなたの勝ち！</h2>':`<h2 style="color:#ffd23a">${dmEsc(wn)} の勝利</h2>`):'<h2 style="color:#9ab">引き分け</h2>';
  u.res.innerHTML=`<div style="font-size:13px;color:#9ab">個人戦　先に${ms.kt}キル</div>${head}<div style="text-align:left;margin:6px auto 10px;max-width:300px;font-size:15px">`+
    rows.map((e,i)=>`<div style="display:flex;gap:8px;line-height:1.7${e[0]===me?';color:#ffd23a':''}"><span style="width:1.6em;text-align:right">${i+1}.</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${dmEsc(e[0]===me?myName():(e[3]||dmNameMS(ms,e[0])))}</span><span>${ico('target')}${e[2]}</span><span style="opacity:.75">${ico('skull')}${e[4]|0}</span></div>`).join('')+
    `</div><div id="duel-next" style="color:#9ab;font-size:13px;margin-bottom:8px"></div>`+(DUEL.host?'<button id="duel-again">すぐ次の試合へ</button>':'')+'<button id="duel-quit">やめる</button>';
  if(DUEL.host)u.res.querySelector('#duel-again').onclick=()=>dmNextNow();
  u.res.querySelector('#duel-quit').onclick=()=>{u.res.style.display='none';if(state==='overlay'){state='play';OVL.id=null;}quitToTitle();};
  if(ms.w===me)sfx.levelUp&&sfx.levelUp();
  if(state==='play'){stopActions();state='overlay';OVL.id='duel-none';OVL.onClose=null;}
  if(isLocked())document.exitPointerLock();
}
// ---- messages: a hit on you, someone going down
function duelRecv(m){
  if(!DUEL.on||!m||typeof m.k!=='string')return;
  const from=typeof m.f==='string'?m.f.slice(0,64):'';
  if(m.k==='hit'){if(m.to&&m.to!==myNetId())return;if(DUEL.phase!=='fight'||player.dead||DUEL.spec)return;
    const d=clamp(+m.d||0,0,40),src=Array.isArray(m.s)&&m.s.length===3&&m.s.every(Number.isFinite)?m.s:null;
    if(from){DUEL.lastHitBy=from;DUEL.lastHitT=performance.now();}
    if(hurt(d,'pvp',src)){if(m.h)message('頭に命中！',900);if(m.c)message('クリティカルをうけた！',900);}}
  else if(m.k==='dead'){
    if(DUEL.host&&(m.r|0)===DM.r)dmNoteDown(from,typeof m.by==='string'?m.by:'',m.lf|0);
    const r=MP.remotes.get(from);if(r&&typeof hitBurst==='function')hitBurst(r.pos[0],r.pos[1]+1,r.pos[2],r.hitDx||0,r.hitDz||0,'red',18,{sp:0.6,up:1.2});
    const vn=typeof m.n==='string'?cleanName(m.n):dmNameMS(DUEL.ms||{sc:[]},from),kn=m.by?(m.by===myNetId()?'あなた':dmNameMS(DUEL.ms||{sc:[]},m.by)):'';
    if(DUEL.mode==='ffa')addChat('',kn?`${kn} が ${vn} を倒した`:`${vn} が倒れた`,true);
    if(m.by===myNetId()){combatPop({pos:r?r.pos:player.pos,hh:1.8},'撃破！','#ffd23a');sfx.levelUp&&sfx.levelUp();}}
}
// ---- hitting the others: everyone still up in the round who is not watching and not falling in
function duelOpp(){const t=dmTargets();return t[0]||null;}
function pvpOn(){return DUEL.on&&DUEL.phase==='fight'&&!DUEL.spec&&!DUEL.dead;}
function dmTargets(){const out=[];if(typeof MP==='undefined'||!MP.active||!DUEL.on)return out;const ms=DUEL.ms;
  for(const r of MP.remotes.values()){if(!r.ready||(r.d|0)!==curDim||r.sp)continue;if(ms&&ms.al.length&&!ms.al.includes(r.id))continue;out.push(r);}return out;}
if(typeof pickTarget==='function'){const _pt=pickTarget;pickTarget=function(o,d){const res=_pt.apply(this,arguments);
  if(!pvpOn())return res;const reach=heldReach?heldReach():3.5;let best=res;
  for(const r of dmTargets()){const t=rayBox(o,d,r.pos[0]-0.32,r.pos[1],r.pos[2]-0.32,r.pos[0]+0.32,r.pos[1]+(r.sneak?1.5:1.85),r.pos[2]+0.32,reach);
    if(t>=0&&(!best||t<best.t))best={ent:{isRemote:true,id:r.id,pos:r.pos,hw:0.32,hh:1.85,deathT:0,hp:r.hp||20,fx:{},def:{name:r.name||'相手',kind:'player'},type:'player'},t};}
  return best;};}
if(typeof attack==='function'){const _atk2=attack;attack=function(m){
  if(!m||!m.isRemote)return _atk2.apply(this,arguments);
  if(atkCD>0||!pvpOn())return;const k=kindOf(heldId());atkCD=k==='spear'?0.5:k==='mace'?0.6:0.35;startSwing();sfx.swing();
  const t=toolOf(heldId()),f=[0,0,0];dirVectors(player.yaw,0,f,[0,0,0],[0,0,0]);const b=meleeBonus(m,t?t.dmg:1);
  const dmg=Math.max(0,b.dmg+3*fxLvl('strength')-4*fxLvl('weakness'));
  duelSend({k:'hit',to:m.id,d:Math.round(dmg*10)/10,c:b.crit?1:0,s:player.pos.map(v=>Math.round(v*100)/100)});
  if(t)damageTool();player.exh+=0.1;sfx.hit&&sfx.hit(B.WOOL_W,m.pos);if(typeof POPS!=='undefined')POPS.push({x:m.pos[0],y:m.pos[1]+2.1,z:m.pos[2],v:Math.round(dmg*10)/10,t:0,crit:b.crit});};}
function pvpProjCheck(q,np){
  if(!pvpOn()||!(q.kind==='arrow'||q.kind==='trident'||(q.kind==='thrown'&&!q.bobber)))return false;
  for(const r of dmTargets()){if(q.hit.has('pvp:'+r.id))continue;
    const p=r.pos,hh=r.sneak?1.5:1.85;if(!(np[0]>p[0]-0.4&&np[0]<p[0]+0.4&&np[2]>p[2]-0.4&&np[2]<p[2]+0.4&&np[1]>p[1]-0.1&&np[1]<p[1]+hh+0.1))continue;
    q.hit.add('pvp:'+r.id);DUEL.lastProjHit=r;const head=np[1]>p[1]+hh*0.8,thrown=q.kind==='thrown',d=thrown?(q.kind2==='snow'||q.kind2==='egg'?0.5:0):q.dmg*(head?1.75:1);
    if(thrown&&typeof thrownHit==='function'&&q.kind2!=='snow'&&q.kind2!=='egg')thrownHit(q,np,null);
    duelSend({k:'hit',to:r.id,d:Math.round(d*10)/10,h:head&&!thrown?1:0,s:[np[0]-q.vel[0]*0.05,np[1],np[2]-q.vel[2]*0.05].map(v=>Math.round(v*100)/100)});
    if(head&&!thrown&&typeof POPS!=='undefined')POPS.push({x:p[0],y:p[1]+2.3,z:p[2],t:0,text:'ヘッドショット！',col:'#ff6a5a'});
    sfx.arrowHit?sfx.arrowHit(np):0;return true;}
  return false;}
// you go down: no death screen — you watch until the next round
if(typeof die==='function'){const _die2=die;die=function(cause){
  if(DUEL.on){player.hp=20;if((DUEL.phase==='fight'||DUEL.phase==='fall')&&!DUEL.dead){
      DUEL.dead=true;DUEL.lf=(DUEL.lf|0)+1;const by=performance.now()-DUEL.lastHitT<12000?DUEL.lastHitBy:'';DUEL.deadBy=by;duelSend({k:'dead',r:DUEL.round,by,lf:DUEL.lf});
      if(DUEL.host)dmNoteDown(myNetId(),by,DUEL.lf);hitBurst&&hitBurst(player.pos[0],player.pos[1]+1,player.pos[2],0,0,'red',14,{sp:0.6,up:1.2});
      sfx.hurt&&sfx.hurt();dmSpecOn('died');DUEL.phase='spec';DUEL.rsT=FFA_RESPAWN_T;DUEL.smode=null;DUEL.joinWait=false;
      message(DUEL.mode==='ffa'?(ffaRespawnOn()?'倒されました':'倒されました。次の試合まで観戦します'):'倒されました',1800);}
    return;}
  return _die2.apply(this,arguments);};}
if(typeof updatePlayer==='function'){const _up=updatePlayer;updatePlayer=function(dt){
  if(DUEL.on&&!DUEL.spec&&(DUEL.phase==='wait'||DUEL.phase==='count')&&DUEL.spawn){player.pos=DUEL.spawn.slice();player.vel=[0,0,0];player.fall=0;player.onGround=false;return;}
  if(DUEL.on&&DUEL.spec){player.flying=true;player.invuln=9999;}
  if(DUEL.on&&DUEL.phase==='end'){player.vel[0]*=0.8;player.vel[2]*=0.8;}
  const r=_up.apply(this,arguments);if(DUEL.on)player.fall=0;return r;};}
// watching: no breaking either (placing needs something in your hands, and you have nothing)
if(typeof miningTick==='function'){const _mt=miningTick;miningTick=function(dt){if(DUEL.on&&(DUEL.spec||DUEL.phase==='count'||DUEL.phase==='wait')){mining.active=false;return;}return _mt.apply(this,arguments);};}
if(typeof saveGame==='function'){const _sg=saveGame;saveGame=function(){if(DUEL.on)return;return _sg.apply(this,arguments);};}
if(typeof quitToTitle==='function'){const _qt=quitToTitle;quitToTitle=function(){const was=DUEL.on;DUEL.quitting=true;let r;try{r=_qt.apply(this,arguments);}finally{DUEL.quitting=false;}if(was)duelExit();return r;};}
// leaving the room in the middle (the pause menu's "マルチプレイを終了", or the host going away) ends it:
// the arena is not a world you can stay in on your own
if(typeof mpLeave==='function'){const _ml=mpLeave;mpLeave=function(){const inDuel=DUEL.on&&!DUEL.quitting;const r=_ml.apply(this,arguments);
  if(inDuel){if(state==='paused'||state==='overlay'){quitToTitle();}else duelPanel(DUEL.mode==='ffa'?'個人戦を終了しました':'1v1を終了しました','ルームとの接続が切れました。',[['タイトルへ戻る',()=>quitToTitle()]]);}return r;};}
function duelPanel(title,sub,btns){
  const u=duelUI();u.root.style.display='block';u.res.style.display='block';
  u.res.innerHTML=`<h2 style="color:#ffd23a">${title}</h2><div style="color:#cdd;font-size:14px;margin-bottom:10px">${sub}</div>`+btns.map((b,i)=>`<button data-i="${i}">${b[0]}</button>`).join('');
  u.res.querySelectorAll('button').forEach(e=>e.onclick=()=>{u.res.style.display='none';if(state==='overlay'){state='play';OVL.id=null;}btns[+e.dataset.i][1]();});
  if(state==='play'){stopActions();state='overlay';OVL.id='duel-none';OVL.onClose=null;}
  if(isLocked())document.exitPointerLock();
}
// ================================================================ random gear: a fighting style each round
// Every round each player draws a style (sword, axe, spear, bow, crossbow, trident, mace, ninja…). The main weapon is
// always one you can really fight with (at least a stone sword's 5), and its grade is drawn too: common 62%, rare 24%,
// epic 11%, legendary 3% (the boss weapons). With a strong weapon comes less armour. Blocks and food every time.
const DK_TIERS=[['c',62],['r',24],['e',11],['l',3]],DK_TNAME={c:'',r:'レア',e:'エピック',l:'伝説'},DK_TCOL={c:'#cdd',r:'#6ab8ff',e:'#c87bff',l:'#ffd23a'};
const DK_MAIN={
  sword:{c:['STONE_SWORD','COPPER_SWORD','IRON_SWORD','IRON_SWORD'],r:['DIAMOND_SWORD','FANG_SWORD'],e:['NETHERITE_SWORD'],l:['STORM_SWORD','FROST_BLADE']},
  axe:{c:['IRON_AXE','COPPER_AXE','GOLD_AXE'],r:['DIAMOND_AXE'],e:['NETHERITE_AXE'],l:['COLOSSUS_HAMMER']},
  spear:{c:['IRON_SPEAR'],r:['DIAMOND_SPEAR'],e:['NETHERITE_SPEAR'],l:['STORM_SWORD']},
  mace:{c:['MACE'],r:['MACE'],e:['MACE','NETHERITE_SWORD'],l:['COLOSSUS_HAMMER']}};
// styles: [name, weight, main kind, best grade for the main (a ranged style keeps a plain melee), its own gear, extras]
const DK_STYLES=[
  ['剣士',6,'sword','l',[['SHIELD',1]],2],
  ['斧使い',5,'axe','l',[['SHIELD',1]],2],
  ['槍使い',4,'spear','l',[['SNOWBALL',12]],2],
  ['弓使い',5,'sword','c',[['BOW',1],['ARROW',24]],2],
  ['クロスボウ使い',3,'axe','c',[['CROSSBOW',1],['ARROW',16]],2],
  ['トライデント使い',3,'sword','c',[['TRIDENT',1]],2],
  ['メイス使い',2,'mace','l',[['WIND_CHARGE',4]],1],
  ['忍び',3,'sword','r',[['SHADOW_PEARL',3],['COBWEB',4]],1]];
const DK_EXTRA=[['SHADOW_PEARL',2,4],['WIND_CHARGE',3,3],['COBWEB',3,3],['WATER_BUCKET',1,3],['FISHING_ROD',1,3],['SNOWBALL',12,3],['TNT',2,2,'FLINT_STEEL',1],['LAVA_BUCKET',1,1],['SHIELD',1,3],['BOW',1,3,'ARROW',12],['GOLDEN_APPLE',1,2]];
const DK_HEAL=[['BREAD',6,4],['COOKED_BEEF',4,4],['PORK_COOKED',4,3],['APPLE',6,2],['GOLDEN_APPLE',2,2]];
const DK_BLOCK=[['COBBLE',24,5],['PLANKS',24,5],['STONEBRICK',20,3],['SANDSTONE',24,3],['WOOL_W',24,3]];
const DK_ARMOR={c:['LEATHER','CHAIN','COPPER','GOLD','IRON'],r:['IRON','DIAMOND'],e:['DIAMOND'],l:['NETHERITE']},DK_PART=['HELMET','CHEST','LEGS','BOOTS'];
function idOf(k){return I[k]!==undefined?I[k]:B[k];}
function kitPick(list,wi){const L=list.filter(e=>idOf(e[0])!==undefined);let s=0;for(const e of L)s+=e[wi]||1;let r=Math.random()*s;for(const e of L){r-=e[wi]||1;if(r<=0)return e;}return L[0];}
function dkTier(cap){const order='crel';let r=Math.random()*100,t='c';for(const[k,w]of DK_TIERS){r-=w;if(r<=0){t=k;break;}}return order.indexOf(t)>order.indexOf(cap)?cap:t;}
function dkWeighted(list,wi){let t=0;for(const e of list)t+=e[wi];let r=Math.random()*t;for(const e of list){r-=e[wi];if(r<=0)return e;}return list[0];}
function dkOne(a){const L=a.filter(k=>idOf(k)!==undefined);return L[Math.floor(Math.random()*L.length)];}
function duelLoadout(){
  inv.fill(null);ARMOR.fill(null);sel=0;const got=[];
  const give=(k,n)=>{const id=idOf(k);if(id===undefined)return;const it=ITEMS[id];got.push(id);
    if(it&&it.armor&&!ARMOR[it.armor.part]){ARMOR[it.armor.part]={id,n:1,d:0};return;}if(it&&it.shield&&!ARMOR[4]){ARMOR[4]={id,n:1,d:0};return;}
    const i=inv.findIndex(s=>!s);if(i>=0)inv[i]={id,n:Math.min(n,maxStack(id)),d:0};};
  const st=dkWeighted(DK_STYLES,1),tier=dkTier(st[3]),main=dkOne(DK_MAIN[st[2]][tier])||dkOne(DK_MAIN.sword.c);
  give(main,1);for(const[k,n]of st[4])give(k,n);
  const b=kitPick(DK_BLOCK,2);give(b[0],b[1]);const h=kitPick(DK_HEAL,2);give(h[0],h[1]);
  const ex=[];for(let k=0;k<st[5];k++){let e,t=0;do{e=kitPick(DK_EXTRA,2);t++;}while((ex.includes(e)||st[4].some(g=>g[0]===e[0]))&&t<12);ex.push(e);give(e[0],e[1]);if(e[3])give(e[3],e[4]);}
  // armour: fewer pieces with a strong weapon
  const pieces=tier==='l'?0:tier==='e'?1:1+(Math.random()<0.45?1:0),parts=DK_PART.slice().sort(()=>Math.random()-0.5);
  for(let k=0;k<pieces;k++){const at=dkTier('l');give(dkOne(DK_ARMOR[at])+'_'+parts[k],1);}
  invChanged();if(typeof renderHotbar==='function')renderHotbar();
  const names=[...new Set(got)].map(id=>itemName(id));addChat('',`配られた装備（${st[0]}）: `+names.join('、'),true);
  if(tier!=='c'){const u=duelUI(),el=u.loot;el.innerHTML=`<span style="color:${DK_TCOL[tier]}">${DK_TNAME[tier]}武器</span>　${itemName(idOf(main))}`;el.style.display='block';el.style.borderColor=DK_TCOL[tier];
    clearTimeout(el._t);el._t=setTimeout(()=>{el.style.display='none';},3200);if(tier==='l'||tier==='e')sfx.levelUp&&sfx.levelUp();}
}
// ================================================================ the screen
function duelUI(){
  if(DUEL.ui)return DUEL.ui;
  const st=document.createElement('style');st.textContent=`body.duel-hidehp #stats{visibility:hidden}body.duel-spec #hotbar,body.duel-spec #stats{visibility:hidden}
   #duel-root{position:fixed;inset:0;pointer-events:none;z-index:6;font-family:inherit;color:#fff;text-shadow:2px 2px 0 #000}
   #duel-count{position:absolute;left:50%;top:55%;transform:translate(-50%,-50%);font-size:min(18vw,120px);font-weight:bold;letter-spacing:.05em}
   #duel-msg{position:absolute;left:50%;top:22%;transform:translateX(-50%);font-size:20px;background:rgba(0,0,0,.45);padding:6px 14px;border-radius:6px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
   #duel-loot{position:absolute;left:50%;top:calc(22% + 78px);transform:translateX(-50%);font-size:17px;background:rgba(10,12,20,.72);padding:6px 16px;border-radius:6px;border:2px solid #6ab8ff;white-space:nowrap;display:none}
   #duel-vs{position:absolute;right:12px;top:34px;display:flex;gap:8px;align-items:center;font-size:13px;color:#fff;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.55)}#duel-vs span{max-width:7em;overflow:hidden;text-overflow:ellipsis}
   #duel-board{position:absolute;right:10px;top:34px;min-width:190px;max-width:52vw;background:rgba(0,0,0,.4);border-radius:6px;padding:6px 8px;font-size:12px;text-shadow:0 1px 2px #000;display:none}
   #duel-board .h{color:#ffe6a8;margin-bottom:3px;display:flex;justify-content:space-between;gap:10px}#duel-board .row{display:flex;gap:6px;align-items:center;line-height:1.5}
   #duel-board .row .n{flex:1;min-width:5.5em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#duel-board .row.me .n{color:#ffd23a}#duel-board .row.out{opacity:.45}#duel-board .row.watch .n{color:#9ab}
   #duel-board .ico{width:13px;height:13px;vertical-align:-2px}
   body.duel-on #hint{display:none}body.touch #duel-board{max-width:44vw;font-size:11px}
   .np .hpb{height:4px;margin:2px auto 0;width:46px;background:#300;border:1px solid rgba(0,0,0,.6);border-radius:2px;overflow:hidden}.np .hpb div{height:100%;background:#e33}
   #duel-res{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(16,20,26,.92);border:3px solid #556;border-radius:8px;padding:20px 28px;text-align:center;pointer-events:auto;min-width:260px}
   #duel-res h2{font-size:42px;margin:0 0 6px}#duel-res .sc{font-size:18px;margin-bottom:14px}#duel-res button{margin:4px;min-width:120px}`;
  document.head.appendChild(st);
  const root=document.createElement('div');root.id='duel-root';root.innerHTML='<div id="duel-msg"></div><div id="duel-count"></div><div id="duel-loot"></div><div id="duel-vs" style="display:none"></div><div id="duel-board"></div><div id="duel-res" style="display:none"></div>';
  document.body.appendChild(root);
  DUEL.ui={root,msg:root.querySelector('#duel-msg'),count:root.querySelector('#duel-count'),vs:root.querySelector('#duel-vs'),res:root.querySelector('#duel-res'),board:root.querySelector('#duel-board'),loot:root.querySelector('#duel-loot')};return DUEL.ui;
}
// names over heads: a small health bar in a round; none over someone watching
if(typeof updateNameplates==='function'){const _un=updateNameplates;updateNameplates=function(){const r0=_un.apply(this,arguments);
  if(typeof MP!=='undefined'&&MP.active)for(const r of MP.remotes.values()){if(!r.el)continue;
    if(DUEL.on&&r.sp===1){r.el.style.display='none';continue;}
    let b=r.el._hpb;const show=DUEL.on&&(DUEL.phase==='fight'||DUEL.phase==='spec'||DUEL.phase==='inter')&&r.sp!==1&&!!(DUEL.ms&&DUEL.ms.al.includes(r.id));
    if(show&&!b){b=r.el._hpb=document.createElement('div');b.className='hpb';b.innerHTML='<div></div>';r.el.appendChild(b);}
    if(b){b.style.display=show?'':'none';if(show)b.firstChild.style.width=Math.round(clamp((r.hp||0)/20,0,1)*100)+'%';}}
  return r0;};}
const dmEsc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function dmFmtT(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
// ================================================================ per frame
XMOD_TICK.push(dt=>{
  if(!DUEL.on||!world||state==='title'||state==='loading')return;
  const u=duelUI();u.root.style.display='block';document.body.classList.add('duel-on');
  if(DUEL.host)dmHostTick(dt);
  const ms=dmHostMS();if(ms)dmApply(ms);
  const me=myNetId(),ffa=DUEL.mode==='ffa';
  document.body.classList.toggle('duel-hidehp',!DUEL.spec&&DUEL.phase!=='fight'&&DUEL.phase!=='end'&&DUEL.phase!=='inter');
  let msg='';const code=MP.code?`（ルームコード ${MP.code}）`:'';
  if(!ms){msg=DUEL.host?'準備中…':'ホストの情報を待っています…';u.count.textContent='';}
  else if(DUEL.phase==='wait'){const n=dmPresent().length;u.count.textContent='';
    msg=ffa?(n>=2?'まもなく開始…':`参加者を待っています${code}`):(n>=2?'相手がそろいました。まもなく開始…':`相手を待っています${code}`);}
  else if(DUEL.phase==='count'){const n=Math.ceil(ms.ph===1?ms.tl/10:0);u.count.textContent=n>0?String(n):'';
    msg=ffa?(ms.rs?`個人戦　先に${ms.kt}キルで勝ち（${ms.ro.length}人）`:`個人戦　第${ms.r-ms.r0+1}試合・先に${ms.kt}キル（${ms.ro.length}人）`):`3本勝負　第${ms.r-ms.r0+1}試合（${DUEL.me} − ${DUEL.opp}）`;
    if(n!==DUEL.lastN){DUEL.lastN=n;if(n>0)sfx.click&&sfx.click();}}
  else if(DUEL.phase==='fall'){if(DUEL.lastN!==0){DUEL.lastN=0;u.count.textContent='スタート！';sfx.levelUp&&sfx.levelUp();setTimeout(()=>{if(u.count.textContent==='スタート！')u.count.textContent='';},900);}
    if(player.onGround||player.inWater){DUEL.phase='fight';renderStats();}}
  else if(DUEL.phase==='fight'){if(!dmTargets().length&&ms.ph===2)msg=ffa?'':'相手との接続を待っています…';}
  else if(DUEL.phase==='spec'){u.count.textContent='';msg=ms.ph===0||ffa?'':DUEL.dead?(ffa?'倒されました　次の試合まで観戦中':'倒されました'):(ffa?'観戦中　次の試合から参加します':'観戦中');}
  else if(DUEL.phase==='inter'){u.count.textContent='';msg=DUEL.banner;}
  else if(DUEL.phase==='end'&&ffa&&ms.ph===4){const el=document.getElementById('duel-next');if(el){const t=`次の試合まで ${Math.ceil(ms.tl/10)} 秒`;if(el.textContent!==t)el.textContent=t;}}
  if(DUEL.phase!=='count'&&DUEL.phase!=='fall'&&u.count.textContent&&u.count.textContent!=='スタート！')u.count.textContent='';
  if(u.msg._t!==msg){u.msg._t=msg;u.msg.textContent=msg;u.msg.style.display=msg?'block':'none';}
  // 1v1: a small score at the top; 個人戦: the board (wins, take-downs, who is still up, time left)
  const showVs=!ffa&&!!ms&&(DUEL.phase==='fight'||DUEL.phase==='end'||DUEL.phase==='inter'||(DUEL.phase==='spec'&&ms.ph>0));u.vs.style.display=showVs?'flex':'none';
  if(showVs){const s=dmScoresMS(ms),key=s.aName+'/'+s.oppName+'/'+s.me+'/'+s.opp;
    if(u.vs._k!==key){u.vs._k=key;u.vs.innerHTML=`<span>${dmEsc(s.watch?s.aName:myName())}</span><span style="color:#ffd23a;font-weight:bold">${s.me} − ${s.opp}</span><span>${dmEsc(s.oppName||'相手')}</span>`;}}
  // the board and the score sit just under the status lines at the top right (mode, room), whatever the screen
  {const S=document.getElementById('status'),now=performance.now();if(S&&(!u._sT||now-u._sT>500)){u._sT=now;const r=S.getBoundingClientRect(),y=Math.round((r.height?r.bottom:28)+6)+'px';if(u.board.style.top!==y){u.board.style.top=y;u.vs.style.top=y;}}}
  const showB=ffa&&!!ms;u.board.style.display=showB?'block':'none';
  if(showB){const rows=ms.sc.filter(e=>e[0]===me||ms.ro.includes(e[0])||(MP.remotes&&MP.remotes.has(e[0]))).sort((a,b)=>b[2]-a[2]||(a[4]|0)-(b[4]|0));
    for(const id of dmPresent())if(!rows.some(e=>e[0]===id))rows.push([id,0,0,dmName(id),0]);
    const tl=ms.ph===2?dmFmtT(ms.tl/10):'',key=JSON.stringify([rows,ms.al,ms.ph,tl,ms.r,ms.kt,ms.rs]);
    if(u.board._k!==key){u.board._k=key;
      u.board.innerHTML=`<div class="h"><span>${ms.rs?'個人戦':'個人戦　第'+Math.max(1,ms.r-ms.r0+1)+'試合'}　先に${ms.kt}キル</span><span>${tl?ico('clock')+' '+tl:''}</span></div>`+rows.map(e=>{const inR=ms.ro.includes(e[0]),up=ms.al.includes(e[0]);
        const cls=(e[0]===me?' me':'')+(ms.ph>=2&&inR&&!up?' out':'')+(!inR&&ms.ph>0?' watch':'');
        return`<div class="row${cls}"><span class="n">${dmEsc(e[0]===me?myName():(e[3]||dmNameMS(ms,e[0])))}${!inR&&ms.ph>0?'（観戦）':''}</span><span title="キル">${ico('target')}${e[2]}</span><span title="倒された回数" style="opacity:.75">${ico('skull')}${e[4]|0}</span></div>`;}).join('');}}
});
// ================================================================ the buttons, under "ルームを作る"
async function duelOpenRoom(dmode,btn){
  initAudio();settings.name=cleanName($('mp-name').value);saveSettings();
  const ffa=dmode==='ffa';$('mp-status').textContent=(ffa?'個人戦':'1v1')+'ルームを準備中…';btn.disabled=true;
  curWorldId=null;newWorld((Math.random()*2147483647)|0);world.arena=true;duelSetup(true,dmode);
  const net=mpNet();wireNet(net);let code=Online.genCode();
  try{code=await mpHostRetry(net,code,myName(),{maxP:ffa?8:2});}catch(e){$('mp-status').textContent=(e&&e.message)||'接続できませんでした';btn.disabled=false;try{net.leave();}catch(_){ }duelExit();return;}
  btn.disabled=false;MP.active=true;MP.isHost=true;MP.code=code;
  beginLoading((ffa?'個人戦':'1v1')+'ルーム '+code+' を開きました。アリーナを準備中…');
  addChat('',(ffa?'個人戦':'1v1')+'ルームコード: '+code+'（参加する人に伝えてください）',true);
}
(function(){
  const host=document.getElementById('mp-host');if(!host)return;
  const b=document.createElement('button');b.id='mp-duel';b.style.cssText='width:100%;margin-top:8px';b.textContent='1v1モード';
  const note=document.createElement('p');note.className='note';note.style.textAlign='left';note.textContent='円形のアリーナで1対1の3本勝負。武器・ブロック・回復アイテムは試合ごとにランダム（レア武器も出ます）。相手は下の「ルームに参加」からルームコードを入れて参加します。ほかの人は観戦できます。';
  host.parentNode.insertBefore(note,host.nextSibling);host.parentNode.insertBefore(b,note);
  b.onclick=()=>duelOpenRoom('duel',b);
  // タイマン個人戦: anyone can drop in
  const f=document.createElement('button');f.id='mp-ffa';f.style.cssText='width:100%;margin-top:8px';f.textContent='タイマン個人戦（飛び入りOK）';
  const fn=document.createElement('p');fn.className='note';fn.style.textAlign='left';fn.textContent='何人でも入れる個人戦。全員が円の上に均等に並んで降り、最後まで残った人の勝ち。試合中に入った人は観戦して、次の試合から参加します。';
  note.after(f);f.after(fn);f.onclick=()=>duelOpenRoom('ffa',f);
})();

// a phone shows the crosshair while a bow or trident is drawn (that is where the shot goes: 74_weapons.js charge.center)
XMOD_TICK.push(()=>{const on=!!(charge.on&&charge.center);if(document.body.classList.contains('aimc')!==on)document.body.classList.toggle('aimc',on);});

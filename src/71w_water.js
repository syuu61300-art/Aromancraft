// ================================================================ flowing water
// Water flows now. Every water block is either a source (full: all generated water, and what you pour from a bucket) or
// flowing water with a level 1..7 (9 = falling), kept in world.flow. Every quarter second the cells that changed are looked at:
//  · water falls first; where it cannot fall it spreads sideways, one level lower per block, up to 7 blocks;
//  · a gap with two or more source blocks beside it (on something solid, or on more still water) fills up and becomes a
//    source itself, so scooping or digging out one block of a lake lets the water round it flow in and close it again;
//  · flowing water that loses its supply drains away, and water with nowhere to go spills over edges and runs down slopes.
// The simulation runs only where something changed, so seas and lakes cost nothing while they are left alone.
const FLOW_TICK=0.25,FLOW_MAX=360,FH4=[[1,0],[-1,0],[0,1],[0,-1]];
function wKey(x,y,z){return x+','+y+','+z;}
function flowMap(w){return w.flow||(w.flow=new Map());}
function flowQ(w){return w.flowQ||(w.flowQ=new Set());}
// water level of a cell: 0 none, 1..7 flowing, 8 source, 9 falling
function wLevel(w,x,y,z){if(w.getBlock(x,y,z)!==B.WATER)return 0;const l=w.flow&&w.flow.get(wKey(x,y,z));return l===undefined?8:l;}
// what water may wash into: air, and plants or torches that it washes away
function flowRepl(id){return id===0||(CROSS[id]&&!SOLID[id]&&!LIQUID[id]);}
// how high the surface of a water cell stands (0..1 of the block)
function waterH(x,y,z){if(!world||world.getBlock(x,y,z)!==B.WATER)return 0;const up=world.getBlock(x,y+1,z);if(up===B.WATER||(up&&SOLID[up]))return 1;
  const l=world.flow&&world.flow.get(wKey(x,y,z));return l===undefined?0.875:l>=9?1:Math.max(0.12,0.875*l/8);}
function flowWake(w,x,y,z){const q=flowQ(w);q.add(wKey(x,y,z));q.add(wKey(x,y+1,z));q.add(wKey(x,y-1,z));for(const[dx,dz]of FH4)q.add(wKey(x+dx,y,z+dz));}
function flowDirty(w,x,z){const cx=x>>4,cz=z>>4,lx=x&15,lz=z&15;w.markDirty(cx,cz,true);
  const ex=lx===0?-1:lx===15?1:0,ez=lz===0?-1:lz===15?1:0;if(ex)w.markDirty(cx+ex,cz,true);if(ez)w.markDirty(cx,cz+ez,true);if(ex&&ez)w.markDirty(cx+ex,cz+ez,true);}
// any change to blocks next to water wakes the water up
{const _sb=World.prototype.setBlock;
  World.prototype.setBlock=function(x,y,z,id,record=true,net=false){
    const old=this.getBlock(x,y,z),r=_sb.call(this,x,y,z,id,record,net);
    if(old===id){ // water poured onto flowing water makes it a source again
      if(id===B.WATER&&!net&&this.flow&&this.flow.delete(wKey(x,y,z))){flowDirty(this,x,z);flowWake(this,x,y,z);}
      return r;}
    if(r===false)return r;
    if(old===B.WATER&&this.flow)this.flow.delete(wKey(x,y,z));
    if(this.flowGen)return r;   // world generation: leave it be
    if(id===B.WATER||old===B.WATER||this.getBlock(x+1,y,z)===B.WATER||this.getBlock(x-1,y,z)===B.WATER||this.getBlock(x,y,z+1)===B.WATER||this.getBlock(x,y,z-1)===B.WATER||this.getBlock(x,y+1,z)===B.WATER)flowWake(this,x,y,z);
    return r;};}
function flowSupport(w,x,y,z){const b=w.getBlock(x,y,z);if(b===B.WATER)return wLevel(w,x,y,z)===8;return !flowRepl(b)&&!LIQUID[b];}
function flowUpdate(w,x,y,z){
  if(y<1||y>=H-1||!w.getChunk(x>>4,z>>4))return;
  const id=w.getBlock(x,y,z),k=wKey(x,y,z),F=flowMap(w);
  const isW=id===B.WATER,cur=isW?(F.has(k)?F.get(k):8):0;
  if(isW&&cur===8){flowSpread(w,x,y,z,8);return;}   // sources stay; they only feed what is round them
  if(!isW&&!flowRepl(id))return;
  // what this cell should hold now
  let src=0,m=0;
  for(const[dx,dz]of FH4){const nx=x+dx,nz=z+dz;if(w.getBlock(nx,y,nz)!==B.WATER)continue;const l=wLevel(w,nx,y,nz);if(l===8)src++;
    // a neighbour feeds sideways only where it cannot fall: on something solid, or (if it is not falling itself) on still water
    const nb=w.getBlock(nx,y-1,nz);const side=nb===B.WATER?(l!==9&&wLevel(w,nx,y-1,nz)===8):!flowRepl(nb)&&!LIQUID[nb];if(!side)continue;
    const v=l>=8?7:l-1;if(v>m)m=v;}
  let t;
  if(src>=2&&flowSupport(w,x,y-1,z))t=8;                 // a gap in a body of water closes up
  else if(w.getBlock(x,y+1,z)===B.WATER)t=9;            // water pouring down from above
  else t=m;
  if(isW){
    if(t===0){w.setBlock(x,y,z,0,true,true);return;}   // its supply is gone: it drains away
    if(t!==cur){if(t===8)F.delete(k);else F.set(k,t);flowDirty(w,x,z);flowWake(w,x,y,z);if(typeof waterFx==='function')waterFx(w,x,y,z,t,'level');}
  }else if(t>0){
    if(id)flowWashAway(x,y,z,id);
    w.setBlock(x,y,z,B.WATER,true,true);if(t!==8)F.set(k,t);flowDirty(w,x,z);
    if(typeof waterFx==='function')waterFx(w,x,y,z,t,'new');
  }else return;
  flowSpread(w,x,y,z,t);
}
function flowSpread(w,x,y,z,l){const q=flowQ(w),below=w.getBlock(x,y-1,z);
  if(flowRepl(below)){q.add(wKey(x,y-1,z));return;}      // it falls: nothing spreads sideways
  if(below===B.WATER&&wLevel(w,x,y-1,z)!==8&&l!==8)return;
  if(l<=1)return;
  for(const[dx,dz]of FH4){const nx=x+dx,nz=z+dz,n=w.getBlock(nx,y,nz);
    if(flowRepl(n)||(n===B.WATER&&wLevel(w,nx,y,nz)<(l>=8?7:l-1)))q.add(wKey(nx,y,nz));}}
function flowWashAway(x,y,z,id){if(mode==='survival'&&BLOCKS[id]&&BLOCKS[id].drop!==null&&typeof spawnItem==='function'&&Math.random()<0.8)spawnItem(x+0.5,y+0.3,z+0.5,BLOCKS[id].drop!==undefined?BLOCKS[id].drop:id,1,0);}
function tickFlow(dt){const w=world;if(!w||!w.flowQ||!w.flowQ.size||curDim===1)return;
  w.flowT=(w.flowT||0)+dt;if(w.flowT<FLOW_TICK)return;w.flowT=0;
  const list=[...w.flowQ];w.flowQ.clear();
  // nearest first, so that what you are looking at moves even when a lot is flowing far away
  const p=player.pos;if(list.length>FLOW_MAX){const d=k=>{const a=k.split(',');return Math.abs(a[0]-p[0])+Math.abs(a[1]-p[1])+Math.abs(a[2]-p[2]);};list.sort((a,b)=>d(a)-d(b));}
  let n=0;for(const k of list){if(n++>=FLOW_MAX){w.flowQ.add(k);continue;}const a=k.split(',');flowUpdate(w,+a[0],+a[1],+a[2]);}
}
// the push of a current (and the pull of a waterfall) on the player
function flowPush(x,y,z){if(!world.flow||!world.flow.size)return null;const l=wLevel(world,x,y,z);if(!l||l===8)return null;
  const h=waterH(x,y,z);let fx=0,fz=0;
  for(const[dx,dz]of FH4){const n=world.getBlock(x+dx,y,z+dz);
    if(n===B.WATER){const d=h-waterH(x+dx,y,z+dz);fx+=dx*d;fz+=dz*d;}
    else if(flowRepl(n)){fx+=dx*(flowRepl(world.getBlock(x+dx,y-1,z+dz))?1.2:h*0.8);fz+=dz*(flowRepl(world.getBlock(x+dx,y-1,z+dz))?1.2:h*0.8);}}
  const L=Math.hypot(fx,fz);return{x:L>0.01?fx/L:0,z:L>0.01?fz/L:0,down:l===9};}
// the player: shallow running water is not deep enough to swim in, a current pushes you along, a waterfall pulls you down
{const _up=updatePlayer;updatePlayer=function(dt){const r=_up.apply(this,arguments);const p=player;
  if(world&&world.flow&&world.flow.size&&!p.flying&&!p.dead){const f=flowPush(Math.floor(p.pos[0]),Math.floor(p.pos[1]+0.3),Math.floor(p.pos[2]));
    if(f){const k=(p.sneak?3.5:6)*dt;p.vel[0]+=f.x*k;p.vel[2]+=f.z*k;if(f.down&&p.inWater)p.vel[1]=Math.max(p.vel[1]-5*dt,-3.5);}}
  return r;};}

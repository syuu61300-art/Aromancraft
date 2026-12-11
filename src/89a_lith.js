// ================================================================ 軽量化（処理）Mod — an original take on the classic "game logic optimiser" mod
// - creatures far from you, that are not fighting or following anyone, update a few times a second (with the time they skipped)
// - items lying still on the ground stop simulating physics until something changes
// - identical item drops lying close together merge into one stack (fewer things to simulate and draw)
// - fewer particles at once, and particles far away vanish early
XMOD_LIST.push(['lith','軽量化（処理）','遠くのモブの計算を間引き、止まったアイテムをまとめて計算を減らす。カクつきを軽く']);
const LITH={on:false,frame:0,mergeT:0,skipped:0};
function lithMobStep(m,dt){
  const dx=m.pos[0]-player.pos[0],dz=m.pos[2]-player.pos[2],d2=dx*dx+dz*dz;
  const busy=m.anger>0||m.hurtT>0||m.deathT>0||m.rider||m.leashed||m.tame||m.love>0||m.ai.flee>0||m.def.kind==='boss';
  if(busy||d2<40*40){if(m.lodAcc){const a=Math.min(0.3,m.lodAcc+dt);m.lodAcc=0;return a;}return dt;}
  m.lodAcc=(m.lodAcc||0)+dt;
  const every=d2>80*80?6:3;
  if((LITH.frame+m.uid)%every!==0){LITH.skipped++;return 0;}
  const a=Math.min(0.3,m.lodAcc);m.lodAcc=0;return a;
}
function lithItemRest(it,dt){
  if(!it.onGround||Math.abs(it.vel[0])+Math.abs(it.vel[1])+Math.abs(it.vel[2])>0.05){it.rest=0;return false;}
  it.rest=(it.rest||0)+dt;if(it.rest<0.5)return false;
  // every second, make sure the ground is still there
  it.chk=(it.chk||0)-dt;if(it.chk>0)return true;it.chk=1;
  return SOLID[world.getBlock(Math.floor(it.pos[0]),Math.floor(it.pos[1]-0.05),Math.floor(it.pos[2]))]?true:(it.rest=0,false);
}
function lithMerge(){
  if(items.length<2)return;
  const cell=new Map();
  for(let i=0;i<items.length;i++){const it=items[i];if(it.delay>0.3||it.n<=0)continue;
    const k=Math.floor(it.pos[0])+','+Math.floor(it.pos[1])+','+Math.floor(it.pos[2]);let L=cell.get(k);if(!L){L=[];cell.set(k,L);}L.push(it);}
  const gone=new Set();
  for(const L of cell.values()){if(L.length<2)continue;
    for(let a=0;a<L.length;a++){const A=L[a];if(gone.has(A))continue;const mx=maxStack(A.id);
      for(let b=a+1;b<L.length;b++){const Bt=L[b];if(gone.has(Bt)||Bt.id!==A.id||(Bt.d||0)!==(A.d||0)||A.n>=mx)continue;
        const take=Math.min(Bt.n,mx-A.n);A.n+=take;Bt.n-=take;A.age=Math.min(A.age,Bt.age);if(Bt.n<=0)gone.add(Bt);}}}
  if(gone.size)for(let i=items.length-1;i>=0;i--)if(gone.has(items[i]))items.splice(i,1);
}
XMOD_TICK.push(dt=>{
  LITH.on=xmodOn('lith');LITH.frame++;if(!LITH.on||!world)return;
  LITH.mergeT-=dt;if(LITH.mergeT<=0){LITH.mergeT=0.5;lithMerge();}
  // particles far away fade out early
  if(particles.length>120){const px=player.pos[0],py=player.pos[1],pz=player.pos[2];
    for(const q of particles){const dx=q.x-px,dy=q.y-py,dz=q.z-pz;if(dx*dx+dy*dy+dz*dz>48*48)q.life=Math.min(q.life,0.05);}}
});
